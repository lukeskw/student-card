import { signOut } from 'firebase/auth'
import { auth } from '../firebase'

export default function SignOut() { return <button className="underline" onClick={() => signOut(auth)}>Sair</button> }
