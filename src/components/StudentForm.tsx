import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { studentSchema } from '../utils/studentSchema'
import { preparePhoto } from '../utils/photo'
import type { StudentFormValues } from '../utils/studentSchema'
import type { IndexState, Student } from '../types'
import { button, input } from './styles'

const fields = [
  ['email', 'E-mail Google', 'email'], ['name', 'Nome completo', 'text'],
  ['cpf', 'CPF', 'text'], ['cnh', 'CNH', 'text'], ['birthDate', 'Data de nascimento', 'date'],
  ['institution', 'Instituição de ensino', 'text'], ['course', 'Curso', 'text'],
  ['level', 'Nível de ensino', 'text'], ['enrollment', 'Matrícula', 'text'],
  ['year', 'Ano de validade', 'number'],
] satisfies Array<[keyof StudentFormValues, string, string]>

interface Props {
  editing: Student | null
  saving: boolean
  indexState: IndexState
  onSubmit: (values: StudentFormValues, photoData: string) => Promise<boolean>
  onCancel: () => void
}

export default function StudentForm({ editing, saving, indexState, onSubmit, onCancel }: Props) {
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoKey, setPhotoKey] = useState(0)
  const [photoError, setPhotoError] = useState('')
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: Object.fromEntries(fields.map(([name]) => [name, editing?.[name] ?? ''])) as StudentFormValues,
  })
  async function submit(values: StudentFormValues) {
    setPhotoError('')
    let photoData: string
    try {
      photoData = await preparePhoto(photo)
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : 'Não foi possível processar a foto.')
      return
    }
    const success = await onSubmit(values, photoData)
    if (success && !editing) {
      reset()
      setPhoto(null)
      setPhotoKey((key) => key + 1)
    }
  }
  return <>
    <h2 className="mt-6 text-xl font-bold">{editing ? 'Editar carteirinha' : 'Nova carteirinha'}</h2>
    <form onSubmit={handleSubmit(submit)} noValidate className="mt-4 grid gap-4 sm:grid-cols-2">
      {fields.map(([name, label, type]) => <label key={name} className="text-sm font-semibold">{label}{name === 'email' && editing ? <><input type={type} value={editing.email} disabled className={`${input} disabled:cursor-not-allowed disabled:bg-gray-100`} /><input type="hidden" {...register(name)} /></> : <input {...register(name)} type={type} className={input} aria-invalid={!!errors[name]} min={name === 'year' ? '2020' : undefined} max={name === 'year' ? '2100' : undefined} />}{errors[name] && <span role="alert" className="mt-1 block text-sm font-normal text-red-700">{errors[name]?.message}</span>}{name === 'email' && editing && <span className="mt-1 block text-sm font-normal text-red-700">O e-mail de acesso não pode ser alterado.</span>}</label>)}
      <label className="text-sm font-semibold">{editing ? 'Substituir foto (opcional)' : 'Foto (opcional)'}{editing && (editing.photoData || editing.photoUrl) && <img src={editing.photoData || editing.photoUrl} alt="Foto atual do estudante" className="mt-2 h-36 w-28 rounded object-cover" />}<input key={photoKey} onChange={(event) => { setPhoto(event.target.files?.[0] ?? null); setPhotoError('') }} name="photo" type="file" accept="image/jpeg,image/png,image/webp" aria-invalid={!!photoError} className={input} />{photoError && <span role="alert" className="mt-1 block text-sm font-normal text-red-700">{photoError}</span>}<span className="mt-1 block font-normal">{editing ? 'Deixe em branco para manter a foto atual. ' : ''}JPEG, PNG ou WebP; até 8 MB.</span></label>
      <button className={`${button} sm:col-span-2`} disabled={saving || isSubmitting || indexState !== 'ready'}>{saving || isSubmitting ? 'Salvando...' : editing ? 'Salvar alterações' : 'Cadastrar estudante'}</button>
      {editing && <button type="button" className="underline sm:col-span-2 hover:cursor-pointer" disabled={saving || isSubmitting} onClick={onCancel}>Cancelar edição</button>}
    </form>
  </>
}
