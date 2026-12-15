import type { ReactNode } from 'react'
import { PageShell, Panel } from './ui'

export default function Message({ children }: { children: ReactNode }) {
  return (
    <PageShell>
      <Panel>{children}</Panel>
    </PageShell>
  )
}
