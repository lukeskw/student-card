import { useQuery } from '@tanstack/react-query'
import { doc, getDoc } from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { requireDb } from '../utils/firebase'
import type { Student } from '../types'
import { CARD_CACHE_TIME, cardQueryKeys } from '../utils/queryClient'

export function useStudentCard(user: User | null) {
  return useQuery({
    queryKey: cardQueryKeys.student(user?.email ?? undefined, user?.uid),
    enabled: !!user?.email,
    staleTime: CARD_CACHE_TIME,
    gcTime: CARD_CACHE_TIME,
    queryFn: async () => {
      if (!user?.email) throw new Error('Conta sem e-mail.')
      const snapshot = await getDoc(doc(requireDb(), 'students', user.email.toLowerCase()))
      return snapshot.exists() ? (snapshot.data() as Student) : null
    },
  })
}
