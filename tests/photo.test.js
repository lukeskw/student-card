import { test } from 'node:test'
import assert from 'node:assert/strict'
import { preparePhoto } from '../src/photo.js'

test('photo uploads reject unsupported or oversized files', async () => {
  await assert.rejects(preparePhoto({ type: 'image/svg+xml', size: 100 }), /JPEG, PNG ou WebP/)
  await assert.rejects(preparePhoto({ type: 'image/jpeg', size: 9 * 1024 * 1024 }), /8 MB/)
  assert.equal(await preparePhoto(null), '')
})
