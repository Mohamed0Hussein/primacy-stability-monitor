import { ReactNode } from 'react'
import { useTheme } from '../hooks/useTheme'

export function PageHeader({ trail, title, actions }: { trail: string; title: string; actions?: ReactNode }) {
  const { theme } = useTheme()
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="font-mono text-xs uppercase tracking-wide" style={{ color: theme.colors.textSecondary }}>
          {trail}
        </div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight" style={{ color: theme.colors.text }}>
          {title}
        </h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 print:hidden">{actions}</div>}
    </header>
  )
}
