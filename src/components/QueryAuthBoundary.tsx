import { useEffect, useRef } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'
import { clearCacheOnIdentityChange, queryClient } from '../queryClient'

export default function QueryAuthBoundary() {
  const previousUid = useRef<string | null | undefined>(undefined)
  useEffect(() => {
    if (!auth) return undefined
    return onAuthStateChanged(auth, (user) => {
      const uid = user?.uid ?? null
      clearCacheOnIdentityChange(queryClient, previousUid.current, uid)
      previousUid.current = uid
    })
  }, [])
  return null
}
