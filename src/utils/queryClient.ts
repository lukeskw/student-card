import { QueryClient } from '@tanstack/react-query'
import type { Student } from '../types'

export const CARD_CACHE_TIME = 60 * 60 * 1000
export const cardQueryKeys = {
  student: (email: string | undefined, uid: string | undefined) =>
    ['student', email?.toLowerCase(), uid] as const,
  validation: (id: string | undefined) => ['validation', id] as const,
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1 },
    mutations: { retry: false },
  },
})

export function clearCacheOnIdentityChange(
  client: QueryClient,
  previous: string | null | undefined,
  next: string | null,
): void {
  if (previous !== undefined && previous !== next) client.clear()
}

export async function invalidateCardQueries(
  client: QueryClient,
  student: Pick<Student, 'email' | 'code' | 'validationId'>,
): Promise<void> {
  await Promise.all([
    client.invalidateQueries({ queryKey: ['student', student.email.toLowerCase()] }),
    client.invalidateQueries({
      queryKey: cardQueryKeys.validation(student.validationId || student.code),
      exact: true,
    }),
    client.invalidateQueries({
      queryKey: ['student-preview', student.validationId || student.code],
    }),
  ])
}
