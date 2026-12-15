import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'

export interface Crumb { label: string; to?: string }

// Concept C page header: a mono, lowercase trail with actions on the right.
export function TopBar({ trail, meta, children }: { trail: Crumb[]; meta?: ReactNode; children?: ReactNode }) {
  const { theme } = useTheme()
  return (
    <header className="flex min-h-[60px] flex-wrap items-center gap-3 border-b px-6 py-3 print:hidden" style={{ borderColor: theme.colors.line }}>
      <h1 className="m-0 flex items-center gap-2 font-mono text-[15px] font-medium">
        {trail.map((c, i) => (
          <span key={i} className="flex items-center gap-2">
            {i > 0 && <span style={{ color: theme.colors.textSecondary }}>/</span>}
            {c.to ? (
              <Link to={c.to} className="hover:underline" style={{ color: theme.colors.textSecondary }}>{c.label}</Link>
            ) : (
              <span style={{ color: theme.colors.text }}>{c.label}</span>
            )}
          </span>
        ))}
      </h1>
      {meta && <span className="text-xs" style={{ color: theme.colors.textSecondary }}>{meta}</span>}
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </header>
  )
}

export function AccentButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const { theme, themeName } = useTheme()
  const dark = themeName === 'dark'
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 items-center gap-1.5 rounded-sm px-3.5 text-[13px] font-semibold"
      style={{ backgroundColor: dark ? theme.colors.accent : theme.colors.primary, color: dark ? theme.colors.onAccent : theme.colors.onPrimary }}
    >
      {children}
    </button>
  )
}

export function GhostButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const { theme } = useTheme()
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-9 items-center gap-1.5 rounded-sm border px-3 text-[13px]"
      style={{ borderColor: theme.colors.border, color: theme.colors.text, backgroundColor: theme.colors.surface }}
    >
      {children}
    </button>
  )
}
