import { ReactNode } from 'react'
import { useTheme } from '../hooks/useTheme'

export function MonoChip({ children }: { children: ReactNode }) {
  const { theme } = useTheme()
  return (
    <span className="rounded-sm px-2 py-0.5 font-mono text-[13px]" style={{ backgroundColor: theme.colors.chip, color: theme.colors.text }}>
      {children}
    </span>
  )
}

export function Pill({ children, tone = 'warning', title }: { children: ReactNode; tone?: 'warning' | 'error' | 'success' | 'muted'; title?: string }) {
  const { theme } = useTheme()
  const color = tone === 'muted' ? theme.colors.textSecondary : theme.colors[tone]
  return (
    <span
      title={title}
      className="rounded-pill whitespace-nowrap px-2 py-0.5 text-xs font-semibold"
      style={{ color, backgroundColor: `${color}1F` }}
    >
      {children}
    </span>
  )
}
