import './home.css'
import { useEffect, useState } from 'react'
import { DOCS, TEAM, GITHUB } from './homeContent.js'
import FlowGraph from './figures/FlowGraph.jsx'
import Duck, { DuckFoot, LogoWord } from './Duck.jsx'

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

export default function Home({ tones, logo }) {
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
                {logo ? (
                  <a className="btn btn-gh" href={GITHUB} aria-label="View on GitHub">
                    <Duck className="btn-gh-duck" /> <LogoWord text="GitHub" />
                  </a>
                ) : (
                  <a className="btn" href={GITHUB}>View on GitHub</a>
                )}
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
