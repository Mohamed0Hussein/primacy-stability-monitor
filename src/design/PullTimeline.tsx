import { useTheme } from '../hooks/useTheme'
import { Pull } from '../utils/schedule'
import { formatCondition } from '../constants/stability_conditions'

export function PullTimeline({ byCondition }: { byCondition: [string, Pull[]][] }) {
  const { theme } = useTheme()
  return (
    <section aria-label="Pull timeline" className="flex flex-col gap-4">
      <h2 className="text-[19px] font-semibold">Pull timeline</h2>
      {byCondition.map(([condition, pulls]) => (
        <div key={condition} className="flex items-start gap-3 text-xs">
          <span className="w-[190px] shrink-0 pt-px text-[13px] font-medium">{formatCondition(condition)}</span>
          <ol className="relative flex flex-1 items-start justify-between px-1">
            <div aria-hidden="true" className="absolute left-1 right-1 top-[7px] h-0.5" style={{ backgroundColor: theme.colors.border }} />
            {pulls.map(p => {
              const open = p.status === 'overdue' || p.status === 'due-soon'
              const color = p.status === 'overdue' ? theme.colors.error : theme.colors.warning
              return (
                <li key={p.testId} className="relative flex flex-col items-center gap-1.5" title={`${p.period} · ${p.date.format('DD/MM/YYYY')}`}>
                  <span
                    className="box-border h-4 w-4 rounded-full"
                    style={
                      p.status === 'completed'
                        ? { backgroundColor: theme.colors.primary }
                        : open
                          ? { backgroundColor: theme.colors.surface, border: `3px solid ${color}` }
                          : { backgroundColor: theme.colors.surface, border: `2px solid ${theme.colors.muted}` }
                    }
                  />
                  {open ? (
                    <b style={{ color }}>{p.period} · {p.status === 'overdue' ? 'overdue' : 'due'} {p.date.format('DD/MM')}</b>
                  ) : (
                    <span style={{ color: p.status === 'completed' ? theme.colors.text : theme.colors.textSecondary }}>{p.period}</span>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      ))}
    </section>
  )
}
