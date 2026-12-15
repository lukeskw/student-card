import { signOut } from 'firebase/auth'
import { auth } from '../utils/firebase'

export default function SignOut() { return <button className="underline" onClick={() => { if (auth) void signOut(auth) }}>Sair</button> }
