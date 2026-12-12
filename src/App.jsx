import { useEffect, useState } from 'react'
import Home from './Home.jsx'
import CaseStudy, { TOC } from './CaseStudy.jsx'
import DocPage from './DocPage.jsx'
import { QUICK_START, API } from './docs/data.js'
import './minimal.css'

// Minimal look in light or dark. Each page has two kinds of region:
// "hero" (nav, page header, footer) and "read" (long-form text and figures).
const THEMES = {
  light: { hero: 'tone-min', read: 'tone-min', min: true },
  dark: { hero: 'tone-min-dark', read: 'tone-min-dark', min: true, dark: true },
}

// Routes: #home, #case-study (chapter 1), #case-study/<chapter id>, #quick-start, #api
function routeFromHash() {
  const h = window.location.hash.replace(/^#\/?/, '')
  if (h === 'quick-start') return { page: 'quick-start' }
  if (h === 'api') return { page: 'api' }
  if (h === 'case-study' || h.startsWith('case-study/')) {
    const id = h.split('/')[1]
    return { page: 'case-study', section: TOC.some((t) => t.id === id) ? id : TOC[0].id }
  }
  return { page: 'home' }
}

function loadTheme() {
  try {
    const saved = localStorage.getItem('kairos-theme')
    if (saved && THEMES[saved]) return saved
  } catch {}
  return 'light'
}

export default function App() {
  const [route, setRoute] = useState(routeFromHash)
  const page = route.page
  const [theme, setTheme] = useState(loadTheme)

  useEffect(() => {
    const onHash = () => {
      setRoute(routeFromHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    try { localStorage.setItem('kairos-theme', theme) } catch {}
    document.documentElement.style.colorScheme = theme
  }, [theme])

  const tones = THEMES[theme]
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))

  return (
    <div className={`look-min${tones.dark ? ' look-min-dark' : ''} page-${page}`}>
      <MinNav page={page} tone={tones.hero} dark={tones.dark} onToggleTheme={toggleTheme} />
      {page === 'home' && <Home tones={tones} layout="bleed" />}
      {page === 'case-study' && <CaseStudy tones={tones} section={route.section} />}
      {page === 'quick-start' && <DocPage key="qs" tones={tones} doc={{ ...QUICK_START, route: 'quick-start' }} />}
      {page === 'api' && <DocPage key="api" tones={tones} doc={{ ...API, route: 'api' }} />}
      {page !== 'home' && (
        <footer className={`region footer ${tones.hero}`}>
          <div className="wrap">
            <span>Kairos is open source and self-hosted.</span>
          </div>
        </footer>
      )}
    </div>
  )
}

// Minimal look: one small floating bar instead of a top nav.
function MinNav({ page, tone, dark, onToggleTheme }) {
  const link = (href, id, label) => (
    <a href={href} aria-current={page === id ? 'page' : undefined}>{label}</a>
  )
  return (
    <nav className={`min-pill ${tone}`} aria-label="Main">
      <a href="#home" className="min-here">
        <Mark size={14} /> Kairos
      </a>
      {link('#case-study', 'case-study', 'Case study')}
      {link('#quick-start', 'quick-start', 'Quick start')}
      {link('#api', 'api', 'API')}
      <a href="https://github.com/kairos-memory/kairos">GitHub</a>
      <button type="button" className="theme-toggle" onClick={onToggleTheme} aria-pressed={dark} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
        {dark ? <SunIcon /> : <MoonIcon />}
      </button>
    </nav>
  )
}

function MoonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
    </svg>
  )
}
function SunIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

// Logo mark: two fact bars, one closed (retired) and one still open (current).
export function Mark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="5" width="12" height="5" rx="2.5" fill="var(--retired)" />
      <rect x="9" y="14" width="13" height="5" rx="2.5" fill="var(--now)" />
    </svg>
  )
}
