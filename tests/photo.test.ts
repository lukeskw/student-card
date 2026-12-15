import { test } from 'node:test'
import assert from 'node:assert/strict'
import { preparePhoto } from '../src/photo.ts'

test('photo uploads reject unsupported or oversized files', async () => {
  await assert.rejects(preparePhoto(new File(['x'], 'test.svg', { type: 'image/svg+xml' })), /JPEG, PNG ou WebP/)
  await assert.rejects(preparePhoto(new File([new Uint8Array(9 * 1024 * 1024)], 'test.jpg', { type: 'image/jpeg' })), /8 MB/)
  assert.equal(await preparePhoto(null), '')
})
