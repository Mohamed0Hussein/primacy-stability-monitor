import { useTheme } from '../hooks/useTheme'
import { PullStatus } from '../utils/schedule'

const LABELS: Record<PullStatus, string> = {
  overdue: 'Overdue',
  'due-soon': 'Due this week',
  upcoming: 'Upcoming',
  completed: 'Completed',
}

const LIGHT: Record<PullStatus, [string, string]> = {
  overdue: ['#FEE4E2', '#912018'],
  'due-soon': ['#FEF0C7', '#7A3E00'],
  upcoming: ['#E3EAF3', '#1E3A5F'],
  completed: ['#D1FADF', '#05603A'],
}

export function StatusBadge({ status }: { status: PullStatus }) {
  const { theme, themeName } = useTheme()
  const dark = themeName === 'dark'
  const tone = {
    overdue: theme.colors.error,
    'due-soon': theme.colors.warning,
    upcoming: theme.colors.textSecondary,
    completed: theme.colors.success,
  }[status]
  const [bg, fg] = dark ? [`${tone}26`, tone] : LIGHT[status]
  return (
    <span
      className="inline-block px-2 py-0.5 text-xs font-semibold whitespace-nowrap"
      style={{ backgroundColor: bg, color: fg }}
    >
      {LABELS[status]}
    </span>
  )
}
