import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkExistingCpfs, normalizeCpf } from '../src/identity.ts'

test('normalizes CPF formatting and detects duplicates', () => {
  assert.equal(normalizeCpf('123.456.789-01'), '12345678901')
  assert.throws(() => checkExistingCpfs([{ cpf: '123.456.789-01' }, { cpf: '12345678901' }]), /duplicados/)
  assert.throws(() => checkExistingCpfs([{ cpf: '123' }]), /inválido/)
  assert.doesNotThrow(() => checkExistingCpfs([{ cpf: '123.456.789-01' }, { cpf: '99988877766' }]))
})
