import './home.css'
import { Mark } from './App.jsx'

const STEPS = [
  {
    title: 'Ingest',
    rest: 'POST /v1/graphs/{id}/episodes',
    body: 'Send knowledge from agent chats, meeting notes, Linear issues or GitHub as plain text, speaker-labelled messages or JSON.',
  },
  {
    title: 'Build',
    body: 'Graphiti extracts entities and the facts that connect them, merges duplicates, and stores the result in Neo4j. When a new fact contradicts an old one, the old fact gets an end date instead of being deleted.',
  },
  {
    title: 'Recall',
    rest: 'POST /v1/search/context',
    body: 'Search combines keyword search (BM25), vector similarity and graph traversal, then uses each fact’s validity window to return the facts that held for the time in question.',
  },
]

const ACCESS = [
  { name: 'REST API', code: 'POST /v1/search/context' },
  { name: 'Python SDK', code: 'AsyncKairos' },
  { name: 'MCP server', code: '/mcp' },
]

import { useEffect, useRef, useState } from 'react'
import MarginGraph from './figures/MarginGraph.jsx'

// On wide screens the home page is laid out at a fixed design width and zoomed to fit the window,
// so the text column and the margin graph keep the same proportions at every window size.
// Below LOCK_MIN the page uses its normal responsive layout and shows no graph.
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

export default function Home({ tones, layout = 'current' }) {
  const merged = layout === 'merged'
  const mainRef = useRef(null)
  const scale = useLockScale()
  const locked = scale > 0
  const lockStyle = locked ? { width: DESIGN_W, zoom: scale, '--vw': `${DESIGN_W / 100}px` } : undefined
  return (
    <main ref={mainRef} className={`lay-${layout} ${tones.read}${locked ? ' has-margin locked' : ''}`} style={lockStyle}>
      {locked && <MarginGraph mainRef={mainRef} />}
      <section className={`region hero ${tones.hero}`}>
        <div className="wrap">
          {layout === 'bleed' ? (
            <div className="bleed">
              <div className="bleed-row"><h1 className="bleed-name">Kairos</h1></div>
              <div className="banner-row bleed-line">
                <p className="bleed-sub">An open&#8209;source, self&#8209;hosted memory system for AI agents.</p>
                <div className="hero-ctas">
                  <a className="btn primary" href="#case-study">Read the case study</a>
                  <a className="btn" href="https://github.com/kairos-memory/kairos">View on GitHub</a>
                </div>
              </div>
            </div>
          ) : layout === 'banner' ? (
            <div className="banner">
              <h1 className="banner-name">Kairos</h1>
              <div className="banner-row">
                <p className="banner-sub">An open&#8209;source, self&#8209;hosted memory system for AI agents.</p>
                <div className="hero-ctas">
                  <a className="btn primary" href="#case-study">Read the case study</a>
                  <a className="btn" href="https://github.com/kairos-memory/kairos">View on GitHub</a>
                </div>
              </div>
            </div>
          ) : (
          <div className="hero-head">
            <div>
              <h1>Kairos is an open&#8209;source, self&#8209;hosted memory system for AI agents.</h1>
              <p className="hero-sub">When facts change, Kairos keeps the history.</p>
            </div>
            <div className="hero-side">
              <p className="hero-name"><Mark size={30} /> Kairos</p>
              <div className="hero-ctas">
                <a className="btn primary" href="#case-study">Read the case study</a>
                <a className="btn" href="https://github.com/kairos-memory/kairos">View on GitHub</a>
              </div>
            </div>
          </div>
          )}
        </div>
      </section>

      <section className={`region band ${tones.read}`}>
        <div className="wrap">
          <h2 className="band-title">How Kairos works</h2>
          <ol className="flow">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="flow-n" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                {merged && (
                  <div className="flow-calls">
                    {s.rest ? (
                      <>
                        <span className="flow-calls-k">Call it with</span>
                        <span>REST API <code>{s.rest}</code></span>
                        <span>Python SDK <code>AsyncKairos</code></span>
                        <span>MCP server <code>/mcp</code></span>
                      </>
                    ) : (
                      <span className="flow-calls-k">Runs inside Kairos</span>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`region band ${tones.read}`} aria-label="Read more">
        <div className="wrap">
          <nav className="home-index">
            {[
              ['#case-study', 'Case study', 'Why AI applications forget, how memory systems try to fix it, and how we built Kairos on a bi-temporal knowledge graph: its architecture, a walkthrough, benchmarks, and the design decisions behind it.'],
              ['#quick-start', 'Quick start', 'Run Kairos on your own host with Docker Compose, sign in to the dashboard and invite developers, then connect an application through the Python SDK or an agent through the MCP server, and save your first memory.'],
              ['#api', 'API', 'The HTTP API behind the SDK and the MCP server: API keys and admin tokens, user and shared graphs, ingestion configs, memories with retry and delete, search presets, context blocks and error codes.'],
            ].map(([href, name, summary]) => (
              <a key={href} href={href} className="home-index-item">
                <span className="home-index-name">{name}</span>
                <span className="home-index-summary">{summary}</span>
                <span className="home-index-arrow" aria-hidden="true">→</span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section id="team" className={`region band ${tones.read}`}>
        <div className="wrap">
          <h2 className="band-title">The team</h2>
          <ul className="team">
            {[
              ['Christine Lin', 'Canada'],
              ['Dan Luna', 'USA'],
              ['Hugo Ma', 'Canada'],
              ['Zach Rodland', 'USA'],
            ].map(([n, where]) => (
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
      <footer className={`region footer ${tones.hero} lay-bleed`}>
        <div className="wrap">
          <span>Kairos is open source and self-hosted.</span>
        </div>
      </footer>
    </main>
  )
}
