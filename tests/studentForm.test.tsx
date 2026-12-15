import { test } from 'node:test'
import assert from 'node:assert/strict'
import { JSDOM } from 'jsdom'
import { createElement } from 'react'
import type { StudentFormValues } from '../src/studentSchema'

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' })
Object.defineProperty(globalThis, 'window', { value: dom.window, configurable: true })
Object.defineProperty(globalThis, 'document', { value: dom.window.document, configurable: true })
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true })
Object.defineProperty(globalThis, 'HTMLElement', { value: dom.window.HTMLElement, configurable: true })
Object.defineProperty(globalThis, 'File', { value: dom.window.File, configurable: true })
Object.defineProperty(globalThis, 'FileList', { value: dom.window.FileList, configurable: true })

const { render, screen, fireEvent, waitFor, cleanup } = await import('@testing-library/react')
const { default: StudentForm } = await import('../src/components/StudentForm')

test('student form validates before submit and normalizes valid values', async () => {
  const submissions: StudentFormValues[] = []
  render(createElement(StudentForm, {
    editing: null, saving: false, indexState: 'ready', onCancel: () => {},
    onSubmit: async (values) => { submissions.push(values); return true },
  }))
  fireEvent.click(screen.getByRole('button', { name: 'Cadastrar estudante' }))
  await screen.findAllByRole('alert')
  assert.equal(submissions.length, 0)

  const fields: Record<string, string> = {
    'E-mail Google': 'PERSON@EXAMPLE.COM', 'Nome completo': 'Student', CPF: '123.456.789-01',
    'Data de nascimento': '2000-01-01', 'Instituição de ensino': 'University', Curso: 'Science',
    'Nível de ensino': 'Graduação', Matrícula: '123', 'Ano de validade': '2027',
  }
  for (const [label, value] of Object.entries(fields)) fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } })
  fireEvent.click(screen.getByRole('button', { name: 'Cadastrar estudante' }))
  await waitFor(() => assert.equal(submissions.length, 1))
  assert.equal(submissions[0].email, 'person@example.com')
  assert.equal(submissions[0].cpf, '123.456.789-01')
  cleanup()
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
  assert.equal(email.value, editing.email)
  assert.equal(email.readOnly, true)
  assert.equal((screen.getByAltText('Foto atual do estudante') as HTMLImageElement).getAttribute('src'), editing.photoData)
  fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }))
  await waitFor(() => assert.equal(submittedPhoto, null))
  cleanup()
})
