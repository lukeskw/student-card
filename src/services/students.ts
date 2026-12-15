import { collection, doc, getDocs, limit, query, runTransaction, where } from 'firebase/firestore'
import { requireDb } from '../utils/firebase'
import { checkExistingCpfs, normalizeCpf } from '../utils/identity'
import type { NewStudent, Student, StudentInput, StudentRecord } from '../types'

export async function listStudents(): Promise<StudentRecord[]> {
  const db = requireDb()
  const snapshot = await getDocs(collection(db, 'students'))
  return snapshot.docs.map((item) => ({ ...(item.data() as Student), id: item.id }))
}

export async function findStudentForPreview(id: string): Promise<Student | null> {
  const students = collection(requireDb(), 'students')
  for (const field of ['validationId', 'code'] as const) {
    const snapshot = await getDocs(query(students, where(field, '==', id), limit(2)))
    if (snapshot.size > 1) throw new Error('Mais de uma carteirinha encontrada para esta prévia.')
    if (!snapshot.empty) return snapshot.docs[0].data() as Student
  }
  return null
}

export async function migrateCpfIndex() {
  const db = requireDb()
  const records = await listStudents()
  checkExistingCpfs(records)
  for (const student of records.filter((item) => !item.cpfKey)) {
    const cpf = normalizeCpf(student.cpf)
    await runTransaction(db, async (transaction) => {
      const studentRef = doc(db, 'students', student.id)
      const indexRef = doc(db, 'cpfIndex', cpf)
      const current = await transaction.get(studentRef)
      const index = await transaction.get(indexRef)
      if (current.data()?.cpfKey === cpf && index.data()?.email === student.id) return
      if (index.exists()) throw new Error('Este CPF já está associado a outro cadastro.')
      if (!current.exists() || current.data().cpfKey || normalizeCpf(current.data().cpf) !== cpf)
        throw new Error(
          'Um cadastro mudou durante a sincronização. Atualize a página e tente novamente.',
        )
      transaction.update(studentRef, { cpfKey: cpf })
      transaction.set(indexRef, { email: student.id })
    })
  }
}

export async function createStudent(values: NewStudent): Promise<void> {
  const db = requireDb()
  await runTransaction(db, async (transaction) => {
    const studentRef = doc(db, 'students', values.email)
    const cardRef = doc(db, 'cards', values.validationId)
    const cpfRef = doc(db, 'cpfIndex', values.cpfKey)
    const existingStudent = await transaction.get(studentRef)
    const existingCard = await transaction.get(cardRef)
    const existingCpf = await transaction.get(cpfRef)
    if (existingStudent.exists()) throw new Error('Já existe uma carteirinha para este e-mail.')
    if (existingCpf.exists()) throw new Error('Já existe uma carteirinha para este CPF.')
    if (existingCard.exists()) throw new Error('Não foi possível gerar o código. Tente novamente.')
    transaction.set(studentRef, values)
    transaction.set(cpfRef, { email: values.email })
    transaction.set(cardRef, {
      name: values.name,
      institution: values.institution,
      year: values.year,
      code: values.code,
    })
  })
}

export async function updateStudent(
  editing: Student,
  values: StudentInput,
  photoData: string,
): Promise<Student> {
  const db = requireDb()
  return runTransaction(db, async (transaction) => {
    const studentRef = doc(db, 'students', editing.email)
    const snapshot = await transaction.get(studentRef)
    if (!snapshot.exists()) throw new Error('Este cadastro não existe mais.')
    const current = snapshot.data() as Student
    if ((current.version || '') !== (editing.version || ''))
      throw new Error('Este cadastro foi alterado. Atualize a página antes de salvar.')
    if (!current.cpfKey) throw new Error('Sincronize os CPFs antes de editar.')
    const oldCpfRef = doc(db, 'cpfIndex', current.cpfKey)
    const newCpfRef = doc(db, 'cpfIndex', values.cpfKey)
    const cardRef = doc(db, 'cards', current.validationId || current.code)
    const oldIndex = await transaction.get(oldCpfRef)
    const newIndex = current.cpfKey === values.cpfKey ? oldIndex : await transaction.get(newCpfRef)
    const card = await transaction.get(cardRef)
    if (!oldIndex.exists() || oldIndex.data().email !== editing.email)
      throw new Error('Índice de CPF inconsistente. Atualize a página e verifique os cadastros.')
    if (current.cpfKey !== values.cpfKey && newIndex.exists())
      throw new Error('Já existe uma carteirinha para este CPF.')
    if (!card.exists()) throw new Error('O registro de validação não foi encontrado.')
    const updatedStudent = {
      ...current,
      ...values,
      email: editing.email,
      version: crypto.randomUUID(),
    }
    if (photoData) updatedStudent.photoData = photoData
    if (current.cpfKey !== values.cpfKey) {
      transaction.delete(oldCpfRef)
      transaction.set(newCpfRef, { email: editing.email })
    }
    transaction.set(studentRef, updatedStudent)
    transaction.update(cardRef, {
      name: values.name,
      institution: values.institution,
      year: values.year,
    })
    return updatedStudent
  })
}

export async function deleteStudentRecord(student: Student): Promise<void> {
  const db = requireDb()
  await runTransaction(db, async (transaction) => {
    const studentRef = doc(db, 'students', student.email)
    const snapshot = await transaction.get(studentRef)
    if (!snapshot.exists()) throw new Error('Este cadastro não existe mais.')
    const current = snapshot.data() as Student
    if ((current.version || '') !== (student.version || ''))
      throw new Error('Este cadastro foi alterado. Atualize a página antes de excluir.')
    if (!current.cpfKey) throw new Error('Sincronize os CPFs antes de excluir.')
    const cpfRef = doc(db, 'cpfIndex', current.cpfKey)
    const cardRef = doc(db, 'cards', current.validationId || current.code)
    const cpfIndex = await transaction.get(cpfRef)
    const card = await transaction.get(cardRef)
    if (!cpfIndex.exists() || cpfIndex.data().email !== student.email)
      throw new Error('Índice de CPF inconsistente. Verifique os cadastros.')
    transaction.delete(studentRef)
    transaction.delete(cpfRef)
    if (card.exists()) transaction.delete(cardRef)
  })
}
