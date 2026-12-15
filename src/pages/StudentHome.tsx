import { useQuery } from '@tanstack/react-query'
import { doc, getDoc } from 'firebase/firestore'
import { requireDb } from '../utils/firebase'
import useUser from '../hooks/useUser'
import Login from '../components/Login'
import Message from '../components/Message'
import LoadingSpinner from '../components/LoadingSpinner'
import RequestError from '../components/RequestError'
import SignOut from '../components/SignOut'
import StudentCard from './StudentCard'
import type { Student } from '../types'
import { CARD_CACHE_TIME, cardQueryKeys } from '../utils/queryClient'

export default function StudentHome() {
  const { loading, user } = useUser()
  const student = useQuery({
    queryKey: cardQueryKeys.student(user?.email ?? undefined, user?.uid),
    enabled: !!user?.email,
    staleTime: CARD_CACHE_TIME,
    gcTime: CARD_CACHE_TIME,
    queryFn: async () => {
      if (!user?.email) throw new Error('Conta sem e-mail.')
      const snapshot = await getDoc(doc(requireDb(), 'students', user.email.toLowerCase()))
      return snapshot.exists() ? snapshot.data() as Student : null
    },
  })
  if (loading) return <LoadingSpinner />
  if (!user) return <Login />
  if (student.isLoading) return <LoadingSpinner />
  if (student.isError || !user.email) return <RequestError message="Não foi possível carregar a carteirinha." onRetry={user.email ? () => { void student.refetch() } : undefined}><SignOut /></RequestError>
  if (!student.data) return <Message>Nenhuma carteirinha cadastrada para esta conta. Entre em contato com o administrador. <SignOut /></Message>
  return <StudentCard student={student.data} />
}
