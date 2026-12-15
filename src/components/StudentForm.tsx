import type { IndexState, Student } from '../types'
import type { StudentFormValues } from '../utils/studentSchema'
import { studentFields, useStudentForm } from '../hooks/useStudentForm'
import { Button, FormField, Input } from './ui'

interface Props {
  editing: Student | null
  saving: boolean
  indexState: IndexState
  onSubmit: (values: StudentFormValues, photoData: string) => Promise<boolean>
  onCancel: () => void
}

export default function StudentForm({ editing, saving, indexState, onSubmit, onCancel }: Props) {
  const { register, handleSubmit, errors, isSubmitting, photoKey, photoError, changePhoto } =
    useStudentForm(editing, onSubmit)
  const busy = saving || isSubmitting

  return (
    <>
      <h2 className="mt-6 text-xl font-bold">
        {editing ? 'Editar carteirinha' : 'Nova carteirinha'}
      </h2>
      <form onSubmit={handleSubmit} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
        {studentFields.map(([name, label, type]) => (
          <FormField
            key={name}
            label={label}
            error={errors[name]?.message}
            description={
              name === 'email' &&
              editing && (
                <span className="mt-1 block text-sm font-normal text-red-700">
                  O e-mail de acesso não pode ser alterado.
                </span>
              )
            }
          >
            {name === 'email' && editing ? (
              <>
                <Input
                  type={type}
                  value={editing.email}
                  disabled
                  className="disabled:cursor-not-allowed disabled:bg-gray-100"
                />
                <input type="hidden" {...register(name)} />
              </>
            ) : (
              <Input
                {...register(name)}
                type={type}
                aria-invalid={!!errors[name]}
                min={name === 'year' ? '2020' : undefined}
                max={name === 'year' ? '2100' : undefined}
              />
            )}
          </FormField>
        ))}
        <FormField
          label={editing ? 'Substituir foto (opcional)' : 'Foto (opcional)'}
          error={photoError}
          description={
            <span className="mt-1 block font-normal">
              {editing ? 'Deixe em branco para manter a foto atual. ' : ''}JPEG, PNG ou WebP; até 8
              MB.
            </span>
          }
        >
          {editing && (editing.photoData || editing.photoUrl) && (
            <img
              src={editing.photoData || editing.photoUrl}
              alt="Foto atual do estudante"
              className="mt-2 h-36 w-28 rounded object-cover"
            />
          )}
          <Input
            key={photoKey}
            onChange={(event) => changePhoto(event.target.files?.[0] ?? null)}
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-invalid={!!photoError}
          />
        </FormField>
        <Button type="submit" className="sm:col-span-2" disabled={busy || indexState !== 'ready'}>
          {busy ? 'Salvando...' : editing ? 'Salvar alterações' : 'Cadastrar estudante'}
        </Button>
        {editing && (
          <Button
            variant="link"
            className="sm:col-span-2 hover:cursor-pointer"
            disabled={busy}
            onClick={onCancel}
          >
            Cancelar edição
          </Button>
        )}
      </form>
    </>
  )
}
