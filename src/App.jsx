import Duck, { LogoWord } from './Duck.jsx'
import { useEffect, useState } from 'react'
import Home from './Home.jsx'
import CaseStudy, { TOC } from './CaseStudy.jsx'
import DocPage from './DocPage.jsx'
import { QUICK_START, API } from './docs/data.js'
import './minimal.css'
import '@fontsource/montserrat/800.css'
import './logo.css'

// Minimal look in light or dark. Each page has two kinds of region:
// "hero" (nav, page header) and "read" (long-form text and figures).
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

const PAGE_TITLES = { 'case-study': 'Case study', 'quick-start': 'Quick start', api: 'API' }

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

  // browser tab title per page
  useEffect(() => {
    document.title = PAGE_TITLES[page] ? `Kairos — ${PAGE_TITLES[page]}` : 'Kairos'
  }, [page])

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
    </div>
  )
}

// Minimal look: a thin bar fixed across the top of the page.
function MinNav({ page, tone, dark, onToggleTheme }) {
  const link = (href, id, label) => (
    <a href={href} aria-current={page === id ? 'page' : undefined}>{label}</a>
  )
  return (
    <nav className={`min-pill ${tone}`} aria-label="Main">
      <a href="#home" className="min-here">
        <Duck className="pill-duck" /> <LogoWord text="Kairos" />
      </a>
      {/* The landing page has its own buttons, so the page links only show on the other pages, centred in the bar */}
      {page !== 'home' && (
        <span className="min-links">
          {link('#case-study', 'case-study', 'Case study')}
          {link('#quick-start', 'quick-start', 'Quick start')}
          {link('#api', 'api', 'API')}
          <a href="https://github.com/kairos-memory/kairos">GitHub</a>
        </span>
      )}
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
