import { expect, test } from 'vitest'
import { makeCode } from '../src/utils/code.ts'

test('generates distinct 22-character alphanumeric codes', () => {
  const codes = new Set(Array.from({ length: 1000 }, makeCode))
  expect(codes.size).toBe(1000)
  for (const code of codes) expect(code).toMatch(/^[A-Za-z0-9]{22}$/)
})
