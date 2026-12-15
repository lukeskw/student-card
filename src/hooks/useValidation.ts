import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../utils/firebase'
import type { ValidationCard } from '../types'
import { CARD_CACHE_TIME, cardQueryKeys } from '../utils/queryClient'

export function useValidation() {
  const { code } = useParams()
  const navigate = useNavigate()
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [waiting, setWaiting] = useState(false)
  const cardQuery = useQuery({
    queryKey: cardQueryKeys.validation(code),
    enabled: !!db && !!code,
    staleTime: CARD_CACHE_TIME,
    gcTime: CARD_CACHE_TIME,
    queryFn: async () => {
      if (!db || !code) throw new Error('Código inválido.')
      const snapshot = await getDoc(doc(db, 'cards', code))
      return snapshot.exists() ? (snapshot.data() as ValidationCard) : null
    },
  })
  useEffect(() => () => clearTimeout(timer.current), [])
  function downloadCertificate() {
    setWaiting(true)
    timer.current = setTimeout(() => navigate('/server-error'), 3000 + Math.random() * 2000)
  }
  return { code, cardQuery, waiting, downloadCertificate }
}
