export interface Specification {
  id: string
  testName: string
  specification: string
  reference: string
  isNumerical: boolean
  min?: string
  max?: string
  unit?: string
}

export const unitOptions = [
  { label: '—', value: '' },
  ...['ppm', 'cfu/g', 'cfu/ml', 'absent', 'g/ml', '%', '%w/w', '%v/v', '%w/v', 'minute', 'mg/g', 'mg/ml', 'm.Pa.s', 'Pa.s', 'cP']
    .sort()
    .map(u => ({ label: u, value: u })),
  { label: 'Other', value: 'Other' },
]

export const referenceOptions = ['inhouse', 'USP', 'EP', 'Eur.ph'].map(r => ({ label: r, value: r }))

// A recorded test-result entry — always has a testId and createdAt, plus one
// key per specification's testName holding the submitted value.
export interface SubmittedResult {
  testId: string
  createdAt?: string
  [specName: string]: unknown
}

export const NON_NUMERICAL_CHOICES = ['Confirm', 'Complies', 'Positive', 'Not Confirm', 'Not Complies', 'Not Positive', 'Other']

// For a % spec, a limit of 0 means "no limit on that side" rather than a
// literal 0% bound — "0 - 5%" reads as a range, but it's really a ceiling.
export function formatRange(min: string | undefined, max: string | undefined, unit: string | undefined) {
  if (unit === '%') {
    if (min === '0' && max) return `no more than ${max}%`
    if (max === '0' && min) return `no less than ${min}%`
  }
  return `${min} - ${max} ${unit || ''}`.trim()
}

// Limits that actually bound a value. On a % spec a "0" limit means "no limit
// on that side" (see formatRange), so it must not be enforced.
export function effectiveLimits(spec: Pick<Specification, 'min' | 'max' | 'unit'>): { min?: number; max?: number } {
  const noLimit = (v: string | undefined) => v === undefined || v === '' || (spec.unit === '%' && v === '0')
  const min = noLimit(spec.min) ? undefined : parseFloat(spec.min!)
  const max = noLimit(spec.max) ? undefined : parseFloat(spec.max!)
  return { min: Number.isNaN(min) ? undefined : min, max: Number.isNaN(max) ? undefined : max }
}

export function isOutsideLimits(spec: Pick<Specification, 'min' | 'max' | 'unit'>, value: number): boolean {
  const { min, max } = effectiveLimits(spec)
  return (min !== undefined && value < min) || (max !== undefined && value > max)
}
