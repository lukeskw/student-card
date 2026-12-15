import { signOut } from 'firebase/auth'
import { toast } from 'sonner'
import { auth } from '../utils/firebase'
import { Button } from './ui'

export default function SignOut() {
  function handleSignOut() {
    if (auth) {
      void signOut(auth).catch(() => toast.error('Não foi possível sair. Tente novamente.'))
    }
  }

  return (
    <Button variant="link" className="hover:cursor-pointer" onClick={handleSignOut}>
      Sair
    </Button>
  )
}
