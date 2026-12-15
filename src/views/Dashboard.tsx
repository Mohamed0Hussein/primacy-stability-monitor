import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import moment from 'moment'
import { useTheme } from '../hooks/useTheme'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { activityFeed, allPulls } from '../utils/schedule'
import ROUTE_PATHS from '../constants/route_paths'
import { PageHeader } from '../design/PageHeader'
import { SummaryTile } from '../design/SummaryTile'
import { PullTable } from '../design/PullTable'
import { AuditTrail } from '../design/AuditTrail'
import { useProducts } from '../design/useProducts'

export default function Dashboard() {
  const { theme } = useTheme()
  const { products, isLoading } = useProducts()

  const pulls = useMemo(() => allPulls(products), [products])
  const open = pulls.filter(p => p.status !== 'completed')
  const overdue = open.filter(p => p.status === 'overdue')
  const dueSoon = open.filter(p => p.status === 'due-soon')
  const nextUp = [...overdue, ...open.filter(p => p.status !== 'overdue')].slice(0, 8)
  const incomplete = products.filter(p => !p.specifications || p.specifications.length === 0)
  const onStability = products.filter(p => p.expiryDate && moment(p.expiryDate).isAfter(moment())).length
  const events = useMemo(() => activityFeed(products), [products])

  return (
    <div className="flex flex-col gap-6 px-8 py-7">
      <PageHeader trail={`QC / Stability / ${moment().format('DD MMM YYYY')}`} title="Dashboard" />

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryTile label="Overdue pulls" value={overdue.length} tone={overdue.length ? 'error' : 'default'} flag={overdue.length > 0} />
        <SummaryTile label="Due in the next 7 days" value={dueSoon.length} tone={dueSoon.length ? 'warning' : 'default'} />
        <SummaryTile label="Batches on stability" value={onStability} />
        <SummaryTile
          label="Missing specifications"
          value={incomplete.length}
          tone={incomplete.length ? 'warning' : 'default'}
          hint={incomplete.length ? 'Complete them under Products under testing' : undefined}
        />
      </section>

      {isLoading ? (
        <LoadingSpinner fullScreen={false} size="md" loadingLabel="Loading..." />
      ) : (
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex min-w-0 flex-[3_1_640px] flex-col gap-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[15px] font-semibold">Next pulls</h2>
              <Link to={ROUTE_PATHS.WITHDRAWAL_LIST} className="text-[13px] font-semibold hover:underline" style={{ color: theme.colors.primary }}>
                Full schedule →
              </Link>
            </div>
            <PullTable pulls={nextUp} empty="Nothing due — every scheduled pull has a result." />
          </div>
          <div className="min-w-0 flex-[1_1_260px]">
            <AuditTrail events={events} />
          </div>
        </div>
      )}
    </div>
  )
}
