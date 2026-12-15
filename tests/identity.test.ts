import { expect, test } from 'vitest'
import { checkExistingCpfs, normalizeCpf } from '../src/utils/identity.ts'

test('normalizes CPF formatting and detects duplicates', () => {
  expect(normalizeCpf('123.456.789-01')).toBe('12345678901')
  expect(() => checkExistingCpfs([{ cpf: '123.456.789-01' }, { cpf: '12345678901' }])).toThrow(
    /duplicados/,
  )
  expect(() => checkExistingCpfs([{ cpf: '123' }])).toThrow(/inválido/)
  expect(() => checkExistingCpfs([{ cpf: '123.456.789-01' }, { cpf: '99988877766' }])).not.toThrow()
})
