import { expect, test } from 'vitest'
import { studentSchema } from '../src/utils/studentSchema.ts'

const student = {
  email: ' PERSON@EXAMPLE.COM ',
  name: ' Student ',
  cpf: '123.456.789-01',
  cnh: '',
  birthDate: '2000-01-01',
  institution: ' University ',
  course: 'Science',
  level: 'Graduação',
  enrollment: '123',
  year: '2027',
}

test('validates and normalizes student form input', () => {
  const result = studentSchema.parse(student)
  expect(result.email).toBe('person@example.com')
  expect(result.name).toBe('Student')
  expect(result.institution).toBe('University')
  expect(result.cnh).toBe('')
})

test('rejects missing or invalid student data', () => {
  expect(studentSchema.safeParse({ ...student, cpf: '123' }).success).toBe(false)
  expect(studentSchema.safeParse({ ...student, email: 'bad' }).success).toBe(false)
  expect(studentSchema.safeParse({ ...student, name: '  ' }).success).toBe(false)
  expect(studentSchema.safeParse({ ...student, year: '2101' }).success).toBe(false)
})
