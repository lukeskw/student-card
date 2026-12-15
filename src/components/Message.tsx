import { shell, box } from './styles'
import type { ReactNode } from 'react'

export default function Message({ children }: { children: ReactNode }) { return <main className={shell}><div className={box}>{children}</div></main> }

