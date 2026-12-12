import { useEffect, useRef, useState } from 'react'

// Dates are handled as UTC midnight to avoid timezone drift.
export const d = (iso) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))
export const DAY = 86400000

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function fmt(t, short = false) {
  const x = new Date(t)
  const m = MONTHS[x.getUTCMonth()]
  return short ? `${m} ${x.getUTCFullYear()}` : `${m} ${x.getUTCDate()}, ${x.getUTCFullYear()}`
}

export function todayUTC() {
  const n = new Date()
  return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())
}

// Measure an element's width so SVG figures draw at real pixel size.
export function useWidth() {
  const ref = useRef(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

// The running example from the case study draft (sections 4.2 and 5).
export const ALICE = {
  episodes: [
    { id: 'e1', t: d('2024-09-14'), text: 'I work at Shopify!' },
    { id: 'e2', t: d('2025-05-13'), text: 'I just got fired from Shopify.' },
    { id: 'e3', t: d('2026-12-04'), text: 'I just got a new job at Acme!' },
  ],
  facts: [
    { id: 'f1', from: 'Alice', rel: 'WORKS_AT', to: 'Shopify', valid: d('2024-09-14'), invalid: d('2025-05-13'), source: 'e1' },
    { id: 'f2', from: 'Alice', rel: 'FIRED_FROM', to: 'Shopify', valid: d('2025-05-13'), invalid: null, source: 'e2' },
    { id: 'f3', from: 'Alice', rel: 'WORKS_AT', to: 'Acme', valid: d('2026-12-04'), invalid: null, source: 'e3' },
  ],
}

export const isValidAt = (f, t) => t >= f.valid && (f.invalid == null || t < f.invalid)

export function answerAt(t) {
  const [e1, e2, e3] = ALICE.episodes
  if (t < e1.t) return { short: 'Unknown', long: 'Kairos has no fact about where Alice works yet.' }
  if (t < e2.t) return { short: 'Shopify', long: 'Alice works at Shopify.' }
  if (t < e3.t) return { short: 'No employer', long: 'Alice has no current employer. She was fired from Shopify on May 13, 2025.' }
  return { short: 'Acme', long: 'Alice works at Acme.' }
}

// Lets the home page index jump to a case study section after the page switches.
export const nav = { pendingSection: null }
export function openSection(id) {
  nav.pendingSection = id
  window.location.hash = 'case-study'
}
