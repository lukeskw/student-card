import { useEffect } from 'react'
import { toast } from 'sonner'
import type { ReactNode } from 'react'
import Message from './Message'
import { Button } from './ui'

interface Props {
  message: string
  onRetry?: () => void
  children?: ReactNode
}

export default function RequestError({ message, onRetry, children }: Props) {
  useEffect(() => {
    toast.error(message, { id: `request-error:${message}` })
  }, [message])

  return (
    <Message>
      <p>Não foi possível concluir a operação.</p>
      {onRetry && (
        <Button variant="link" className="mr-3" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
      {children}
    </Message>
  )
}
