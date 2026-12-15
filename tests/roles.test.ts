import { expect, test } from 'vitest'
import { hasAdminRole, ROLES } from '../src/utils/roles.ts'

test('administrator access requires the exact admin role', () => {
  expect(hasAdminRole({ role: ROLES.ADMIN })).toBe(true)
  for (const role of [ROLES.STUDENT, 'Admin', '', null, undefined]) {
    expect(hasAdminRole({ role })).toBe(false)
  }
  expect(hasAdminRole(null)).toBe(false)
})
