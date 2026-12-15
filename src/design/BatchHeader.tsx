import { Link } from 'react-router-dom'
import moment from 'moment'
import { useTheme } from '../hooks/useTheme'
import { Product } from '../types/product'
import ROUTE_PATHS from '../constants/route_paths'
import { PageHeader } from './PageHeader'
import { SummaryTile } from './SummaryTile'

const fmt = (d?: string) => (d ? moment(d).format('DD/MM/YYYY') : '—')

export function BatchHeader({ product, upcoming, completed, overdue }: { product: Product; upcoming: number; completed: number; overdue: number }) {
  const { theme } = useTheme()
  const facts: [string, string | undefined][] = [
    ['Dosage form', product.dosageForm], ['Strength', product.strength], ['Pack', product.packType],
    ['Batch size', product.batchSize], ['Stability start', fmt(product.stabilityDate)], ['Expiry', fmt(product.expiryDate)],
  ]
  return (
    <div className="flex flex-col gap-5 px-8 pt-7">
      <PageHeader
        trail={`QC / Products / ${product.batchNumber}`}
        title={product.productName}
        actions={
          <Link
            to={`/product/${product._id}/report`}
            className="border px-4 py-2.5 text-sm font-medium"
            style={{ borderColor: theme.colors.primary, color: theme.colors.primary }}
          >
            Stability report
          </Link>
        }
      />
      <dl
        className="grid grid-cols-3 gap-px border lg:grid-cols-6"
        style={{ borderColor: theme.colors.rule, backgroundColor: theme.colors.border }}
      >
        {facts.map(([k, v]) => (
          <div key={k} className="px-4 py-3" style={{ backgroundColor: theme.colors.surface }}>
            <dt className="text-xs" style={{ color: theme.colors.textSecondary }}>{k}</dt>
            <dd className="mt-0.5 text-sm font-medium" style={{ color: theme.colors.text }}>{v || '—'}</dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-3 gap-4">
        <SummaryTile label="Overdue" value={overdue} tone={overdue ? 'error' : 'default'} flag={overdue > 0} />
        <SummaryTile label="Upcoming" value={upcoming} />
        <SummaryTile label="Completed" value={completed} tone="success" />
      </div>
      <Link to={ROUTE_PATHS.PRODUCTS_UNDER_TESTING} className="text-[13px] hover:underline print:hidden" style={{ color: theme.colors.primary }}>
        ← All products under testing
      </Link>
    </div>
  )
}
