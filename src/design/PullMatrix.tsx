import { Link } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import { Product } from '../types/product'
import { Pull, pullsForProduct } from '../utils/schedule'
import { formatCondition } from '../constants/stability_conditions'
import { CONDITION_COLORS, tempOf } from './conditions'

// Condition × period grid for one batch: each cell is one pull, coloured by status.
export function PullMatrix({ product }: { product: Product }) {
  const { theme, themeName } = useTheme()
  const dark = themeName === 'dark'
  const pulls = pullsForProduct(product)
  const periods = Array.from(new Set(pulls.map(p => p.period)))
    .sort((a, b) => parseInt(a) - parseInt(b))
  const conditions = Array.from(new Set(pulls.map(p => p.condition)))
  const cell = (p?: Pull) => {
    if (!p) return { bg: 'transparent', fg: theme.colors.textSecondary, label: '' }
    if (p.result) return { bg: dark ? '#12261F' : '#D7F5EC', fg: dark ? '#7CE0C3' : '#0B5A47', label: p.nearLimit.length ? 'done · trend' : 'done' }
    if (p.status === 'overdue') return { bg: dark ? '#2A1C1B' : '#FEE4E2', fg: dark ? '#FDA29B' : '#912018', label: 'overdue' }
    if (p.status === 'due-soon') return { bg: dark ? '#2A2312' : '#FEF0C7', fg: dark ? '#FEC84B' : '#7A3E00', label: p.date.format('D MMM') }
    return { bg: theme.colors.surfaceVariant, fg: theme.colors.textSecondary, label: p.date.format('MMM YY') }
  }
  if (!pulls.length) return null
  return (
    <div className="overflow-x-auto rounded-sm border" style={{ borderColor: theme.colors.border }}>
      <table className="w-full table-fixed border-collapse text-xs" style={{ minWidth: 160 + periods.length * 80 }}>
        <thead>
          <tr>
            <th className="w-[260px] p-2.5 text-left font-mono font-normal lowercase" style={{ color: theme.colors.textSecondary }}>condition</th>
            {periods.map(p => (
              <th key={p} className="p-2.5 text-left font-mono font-normal" style={{ color: theme.colors.textSecondary }}>{p}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {conditions.map(c => (
            <tr key={c} className="border-t" style={{ borderColor: theme.colors.border }}>
              <td className="whitespace-nowrap p-2.5">
                <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: CONDITION_COLORS[tempOf(c)]?.dot }} />
                {formatCondition(c)}
              </td>
              {periods.map(period => {
                const p = pulls.find(x => x.condition === c && x.period === period)
                const s = cell(p)
                return (
                  <td key={period} className="p-1.5">
                    {p && (
                      <Link
                        to={`?testId=${p.testId}`}
                        className="block rounded-sm px-2 py-1.5 font-mono text-[11px]"
                        style={{ backgroundColor: s.bg, color: s.fg }}
                        title={`${period} · ${formatCondition(c)} · ${p.date.format('DD/MM/YYYY')}`}
                      >
                        {s.label}
                      </Link>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
