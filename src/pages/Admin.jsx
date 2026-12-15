import { useEffect, useState } from 'react'
import { doc, getDocFromServer } from 'firebase/firestore'
import { db } from '../firebase'
import { makeCode } from '../code'
import { normalizeCpf } from '../identity'
import { hasAdminRole } from '../roles'
import { listStudents, migrateCpfIndex, createStudent, updateStudent, deleteStudentRecord } from '../services/students'
import { preparePhoto } from '../photo'
import useUser from '../hooks/useUser'
import Login from '../components/Login'
import Message from '../components/Message'
import LoadingSpinner from '../components/LoadingSpinner'
import SignOut from '../components/SignOut'
import { shell, box, button } from '../components/styles'
import StudentForm from '../components/StudentForm'
import StudentList from '../components/StudentList'

export default function Admin() {
  const { loading, user } = useUser()
  const [admin, setAdmin] = useState(null)
  const [students, setStudents] = useState([])
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [indexState, setIndexState] = useState('loading')
  const [editing, setEditing] = useState(null)
  useEffect(() => {
    if (!user) return undefined
    let active = true
    getDocFromServer(doc(db, 'admins', user.uid)).then(async (snapshot) => {
      if (!active) return
      if (!snapshot.exists() || !hasAdminRole(snapshot.data())) { setAdmin({ uid: user.uid, allowed: false }); return }
      setAdmin({ uid: user.uid, allowed: true })
      const entries = await listStudents()
      if (active) {
        setStudents(entries)
        setIndexState(entries.some((student) => !student.cpfKey) ? 'migration' : 'ready')
      }
    }).catch(() => { if (active) { setAdmin({ uid: user.uid, allowed: false }); setMessage('Não foi possível verificar o acesso.') } })
    return () => { active = false }
  }, [user])
  async function migrateIndex() {
    setSaving(true); setMessage('')
    try {
      await migrateCpfIndex()
      setIndexState('ready'); setMessage('Índice de CPFs sincronizado.')
    } catch (error) { setMessage(error.message || 'Não foi possível sincronizar os CPFs.') }
    finally { setSaving(false) }
  }
  async function saveStudent(event) {
    event.preventDefault(); setSaving(true); setMessage('')
    const form = event.currentTarget
    const formData = new FormData(form)
    const photo = formData.get('photo')
    formData.delete('photo')
    const values = Object.fromEntries(formData.entries())
    values.email = values.email.trim().toLowerCase()
    values.cpfKey = normalizeCpf(values.cpf)
    if (values.cpfKey.length !== 11) {
      setMessage('Informe um CPF com 11 dígitos.'); setSaving(false); return
    }
    values.cpf = values.cpfKey
    try {
      const photoData = await preparePhoto(photo)
      if (editing) {
        const updated = await updateStudent(editing, values, photoData)
        setStudents((current) => current.map((student) => student.email === editing.email ? updated : student))
        setEditing(null); setMessage('Carteirinha atualizada com sucesso.')
        return
      }
      values.code = makeCode()
      values.validationId = crypto.randomUUID()
      values.version = crypto.randomUUID()
      values.photoData = photoData
      await createStudent(values)
      setStudents((current) => [...current, values]); form.reset(); setMessage('Carteirinha cadastrada com sucesso.')
    } catch (error) { setMessage(error.message || 'Não foi possível salvar. Tente novamente.') }
    finally { setSaving(false) }
  }
  async function deleteStudent(student) {
    if (!window.confirm(`Excluir a carteirinha de ${student.name}? Esta ação não pode ser desfeita.`)) return
    setSaving(true); setMessage('')
    try {
      await deleteStudentRecord(student)
      setStudents((current) => current.filter((item) => item.email !== student.email))
      if (editing?.email === student.email) setEditing(null)
      setMessage('Carteirinha excluída com sucesso.')
    } catch (error) { setMessage(error.message || 'Não foi possível excluir o cadastro.') }
    finally { setSaving(false) }
  }
  if (loading) return <LoadingSpinner />
  if (!user) return <Login admin />
  if (admin?.uid !== user.uid) return <LoadingSpinner />
  if (!admin.allowed) return <Message>Acesso restrito a administradores. {message} <SignOut /></Message>
  return <main className={shell}><div className={box}>
    <div className="flex justify-between gap-4"><h1 className="text-2xl font-bold">Administração</h1><SignOut /></div>
    {indexState === 'migration' && <div className="mt-4 rounded bg-yellow-100 p-4"><p>Os cadastros existentes precisam ser sincronizados antes de adicionar novos estudantes.</p><button type="button" className={`${button} mt-3`} disabled={saving} onClick={migrateIndex}>Sincronizar CPFs</button></div>}
    <StudentForm editing={editing} saving={saving} indexState={indexState} onSubmit={saveStudent} onCancel={() => { setEditing(null); setMessage('') }} />
    {message && <p role="status" className="mt-4">{message}</p>}
    <StudentList students={students} saving={saving} indexState={indexState} onEdit={(student) => { setEditing(student); setMessage(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }} onDelete={deleteStudent} />
  </div></main>
}

