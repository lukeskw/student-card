import { useQuery } from '@tanstack/react-query'
import { doc, getDocFromServer } from 'firebase/firestore'
import type { User } from 'firebase/auth'
import { db } from '../utils/firebase'
import { hasAdminRole } from '../utils/roles'

export function useAdminAccess(user: User | null) {
  return useQuery({
    queryKey: ['admin', user?.uid],
    enabled: !!user && !!db,
    staleTime: 0,
    retry: false,
    queryFn: async () => {
      if (!user || !db) return false
      const snapshot = await getDocFromServer(doc(db, 'admins', user.uid))
      return snapshot.exists() && hasAdminRole(snapshot.data())
    },
  })
}
