import { toast } from 'sonner'
import { configured, signIn } from '../utils/firebase'
import { shell, box, button } from './styles'

export default function Login({ admin = false }) {
  async function login() {
    try { await signIn() } catch { toast.error('Não foi possível entrar com Google. Tente novamente.') }
  }
  return <main className={shell}><div className={box}>
    <h1 className="text-2xl font-bold">{admin ? 'Acesso do administrador' : 'Acesse sua carteirinha'}</h1>
    <p className="my-4">Entre com a conta Google cadastrada.</p>
    {!configured ? <p role="alert">O aplicativo ainda precisa ser configurado pelo administrador.</p> : <button className={button} onClick={login}>Entrar com Google</button>}
  </div></main>
}

