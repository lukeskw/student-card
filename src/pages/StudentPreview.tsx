import { useParams } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'
import Login from '../components/Login'
import Message from '../components/Message'
import RequestError from '../components/RequestError'
import SignOut from '../components/SignOut'
import useUser from '../hooks/useUser'
import { useAdminAccess } from '../hooks/useAdminAccess'
import { useStudentPreview } from '../hooks/useStudentPreview'
import StudentCard from './StudentCard'

export default function StudentPreview() {
  const { id } = useParams()
  const { loading, user } = useUser()
  const admin = useAdminAccess(user)
  const student = useStudentPreview(id, user, admin.data === true && !admin.isFetching)

  if (loading) return <LoadingSpinner />
  if (!user) return <Login admin />
  if (admin.isLoading || admin.isFetching) return <LoadingSpinner />
  if (admin.isError)
    return (
      <RequestError
        message="Não foi possível verificar o acesso."
        onRetry={() => {
          void admin.refetch()
        }}
      >
        <SignOut />
      </RequestError>
    )
  if (!admin.data)
    return (
      <Message>
        Acesso restrito a administradores. <SignOut />
      </Message>
    )
  if (!id) return <Message>Carteirinha não encontrada.</Message>
  if (student.isLoading || student.isFetching) return <LoadingSpinner />
  if (student.isError)
    return (
      <RequestError
        message="Não foi possível carregar a prévia."
        onRetry={() => {
          void student.refetch()
        }}
      />
    )
  if (!student.data) return <Message>Carteirinha não encontrada.</Message>
  return <StudentCard student={student.data} preview />
}
