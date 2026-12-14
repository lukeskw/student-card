import { shell, box } from './styles'

export default function Message({ children }) { return <main className={shell}><div className={box}>{children}</div></main> }

