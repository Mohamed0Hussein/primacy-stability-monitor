import { Link } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import { Pull } from '../utils/schedule'
import { formatCondition } from '../constants/stability_conditions'
import { StatusBadge } from './StatusBadge'

function enterResultHref(p: Pull) {
  return `/product/${p.productId}/tests${p.testId ? `?testId=${p.testId}` : ''}`
}

export function PullTable({ pulls, empty }: { pulls: Pull[]; empty: string }) {
  const { theme } = useTheme()
  const th = 'px-3.5 py-2.5 text-left text-xs font-semibold whitespace-nowrap'
  const td = 'px-3.5 py-3 align-middle'
  return (
    <section
      aria-label="Withdrawals"
      className="min-w-0 overflow-x-auto border"
      style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.rule }}
    >
      <table className="w-full border-separate border-spacing-0 text-sm" style={{ minWidth: 760 }}>
        <thead>
          <tr>
            {['Product / batch', 'Condition · specs due', 'Interval', 'Due', 'Status', ''].map((h, i) => (
              <th
                key={i}
                scope="col"
                className={`${th}${h === '' ? ' print:hidden' : ''}`}
                style={{ color: theme.colors.textSecondary, backgroundColor: theme.colors.surfaceVariant, borderBottom: `1px solid ${theme.colors.border}` }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pulls.length === 0 && (
            <tr>
              <td colSpan={6} className="px-3.5 py-10 text-center" style={{ color: theme.colors.textSecondary }}>{empty}</td>
            </tr>
          )}
          {pulls.map((p, i) => {
            const rowBorder = i === pulls.length - 1 ? 'none' : `1px solid ${theme.colors.border}66`
            return (
              <tr key={`${p.productId}-${p.testId}-${i}`}>
                <td className={td} style={{ borderBottom: rowBorder }}>
                  <div className="font-semibold" style={{ color: theme.colors.text }}>{p.productName}</div>
                  <div className="font-mono text-xs" style={{ color: theme.colors.textSecondary }}>{p.batchNumber}</div>
                </td>
                <td className={td} style={{ borderBottom: rowBorder, color: theme.colors.text }}>
                  {formatCondition(p.condition)}{' '}
                  {p.specNumbers.length > 0 && (
                    <span className="font-mono" style={{ color: theme.colors.textSecondary }}>({p.specNumbers.join(', ')})</span>
                  )}
                </td>
                <td className={td} style={{ borderBottom: rowBorder, color: theme.colors.text }}>{p.period}</td>
                <td className={`${td} whitespace-nowrap`} style={{ borderBottom: rowBorder, color: theme.colors.text }}>
                  {p.date.format('DD/MM/YYYY')}
                </td>
                <td className={td} style={{ borderBottom: rowBorder }}><StatusBadge status={p.status} /></td>
                <td className={`${td} whitespace-nowrap print:hidden`} style={{ borderBottom: rowBorder }}>
                  <Link
                    to={p.status === 'completed' ? `/product/${p.productId}/report` : enterResultHref(p)}
                    className="text-[13px] font-semibold hover:underline"
                    style={{ color: theme.colors.primary }}
                  >
                    {p.status === 'completed' ? 'View' : 'Enter result'}
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
