import { expect, test } from 'vitest'
import { preparePhoto } from '../src/utils/photo.ts'

test('photo uploads reject unsupported or oversized files', async () => {
  await expect(
    preparePhoto(new File(['x'], 'test.svg', { type: 'image/svg+xml' })),
  ).rejects.toThrow(/JPEG, PNG ou WebP/)
  await expect(
    preparePhoto(new File([new Uint8Array(9 * 1024 * 1024)], 'test.jpg', { type: 'image/jpeg' })),
  ).rejects.toThrow(/8 MB/)
  await expect(preparePhoto(null)).resolves.toBe('')
})
