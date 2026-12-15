import moment from 'moment'
import { Product, ScheduledTest } from '../types/product'
import { Specification, SubmittedResult } from '../constants/specifications'
import { formatCondition, getPeriodsForCondition } from '../constants/stability_conditions'

export type PullStatus = 'completed' | 'overdue' | 'due-soon' | 'upcoming'

// One scheduled withdrawal ("pull") of one batch at one condition/period.
export interface Pull {
  productId: string
  testId?: string
  productName: string
  batchNumber: string
  condition: string
  period: string
  date: moment.Moment
  status: PullStatus
  specNumbers: number[]
  specs: Specification[]
  result?: SubmittedResult
  nearLimit: string[]
}

const DUE_SOON_DAYS = 7
// A numeric result within this fraction of its limit range is flagged as
// trending toward the limit.
const NEAR_LIMIT_FRACTION = 0.1

export function latestResult(product: Product, testId?: string): SubmittedResult | undefined {
  if (!testId) return undefined
  return (product.testsResults || [])
    .filter(r => r.testId === testId)
    .reduce<SubmittedResult | undefined>(
      (latest, r) => (!latest || moment(r.createdAt).isAfter(latest.createdAt) ? r : latest),
      undefined
    )
}

export function pullStatus(date: moment.Moment, hasResult: boolean, today = moment().startOf('day')): PullStatus {
  if (hasResult) return 'completed'
  const diff = date.clone().startOf('day').diff(today, 'days')
  if (diff < 0) return 'overdue'
  if (diff <= DUE_SOON_DAYS) return 'due-soon'
  return 'upcoming'
}

export function isOutOfLimits(spec: Specification, raw: unknown): boolean {
  if (!spec.isNumerical) return false
  const v = parseFloat(String(raw ?? ''))
  if (isNaN(v)) return false
  return (!!spec.min && v < parseFloat(spec.min)) || (!!spec.max && v > parseFloat(spec.max))
}

// Within the limits, but close to one edge of them.
export function isNearLimit(spec: Specification, raw: unknown): boolean {
  if (!spec.isNumerical || isOutOfLimits(spec, raw)) return false
  const v = parseFloat(String(raw ?? ''))
  const min = parseFloat(spec.min ?? '')
  const max = parseFloat(spec.max ?? '')
  if (isNaN(v)) return false
  // "0" on a % spec means no limit on that side (see formatRange).
  const hasMin = !isNaN(min) && !(spec.unit === '%' && spec.min === '0')
  const hasMax = !isNaN(max) && !(spec.unit === '%' && spec.max === '0')
  if (hasMin && hasMax && max > min) {
    const margin = (max - min) * NEAR_LIMIT_FRACTION
    return v - min <= margin || max - v <= margin
  }
  if (hasMax) return v >= max * (1 - NEAR_LIMIT_FRACTION)
  if (hasMin) return v <= min * (1 + NEAR_LIMIT_FRACTION)
  return false
}

// Tests grouped per condition, in schedule order, each labelled with its
// period (Initial, 1M, 3M…) — the period isn't stored, it's the test's
// position within its condition's schedule.
export function testsByCondition(product: Product): Map<string, { test: ScheduledTest; period: string }[]> {
  const map = new Map<string, ScheduledTest[]>()
  for (const t of product.tests || []) {
    const list = map.get(t.condition) || []
    list.push(t)
    map.set(t.condition, list)
  }
  const out = new Map<string, { test: ScheduledTest; period: string }[]>()
  for (const [condition, tests] of map) {
    const periods = getPeriodsForCondition(condition)
    out.set(
      condition,
      [...tests]
        .sort((a, b) => moment(a.date).diff(moment(b.date)))
        .map((test, i) => ({ test, period: periods[i] || `#${i + 1}` }))
    )
  }
  return out
}

export function specsForTest(product: Product, test: ScheduledTest): { specs: Specification[]; numbers: number[] } {
  const all = product.specifications || []
  const ids = test.specificationIds ?? all.map(s => s.id)
  const specs: Specification[] = []
  const numbers: number[] = []
  all.forEach((s, i) => {
    if (ids.includes(s.id)) {
      specs.push(s)
      numbers.push(i + 1)
    }
  })
  return { specs, numbers }
}

export function pullsForProduct(product: Product, today = moment().startOf('day')): Pull[] {
  const pulls: Pull[] = []
  for (const [condition, entries] of testsByCondition(product)) {
    for (const { test, period } of entries) {
      const result = latestResult(product, test._id)
      const date = moment(test.date)
      const { specs, numbers } = specsForTest(product, test)
      pulls.push({
        productId: product._id,
        testId: test._id,
        productName: product.productName,
        batchNumber: product.batchNumber,
        condition,
        period,
        date,
        status: pullStatus(date, !!result, today),
        specNumbers: numbers,
        specs,
        result,
        nearLimit: result ? specs.filter(s => isNearLimit(s, result[s.testName])).map(s => s.testName) : [],
      })
    }
  }
  return pulls.sort((a, b) => a.date.diff(b.date))
}

