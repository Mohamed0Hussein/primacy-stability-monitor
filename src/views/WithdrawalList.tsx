// Concept C · Pull board — the month's pulls as columns you work through.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import moment from 'moment'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ROUTE_PATHS from '../constants/route_paths'
import { formatCondition } from '../constants/stability_conditions'
import { printSection } from '../utils/print'
import { Pull, allPulls, trendingSpecs } from '../utils/schedule'
import { useProducts } from '../design/useProducts'
import { usePalette } from '../design/palette-context'
import { CONDITION_COLORS, TEMP_LABELS, tempOf } from '../design/conditions'
import { PullCard } from '../design/PullCard'
import { enterHref } from '../design/links'

interface Column { key: string; title: string; dot?: string; pulls: Pull[]; note?: string }

function buildColumns(pulls: Pull[], month: moment.Moment): Column[] {
  const today = moment().startOf('day')
  const inMonth = pulls.filter(p => p.date.isSame(month, 'month'))
  if (month.isSame(today, 'month')) {
    const weekStart = today.clone().startOf('isoWeek')
    const weekEnd = today.clone().endOf('isoWeek')
    const nextStart = weekStart.clone().add(1, 'week')
    const nextEnd = weekEnd.clone().add(1, 'week')
    const overdue = pulls.filter(p => !p.result && p.date.isBefore(today))
    const notOverdue = (p: Pull) => !(!p.result && p.date.isBefore(today))
    const range = (a: moment.Moment, b: moment.Moment) => pulls.filter(p => notOverdue(p) && p.date.isBetween(a, b, 'day', '[]'))
    const doneEarlier = inMonth.filter(p => p.result && p.date.isBefore(weekStart)).length
    return [
      { key: 'overdue', title: 'Overdue', dot: '#F97066', pulls: overdue, note: doneEarlier ? `${doneEarlier} completed earlier this month` : undefined },
      { key: 'this', title: `This week · ${weekStart.format('D')}–${weekEnd.format('D MMM')}`, dot: '#FDB022', pulls: range(weekStart, weekEnd) },
      { key: 'next', title: `Next week · ${nextStart.format('D')}–${nextEnd.format('D MMM')}`, pulls: range(nextStart, nextEnd) },
      {
        key: 'later', title: `Later · ${nextEnd.clone().add(1, 'day').format('D')}–${month.clone().endOf('month').format('D MMM')}`,
        pulls: inMonth.filter(p => notOverdue(p) && p.date.isAfter(nextEnd, 'day')),
        note: 'Pulls land here automatically from each batch’s stability start date.',
      },
    ]
  }
  // Any other month: one column per (Monday-starting) week.
  const cols: Column[] = []
  let start = month.clone().startOf('month').startOf('isoWeek')
  while (start.isSameOrBefore(month.clone().endOf('month'), 'day')) {
    const end = start.clone().endOf('isoWeek')
    const a = moment.max(start, month.clone().startOf('month'))
    const b = moment.min(end, month.clone().endOf('month'))
    cols.push({ key: start.format('YYYY-MM-DD'), title: `${a.format('D')}–${b.format('D MMM')}`, pulls: inMonth.filter(p => p.date.isBetween(a, b, 'day', '[]')) })
    start = start.clone().add(1, 'week')
  }
  return cols
}

