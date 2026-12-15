import { signOut } from 'firebase/auth'
import { auth } from '../utils/firebase'
import { toast } from 'sonner'

export default function SignOut() { return <button className="underline" onClick={() => { if (auth) void signOut(auth).catch(() => toast.error('Não foi possível sair. Tente novamente.')) }}>Sair</button> }
