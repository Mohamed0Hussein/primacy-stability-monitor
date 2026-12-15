// Concept B · Today — what's due, what was recorded, what needs attention.
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import moment from 'moment'
import { useTheme } from '../hooks/useTheme'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ROUTE_PATHS from '../constants/route_paths'
import { formatCondition } from '../constants/stability_conditions'
import { activityFeed, allPulls } from '../utils/schedule'
import { useProducts } from '../design/useProducts'
import { MonoChip, Pill } from '../design/Chip'

function greeting() {
  const h = moment().hour()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Dashboard() {
  const { theme } = useTheme()
  const { products, isLoading } = useProducts()
  const pulls = useMemo(() => allPulls(products), [products])
  const open = pulls.filter(p => !p.result)
  const overdue = open.filter(p => p.status === 'overdue')
  const dueNext = [...overdue, ...open.filter(p => p.status !== 'overdue')].slice(0, 6)
  const recorded = useMemo(() => activityFeed(products).filter(e => e.kind === 'result').slice(0, 6), [products])
  const missing = products.filter(p => !p.specifications?.length)
  const card = { borderColor: theme.colors.border, backgroundColor: theme.colors.paper }

  if (isLoading) return <LoadingSpinner fullScreen={false} size="md" loadingLabel="Opening notebook..." />

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-8 py-8">
      <header>
        <div className="text-[13px]" style={{ color: theme.colors.textSecondary }}>{moment().format('dddd D MMMM YYYY')}</div>
        <h1 className="mt-1 text-[38px] font-semibold">{greeting()}.</h1>
        <p className="mt-1 text-[15px]" style={{ color: theme.colors.textSecondary }}>
          {overdue.length > 0
            ? `${overdue.length} pull${overdue.length > 1 ? 's are' : ' is'} overdue — start there.`
            : open.some(p => p.status === 'due-soon') ? 'Nothing overdue. A few pulls are due this week.' : 'Nothing overdue and nothing due this week.'}
        </p>
      </header>

      <div className="flex flex-wrap gap-8">
        <section className="flex min-w-0 flex-[2_1_560px] flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[21px] font-semibold">Due next</h2>
            <Link to={ROUTE_PATHS.WITHDRAWAL_LIST} className="text-[13px] font-semibold" style={{ color: theme.colors.primary }}>Month view →</Link>
          </div>
          {dueNext.length === 0 && <p className="text-sm" style={{ color: theme.colors.textSecondary }}>Every scheduled pull has a result.</p>}
          {dueNext.map(p => (
            <Link
              key={`${p.productId}-${p.testId}`}
              to={`/product/${p.productId}/tests${p.testId ? `?testId=${p.testId}` : ''}`}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border px-5 py-4 transition-colors hover:brightness-[0.98]"
              style={card}
            >
              <div className="w-[88px] shrink-0">
                <div className="font-display text-[22px] font-semibold leading-none" style={{ color: p.status === 'overdue' ? theme.colors.error : theme.colors.text }}>
                  {p.date.format('D MMM')}
                </div>
                <div className="mt-1 text-xs" style={{ color: theme.colors.textSecondary }}>{p.date.format('dddd')}</div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold" style={{ color: theme.colors.text }}>{p.productName}</span>
                  <MonoChip>{p.batchNumber}</MonoChip>
                </div>
                <div className="mt-0.5 text-[13px]" style={{ color: theme.colors.textSecondary }}>
                  {p.period} · {formatCondition(p.condition)} · specs {p.specNumbers.join(', ') || '—'}
                </div>
              </div>
              {p.status === 'overdue' && <Pill tone="error">Overdue</Pill>}
              {p.status === 'due-soon' && <Pill>This week</Pill>}
            </Link>
          ))}
        </section>

        <aside className="flex min-w-0 flex-[1_1_280px] flex-col gap-4">
          <div className="rounded-2xl border p-5" style={card}>
            <h2 className="mb-3 text-[17px] font-semibold">Recently recorded</h2>
            {recorded.length === 0 ? (
              <p className="text-[13px]" style={{ color: theme.colors.textSecondary }}>No results recorded yet.</p>
            ) : (
              <ul className="flex flex-col gap-3 text-[13px]">
                {recorded.map((e, i) => (
                  <li key={i}>
                    <Link to={`/product/${e.productId}/tests`} className="font-medium hover:underline" style={{ color: theme.colors.text }}>{e.productName}</Link>
                    <div style={{ color: theme.colors.textSecondary }}>{e.title.replace('Result entered · ', '')} · {e.detail} · {e.at.fromNow()}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {missing.length > 0 && (
            <div className="rounded-2xl border p-5" style={{ ...card, borderColor: theme.colors.warning }}>
              <h2 className="mb-2 text-[17px] font-semibold">Needs specifications</h2>
              <ul className="flex flex-col gap-1.5 text-[13px]">
                {missing.map(p => (
                  <li key={p._id}>
                    <Link to={`/product/${p._id}/tests`} className="hover:underline" style={{ color: theme.colors.text }}>{p.productName}</Link>{' '}
                    <span className="font-mono text-xs" style={{ color: theme.colors.textSecondary }}>{p.batchNumber}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
