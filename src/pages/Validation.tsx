import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { doc, getDoc } from 'firebase/firestore'
import { configured, db } from '../utils/firebase'
import Message from '../components/Message'
import LoadingSpinner from '../components/LoadingSpinner'
import RequestError from '../components/RequestError'
import type { ValidationCard } from '../types'
import { CARD_CACHE_TIME, cardQueryKeys } from '../utils/queryClient'

export default function Validation() {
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
      return snapshot.exists() ? snapshot.data() as ValidationCard : null
    },
  })
  useEffect(() => () => clearTimeout(timer.current), [])
  if (!configured) return <Message>O aplicativo ainda não está configurado.</Message>
  if (!code) return <Message>Carteirinha não encontrada.</Message>
  if (cardQuery.isLoading || cardQuery.isFetching) return <LoadingSpinner />
  if (cardQuery.isError) return <RequestError message="Não foi possível consultar esta carteirinha." onRetry={() => { void cardQuery.refetch() }} />
  if (!cardQuery.data) return <Message>Carteirinha não encontrada.</Message>
  const card = cardQuery.data
  return <main className="min-h-screen flex items-center justify-center px-4 bg-[rgb(47,5,73)]">
    <div className="w-full max-w-[600px] bg-[rgb(102,187,106)] text-white px-8 py-12 rounded-lg shadow-md">
      <div className="size-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
        <svg viewBox="0 0 24 24" width="64" height="64" fill="none" aria-hidden="true"><path d="M5 13l4 4L19 7" stroke="rgb(102,187,106)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <h1 className="text-center text-2xl mb-4">Carteirinha válida!</h1>
      <div className="text-left leading-relaxed mb-6">
        <p><strong>Nome:</strong> {card.name}</p>
        <p><strong>Instituição de ensino:</strong> {card.institution}</p>
        <p><strong>Código de uso:</strong> {card.code}</p>
      </div>
      <button type="button" disabled={waiting} onClick={() => {
        setWaiting(true)
        timer.current = setTimeout(() => navigate('/server-error'), 3000 + Math.random() * 2000)
      }} className="block text-center w-full py-3.5 bg-[rgb(123,0,130)] text-white font-bold text-sm tracking-wider rounded cursor-pointer border-none font-[Nunito] disabled:opacity-60">
        {waiting ? 'AGUARDE...' : 'BAIXAR CERTIFICADO DE ATRIBUTOS'}
      </button>
    </div>
  </main>
}

