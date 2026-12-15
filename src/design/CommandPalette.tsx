import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import ROUTE_PATHS from '../constants/route_paths'
import { useProducts } from './useProducts'

interface Item { id: string; label: string; hint: string; run: () => void }

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const { products } = useProducts()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) { setQ(''); setActive(0); setTimeout(() => inputRef.current?.focus(), 0) }
  }, [open])

  const items = useMemo((): Item[] => {
    const go = (to: string) => () => { navigate(to); onClose() }
    const commands: Item[] = [
      { id: 'board', label: 'Pull board', hint: 'go to', run: go(ROUTE_PATHS.WITHDRAWAL_LIST) },
      { id: 'dash', label: 'Dashboard', hint: 'go to', run: go(ROUTE_PATHS.DASHBOARD) },
      { id: 'products', label: 'Products under testing', hint: 'go to', run: go(ROUTE_PATHS.PRODUCTS_UNDER_TESTING) },
      { id: 'new', label: 'New product', hint: 'create', run: go(ROUTE_PATHS.INSERT_PRODUCT) },
      { id: 'theme', label: 'Toggle light / dark', hint: 'action', run: () => { toggleTheme(); onClose() } },
    ]
    const batches: Item[] = products.map(p => ({
      id: p._id, label: `${p.productName}`, hint: p.batchNumber, run: go(`/product/${p._id}/tests`),
    }))
    const term = q.trim().toLowerCase()
    if (!term) return [...commands, ...batches.slice(0, 6)]
    const match = (i: Item) => `${i.label} ${i.hint}`.toLowerCase().includes(term)
    return [...batches.filter(match), ...commands.filter(match)].slice(0, 10)
  }, [q, products, navigate, onClose, toggleTheme])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center pt-[14vh]"
      style={{ backgroundColor: theme.colors.overlay }}
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        role="dialog"
        aria-label="Jump to batch or product"
        className="w-[560px] max-w-[92vw] overflow-hidden rounded-lg border shadow-2xl"
        style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
      >
        <div className="flex items-center gap-2 border-b px-4" style={{ borderColor: theme.colors.border }}>
          <Search size={16} style={{ color: theme.colors.textSecondary }} />
          <input
            ref={inputRef}
            value={q}
            onChange={e => { setQ(e.target.value); setActive(0) }}
            onKeyDown={e => {
              if (e.key === 'Escape') onClose()
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, items.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)) }
              if (e.key === 'Enter') items[active]?.run()
            }}
            placeholder="Batch number, product, or command…"
            className="h-12 flex-1 bg-transparent text-sm outline-none"
            style={{ color: theme.colors.text }}
          />
          <kbd className="rounded-sm border px-1.5 font-mono text-[11px]" style={{ borderColor: theme.colors.border, color: theme.colors.textSecondary }}>esc</kbd>
        </div>
        <ul role="listbox" className="max-h-[50vh] overflow-y-auto py-1">
          {items.length === 0 && <li className="px-4 py-3 text-sm" style={{ color: theme.colors.textSecondary }}>Nothing matches “{q}”.</li>}
          {items.map((item, i) => (
            <li
              key={item.id}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onMouseDown={item.run}
              className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm"
              style={{ backgroundColor: i === active ? theme.colors.surfaceVariant : 'transparent', color: theme.colors.text }}
            >
              <span className="truncate">{item.label}</span>
              <span className="font-mono text-xs" style={{ color: theme.colors.textSecondary }}>{item.hint}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
