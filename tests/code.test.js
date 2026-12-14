import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeCode } from '../src/code.js'

test('generates distinct 22-character alphanumeric codes', () => {
  const codes = new Set(Array.from({ length: 1000 }, makeCode))
  assert.equal(codes.size, 1000)
  for (const code of codes) assert.match(code, /^[A-Za-z0-9]{22}$/)
})
