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

export default function Home({ tones, layout = 'current' }) {
  const merged = layout === 'merged'
  return (
    <main className={`lay-${layout}`}>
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

      {!merged && <section className={`region band ${tones.read}`}>
        <div className="wrap">
          <h2 className="band-title">Three ways in</h2>
          <div className="access">
            {ACCESS.map((a) => (
              <div key={a.name} className="access-item">
                <h3>{a.name}</h3>
                <code>{a.code}</code>
              </div>
            ))}
          </div>
        </div>
      </section>}

      <section id="team" className={`region band ${tones.read}`}>
        <div className="wrap">
          <h2 className="band-title">The team</h2>
          <p className="sample-note">Placeholder names and roles.</p>
          <ul className="team">
            {['Team member one', 'Team member two', 'Team member three', 'Team member four'].map((n) => (
              <li key={n}>
                <div className="avatar" aria-hidden="true" />
                <div>
                  <h3>{n}</h3>
                  <p>Software engineer, City</p>
                  <p className="links"><a href="#home">LinkedIn</a> <a href="#home">GitHub</a> <a href="#home">Website</a></p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