export default function WithdrawalList() {
  const { theme, themeName } = useTheme()
  const navigate = useNavigate()
  const palette = usePalette()
  const [params] = useSearchParams()
  const temp = params.get('cond')
  const [month, setMonth] = useState(() => moment().startOf('month'))
  const { products, isLoading } = useProducts()
  const focused = useRef<Pull | null>(null)

  const productById = useMemo(() => new Map(products.map(p => [p._id, p])), [products])
  const pulls = useMemo(
    () => allPulls(products).filter(p => !temp || tempOf(p.condition) === temp),
    [products, temp]
  )
  const columns = useMemo(() => buildColumns(pulls, month), [pulls, month])
  const monthPulls = pulls.filter(p => p.date.isSame(month, 'month'))
  const overdueCount = pulls.filter(p => p.status === 'overdue').length
  const trendFor = useCallback((p: Pull) => {
    const product = productById.get(p.productId)
    if (!product) return []
    const names = trendingSpecs(product, p.condition)
    return p.specs.map((s, i) => (names.includes(s.testName) ? p.specNumbers[i] : null)).filter((n): n is number => n !== null)
  }, [productById])

  const shift = useCallback((n: number) => setMonth(m => m.clone().add(n, 'month')), [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return
      if (document.querySelector('[role="dialog"]')) return
      if (e.key === 'ArrowLeft') shift(-1)
      else if (e.key === 'ArrowRight') shift(1)
      else if (e.key.toLowerCase() === 'p') printSection('printable-board')
      else if (e.key.toLowerCase() === 'e') {
        const target = focused.current && !focused.current.result
          ? focused.current
          : columns.flatMap(c => c.pulls).find(p => !p.result)
        if (target) navigate(enterHref(target))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [columns, navigate, shift])

  const kbd = 'rounded-sm border px-1.5 font-mono text-[11px]'
  const dark = themeName === 'dark'

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b px-6 py-3.5 print:hidden" style={{ borderColor: theme.colors.line }}>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="rounded-sm p-1.5" style={{ color: theme.colors.textSecondary }}><ChevronLeft size={16} /></button>
          <h1 className="m-0 min-w-[170px] text-center font-mono text-[15px] font-medium lowercase">{month.format('MMMM YYYY')} pulls</h1>
          <button type="button" aria-label="Next month" onClick={() => shift(1)} className="rounded-sm p-1.5" style={{ color: theme.colors.textSecondary }}><ChevronRight size={16} /></button>
        </div>
        <span className="text-xs" style={{ color: theme.colors.textSecondary }}>
          {monthPulls.length} pulls · {overdueCount} overdue{temp ? ` · ${TEMP_LABELS[temp]} only` : ''}
        </span>
        {!month.isSame(moment(), 'month') && (
          <button type="button" onClick={() => setMonth(moment().startOf('month'))} className="text-xs underline" style={{ color: theme.colors.textSecondary }}>back to this month</button>
        )}
        <button
          type="button"
          onClick={palette.open}
          className="ml-auto flex h-10 items-center gap-2.5 rounded-sm border px-3 text-[13px]"
          style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.surface, color: theme.colors.textSecondary }}
        >
          Jump to batch or product <kbd className={kbd} style={{ borderColor: theme.colors.border }}>Ctrl K</kbd>
        </button>
        <button
          type="button"
          onClick={() => navigate(ROUTE_PATHS.INSERT_PRODUCT)}
          className="h-10 rounded-sm px-3.5 text-[13px] font-semibold"
          style={{ backgroundColor: dark ? theme.colors.accent : theme.colors.primary, color: dark ? theme.colors.onAccent : theme.colors.onPrimary }}
        >
          New product
        </button>
      </header>

      {isLoading ? (
        <LoadingSpinner fullScreen={false} size="md" loadingLabel="Loading pulls..." />
      ) : (
        <div className="grid flex-1 gap-4 overflow-x-auto px-6 py-5 print:hidden" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(220px, 1fr))` }}>
          {columns.map(col => (
            <section key={col.key} aria-label={col.title} className="flex min-w-[220px] flex-col gap-2.5">
              <h2 className="mb-1 flex items-center gap-2 text-[13px] font-semibold">
                {col.dot && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: col.dot }} />}
                {col.title}
                <span className="font-normal" style={{ color: theme.colors.textSecondary }}>{col.pulls.length}</span>
              </h2>
              {col.pulls.map(p => (
                <PullCard key={`${p.productId}-${p.testId}`} pull={p} trend={trendFor(p)} onFocus={() => { focused.current = p }} />
              ))}
              {col.pulls.length === 0 && (
                <div className="rounded-sm border border-dashed p-3.5 text-xs" style={{ borderColor: theme.colors.border, color: theme.colors.textSecondary }}>Nothing here.</div>
              )}
              {col.note && <div className="text-xs" style={{ color: theme.colors.textSecondary }}>{col.note}</div>}
            </section>
          ))}
        </div>
      )}

      <div id="printable-board" className="hidden print:block">
        <h2 className="mb-3 text-xl font-bold text-black">Withdrawals — {month.format('MMMM YYYY')}{temp ? ` (${TEMP_LABELS[temp]})` : ''}</h2>
        <table className="w-full border-collapse text-sm text-black">
          <thead><tr>{['Due', 'Product', 'Batch', 'Condition', 'Period', 'Specs', 'Status'].map(h => <th key={h} className="border border-black p-1.5 text-left">{h}</th>)}</tr></thead>
          <tbody>
            {monthPulls.map((p, i) => (
              <tr key={i}>
                <td className="border border-black p-1.5">{p.date.format('DD/MM/YYYY')}</td>
                <td className="border border-black p-1.5">{p.productName}</td>
                <td className="border border-black p-1.5">{p.batchNumber}</td>
                <td className="border border-black p-1.5">{formatCondition(p.condition)}</td>
                <td className="border border-black p-1.5">{p.period}</td>
                <td className="border border-black p-1.5">{p.specNumbers.join(', ')}</td>
                <td className="border border-black p-1.5">{p.result ? 'Done' : p.status === 'overdue' ? 'Overdue' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <footer className="sticky bottom-0 mt-auto flex flex-wrap gap-5 border-t px-6 py-2.5 text-xs print:hidden" style={{ borderColor: theme.colors.line, backgroundColor: theme.colors.background, color: theme.colors.textSecondary }}>
        <span><kbd className="font-mono">E</kbd> enter result</span>
        <span><kbd className="font-mono">P</kbd> print month</span>
        <span><kbd className="font-mono">← →</kbd> change month</span>
        <span><kbd className="font-mono">Ctrl K</kbd> jump</span>
        {temp && <span className="ml-auto flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: CONDITION_COLORS[temp]?.dot }} /> filtered to {TEMP_LABELS[temp]}</span>}
      </footer>
    </div>
  )
}
