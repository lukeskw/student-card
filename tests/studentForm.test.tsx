// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest'
import { createElement } from 'react'
import type { StudentFormValues } from '../src/utils/studentSchema'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import StudentForm from '../src/components/StudentForm'

afterEach(cleanup)

test('student form validates before submit and normalizes valid values', async () => {
  const submissions: StudentFormValues[] = []
  render(
    createElement(StudentForm, {
      editing: null,
      saving: false,
      indexState: 'ready',
      onCancel: () => {},
      onSubmit: async (values) => {
        submissions.push(values)
        return true
      },
    }),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Cadastrar estudante' }))
  const errors = await screen.findAllByRole('alert')
  expect(
    errors.every(
      (error) =>
        error.className.includes('text-red-700') && error.parentElement?.querySelector('input'),
    ),
  ).toBe(true)
  expect(submissions).toHaveLength(0)

  const fields: Record<string, string> = {
    'E-mail Google': 'PERSON@EXAMPLE.COM',
    'Nome completo': 'Student',
    CPF: '123.456.789-01',
    'Data de nascimento': '2000-01-01',
    'Instituição de ensino': 'University',
    Curso: 'Science',
    'Nível de ensino': 'Graduação',
    Matrícula: '123',
    'Ano de validade': '2027',
  }
  for (const [label, value] of Object.entries(fields))
    fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Cadastrar estudante' }))
  await waitFor(() => expect(submissions).toHaveLength(1))
  expect(submissions[0].email).toBe('person@example.com')
  expect(submissions[0].cpf).toBe('123.456.789-01')
})

test('editing loads the current data and photo while keeping email disabled', async () => {
  let submittedPhoto: string | undefined
  const submissions: StudentFormValues[] = []
  const editing = {
    email: 'student@example.com',
    name: 'Student',
    cpf: '12345678901',
    cnh: '',
    birthDate: '2000-01-01',
    institution: 'University',
    course: 'Science',
    level: 'Graduação',
    enrollment: '123',
    year: '2027',
    code: 'code',
    photoData: 'data:image/jpeg;base64,abcd',
  }
  render(
    createElement(StudentForm, {
      editing,
      saving: false,
      indexState: 'ready',
      onCancel: () => {},
      onSubmit: async (values, photo) => {
        submissions.push(values)
        submittedPhoto = photo
        return true
      },
    }),
  )
  const email = screen.getByLabelText('E-mail Google', { exact: false }) as HTMLInputElement
  expect(email.value).toBe(editing.email)
  expect(email.disabled).toBe(true)
  expect(screen.getByText('O e-mail de acesso não pode ser alterado.').className).toContain(
    'text-red-700',
  )
  expect(
    (screen.getByAltText('Foto atual do estudante') as HTMLImageElement).getAttribute('src'),
  ).toBe(editing.photoData)
  fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
  await waitFor(() => expect(submittedPhoto).toBe(''))
  expect(submissions[0].email).toBe(editing.email)
})

test('photo validation errors appear below the file input', async () => {
  const editing = {
    email: 'student@example.com',
    name: 'Student',
    cpf: '12345678901',
    cnh: '',
    birthDate: '2000-01-01',
    institution: 'University',
    course: 'Science',
    level: 'Graduação',
    enrollment: '123',
    year: '2027',
    code: 'code',
  }
  let submitted = false
  render(
    createElement(StudentForm, {
      editing,
      saving: false,
      indexState: 'ready',
      onCancel: () => {},
      onSubmit: async () => {
        submitted = true
        return true
      },
    }),
  )
  const file = new File(['x'], 'invalid.svg', { type: 'image/svg+xml' })
  const photo = screen.getByLabelText('Substituir foto', { exact: false })
  fireEvent.change(photo, { target: { files: [file] } })
  fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
  const error = await screen.findByText('Selecione uma imagem JPEG, PNG ou WebP.')
  expect(error.className).toContain('text-red-700')
  expect(photo.parentElement?.contains(error)).toBe(true)
  expect(submitted).toBe(false)
})
