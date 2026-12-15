// Concept B · Batch record — one page per batch: facts, pull timeline,
// results grid with inline entry, specifications and edit history.
import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import moment from 'moment'
import { AlertCircle } from 'lucide-react'

import { useTheme } from '../hooks/useTheme'
import { useToast } from '../hooks/useToast'
import { Button } from '../components/common/Button'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { EditProductModal, EditableProduct } from '../components/products/EditProductModal'
import { addTestResult } from '../utils/api/products'
import { queryKeys } from '../constants/query_keys'
import ROUTE_PATHS from '../constants/route_paths'
import { formatCondition } from '../constants/stability_conditions'
import { Pull, editChanges, pullsForProduct, specRangeLabel, trendingSpecs } from '../utils/schedule'
import { useProducts } from '../design/useProducts'
import { Breadcrumb } from '../design/Breadcrumb'
import { MonoChip, Pill } from '../design/Chip'
import { PullTimeline } from '../design/PullTimeline'
import { ResultsGrid } from '../design/ResultsGrid'

type Tab = 'results' | 'specs' | 'history'
const fmt = (d?: string) => (d ? moment(d).format('DD/MM/YYYY') : '—')

export default function TestDetails() {
  const { theme } = useTheme()
  const { productId } = useParams<{ productId: string }>()
  const [searchParams] = useSearchParams()
  const focusTestId = searchParams.get('testId')
  const { success, error: showError } = useToast()
  const queryClient = useQueryClient()
  const { products, isLoading } = useProducts()
  const [tab, setTab] = useState<Tab>('results')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState<string | null>(null)

  const product = useMemo(() => products.find(p => p._id === productId), [products, productId])
  const pulls = useMemo(() => (product ? pullsForProduct(product) : []), [product])
  const byCondition = useMemo(() => {
    const map = new Map<string, Pull[]>()
    for (const p of pulls) map.set(p.condition, [...(map.get(p.condition) || []), p])
    return Array.from(map.entries())
  }, [pulls])
  const history = useMemo(() => (product ? editChanges(product).reverse() : []), [product])

  const mutation = useMutation({
    mutationFn: ({ testId, values }: { testId: string; values: Record<string, string> }) =>
      addTestResult(productId!, testId, values),
    onMutate: ({ testId }) => setSaving(testId),
    onSuccess: () => {
      success('Results saved')
      queryClient.invalidateQueries({ queryKey: [queryKeys.get_products] })
    },
    onError: () => showError('Failed to save results. Please try again.'),
    onSettled: () => setSaving(null),
  })

  if (isLoading) return <LoadingSpinner fullScreen={false} size="md" loadingLabel="Opening batch record..." />

  if (!product) {
    return (
      <div className="mx-auto mt-20 max-w-md rounded-2xl border p-8 text-center" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.paper }}>
        <AlertCircle size={40} className="mx-auto mb-3" style={{ color: theme.colors.error }} />
        <h2 className="mb-2 text-xl font-semibold">Batch not found</h2>
        <Link to={ROUTE_PATHS.PRODUCTS_UNDER_TESTING} style={{ color: theme.colors.primary }}>Back to batches</Link>
      </div>
    )
  }

  const next = pulls.find(p => !p.result)
  const nextTrend = next ? trendingSpecs(product, next.condition) : []
  const facts: [string, string | undefined][] = [
    ['Dosage form', product.dosageForm], ['Pack', product.packType], ['Batch size', product.batchSize],
    ['Manufactured', fmt(product.manufacturingDate)], ['Stability start', fmt(product.stabilityDate)], ['Expiry', fmt(product.expiryDate)],
  ]
  const specs = product.specifications || []
  const tabs: [Tab, string][] = [['results', 'Results'], ['specs', `Specifications (${specs.length})`], ['history', `Edit history${history.length ? ` (${history.length})` : ''}`]]

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-wrap gap-8 px-8 py-7">
      <div className="flex min-w-0 flex-[999_1_640px] flex-col gap-7">
        <section className="flex flex-col gap-3">
          <Breadcrumb items={[{ label: 'Batches', to: ROUTE_PATHS.PRODUCTS_UNDER_TESTING }, { label: product.productName }, { label: product.batchNumber }]} />
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="m-0 text-[34px] font-semibold">{product.productName}</h1>
            <MonoChip>{product.batchNumber}</MonoChip>
            {history.length > 0 && (
              <Pill title={`Last updated ${product.updatedAt ? moment(product.updatedAt).format('DD/MM/YYYY HH:mm') : ''}`}>
                Edited · {history[0].at.format('DD/MM/YYYY')}
              </Pill>
            )}
            <div className="ml-auto flex gap-2 print:hidden">
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>Edit basic info</Button>
              <Link
                to={`/product/${product._id}/report`}
                className="flex items-center rounded-pill px-4 py-1.5 text-sm font-semibold"
                style={{ backgroundColor: theme.colors.primary, color: theme.colors.onPrimary }}
              >
                Stability report
              </Link>
            </div>
          </div>
          <dl className="m-0 grid grid-cols-3 gap-3 text-[13px] lg:grid-cols-6">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt style={{ color: theme.colors.textSecondary }}>{k}</dt>
                <dd className="m-0 mt-0.5 font-medium">{v || '—'}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div role="tablist" aria-label="Batch sections" className="flex gap-1 border-b" style={{ borderColor: theme.colors.border }}>
          {tabs.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className="h-11 px-3.5 text-sm"
              style={{
                borderBottom: `2px solid ${tab === id ? theme.colors.primary : 'transparent'}`,
                color: tab === id ? theme.colors.text : theme.colors.textSecondary,
                fontWeight: tab === id ? 600 : 400,
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'results' && (
          <>
            {byCondition.length > 0 ? <PullTimeline byCondition={byCondition} /> : (
              <p style={{ color: theme.colors.textSecondary }}>No pulls scheduled for this batch.</p>
            )}
            {specs.length === 0 ? (
              <div className="rounded-xl border p-5 text-sm" style={{ borderColor: theme.colors.warning, color: theme.colors.text }}>
                This batch has no specifications yet, so there is nothing to record. Add them from{' '}
                <button className="font-semibold underline" style={{ color: theme.colors.primary }} onClick={() => setEditing(true)}>Edit basic info</button>.
              </div>
            ) : (
              byCondition.map(([condition, list]) => (
                <ResultsGrid
                  key={condition}
                  condition={condition}
                  pulls={list}
                  specifications={specs}
                  focusTestId={focusTestId}
                  saving={saving}
                  onSave={(testId, values) => mutation.mutate({ testId, values })}
                />
              ))
            )}
          </>
        )}

        {tab === 'specs' && (
          <div className="overflow-x-auto rounded-xl border" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.paper }}>
            <table className="w-full text-[13px]">
              <thead>
                <tr style={{ color: theme.colors.textSecondary }}>
                  {['#', 'Test', 'Acceptance', 'Reference'].map(h => <th key={h} className="px-3 py-2.5 text-left text-xs font-semibold">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {specs.map((s, i) => (
                  <tr key={s.id} className="border-t" style={{ borderColor: theme.colors.border }}>
                    <td className="px-3 py-2.5 font-mono" style={{ color: theme.colors.textSecondary }}>{i + 1}</td>
                    <td className="px-3 py-2.5 font-medium">{s.testName}</td>
                    <td className="px-3 py-2.5">{specRangeLabel(s)}</td>
                    <td className="px-3 py-2.5">{s.reference || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'history' && (
          history.length === 0 ? (
            <p className="text-sm" style={{ color: theme.colors.textSecondary }}>Basic info hasn't been edited since this batch was registered.</p>
          ) : (
            <ol className="flex flex-col gap-4">
              {history.map((h, i) => (
                <li key={i} className="rounded-xl border p-4 text-[13px]" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.paper }}>
                  <div className="mb-2 font-mono text-xs" style={{ color: theme.colors.textSecondary }}>{h.at.format('DD/MM/YYYY HH:mm')}</div>
                  {h.changes.map((c, j) => (
                    <div key={j}>
                      <span className="font-medium">{c.field}</span>{' '}
                      <s style={{ color: theme.colors.muted }}>{c.from}</s> → {c.to}
                    </div>
                  ))}
                </li>
              ))}
            </ol>
          )
        )}
      </div>

      <aside aria-label="Batch activity" className="flex min-w-0 flex-[1_1_260px] flex-col gap-4">
        <div className="rounded-2xl border p-4" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.paper }}>
          <h2 className="mb-1.5 text-[17px] font-semibold">Next pull</h2>
          {next ? (
            <>
              <div className="text-[22px] font-semibold" style={{ color: next.status === 'overdue' ? theme.colors.error : theme.colors.text }}>
                {next.date.format('DD MMM YYYY')}
              </div>
              <div className="mt-0.5 text-[13px]" style={{ color: theme.colors.textSecondary }}>
                {next.period} · {formatCondition(next.condition)} · specs {next.specNumbers.join(', ')}
              </div>
              {next.status === 'overdue' && <div className="mt-2"><Pill tone="error">Overdue {moment().diff(next.date, 'days')} days</Pill></div>}
              {nextTrend.length > 0 && (
                <div className="mt-2 text-xs" style={{ color: theme.colors.warning }}>
                  Trending toward limit: {nextTrend.join(', ')}
                </div>
              )}
            </>
          ) : (
            <div className="text-[13px]" style={{ color: theme.colors.textSecondary }}>Every scheduled pull has a result.</div>
          )}
        </div>
        <div className="rounded-2xl border p-4" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.paper }}>
          <h2 className="mb-3 text-[17px] font-semibold">Changes to basic info</h2>
          {history.length === 0 ? (
            <div className="text-[13px]" style={{ color: theme.colors.textSecondary }}>No edits yet.</div>
          ) : (
            <div className="flex flex-col gap-2.5 text-[13px]">
              {history.slice(0, 4).flatMap((h, i) => h.changes.map((c, j) => (
                <div key={`${i}-${j}`}>
                  <div className="text-xs" style={{ color: theme.colors.textSecondary }}>{h.at.format('DD/MM/YYYY HH:mm')}</div>
                  {c.field} <s style={{ color: theme.colors.muted }}>{c.from}</s> → {c.to}
                </div>
              )))}
            </div>
          )}
        </div>
      </aside>

      {editing && (
        <EditProductModal product={product as unknown as EditableProduct} onClose={() => setEditing(false)} />
      )}
    </div>
  )
}
