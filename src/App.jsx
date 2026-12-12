import { useEffect, useState } from 'react'
import Home from './Home.jsx'
import CaseStudy from './CaseStudy.jsx'
import './minimal.css'

// Minimal look in light or dark. Each page has two kinds of region:
// "hero" (nav, page header, footer) and "read" (long-form text and figures).
const THEMES = {
  light: { hero: 'tone-min', read: 'tone-min', min: true },
  dark: { hero: 'tone-min-dark', read: 'tone-min-dark', min: true, dark: true },
}

function pageFromHash() {
  return window.location.hash === '#case-study' ? 'case-study' : 'home'
}

function loadTheme() {
  try {
    const saved = localStorage.getItem('kairos-theme')
    if (saved && THEMES[saved]) return saved
  } catch {}
  return 'light'
}

export default function App() {
  const [page, setPage] = useState(pageFromHash)
  const [theme, setTheme] = useState(loadTheme)

  useEffect(() => {
    const onHash = () => {
      setPage(pageFromHash())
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
      {page === 'home'
        ? <Home tones={tones} layout="bleed" />
        : <CaseStudy tones={tones} />}
      <footer className={`region footer ${tones.hero} ${page === 'home' ? 'lay-bleed' : ''}`}>
        <div className="wrap">
          <span>Kairos is open source and self-hosted.</span>
        </div>
      </footer>
    </div>
  )
}

// Minimal look: one small floating bar instead of a top nav.
function MinNav({ page, tone, dark, onToggleTheme }) {
  return (
    <nav className={`min-pill ${tone}`} aria-label="Main">
      <a href="#home" className="min-here">
        <Mark size={14} /> Kairos{page === 'case-study' ? ' / Case study' : ''}
      </a>
      {page === 'case-study' ? <a href="#home">Home</a> : <a href="#case-study">Case study</a>}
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
