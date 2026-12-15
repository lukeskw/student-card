import { useEffect } from 'react'
import { toast } from 'sonner'
import type { ReactNode } from 'react'
import Message from './Message'

interface Props {
  message: string
  onRetry?: () => void
  children?: ReactNode
}

export default function RequestError({ message, onRetry, children }: Props) {
  useEffect(() => {
    toast.error(message, { id: `request-error:${message}` })
  }, [message])

  return <Message>
    <p>Não foi possível concluir a operação.</p>
    {onRetry && <button type="button" className="mr-3 underline" onClick={onRetry}>Tentar novamente</button>}
    {children}
  </Message>
}
