import { useTheme } from '../hooks/useTheme'

interface SummaryTileProps {
  label: string
  value: number | string
  tone?: 'default' | 'error' | 'success' | 'warning'
  flag?: boolean
  hint?: string
}

export function SummaryTile({ label, value, tone = 'default', flag = false, hint }: SummaryTileProps) {
  const { theme } = useTheme()
  const color = tone === 'default' ? theme.colors.text : theme.colors[tone]
  return (
    <div
      className="border p-4"
      style={{
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.rule,
        boxShadow: flag ? `inset 0 3px 0 ${theme.colors.error}` : undefined,
      }}
    >
      <div className="text-sm" style={{ color: theme.colors.textSecondary }}>{label}</div>
      <div className="mt-1 text-[32px] font-semibold leading-tight" style={{ color }}>{value}</div>
      {hint && <div className="mt-1 text-xs" style={{ color: theme.colors.textSecondary }}>{hint}</div>}
    </div>
  )
}
