import { useEffect, useState } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'
import useUser from '../hooks/useUser'
import Login from '../components/Login'
import Message from '../components/Message'
import LoadingSpinner from '../components/LoadingSpinner'
import SignOut from '../components/SignOut'
import StudentCard from './StudentCard'

export default function StudentHome() {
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
  if (loading) return <LoadingSpinner />
  if (!user) return <Login />
  if (state.loading || state.uid !== user.uid) return <LoadingSpinner />
  if (state.error) return <Message>Não foi possível carregar a carteirinha. <SignOut /></Message>
  if (!state.student) return <Message>Nenhuma carteirinha cadastrada para esta conta. Entre em contato com o administrador. <SignOut /></Message>
  return <StudentCard student={state.student} />
}

