import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import moment from 'moment'
import { useTheme } from '../hooks/useTheme'
import { Pull } from '../utils/schedule'
import { CONDITION_COLORS, TEMP_LABELS, tempOf } from './conditions'
import { enterHref } from './links'


interface PullCardProps {
  pull: Pull
  trend: number[]
  onFocus?: () => void
}

export const PullCard = forwardRef<HTMLElement, PullCardProps>(function PullCard({ pull: p, trend, onFocus }, ref) {
  const { theme, themeName } = useTheme()
  const dark = themeName === 'dark'
  const t = tempOf(p.condition)
  const c = CONDITION_COLORS[t] || CONDITION_COLORS['25']
  const overdueDays = moment().startOf('day').diff(p.date.clone().startOf('day'), 'days')
  const when = p.result ? 'done' : p.status === 'overdue' ? `−${overdueDays} days` : p.date.format('ddd D')
  const whenColor = p.result ? theme.colors.success : p.status === 'overdue' ? theme.colors.error : theme.colors.textSecondary
  const specs = p.specNumbers.length === p.specs.length && p.specs.length > 0 && p.specNumbers.length === p.specNumbers[p.specNumbers.length - 1]
    ? (p.specNumbers.length > 2 ? `specs 1–${p.specNumbers.length}` : `specs ${p.specNumbers.join(', ')}`)
    : p.specNumbers.length ? `specs ${p.specNumbers.join(', ')}` : 'no specs'

  return (
    <article
      ref={ref}
      tabIndex={0}
      onFocus={onFocus}
      aria-label={`${p.productName} ${p.batchNumber} ${p.period}`}
      className="flex flex-col gap-2 rounded-sm border p-3 outline-none focus-visible:ring-2"
      style={{
        backgroundColor: theme.colors.raised,
        borderColor: p.status === 'overdue' && !p.result ? (dark ? '#5A2A27' : '#F4B4AC') : theme.colors.border,
        ['--tw-ring-color' as string]: theme.colors.accent,
        opacity: p.result ? 0.72 : 1,
      }}
    >
      <div className="flex justify-between font-mono text-xs" style={{ color: theme.colors.textSecondary }}>
        <span>{p.batchNumber}</span>
        <span style={{ color: whenColor }}>{when}</span>
      </div>
      <div className="text-sm font-medium" style={{ color: theme.colors.text }}>{p.productName}</div>
      <div className="flex flex-wrap gap-1.5 text-[11px]">
        <span className="rounded-pill px-[7px] py-0.5" style={{ backgroundColor: dark ? c.chipBg : c.lightBg, color: dark ? c.chipFg : c.lightFg }}>
          {(TEMP_LABELS[t] || p.condition).replace(' RH', '')} · {p.period}
        </span>
        <span className="rounded-pill px-[7px] py-0.5" style={{ backgroundColor: theme.colors.surfaceVariant, color: theme.colors.textSecondary }}>{specs}</span>
      </div>
      {trend.length > 0 && !p.result && (
        <div className="text-[11px]" style={{ color: theme.colors.warning }}>
          Spec {trend.join(', ')} trending toward limit
        </div>
      )}
      {!p.result && (
        <Link to={enterHref(p)} tabIndex={-1} className="text-xs font-semibold" style={{ color: dark ? theme.colors.accent : theme.colors.primary }}>
          Enter result →
        </Link>
      )}
    </article>
  )
})
