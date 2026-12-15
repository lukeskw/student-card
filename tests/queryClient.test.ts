import { expect, test } from 'vitest'
import { QueryClient } from '@tanstack/react-query'
import { clearCacheOnIdentityChange } from '../src/utils/queryClient.ts'

test('keeps cache for the same user but clears it on sign-out or account change', () => {
  const client = new QueryClient()
  client.setQueryData(['student', 'user-a'], { name: 'Private data' })
  clearCacheOnIdentityChange(client, undefined, 'user-a')
  clearCacheOnIdentityChange(client, 'user-a', 'user-a')
  expect(client.getQueryData(['student', 'user-a'])).toBeTruthy()
  clearCacheOnIdentityChange(client, 'user-a', null)
  expect(client.getQueryData(['student', 'user-a'])).toBeUndefined()
  client.setQueryData(['students', 'user-a'], ['Private data'])
  clearCacheOnIdentityChange(client, 'user-a', 'user-b')
  expect(client.getQueryData(['students', 'user-a'])).toBeUndefined()
  client.clear()
})

test('admin updates invalidate only the matching student and validation queries', async () => {
  const { cardQueryKeys, invalidateCardQueries, CARD_CACHE_TIME } =
    await import('../src/utils/queryClient.ts')
  const client = new QueryClient()
  const target = { email: 'Student@Example.com', code: 'old-code', validationId: 'card-uuid' }
  const studentKey = cardQueryKeys.student('student@example.com', 'uid-a')
  const otherStudent = cardQueryKeys.student('other@example.com', 'uid-b')
  const validationKey = cardQueryKeys.validation('card-uuid')
  const otherValidation = cardQueryKeys.validation('other-card')
  const previewKey = ['student-preview', 'card-uuid', 'admin-uid']
  const otherPreview = ['student-preview', 'other-card', 'admin-uid']
  for (const key of [
    studentKey,
    otherStudent,
    validationKey,
    otherValidation,
    previewKey,
    otherPreview,
  ])
    client.setQueryData(key, { value: true })

  await invalidateCardQueries(client, target)
  expect(client.getQueryState(studentKey)?.isInvalidated).toBe(true)
  expect(client.getQueryState(validationKey)?.isInvalidated).toBe(true)
  expect(client.getQueryState(otherStudent)?.isInvalidated).toBe(false)
  expect(client.getQueryState(otherValidation)?.isInvalidated).toBe(false)
  expect(client.getQueryState(previewKey)?.isInvalidated).toBe(true)
  expect(client.getQueryState(otherPreview)?.isInvalidated).toBe(false)
  expect(CARD_CACHE_TIME).toBe(3_600_000)

  const legacyKey = cardQueryKeys.validation('legacy-code')
  client.setQueryData(legacyKey, { value: true })
  await invalidateCardQueries(client, { email: 'legacy@example.com', code: 'legacy-code' })
  expect(client.getQueryState(legacyKey)?.isInvalidated).toBe(true)
  client.clear()
})
