import { useQuery } from '@tanstack/react-query'
import type { User } from 'firebase/auth'
import { findStudentForPreview } from '../services/students'

export function useStudentPreview(id: string | undefined, user: User | null, authorized: boolean) {
  return useQuery({
    queryKey: ['student-preview', id, user?.uid],
    enabled: !!id && !!user && authorized,
    staleTime: 0,
    refetchOnMount: 'always',
    queryFn: () => {
      if (!id) throw new Error('Identificador inválido.')
      return findStudentForPreview(id)
    },
  })
}
