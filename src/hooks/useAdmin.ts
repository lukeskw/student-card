import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { auth } from '../utils/firebase'
import { makeCode } from '../utils/code'
import { normalizeCpf } from '../utils/identity'
import {
  listStudents,
  migrateCpfIndex,
  createStudent,
  updateStudent,
  deleteStudentRecord,
} from '../services/students'
import useUser from './useUser'
import { useAdminAccess } from './useAdminAccess'
import type { StudentFormValues } from '../utils/studentSchema'
import type { IndexState, NewStudent, Student, StudentInput, StudentRecord } from '../types'
import { invalidateCardQueries } from '../utils/queryClient'

export default function useAdmin() {
  const { loading, user } = useUser()
  const queryClient = useQueryClient()
  const autoMigrationUid = useRef<string | null>(null)
  const [editing, setEditing] = useState<Student | null>(null)
  const studentsKey = ['students', user?.uid] as const
  const admin = useAdminAccess(user)
  const studentsQuery = useQuery({
    queryKey: studentsKey,
    enabled: !!user && admin.data === true && !admin.isFetching,
    queryFn: listStudents,
  })
  const migration = useMutation({
    mutationFn: async () => {
      await migrateCpfIndex()
      const migrated = await listStudents()
      if (migrated.some((student) => !student.cpfKey))
        throw new Error('Há cadastros novos para sincronizar. Tente novamente.')
      return migrated
    },
    onSuccess: (migrated) => {
      if (auth?.currentUser?.uid === user?.uid) queryClient.setQueryData(studentsKey, migrated)
    },
    onError: (error) =>
      toast.error(error instanceof Error ? error.message : 'Não foi possível sincronizar os CPFs.'),
  })
  const { mutate: runMigration } = migration
  useEffect(() => {
    if (
      !user ||
      admin.data !== true ||
      admin.isFetching ||
      !studentsQuery.data ||
      !studentsQuery.data.some((student) => !student.cpfKey) ||
      autoMigrationUid.current === user.uid
    )
      return
    autoMigrationUid.current = user.uid
    runMigration()
  }, [user, admin.data, admin.isFetching, studentsQuery.data, runMigration])

  const saveMutation = useMutation({
    mutationFn: async ({
      fields,
      photoData,
      current,
    }: {
      fields: StudentFormValues
      photoData: string
      current: Student | null
    }) => {
      const cpfKey = normalizeCpf(fields.cpf)
      const values: StudentInput = { ...fields, cpf: cpfKey, cpfKey }
      if (current) return updateStudent(current, values, photoData)
      const newStudent: NewStudent = {
        ...values,
        code: makeCode(),
        validationId: crypto.randomUUID(),
        version: crypto.randomUUID(),
        photoData,
      }
      await createStudent(newStudent)
      return newStudent
    },
  })
  const deleteMutation = useMutation({ mutationFn: deleteStudentRecord })
  const saving = migration.isPending || saveMutation.isPending || deleteMutation.isPending
  const indexState: IndexState = !studentsQuery.data
    ? 'loading'
    : migration.isPending
      ? 'syncing'
      : studentsQuery.data.some((student) => !student.cpfKey)
        ? 'migration'
        : 'ready'

  async function saveStudent(fields: StudentFormValues, photoData: string): Promise<boolean> {
    const originalUser = user?.uid
    const previous = editing
    try {
      const updated = await saveMutation.mutateAsync({ fields, photoData, current: previous })
      if (!originalUser || auth?.currentUser?.uid !== originalUser) return false
      queryClient.setQueryData<StudentRecord[]>(studentsKey, (current) =>
        previous
          ? (current ?? []).map((student) =>
              student.email === previous.email ? { ...updated, id: student.id } : student,
            )
          : [...(current ?? []), { ...updated, id: updated.email }],
      )
      void invalidateCardQueries(queryClient, updated)
      setEditing(null)
      toast.success(
        previous ? 'Carteirinha atualizada com sucesso.' : 'Carteirinha cadastrada com sucesso.',
      )
      return true
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Não foi possível salvar. Tente novamente.',
      )
      return false
    }
  }
  async function deleteStudent(student: Student) {
    if (
      !window.confirm(`Excluir a carteirinha de ${student.name}? Esta ação não pode ser desfeita.`)
    )
      return
    const originalUser = user?.uid
    try {
      await deleteMutation.mutateAsync(student)
      if (!originalUser || auth?.currentUser?.uid !== originalUser) return
      queryClient.setQueryData<StudentRecord[]>(studentsKey, (current) =>
        (current ?? []).filter((item) => item.email !== student.email),
      )
      void invalidateCardQueries(queryClient, student)
      if (editing?.email === student.email) setEditing(null)
      toast.success('Carteirinha excluída com sucesso.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Não foi possível excluir o cadastro.')
    }
  }
  function editStudent(student: Student) {
    setEditing(student)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return {
    loading,
    user,
    admin,
    studentsQuery,
    migration,
    editing,
    saving,
    indexState,
    saveStudent,
    deleteStudent,
    editStudent,
    cancelEdit: () => setEditing(null),
  }
}
