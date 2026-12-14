import './home.css'
import { useEffect, useState } from 'react'
import { DOCS, TEAM, GITHUB } from './homeContent.js'
import FlowGraph from './figures/FlowGraph.jsx'
import Duck, { DuckFoot } from './Duck.jsx'

// GitHub's mark (from GitHub's Octicons, MIT licence), for the "View on GitHub" button.
function GitHubMark() {
  return (
    <svg className="gh-mark" viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  )
}

// On wide screens the home page is laid out at a fixed design width and zoomed to fit the window,
// so the text column and the graph keep the same proportions at every window size.
// Below LOCK_MIN the page uses its normal responsive layout and the graph runs top to bottom.
const DESIGN_W = 1600
const LOCK_MIN = 1024

function useLockScale() {
  const get = () => {
    const w = document.documentElement.clientWidth
    return w >= LOCK_MIN ? w / DESIGN_W : 0
  }
  const [scale, setScale] = useState(get)
  useEffect(() => {
    const on = () => setScale(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return scale
}

export default function Home({ tones }) {
  const scale = useLockScale()
  const locked = scale > 0
  const lockStyle = locked ? { width: DESIGN_W, zoom: scale, '--vw': `${DESIGN_W / 100}px` } : undefined
  return (
    <main className={`lay-bleed ${tones.read}${locked ? ' locked' : ''}`} style={lockStyle}>
      <section className={`region hero ${tones.hero}`}>
        <div className="wrap">
          <div className="bleed">
            <div className="bleed-row"><h1 className="bleed-name">Kairos<Duck className="bleed-duck" /></h1></div>
            <div className="banner-row bleed-line">
              <p className="bleed-sub">An open&#8209;source, self&#8209;hosted memory system for AI agents.</p>
              <div className="hero-ctas">
                <a className="btn primary" href="#case-study">Read the case study</a>
                <a className="btn btn-gh" href={GITHUB}>
                  <GitHubMark /> GitHub
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={`region band ${tones.read}`}>
        <div className="wrap">
          <h2 className="band-title">How Kairos works</h2>
        </div>
        {locked ? <FlowGraph wide /> : <div className="wrap"><FlowGraph /></div>}
      </section>

      <section className={`region band ${tones.read}`} aria-label="Read more">
        <div className="wrap">
          <nav className="home-index">
            {DOCS.map(([href, name, summary]) => (
              <a key={href} href={href} className="home-index-item">
                <span className="home-index-name">{name}</span>
                <span className="home-index-summary">{summary}</span>
                <DuckFoot className="home-index-arrow" />
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section id="team" className={`region band ${tones.read}`}>
        <div className="wrap">
          <h2 className="band-title">The team</h2>
          <ul className="team">
            {TEAM.map(([n, where]) => (
              <li key={n}>
                <div className="avatar" aria-hidden="true" />
                <div>
                  <h3>{n}</h3>
                  <p>Software engineer, {where}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

    </main>
  )
}
