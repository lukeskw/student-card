import { test } from 'node:test'
import assert from 'node:assert/strict'
import { QueryClient } from '@tanstack/react-query'
import { clearCacheOnIdentityChange } from '../src/queryClient.ts'

test('keeps cache for the same user but clears it on sign-out or account change', () => {
  const client = new QueryClient()
  client.setQueryData(['student', 'user-a'], { name: 'Private data' })
  clearCacheOnIdentityChange(client, undefined, 'user-a')
  clearCacheOnIdentityChange(client, 'user-a', 'user-a')
  assert.ok(client.getQueryData(['student', 'user-a']))
  clearCacheOnIdentityChange(client, 'user-a', null)
  assert.equal(client.getQueryData(['student', 'user-a']), undefined)
  client.setQueryData(['students', 'user-a'], ['Private data'])
  clearCacheOnIdentityChange(client, 'user-a', 'user-b')
  assert.equal(client.getQueryData(['students', 'user-a']), undefined)
  client.clear()
})

test('admin updates invalidate only the matching student and validation queries', async () => {
  const { cardQueryKeys, invalidateCardQueries, CARD_CACHE_TIME } = await import('../src/queryClient.ts')
  const client = new QueryClient()
  const target = { email: 'Student@Example.com', code: 'old-code', validationId: 'card-uuid' }
  const studentKey = cardQueryKeys.student('student@example.com', 'uid-a')
  const otherStudent = cardQueryKeys.student('other@example.com', 'uid-b')
  const validationKey = cardQueryKeys.validation('card-uuid')
  const otherValidation = cardQueryKeys.validation('other-card')
  for (const key of [studentKey, otherStudent, validationKey, otherValidation]) client.setQueryData(key, { value: true })

  await invalidateCardQueries(client, target)
  assert.equal(client.getQueryState(studentKey)?.isInvalidated, true)
  assert.equal(client.getQueryState(validationKey)?.isInvalidated, true)
  assert.equal(client.getQueryState(otherStudent)?.isInvalidated, false)
  assert.equal(client.getQueryState(otherValidation)?.isInvalidated, false)
  assert.equal(CARD_CACHE_TIME, 3_600_000)

  const legacyKey = cardQueryKeys.validation('legacy-code')
  client.setQueryData(legacyKey, { value: true })
  await invalidateCardQueries(client, { email: 'legacy@example.com', code: 'legacy-code' })
  assert.equal(client.getQueryState(legacyKey)?.isInvalidated, true)
  client.clear()
})
