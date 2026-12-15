import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { useProducts } from './useProducts'

// Header search: matches product names and batch numbers, opens the batch record.
export function SearchBox() {
  const { theme } = useTheme()
  const navigate = useNavigate()
  const { products } = useProducts()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return []
    return products
      .filter(p => p.productName.toLowerCase().includes(term) || p.batchNumber.toLowerCase().includes(term))
      .slice(0, 8)
  }, [q, products])

  const go = (id: string) => {
    setQ('')
    setOpen(false)
    inputRef.current?.blur()
    navigate(`/product/${id}/tests`)
  }

  return (
    <div className="relative">
      <label className="flex items-center">
        <span className="sr-only">Search batches and products</span>
        <Search size={15} className="pointer-events-none absolute left-3" style={{ color: theme.colors.textSecondary }} />
        <input
          ref={inputRef}
          value={q}
          onChange={e => { setQ(e.target.value); setOpen(true); setActive(0) }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(a + 1, matches.length - 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(a - 1, 0)) }
            if (e.key === 'Enter' && matches[active]) go(matches[active]._id)
            if (e.key === 'Escape') { setQ(''); inputRef.current?.blur() }
          }}
          placeholder="Search batches, products…"
          className="h-10 w-[280px] max-w-full rounded-pill border pl-9 pr-3 text-[13px] outline-none focus:ring-2"
          style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.surface, color: theme.colors.text }}
          role="combobox"
          aria-expanded={open && matches.length > 0}
          aria-controls="search-results"
        />
      </label>
      {open && q.trim() && (
        <ul
          id="search-results"
          role="listbox"
          className="absolute right-0 z-50 mt-2 w-[340px] overflow-hidden rounded-xl border py-1 shadow-lg"
          style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
        >
          {matches.length === 0 && (
            <li className="px-4 py-3 text-[13px]" style={{ color: theme.colors.textSecondary }}>No batch or product matches “{q}”.</li>
          )}
          {matches.map((p, i) => (
            <li
              key={p._id}
              role="option"
              aria-selected={i === active}
              onMouseDown={() => go(p._id)}
              onMouseEnter={() => setActive(i)}
              className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-[13px]"
              style={{ backgroundColor: i === active ? theme.colors.surfaceVariant : 'transparent', color: theme.colors.text }}
            >
              <span className="truncate font-medium">{p.productName}</span>
              <span className="font-mono text-xs" style={{ color: theme.colors.textSecondary }}>{p.batchNumber}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
