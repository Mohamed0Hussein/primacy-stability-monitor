import { desktop } from '../platform/desktop'

// Prints only the element with the given id, hiding everything else on the
// page/modal. Needed because a page/modal can contain more than one
// printable block (e.g. two conditions' reports, or a modal's "Last
// Submitted Results" alongside a report) — CSS alone can't tell which one's
// print button was clicked, so we mark the target right before printing.
//
// The native print dialog may still be open when print() resolves, so the
// mark is cleared at the start of the next print rather than right after.
// It only has an effect in @media print (see index.css).
export function printSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  document.querySelectorAll('.print-active').forEach(n => n.classList.remove('print-active'))
  el.classList.add('print-active')
  desktop.print().catch(() => window.print())
}
