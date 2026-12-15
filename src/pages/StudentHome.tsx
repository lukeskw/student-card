import useUser from '../hooks/useUser'
import Login from '../components/Login'
import Message from '../components/Message'
import LoadingSpinner from '../components/LoadingSpinner'
import RequestError from '../components/RequestError'
import SignOut from '../components/SignOut'
import StudentCard from './StudentCard'
import { useStudentCard } from '../hooks/useStudentCard'

export default function StudentHome() {
  const { loading, user } = useUser()
  const student = useStudentCard(user)
  if (loading) return <LoadingSpinner />
  if (!user) return <Login />
  if (student.isLoading) return <LoadingSpinner />
  if (student.isError || !user.email)
    return (
      <RequestError
        message="Não foi possível carregar a carteirinha."
        onRetry={
          user.email
            ? () => {
                void student.refetch()
              }
            : undefined
        }
      >
        <SignOut />
      </RequestError>
    )
  if (!student.data)
    return (
      <Message>
        Nenhuma carteirinha cadastrada para esta conta. Entre em contato com o administrador.{' '}
        <SignOut />
      </Message>
    )
  return <StudentCard student={student.data} />
}
