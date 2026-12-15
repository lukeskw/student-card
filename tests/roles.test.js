import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hasAdminRole, ROLES } from '../src/roles.js'

test('administrator access requires the exact admin role', () => {
  assert.equal(hasAdminRole({ role: ROLES.ADMIN }), true)
  for (const role of [ROLES.STUDENT, 'Admin', '', null, undefined]) {
    assert.equal(hasAdminRole({ role }), false)
  }
  assert.equal(hasAdminRole(null), false)
})
