import { useQuery } from '@tanstack/react-query'
import { doc, getDocFromServer } from 'firebase/firestore'
import { useParams } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'
import Login from '../components/Login'
import Message from '../components/Message'
import RequestError from '../components/RequestError'
import SignOut from '../components/SignOut'
import useUser from '../hooks/useUser'
import { findStudentForPreview } from '../services/students'
import { db } from '../utils/firebase'
import { hasAdminRole } from '../utils/roles'
import StudentCard from './StudentCard'

export default function StudentPreview() {
  const { id } = useParams()
  const { loading, user } = useUser()
  const admin = useQuery({
    queryKey: ['admin', user?.uid],
    enabled: !!user && !!db,
    staleTime: 0,
    retry: false,
    queryFn: async () => {
      if (!user || !db) return false
      const snapshot = await getDocFromServer(doc(db, 'admins', user.uid))
      return snapshot.exists() && hasAdminRole(snapshot.data())
    },
  })
  const student = useQuery({
    queryKey: ['student-preview', id, user?.uid],
    enabled: !!id && !!user && admin.data === true && !admin.isFetching,
    staleTime: 0,
    refetchOnMount: 'always',
    queryFn: () => {
      if (!id) throw new Error('Identificador inválido.')
      return findStudentForPreview(id)
    },
  })

  if (loading) return <LoadingSpinner />
  if (!user) return <Login admin />
  if (admin.isLoading || admin.isFetching) return <LoadingSpinner />
  if (admin.isError) return <RequestError message="Não foi possível verificar o acesso." onRetry={() => { void admin.refetch() }}><SignOut /></RequestError>
  if (!admin.data) return <Message>Acesso restrito a administradores. <SignOut /></Message>
  if (!id) return <Message>Carteirinha não encontrada.</Message>
  if (student.isLoading || student.isFetching) return <LoadingSpinner />
  if (student.isError) return <RequestError message="Não foi possível carregar a prévia." onRetry={() => { void student.refetch() }} />
  if (!student.data) return <Message>Carteirinha não encontrada.</Message>
  return <StudentCard student={student.data} preview />
}
