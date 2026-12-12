import './figures.css'

// Section 6.2: architecture, from the Kairos README.
export default function Architecture() {
  return (
    <figure className="mine-fig fig arch">
      <div className="arch-grid">
        <div className="arch-col">
          <p className="vocab-k">Sources</p>
          {['Agent chats', 'Meeting notes', 'Linear issues', 'GitHub'].map((s) => <div key={s} className="arch-box">{s}</div>)}
        </div>
        <div className="arch-arrow" aria-hidden="true" />
        <div className="arch-col">
          <p className="vocab-k">Ways in</p>
          {['REST API', 'Python SDK', 'MCP server'].map((s) => <div key={s} className="arch-box">{s}</div>)}
        </div>
        <div className="arch-arrow" aria-hidden="true" />
        <div className="arch-col core">
          <p className="vocab-k">Kairos API</p>
          <div className="arch-box strong">Auth, graph ownership, ingestion configs</div>
          <div className="arch-pair">
            <div className="arch-box store">PostgreSQL<small>identity, configs, original episodes</small></div>
            <div className="arch-box store">Graphiti → Neo4j<small>entities, facts, validity windows</small></div>
          </div>
          <div className="arch-box">LLM and embeddings</div>
        </div>
        <div className="arch-arrow" aria-hidden="true" />
        <div className="arch-col">
          <p className="vocab-k">Agents retrieve</p>
          {['Mark’s agent', 'Ivy’s agent', 'Alex’s agent'].map((s) => <div key={s} className="arch-box">{s}</div>)}
        </div>
      </div>
    </figure>
  )
}
