// Concept B · Batches — every product as a notebook section, batches beneath.
import { ComponentProps, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import moment from 'moment'
import { Plus } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { Button } from '../components/common/Button'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { ProductDetailModal } from '../components/products/ProductDetailModal'
import { EditProductModal, EditableProduct } from '../components/products/EditProductModal'
import { formatConditionsList } from '../constants/stability_conditions'
import ROUTE_PATHS from '../constants/route_paths'
import { pullsForProduct } from '../utils/schedule'
import { Product } from '../types/product'
import { useProducts } from '../design/useProducts'
import { MonoChip, Pill } from '../design/Chip'

const fmt = (d?: string) => (d ? moment(d).format('DD/MM/YYYY') : '—')

export default function ProductsUnderTesting() {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const { products, isLoading } = useProducts()
  const [completingId, setCompletingId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const groups = useMemo(() => {
    const map = new Map<string, Product[]>()
    for (const p of [...products].sort((a, b) => a.productName.localeCompare(b.productName))) {
      map.set(p.productName, [...(map.get(p.productName) || []), p])
    }
    return Array.from(map.entries())
  }, [products])

  const completing = products.find(p => p._id === completingId) || null
  const editing = products.find(p => p._id === editingId) || null

  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-7 px-8 py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[34px] font-semibold">Batches</h1>
          <p className="mt-1 text-sm" style={{ color: theme.colors.textSecondary }}>
            {products.length} batch{products.length === 1 ? '' : 'es'} across {groups.length} product{groups.length === 1 ? '' : 's'}
          </p>
        </div>
        <Button onClick={() => navigate(ROUTE_PATHS.INSERT_PRODUCT)}><Plus size={16} /> New batch</Button>
      </header>

      {isLoading && <LoadingSpinner fullScreen={false} size="md" loadingLabel="Loading batches..." />}
      {!isLoading && groups.length === 0 && (
        <p style={{ color: theme.colors.textSecondary }}>No batches yet. <Link to={ROUTE_PATHS.INSERT_PRODUCT} style={{ color: theme.colors.primary }}>Register the first one</Link>.</p>
      )}

      {groups.map(([name, batches]) => (
        <section key={name} className="rounded-2xl border" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.paper }}>
          <h2 className="border-b px-5 py-3.5 text-[19px] font-semibold" style={{ borderColor: theme.colors.border }}>{name}</h2>
          <ul>
            {batches.map((b, i) => {
              const next = pullsForProduct(b).find(p => !p.result)
              const noSpecs = !b.specifications?.length
              return (
                <li
                  key={b._id}
                  className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3.5 text-[13px]"
                  style={{ borderTop: i ? `1px solid ${theme.colors.border}` : undefined }}
                >
                  <div className="flex w-[220px] items-center gap-2">
                    <MonoChip>{b.batchNumber}</MonoChip>
                    {(b.editHistory?.length ?? 0) > 0 && <Pill title={`Last updated ${fmt(b.updatedAt)}`}>Edited</Pill>}
                  </div>
                  <div className="w-[190px]" style={{ color: theme.colors.textSecondary }}>{formatConditionsList(b.conditions)}</div>
                  <div className="w-[170px]" style={{ color: theme.colors.textSecondary }}>{fmt(b.stabilityDate)} → {fmt(b.expiryDate)}</div>
                  <div className="min-w-[150px] flex-1">
                    {noSpecs ? (
                      <Pill>No specifications yet</Pill>
                    ) : next ? (
                      <span style={{ color: next.status === 'overdue' ? theme.colors.error : theme.colors.text }}>
                        Next: {next.period} · {next.date.format('DD MMM YYYY')}{next.status === 'overdue' ? ' (overdue)' : ''}
                      </span>
                    ) : (
                      <span style={{ color: theme.colors.success }}>Study complete</span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {noSpecs ? (
                      <Button size="sm" variant="secondary" onClick={() => setCompletingId(b._id)}>Add specifications</Button>
                    ) : (
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(b._id)}>Edit</Button>
                    )}
                    <Button size="sm" onClick={() => navigate(`/product/${b._id}/tests`)}>Open record</Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <ProductDetailModal product={completing as unknown as ComponentProps<typeof ProductDetailModal>['product']} onClose={() => setCompletingId(null)} />
      <EditProductModal key={editingId} product={editing as unknown as EditableProduct | null} onClose={() => setEditingId(null)} />
    </div>
  )
}
