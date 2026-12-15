import { test } from 'node:test'
import assert from 'node:assert/strict'
import { studentSchema } from '../src/studentSchema.ts'

const student = {
  email: ' PERSON@EXAMPLE.COM ', name: ' Student ', cpf: '123.456.789-01', cnh: '',
  birthDate: '2000-01-01', institution: ' University ', course: 'Science',
  level: 'Graduação', enrollment: '123', year: '2027',
}

test('validates and normalizes student form input', () => {
  const result = studentSchema.parse(student)
  assert.equal(result.email, 'person@example.com')
  assert.equal(result.name, 'Student')
  assert.equal(result.institution, 'University')
  assert.equal(result.cnh, '')
})

test('rejects missing or invalid student data', () => {
  assert.equal(studentSchema.safeParse({ ...student, cpf: '123' }).success, false)
  assert.equal(studentSchema.safeParse({ ...student, email: 'bad' }).success, false)
  assert.equal(studentSchema.safeParse({ ...student, name: '  ' }).success, false)
  assert.equal(studentSchema.safeParse({ ...student, year: '2101' }).success, false)
})
