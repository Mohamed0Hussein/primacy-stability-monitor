// Concept C · Dashboard — a dense overview that points into the pull board.
import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import moment from 'moment'
import { useTheme } from '../hooks/useTheme'
import ROUTE_PATHS from '../constants/route_paths'
import { formatCondition } from '../constants/stability_conditions'
import { allPulls, trendingSpecs, activityFeed } from '../utils/schedule'
import { useProducts } from '../design/useProducts'
import { usePalette } from '../design/palette-context'
import { CONDITION_COLORS, TEMPS, TEMP_LABELS, tempOf } from '../design/conditions'
import { TopBar, AccentButton, GhostButton } from '../design/TopBar'
import { enterHref } from '../design/links'

export default function Dashboard() {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const palette = usePalette()
  const { products } = useProducts()
  const today = moment().startOf('day')

  const pulls = useMemo(() => allPulls(products), [products])
  const open = pulls.filter(p => !p.result)
  const overdue = open.filter(p => p.status === 'overdue')
  const thisWeek = open.filter(p => p.date.isBetween(today, today.clone().endOf('isoWeek'), 'day', '[]'))
  const thisMonth = pulls.filter(p => p.date.isSame(today, 'month'))
  const doneMonth = thisMonth.filter(p => p.result)
  const upNext = open.slice(0, 9)
  const trending = products.flatMap(p =>
    (p.conditions || []).flatMap(c => trendingSpecs(p, c).map(spec => ({ product: p, condition: c, spec })))
  )
  const noSpecs = products.filter(p => !p.specifications?.length)
  const recent = activityFeed(products).slice(0, 6)

  const stats = [
    { label: 'overdue', value: overdue.length, color: overdue.length ? theme.colors.error : theme.colors.text },
    { label: 'due this week', value: thisWeek.length, color: theme.colors.warning },
    { label: `${today.format('MMM').toLowerCase()} done`, value: `${doneMonth.length}/${thisMonth.length}`, color: theme.colors.text },
    { label: 'active batches', value: products.length, color: theme.colors.text },
  ]
  const panel = 'rounded-sm border'
  const h2 = 'flex items-center justify-between border-b px-4 py-2.5 font-mono text-xs lowercase'

  return (
    <div className="min-h-screen">
      <TopBar trail={[{ label: 'dashboard' }]} meta={today.format('dddd D MMMM YYYY')}>
        <GhostButton onClick={palette.open}>Jump <kbd className="font-mono text-[11px] opacity-70">Ctrl K</kbd></GhostButton>
        <AccentButton onClick={() => navigate(ROUTE_PATHS.INSERT_PRODUCT)}>New product</AccentButton>
      </TopBar>

      <div className="grid gap-4 p-6">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-sm border md:grid-cols-4" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.border }}>
          {stats.map(s => (
            <div key={s.label} className="px-4 py-3.5" style={{ backgroundColor: theme.colors.surface }}>
              <div className="font-mono text-2xl" style={{ color: s.color }}>{s.value}</div>
              <div className="mt-1 text-xs" style={{ color: theme.colors.textSecondary }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <section className={panel} style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
            <h2 className={h2} style={{ borderColor: theme.colors.border, color: theme.colors.textSecondary }}>
              up next <Link to={ROUTE_PATHS.WITHDRAWAL_LIST} style={{ color: theme.colors.accent }}>open board →</Link>
            </h2>
            {upNext.length === 0 && <p className="p-4 text-sm" style={{ color: theme.colors.textSecondary }}>No open pulls.</p>}
            {upNext.map(p => (
              <Link key={`${p.productId}-${p.testId}`} to={enterHref(p)} className="grid grid-cols-[86px_1fr_auto] items-center gap-3 border-b px-4 py-2.5 text-[13px] last:border-0 hover:opacity-80" style={{ borderColor: theme.colors.line }}>
                <span className="font-mono text-xs" style={{ color: p.status === 'overdue' ? theme.colors.error : theme.colors.textSecondary }}>
                  {p.status === 'overdue' ? `−${today.diff(p.date.clone().startOf('day'), 'days')}d` : p.date.format('ddd D MMM')}
                </span>
                <span className="truncate" style={{ color: theme.colors.text }}>
                  {p.productName} <span className="font-mono text-xs" style={{ color: theme.colors.textSecondary }}>{p.batchNumber}</span>
                </span>
                <span className="flex items-center gap-1.5 font-mono text-xs" style={{ color: theme.colors.textSecondary }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CONDITION_COLORS[tempOf(p.condition)]?.dot }} />
                  {tempOf(p.condition)}° · {p.period}
                </span>
              </Link>
            ))}
          </section>

          <div className="grid content-start gap-4">
            <section className={panel} style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
              <h2 className={h2} style={{ borderColor: theme.colors.border, color: theme.colors.textSecondary }}>open pulls by condition</h2>
              <div className="grid gap-2 p-4">
                {TEMPS.map(t => {
                  const n = open.filter(p => tempOf(p.condition) === t).length
                  const max = Math.max(1, ...TEMPS.map(x => open.filter(p => tempOf(p.condition) === x).length))
                  return (
                    <Link key={t} to={`${ROUTE_PATHS.WITHDRAWAL_LIST}?cond=${t}`} className="grid grid-cols-[110px_1fr_28px] items-center gap-3 text-xs">
                      <span style={{ color: theme.colors.textSecondary }}>{TEMP_LABELS[t]}</span>
                      <span className="h-2 rounded-sm" style={{ backgroundColor: theme.colors.surfaceVariant }}>
                        <span className="block h-2 rounded-sm" style={{ width: `${(n / max) * 100}%`, backgroundColor: CONDITION_COLORS[t].dot }} />
                      </span>
                      <span className="text-right font-mono" style={{ color: theme.colors.text }}>{n}</span>
                    </Link>
                  )
                })}
              </div>
            </section>

            <section className={panel} style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
              <h2 className={h2} style={{ borderColor: theme.colors.border, color: theme.colors.textSecondary }}>needs attention</h2>
              <div className="grid gap-2 p-4 text-[13px]">
                {trending.map(({ product, condition, spec }) => (
                  <Link key={`${product._id}-${condition}-${spec}`} to={`/product/${product._id}/tests`} style={{ color: theme.colors.warning }}>
                    ▲ {spec} trending · {product.productName} <span className="font-mono text-xs">{product.batchNumber}</span> · {formatCondition(condition)}
                  </Link>
                ))}
                {noSpecs.map(p => (
                  <Link key={p._id} to={ROUTE_PATHS.PRODUCTS_UNDER_TESTING} style={{ color: theme.colors.textSecondary }}>
                    ○ No specifications · {p.productName} <span className="font-mono text-xs">{p.batchNumber}</span>
                  </Link>
                ))}
                {!trending.length && !noSpecs.length && <span style={{ color: theme.colors.textSecondary }}>Nothing flagged.</span>}
              </div>
            </section>

            <section className={panel} style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.surface }}>
              <h2 className={h2} style={{ borderColor: theme.colors.border, color: theme.colors.textSecondary }}>recent activity</h2>
              <div className="grid gap-2 p-4 text-xs">
                {recent.map((e, i) => (
                  <div key={i} className="grid grid-cols-[58px_1fr] gap-2">
                    <span className="font-mono" style={{ color: theme.colors.textSecondary }}>{e.at.format('D MMM')}</span>
                    <span style={{ color: theme.colors.text }}>{e.title} · {e.productName} <span className="font-mono" style={{ color: theme.colors.textSecondary }}>{e.batchNumber}</span></span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
