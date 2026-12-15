import { useMemo, useState } from 'react'
import moment from 'moment'
import { Printer } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { Button } from '../components/common/Button'
import { MonthPicker } from '../components/common/MonthPicker'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { printSection } from '../utils/print'
import { activityFeed, allPulls } from '../utils/schedule'
import { PageHeader } from '../design/PageHeader'
import { SummaryTile } from '../design/SummaryTile'
import { PullTable } from '../design/PullTable'
import { AuditTrail } from '../design/AuditTrail'
import { useProducts } from '../design/useProducts'

export default function WithdrawalList() {
  const { theme } = useTheme()
  const [targetMonth, setTargetMonth] = useState(() => moment())
  const { products, isLoading } = useProducts()

  const pulls = useMemo(
    () => allPulls(products).filter(p => p.date.isSame(targetMonth, 'month')),
    [products, targetMonth]
  )
  const events = useMemo(() => activityFeed(products), [products])
  const count = (s: string) => pulls.filter(p => p.status === s).length
  const overdue = count('overdue')

  return (
    <div className="flex flex-col gap-6 px-8 py-7">
      <PageHeader
        trail="QC / Stability / Withdrawals"
        title="Monthly withdrawal schedule"
        actions={
          <>
            <span className="text-[13px]" style={{ color: theme.colors.textSecondary }}>Month</span>
            <MonthPicker value={targetMonth} onChange={setTargetMonth} />
            <Button variant="secondary" onClick={() => printSection('printable-withdrawal')}>
              <Printer size={16} />
              Print list
            </Button>
          </>
        }
      />

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryTile label="Pulls this month" value={pulls.length} />
        <SummaryTile label="Overdue" value={overdue} tone={overdue ? 'error' : 'default'} flag={overdue > 0} />
        <SummaryTile label="Results pending entry" value={pulls.length - count('completed')} />
        <SummaryTile label="Completed" value={count('completed')} tone="success" />
      </section>

      {isLoading ? (
        <LoadingSpinner fullScreen={false} size="md" loadingLabel="Loading schedule..." />
      ) : (
        <div className="flex flex-wrap items-start gap-6">
          <div id="printable-withdrawal" className="min-w-0 flex-[3_1_640px]">
            <h2 className="mb-1 hidden text-xl font-bold text-black print:block">
              Monthly withdrawal schedule — {targetMonth.format('MMMM YYYY')}
            </h2>
            <PullTable pulls={pulls} empty={`No withdrawals scheduled for ${targetMonth.format('MMMM YYYY')}.`} />
          </div>
          <div className="min-w-0 flex-[1_1_260px] print:hidden">
            <AuditTrail events={events} />
          </div>
        </div>
      )}
    </div>
  )
}
