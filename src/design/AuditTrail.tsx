import { Link } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import { ActivityEvent } from '../utils/schedule'

export function AuditTrail({ events, limit = 8 }: { events: ActivityEvent[]; limit?: number }) {
  const { theme } = useTheme()
  return (
    <aside
      aria-label="Audit trail"
      className="border p-4"
      style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.rule }}
    >
      <h2 className="mb-3 text-[15px] font-semibold" style={{ color: theme.colors.text }}>Audit trail</h2>
      {events.length === 0 ? (
        <p className="text-sm" style={{ color: theme.colors.textSecondary }}>No activity recorded yet.</p>
      ) : (
        <ol className="flex flex-col gap-3.5 text-[13px]">
          {events.slice(0, limit).map((e, i) => (
            <li key={i} className="border-l-2 pl-2.5" style={{ borderColor: e.kind === 'edit' ? theme.colors.warning : theme.colors.border }}>
              <div className="font-semibold" style={{ color: theme.colors.text }}>{e.title}</div>
              <Link
                to={`/product/${e.productId}/report`}
                className="block hover:underline"
                style={{ color: theme.colors.textSecondary }}
              >
                {e.detail}
              </Link>
              <div className="font-mono text-xs" style={{ color: theme.colors.textSecondary }}>
                {e.at.format('DD/MM/YYYY HH:mm')}
              </div>
            </li>
          ))}
        </ol>
      )}
    </aside>
  )
}
