import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { collection, doc, getDoc, getDocs, runTransaction } from 'firebase/firestore'
import { QRCodeSVG } from 'qrcode.react'
import { auth, configured, db, signIn } from './firebase'
import { makeCode } from './code'
import { checkExistingCpfs, normalizeCpf } from './identity'
import { preparePhoto } from './photo'

const shell = 'min-h-screen bg-[rgb(47,5,73)] px-4 py-10 text-white'
const box = 'mx-auto w-full max-w-xl rounded-lg bg-white p-6 text-gray-900 shadow-lg'
const button = 'rounded bg-purple-800 px-5 py-3 font-bold text-white hover:bg-purple-900 disabled:opacity-50'
const input = 'mt-1 w-full rounded border border-gray-300 p-2 text-gray-900'
const fields = [
  ['email', 'E-mail Google', 'email'], ['name', 'Nome completo', 'text'],
  ['cpf', 'CPF', 'text'], ['cnh', 'CNH', 'text'], ['birthDate', 'Data de nascimento', 'date'],
  ['institution', 'Instituição de ensino', 'text'], ['course', 'Curso', 'text'],
  ['level', 'Nível de ensino', 'text'], ['enrollment', 'Matrícula', 'text'],
  ['year', 'Ano de validade', 'number'],
]

function useUser() {
  const [state, setState] = useState({ loading: configured, user: null })
  useEffect(() => {
    if (!auth) return undefined
    return onAuthStateChanged(auth, (user) => setState({ loading: false, user }))
  }, [])
  return state
}

