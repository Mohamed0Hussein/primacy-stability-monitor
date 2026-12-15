import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'

export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  const { theme } = useTheme()
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap gap-1.5 text-[13px] print:hidden" style={{ color: theme.colors.textSecondary }}>
      {items.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {item.to ? (
            <Link to={item.to} className="hover:underline" style={{ color: theme.colors.primary }}>{item.label}</Link>
          ) : (
            <span style={{ color: i === items.length - 1 ? theme.colors.text : undefined, fontWeight: i === items.length - 1 ? 500 : 400 }}>
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  )
}
