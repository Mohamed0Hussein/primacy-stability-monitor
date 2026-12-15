import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../hooks/useTheme'
import { useToast } from '../hooks/useToast'
import { Button } from '../components/common/Button'
import { NON_NUMERICAL_CHOICES, Specification } from '../constants/specifications'
import { formatCondition } from '../constants/stability_conditions'
import { Pull, isNearLimit, isOutOfLimits, specRangeLabel } from '../utils/schedule'

interface ResultsGridProps {
  condition: string
  pulls: Pull[]
  specifications: Specification[]
  focusTestId?: string | null
  saving: string | null
  onSave: (testId: string, values: Record<string, string>) => void
}

const isOpen = (p: Pull) => p.status === 'overdue' || p.status === 'due-soon'

export function ResultsGrid({ condition, pulls, specifications, focusTestId, saving, onSave }: ResultsGridProps) {
  const { theme } = useTheme()
  const { error: showError } = useToast()
  const [unlocked, setUnlocked] = useState<Set<string>>(() => new Set(focusTestId ? [focusTestId] : []))
  const [values, setValues] = useState<Record<string, Record<string, string>>>({})
  const [other, setOther] = useState<Record<string, Record<string, boolean>>>({})
  const firstInput = useRef<HTMLInputElement | HTMLSelectElement | null>(null)

  useEffect(() => {
    if (focusTestId && pulls.some(p => p.testId === focusTestId)) firstInput.current?.focus()
  }, [focusTestId, pulls])

  const editable = (p: Pull) => !!p.testId && !p.result && (isOpen(p) || unlocked.has(p.testId))
  const applies = (p: Pull, spec: Specification) => p.specs.some(s => s.id === spec.id)
  const setValue = (testId: string, spec: string, v: string) =>
    setValues(prev => ({ ...prev, [testId]: { ...prev[testId], [spec]: v } }))

  const save = (p: Pull) => {
    const entered = values[p.testId!] || {}
    const missing = p.specs.filter(s => !entered[s.testName]?.trim())
    if (missing.length) {
      showError(`Enter ${p.period} results for: ${missing.map(s => s.testName).join(', ')}`)
      return
    }
    const bad = p.specs.filter(s => s.isNumerical && isNaN(parseFloat(entered[s.testName])))
    if (bad.length) {
      showError(`Must be a number: ${bad.map(s => s.testName).join(', ')}`)
      return
    }
    onSave(p.testId!, entered)
  }

  const th = 'px-3 py-2.5 text-left text-xs font-semibold whitespace-nowrap'
  const td = 'px-3 py-2.5 text-[13px] align-middle'
  let focusAssigned = false

  return (
    <section aria-label={`Results ${formatCondition(condition)}`} className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold" style={{ color: theme.colors.textSecondary }}>{formatCondition(condition)}</h3>
      <div className="overflow-x-auto rounded-xl border" style={{ borderColor: theme.colors.border, backgroundColor: theme.colors.paper }}>
        <table className="w-full border-separate border-spacing-0">
          <thead>
            <tr>
              <th className={th} style={{ color: theme.colors.textSecondary, borderBottom: `1px solid ${theme.colors.border}`, width: 36 }}>#</th>
              <th className={th} style={{ color: theme.colors.textSecondary, borderBottom: `1px solid ${theme.colors.border}` }}>Test</th>
              <th className={th} style={{ color: theme.colors.textSecondary, borderBottom: `1px solid ${theme.colors.border}` }}>Acceptance</th>
              {pulls.map(p => (
                <th
                  key={p.testId}
                  className={th}
                  style={{
                    color: editable(p) ? theme.colors.warning : theme.colors.textSecondary,
                    borderBottom: `1px solid ${theme.colors.border}`,
                    backgroundColor: p.testId === focusTestId ? `${theme.colors.warning}14` : undefined,
                  }}
                >
                  <div>{p.period}</div>
                  <div className="font-mono text-[10px] font-normal">{p.date.format('DD/MM/YY')}</div>
                  {!p.result && !editable(p) && p.testId && (
                    <button
                      type="button"
                      onClick={() => setUnlocked(prev => new Set(prev).add(p.testId!))}
                      className="mt-0.5 text-[10px] font-semibold underline"
                      style={{ color: theme.colors.primary }}
                    >
                      enter early
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {specifications.map((spec, row) => (
              <tr key={spec.id}>
                <td className={`${td} font-mono`} style={{ color: theme.colors.textSecondary, borderBottom: `1px solid ${theme.colors.border}80` }}>{row + 1}</td>
                <td className={`${td} font-medium`} style={{ borderBottom: `1px solid ${theme.colors.border}80` }}>{spec.testName}</td>
                <td className={`${td} whitespace-nowrap`} style={{ borderBottom: `1px solid ${theme.colors.border}80` }}>{specRangeLabel(spec)}</td>
                {pulls.map(p => {
                  const cellStyle = { borderBottom: `1px solid ${theme.colors.border}80`, backgroundColor: p.testId === focusTestId ? `${theme.colors.warning}0D` : undefined }
                  if (!applies(p, spec)) return <td key={p.testId} className={td} style={{ ...cellStyle, color: theme.colors.muted }}>—</td>
                  if (p.result) {
                    const v = p.result[spec.testName]
                    const out = isOutOfLimits(spec, v)
                    const near = isNearLimit(spec, v)
                    return (
                      <td key={p.testId} className={`${td} whitespace-nowrap`} style={cellStyle}>
                        <span style={{ color: out ? theme.colors.error : near ? theme.colors.warning : theme.colors.text, fontWeight: out || near ? 600 : 400 }}>
                          {String(v ?? '—')}
                        </span>
                        {out && <span className="ml-1 text-[11px]" style={{ color: theme.colors.error }}>OOS</span>}
                        {near && <span className="ml-1 text-[11px]" style={{ color: theme.colors.warning }}>trend</span>}
                      </td>
                    )
                  }
                  if (!editable(p)) return <td key={p.testId} className={td} style={{ ...cellStyle, color: theme.colors.muted }}>not due</td>
                  const v = values[p.testId!]?.[spec.testName] ?? ''
                  const warn = spec.isNumerical && v !== '' && isOutOfLimits(spec, v)
                  const inputStyle = {
                    borderColor: warn ? theme.colors.error : theme.colors.warning,
                    backgroundColor: theme.colors.surface,
                    color: theme.colors.text,
                  }
                  const refProp = !focusAssigned && p.testId === focusTestId ? (focusAssigned = true, { ref: (el: HTMLInputElement | HTMLSelectElement | null) => { firstInput.current = el } }) : {}
                  return (
                    <td key={p.testId} className={td} style={cellStyle}>
                      {spec.isNumerical ? (
                        <input
                          {...refProp}
                          aria-label={`${p.period} ${spec.testName} result`}
                          inputMode="decimal"
                          placeholder="Enter"
                          value={v}
                          onChange={e => setValue(p.testId!, spec.testName, e.target.value)}
                          className="h-8 w-20 rounded-sm border px-2 text-[13px]"
                          style={inputStyle}
                        />
                      ) : other[p.testId!]?.[spec.testName] ? (
                        <input
                          aria-label={`${p.period} ${spec.testName} result`}
                          placeholder="Describe"
                          value={v}
                          onChange={e => setValue(p.testId!, spec.testName, e.target.value)}
                          className="h-8 w-28 rounded-sm border px-2 text-[13px]"
                          style={inputStyle}
                        />
                      ) : (
                        <select
                          {...refProp}
                          aria-label={`${p.period} ${spec.testName} result`}
                          value={v}
                          onChange={e => {
                            if (e.target.value === 'Other') {
                              setOther(prev => ({ ...prev, [p.testId!]: { ...prev[p.testId!], [spec.testName]: true } }))
                              setValue(p.testId!, spec.testName, '')
                            } else setValue(p.testId!, spec.testName, e.target.value)
                          }}
                          className="h-8 w-28 rounded-sm border px-1 text-[13px]"
                          style={inputStyle}
                        >
                          <option value="">Select</option>
                          {NON_NUMERICAL_CHOICES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
          {pulls.some(editable) && (
            <tfoot>
              <tr>
                <td colSpan={3} className="px-3 py-2.5 text-xs" style={{ color: theme.colors.textSecondary }}>
                  Out-of-limit values are allowed but flagged.
                </td>
                {pulls.map(p => (
                  <td key={p.testId} className="px-3 py-2.5">
                    {editable(p) && (
                      <Button size="sm" isLoading={saving === p.testId} onClick={() => save(p)}>
                        Save {p.period}
                      </Button>
                    )}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </section>
  )
}