function Login({ admin = false }) {
  const [error, setError] = useState('')
  async function login() {
    setError('')
    try { await signIn() } catch { setError('Não foi possível entrar com Google. Tente novamente.') }
  }
  return <main className={shell}><div className={box}>
    <h1 className="text-2xl font-bold">{admin ? 'Acesso do administrador' : 'Acesse sua carteirinha'}</h1>
    <p className="my-4">Entre com a conta Google cadastrada.</p>
    {!configured ? <p role="alert">O aplicativo ainda precisa ser configurado pelo administrador.</p> : <button className={button} onClick={login}>Entrar com Google</button>}
    {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
  </div></main>
}

function SignOut() { return <button className="underline" onClick={() => signOut(auth)}>Sair</button> }
function Message({ children }) { return <main className={shell}><div className={box}>{children}</div></main> }

function StudentHome() {
  const { loading, user } = useUser()
  const [state, setState] = useState({ loading: true, student: null, error: false })
  useEffect(() => {
    if (!user?.email) return undefined
    let active = true
    getDoc(doc(db, 'students', user.email.toLowerCase())).then((snapshot) => {
      if (active) setState({ loading: false, student: snapshot.exists() ? snapshot.data() : null, error: false, uid: user.uid })
    }).catch(() => { if (active) setState({ loading: false, student: null, error: true, uid: user.uid }) })
    return () => { active = false }
  }, [user])
  if (loading) return <Message>Carregando...</Message>
  if (!user) return <Login />
  if (state.loading || state.uid !== user.uid) return <Message>Carregando sua carteirinha...</Message>
  if (state.error) return <Message>Não foi possível carregar a carteirinha. <SignOut /></Message>
  if (!state.student) return <Message>Nenhuma carteirinha cadastrada para esta conta. Entre em contato com o administrador. <SignOut /></Message>
  return <StudentCard student={state.student} />
}

function StudentCard({ student: s }) {
  const validationUrl = `${window.location.origin}/validation/${encodeURIComponent(s.validationId || s.code)}`
  return <main className={`${shell} flex flex-col items-center`}>
    <div className="mb-6 self-end"><SignOut /></div>
    <img src="/clube-do-estudante-hd.png" alt="Clube do Estudante" className="mb-10 w-48 mix-blend-lighten contrast-150" />
    <div className="mb-10 flex w-full max-w-[600px] flex-col gap-3 overflow-hidden rounded-sm bg-[rgb(0,167,181)] px-8 py-6" style={{ backgroundImage: 'url(/card-waves.svg)' }}>
      <div className="flex items-center justify-between"><div className="flex items-center gap-1"><p className="text-2xl font-black">SNE</p><p className="text-[9px] leading-tight">Sociedade<br />Nacional dos<br />Estudantes</p></div><img src="/clube_do_estudante_white_logo.png" alt="Clube do Estudante" className="w-28" /></div>
      <div className="flex items-center gap-5 sm:gap-12">
        {(s.photoData || s.photoUrl) && <img src={s.photoData || s.photoUrl} alt="Foto do estudante" className="h-36 w-28 shrink-0 rounded object-cover" />}
        <div className="min-w-0 text-xs leading-snug"><p className="text-sm font-semibold">{s.name}</p><p>CPF: {s.cpf}</p><p>CNH: {s.cnh}</p><p>DATA NASC.: {s.birthDate}</p><p>{s.institution}</p><p>{s.course}</p><p>{s.level}</p><p>MATRÍCULA: {s.enrollment}</p><p className="mt-2 font-semibold">CÓD. USO</p><p className="break-all">{s.code}</p><p className="mt-2 text-3xl font-bold">{s.year}</p></div>
      </div>
    </div>
    <h2 className="mb-4 text-2xl">QRCode de validação:</h2><div className="rounded-2xl bg-[rgb(30,20,45)] p-6"><QRCodeSVG value={validationUrl} size={288} marginSize={0} title="Código de validação" /></div>
  </main>
}

function Admin() {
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
    getDoc(doc(db, 'admins', user.uid)).then(async (snapshot) => {
      if (!active) return
      if (!snapshot.exists()) { setAdmin({ uid: user.uid, allowed: false }); return }
      setAdmin({ uid: user.uid, allowed: true })
      const list = await getDocs(collection(db, 'students'))
      if (active) {
        const entries = list.docs.map((item) => item.data())
        setStudents(entries)
        setIndexState(entries.some((student) => !student.cpfKey) ? 'migration' : 'ready')
      }
    }).catch(() => { if (active) { setAdmin({ uid: user.uid, allowed: false }); setMessage('Não foi possível verificar o acesso.') } })
    return () => { active = false }
  }, [user])
  async function migrateIndex() {
    setSaving(true); setMessage('')
    try {
      const list = await getDocs(collection(db, 'students'))
      const records = list.docs.map((item) => ({ id: item.id, ...item.data() }))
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
          if (!current.exists() || current.data().cpfKey) throw new Error('Um cadastro mudou durante a sincronização. Atualize a página e tente novamente.')
          transaction.update(studentRef, { cpfKey: cpf })
          transaction.set(indexRef, { email: student.id })
        })
      }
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
        const updated = await runTransaction(db, async (transaction) => {
          const studentRef = doc(db, 'students', editing.email)
          const snapshot = await transaction.get(studentRef)
          if (!snapshot.exists()) throw new Error('Este cadastro não existe mais.')
          const current = snapshot.data()
          if ((current.version || '') !== (editing.version || '')) throw new Error('Este cadastro foi alterado. Atualize a página antes de salvar.')
          if (!current.cpfKey) throw new Error('Sincronize os CPFs antes de editar.')
          const oldCpfRef = doc(db, 'cpfIndex', current.cpfKey)
          const newCpfRef = doc(db, 'cpfIndex', values.cpfKey)
          const cardRef = doc(db, 'cards', current.validationId || current.code)
          const oldIndex = await transaction.get(oldCpfRef)
          const newIndex = current.cpfKey === values.cpfKey ? oldIndex : await transaction.get(newCpfRef)
          const card = await transaction.get(cardRef)
          if (!oldIndex.exists() || oldIndex.data().email !== editing.email) throw new Error('Índice de CPF inconsistente. Atualize a página e verifique os cadastros.')
          if (current.cpfKey !== values.cpfKey && newIndex.exists()) throw new Error('Já existe uma carteirinha para este CPF.')
          if (!card.exists()) throw new Error('O registro de validação não foi encontrado.')
          const updatedStudent = { ...current, ...values, email: editing.email, version: crypto.randomUUID() }
          if (photoData) updatedStudent.photoData = photoData
          if (current.cpfKey !== values.cpfKey) {
            transaction.delete(oldCpfRef)
            transaction.set(newCpfRef, { email: editing.email })
          }
          transaction.set(studentRef, updatedStudent)
          transaction.update(cardRef, { name: values.name, institution: values.institution, year: values.year })
          return updatedStudent
        })
        setStudents((current) => current.map((student) => student.email === editing.email ? updated : student))
        setEditing(null); setMessage('Carteirinha atualizada com sucesso.')
        return
      }
      values.code = makeCode()
      values.validationId = crypto.randomUUID()
      values.version = crypto.randomUUID()
      values.photoData = photoData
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
        transaction.set(cardRef, { name: values.name, institution: values.institution, year: values.year, code: values.code })
      })
      setStudents((current) => [...current, values]); form.reset(); setMessage('Carteirinha cadastrada com sucesso.')
    } catch (error) { setMessage(error.message || 'Não foi possível salvar. Tente novamente.') }
    finally { setSaving(false) }
  }
  async function deleteStudent(student) {
    if (!window.confirm(`Excluir a carteirinha de ${student.name}? Esta ação não pode ser desfeita.`)) return
    setSaving(true); setMessage('')
    try {
      await runTransaction(db, async (transaction) => {
        const studentRef = doc(db, 'students', student.email)
        const snapshot = await transaction.get(studentRef)
        if (!snapshot.exists()) throw new Error('Este cadastro não existe mais.')
        const current = snapshot.data()
        if ((current.version || '') !== (student.version || '')) throw new Error('Este cadastro foi alterado. Atualize a página antes de excluir.')
        if (!current.cpfKey) throw new Error('Sincronize os CPFs antes de excluir.')
        const cpfRef = doc(db, 'cpfIndex', current.cpfKey)
        const cardRef = doc(db, 'cards', current.validationId || current.code)
        const cpfIndex = await transaction.get(cpfRef)
        const card = await transaction.get(cardRef)
        if (!cpfIndex.exists() || cpfIndex.data().email !== student.email) throw new Error('Índice de CPF inconsistente. Verifique os cadastros.')
        transaction.delete(studentRef)
        transaction.delete(cpfRef)
        if (card.exists()) transaction.delete(cardRef)
      })
      setStudents((current) => current.filter((item) => item.email !== student.email))
      if (editing?.email === student.email) setEditing(null)
      setMessage('Carteirinha excluída com sucesso.')
    } catch (error) { setMessage(error.message || 'Não foi possível excluir o cadastro.') }
    finally { setSaving(false) }
  }
  if (loading) return <Message>Carregando...</Message>
  if (!user) return <Login admin />
  if (admin?.uid !== user.uid) return <Message>Verificando acesso...</Message>
  if (!admin.allowed) return <Message>Acesso restrito a administradores. {message} <SignOut /></Message>
  return <main className={shell}><div className={box}>
    <div className="flex justify-between gap-4"><h1 className="text-2xl font-bold">Administração</h1><SignOut /></div>
    {indexState === 'migration' && <div className="mt-4 rounded bg-yellow-100 p-4"><p>Os cadastros existentes precisam ser sincronizados antes de adicionar novos estudantes.</p><button type="button" className={`${button} mt-3`} disabled={saving} onClick={migrateIndex}>Sincronizar CPFs</button></div>}
    <h2 className="mt-6 text-xl font-bold">{editing ? 'Editar carteirinha' : 'Nova carteirinha'}</h2>
    <form key={editing?.email || 'new'} onSubmit={saveStudent} className="mt-4 grid gap-4 sm:grid-cols-2">
      {fields.map(([name, label, type]) => <label key={name} className="text-sm font-semibold">{label}<input name={name} type={type} className={input} defaultValue={editing?.[name] || ''} readOnly={name === 'email' && !!editing} required={name !== 'cnh'} min={name === 'year' ? '2020' : undefined} max={name === 'year' ? '2100' : undefined} />{name === 'email' && editing && <span className="mt-1 block font-normal">O e-mail de acesso não pode ser alterado.</span>}</label>)}
      <label className="text-sm font-semibold">{editing ? 'Substituir foto (opcional)' : 'Foto (opcional)'}{editing && (editing.photoData || editing.photoUrl) && <img src={editing.photoData || editing.photoUrl} alt="Foto atual do estudante" className="mt-2 h-36 w-28 rounded object-cover" />}<input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={input} /><span className="mt-1 block font-normal">{editing ? 'Deixe em branco para manter a foto atual. ' : ''}JPEG, PNG ou WebP; até 8 MB.</span></label>
      <button className={`${button} sm:col-span-2`} disabled={saving || indexState !== 'ready'}>{saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Cadastrar estudante'}</button>
      {editing && <button type="button" className="underline sm:col-span-2" disabled={saving} onClick={() => { setEditing(null); setMessage('') }}>Cancelar edição</button>}
    </form>
    {message && <p role="status" className="mt-4">{message}</p>}
    <h2 className="mt-8 text-xl font-bold">Estudantes cadastrados</h2>
    <ul className="mt-3 divide-y">{students.map((s) => <li className="flex items-center justify-between gap-4 py-2" key={s.email}><div className="min-w-0"><strong>{s.name}</strong><br /><span className="break-all text-sm">{s.email} · {s.code}</span></div><div className="flex shrink-0"><button type="button" disabled={saving || indexState !== 'ready'} aria-label={`Editar ${s.name}`} title="Editar" className="rounded p-2 text-purple-800 hover:bg-purple-100 disabled:opacity-50" onClick={() => { setEditing(s); setMessage(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg></button><button type="button" disabled={saving || indexState !== 'ready'} aria-label={`Excluir ${s.name}`} title="Excluir" className="rounded p-2 text-red-700 hover:bg-red-100 disabled:opacity-50" onClick={() => deleteStudent(s)}><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6"/></svg></button></div></li>)}</ul>
  </div></main>
}

function Validation() {
  const { code } = useParams()
  const navigate = useNavigate()
  const timer = useRef(null)
  const [waiting, setWaiting] = useState(false)
  const [state, setState] = useState({ loading: true, card: null, error: false })
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!db) return undefined
    let active = true
    getDoc(doc(db, 'cards', code)).then((snapshot) => { if (active) setState({ loading: false, card: snapshot.exists() ? snapshot.data() : null, error: false }) }).catch(() => { if (active) setState({ loading: false, card: null, error: true }) })
    return () => { active = false }
  }, [code])
  if (!configured) return <Message>O aplicativo ainda não está configurado.</Message>
  if (state.loading) return <Message>Consultando...</Message>
  if (state.error) return <Message>Não foi possível consultar esta carteirinha.</Message>
  if (!state.card) return <Message>Carteirinha não encontrada.</Message>
  const { card } = state
  return <main className="min-h-screen flex items-center justify-center px-4 bg-[rgb(47,5,73)]">
    <div className="w-full max-w-[600px] bg-[rgb(102,187,106)] text-white px-8 py-12 rounded-lg shadow-md">
      <div className="size-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
        <svg viewBox="0 0 24 24" width="64" height="64" fill="none" aria-hidden="true"><path d="M5 13l4 4L19 7" stroke="rgb(102,187,106)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <h1 className="text-center text-2xl mb-4">Carteirinha encontrada!</h1>
      <div className="text-left leading-relaxed mb-6">
        <p><strong>Nome:</strong> {card.name}</p>
        <p><strong>Instituição de ensino:</strong> {card.institution}</p>
        <p><strong>Código de uso:</strong> {card.code}</p>
      </div>
      <button type="button" disabled={waiting} onClick={() => {
        setWaiting(true)
        timer.current = setTimeout(() => navigate('/server-error'), 3000 + Math.random() * 2000)
      }} className="block text-center w-full py-3.5 bg-[rgb(123,0,130)] text-white font-bold text-sm tracking-wider rounded cursor-pointer border-none font-[Nunito] disabled:opacity-60">
        {waiting ? 'AGUARDE...' : 'BAIXAR CERTIFICADO DE ATRIBUTOS'}
      </button>
    </div>
  </main>
}

export default function App() {
  return <BrowserRouter><Routes><Route path="/" element={<StudentHome />} /><Route path="/admin" element={<Admin />} /><Route path="/validation/:code" element={<Validation />} /><Route path="/server-error" element={<main className="min-h-screen flex flex-col items-center justify-center px-4 bg-white text-gray-800 text-center"><h1 className="text-5xl font-bold mb-4">500</h1><p className="text-xl">Erro interno do servidor</p><p className="mt-2">Ocorreu um problema no servidor. Tente novamente mais tarde.</p></main>} /><Route path="*" element={<Message>Página não encontrada.</Message>} /></Routes></BrowserRouter>
}
