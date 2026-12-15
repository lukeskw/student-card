import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { studentSchema } from '../utils/studentSchema'
import { preparePhoto } from '../utils/photo'
import type { StudentFormValues } from '../utils/studentSchema'
import type { Student } from '../types'

export const studentFields = [
  ['email', 'E-mail Google', 'email'],
  ['name', 'Nome completo', 'text'],
  ['cpf', 'CPF', 'text'],
  ['cnh', 'CNH', 'text'],
  ['birthDate', 'Data de nascimento', 'date'],
  ['institution', 'Instituição de ensino', 'text'],
  ['course', 'Curso', 'text'],
  ['level', 'Nível de ensino', 'text'],
  ['enrollment', 'Matrícula', 'text'],
  ['year', 'Ano de validade', 'number'],
] satisfies Array<[keyof StudentFormValues, string, string]>

export function useStudentForm(
  editing: Student | null,
  onSubmit: (values: StudentFormValues, photoData: string) => Promise<boolean>,
) {
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoKey, setPhotoKey] = useState(0)
  const [photoError, setPhotoError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: Object.fromEntries(
      studentFields.map(([name]) => [name, editing?.[name] ?? '']),
    ) as StudentFormValues,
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

  function changePhoto(file: File | null) {
    setPhoto(file)
    setPhotoError('')
  }

  return {
    register,
    handleSubmit: handleSubmit(submit),
    errors,
    isSubmitting,
    photoKey,
    photoError,
    changePhoto,
  }
}
