import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, configured } from '../utils/firebase'
import type { User } from 'firebase/auth'

export default function useUser() {
  const [state, setState] = useState<{ loading: boolean; user: User | null }>({
    loading: configured,
    user: null,
  })
  useEffect(() => {
    if (!auth) return undefined
    return onAuthStateChanged(auth, (user) => setState({ loading: false, user }))
  }, [])
  return state
}
