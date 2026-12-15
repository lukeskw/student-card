import useAdmin from '../hooks/useAdmin'
import Login from '../components/Login'
import Message from '../components/Message'
import LoadingSpinner from '../components/LoadingSpinner'
import RequestError from '../components/RequestError'
import SignOut from '../components/SignOut'
import { Button, PageShell, Panel } from '../components/ui'
import StudentForm from '../components/StudentForm'
import StudentList from '../components/StudentList'

export default function Admin() {
  const {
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
    cancelEdit,
  } = useAdmin()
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
  if (studentsQuery.isLoading) return <LoadingSpinner />
  if (studentsQuery.isError)
    return (
      <RequestError
        message="Não foi possível carregar os estudantes."
        onRetry={() => {
          void studentsQuery.refetch()
        }}
      >
        <SignOut />
      </RequestError>
    )
  return (
    <PageShell>
      <Panel>
        <div className="flex justify-between gap-4">
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <SignOut />
        </div>
        {indexState === 'syncing' && (
          <p role="status" className="mt-4">
            Sincronizando CPFs...
          </p>
        )}
        {indexState === 'migration' && (
          <div className="mt-4 rounded bg-yellow-100 p-4">
            <p>
              Os cadastros existentes precisam ser sincronizados antes de adicionar novos
              estudantes.
            </p>
            <Button className="mt-3" disabled={saving} onClick={() => migration.mutate()}>
              Sincronizar CPFs
            </Button>
          </div>
        )}
        <StudentForm
          key={editing?.email || 'new'}
          editing={editing}
          saving={saving}
          indexState={indexState}
          onSubmit={saveStudent}
          onCancel={cancelEdit}
        />
        <StudentList
          students={studentsQuery.data ?? []}
          saving={saving}
          indexState={indexState}
          onEdit={editStudent}
          onDelete={deleteStudent}
        />
      </Panel>
    </PageShell>
  )
}