export function allPulls(products: Product[], today = moment().startOf('day')): Pull[] {
  return products.flatMap(p => pullsForProduct(p, today)).sort((a, b) => a.date.diff(b.date))
}

// Specs whose most recent result is near (but within) its limit — used to
// warn on the *next* pull of the same condition.
export function trendingSpecs(product: Product, condition: string): string[] {
  const done = pullsForProduct(product).filter(p => p.condition === condition && p.result)
  return done.length ? done[done.length - 1].nearLimit : []
}

export function specRangeLabel(spec: Specification): string {
  if (!spec.isNumerical) return spec.specification || '—'
  const unit = spec.unit || ''
  if (unit === '%' && spec.min === '0' && spec.max) return `NMT ${spec.max} %`
  if (unit === '%' && spec.max === '0' && spec.min) return `NLT ${spec.min} %`
  if (spec.min && spec.max) return `${spec.min} – ${spec.max} ${unit}`.trim()
  if (spec.max) return `NMT ${spec.max} ${unit}`.trim()
  if (spec.min) return `NLT ${spec.min} ${unit}`.trim()
  return spec.specification || '—'
}

export type ActivityKind = 'registered' | 'result' | 'edit'

export interface ActivityEvent {
  kind: ActivityKind
  at: moment.Moment
  productId: string
  productName: string
  batchNumber: string
  title: string
  detail: string
  changes?: { field: string; from: string; to: string }[]
}

const FIELD_LABELS: Record<string, string> = {
  productName: 'Product name', dosageForm: 'Dosage form', strength: 'Strength', packType: 'Pack',
  size: 'Size', conditions: 'Conditions', batchNumber: 'Batch number', batchType: 'Batch type',
  batchSize: 'Batch size', apiBatchNumbers: 'API batch numbers', manufacturingDate: 'Manufactured',
  stabilityDate: 'Stability start', expiryDate: 'Expiry',
}

export function fieldLabel(field: string) {
  return FIELD_LABELS[field] || field
}

export function formatFieldValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (Array.isArray(value)) return value.join(', ') || '—'
  const s = String(value)
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return moment(s).format('DD/MM/YYYY')
  return s
}

// Basic-info edits: each history entry holds the values *before* that edit;
// the value after it is the next entry's snapshot, or the current value.
export function editChanges(product: Product) {
  const history = [...(product.editHistory || [])].sort((a, b) => moment(a.editedAt).diff(b.editedAt))
  return history.map((entry, i) => {
    const changes = Object.entries(entry.previousValues || {}).map(([field, from]) => {
      const later = history.slice(i + 1).find(h => field in (h.previousValues || {}))
      const to = later ? later.previousValues[field] : (product as unknown as Record<string, unknown>)[field]
      return { field: fieldLabel(field), from: formatFieldValue(from), to: formatFieldValue(to) }
    }).filter(c => c.from !== c.to)
    return { at: moment(entry.editedAt), changes }
  }).filter(e => e.changes.length > 0)
}

export function activityFeed(products: Product[]): ActivityEvent[] {
  const events: ActivityEvent[] = []
  for (const p of products) {
    const base = { productId: p._id, productName: p.productName, batchNumber: p.batchNumber }
    if (p.createdAt) {
      events.push({ ...base, kind: 'registered', at: moment(p.createdAt), title: 'Product registered', detail: `${p.batchNumber} · ${p.productName}` })
    }
    const pulls = pullsForProduct(p)
    for (const r of p.testsResults || []) {
      if (!r.createdAt) continue
      const pull = pulls.find(x => x.testId === r.testId)
      events.push({
        ...base, kind: 'result', at: moment(r.createdAt),
        title: `Result entered${pull ? ` · ${pull.period}` : ''}`,
        detail: `${p.batchNumber}${pull ? ` · ${formatCondition(pull.condition)}` : ''}`,
      })
    }
    for (const e of editChanges(p)) {
      events.push({
        ...base, kind: 'edit', at: e.at,
        title: e.changes.length === 1 ? `${e.changes[0].field} edited` : `${e.changes.length} fields edited`,
        detail: `${p.batchNumber} · ${e.changes.map(c => `${c.from} → ${c.to}`).join('; ')}`,
        changes: e.changes,
      })
    }
  }
  const now = moment()
  return events.filter(e => !e.at.isAfter(now)).sort((a, b) => b.at.diff(a.at))
}
