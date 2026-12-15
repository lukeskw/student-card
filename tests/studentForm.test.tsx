// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest'
import { createElement } from 'react'
import type { StudentFormValues } from '../src/utils/studentSchema'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import StudentForm from '../src/components/StudentForm'

afterEach(cleanup)

test('student form validates before submit and normalizes valid values', async () => {
  const submissions: StudentFormValues[] = []
  render(createElement(StudentForm, {
    editing: null, saving: false, indexState: 'ready', onCancel: () => {},
    onSubmit: async (values) => { submissions.push(values); return true },
  }))
  fireEvent.click(screen.getByRole('button', { name: 'Cadastrar estudante' }))
  await screen.findAllByRole('alert')
  expect(submissions).toHaveLength(0)

  const fields: Record<string, string> = {
    'E-mail Google': 'PERSON@EXAMPLE.COM', 'Nome completo': 'Student', CPF: '123.456.789-01',
    'Data de nascimento': '2000-01-01', 'Instituição de ensino': 'University', Curso: 'Science',
    'Nível de ensino': 'Graduação', Matrícula: '123', 'Ano de validade': '2027',
  }
  for (const [label, value] of Object.entries(fields)) fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Cadastrar estudante' }))
  await waitFor(() => expect(submissions).toHaveLength(1))
  expect(submissions[0].email).toBe('person@example.com')
  expect(submissions[0].cpf).toBe('123.456.789-01')
})

test('editing loads the current data and photo while keeping email read-only', async () => {
  let submittedPhoto: File | null | undefined
  const editing = {
    email: 'student@example.com', name: 'Student', cpf: '12345678901', cnh: '',
    birthDate: '2000-01-01', institution: 'University', course: 'Science',
    level: 'Graduação', enrollment: '123', year: '2027', code: 'code', photoData: 'data:image/jpeg;base64,abcd',
  }
  render(createElement(StudentForm, {
    editing, saving: false, indexState: 'ready', onCancel: () => {},
    onSubmit: async (_values, photo) => { submittedPhoto = photo; return true },
  }))
  const email = screen.getByLabelText('E-mail Google', { exact: false }) as HTMLInputElement
  expect(email.value).toBe(editing.email)
  expect(email.readOnly).toBe(true)
  expect((screen.getByAltText('Foto atual do estudante') as HTMLImageElement).getAttribute('src')).toBe(editing.photoData)
  fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
  await waitFor(() => expect(submittedPhoto).toBeNull())
})
