import { useWidth } from '../lib.js'
import './figures.css'

// Section 4: the graph before and after one new episode, with the steps in between.
const STEPS = [
  'Spot the entities. Alice and Shopify already exist, so their nodes are reused.',
  'Extract the new fact: Alice FIRED_FROM Shopify.',
  'Find related facts by following edges from those nodes. WORKS_AT matches.',
  'An LLM judges that being fired ends WORKS_AT. It gets an end date and stays as history.',
]

export default function GraphSteps() {
  return (
    <figure className="mine-fig fig gs">
      <div className="gs-pair">
        <Panel title="After episode 1" ep="Sep 14, 2024" quote="I work at Shopify!" after={false} />
        <Panel title="After episode 2" ep="May 13, 2025" quote="I just got fired from Shopify." after />
      </div>
    </figure>
  )
}

function Panel({ title, ep, quote, after }) {
  const [ref, W] = useWidth()
  const H = 260
  const ax = Math.max(52, W * 0.15), sx = Math.min(W - 52, W * 0.85), ny = H / 2, mid = W / 2
  return (
    <div className="gs-panel">
      <p className="gs-title">{title}</p>
      <p className="gs-quote"><span className="gs-ep">{ep}</span> Alice: “{quote}”</p>
      <div ref={ref} style={{ height: H }}>
        {W > 0 && (
          <svg width={W} height={H} role="img" aria-label={`Graph ${title.toLowerCase()}`}>
            <path d={`M${ax} ${ny} Q ${mid} ${ny - 130} ${sx} ${ny}`} className={`gs-edge ${after ? 'closed' : ''}`} />
            {after && <path d={`M${ax} ${ny} Q ${mid} ${ny + 130} ${sx} ${ny}`} className="gs-edge live" />}
            <EdgeLabel x={mid} y={ny - 66} cls={after ? 'closed' : ''} rel="WORKS_AT"
              lines={after ? ['since Sep 14, 2024', 'until May 13, 2025'] : ['since Sep 14, 2024']} />
            {after && <EdgeLabel x={mid} y={ny + 66} cls="live" rel="FIRED_FROM" lines={['since May 13, 2025']} />}
            {[['Alice', ax], ['Shopify', sx]].map(([n, cx]) => (
              <g key={n} className="gs-node">
                <circle cx={cx} cy={ny} r={36} />
                <text x={cx} y={ny + 5} textAnchor="middle">{n}</text>
              </g>
            ))}
          </svg>
        )}
      </div>
    </div>
  )
}

function EdgeLabel({ x, y, rel, lines, cls }) {
  const w = 156, h = 24 + lines.length * 17
  return (
    <g className={`gs-label ${cls}`}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} />
      <text x={x} y={y - h / 2 + 19} textAnchor="middle" className="rel">{rel}</text>
      {lines.map((l, k) => (
        <text key={l} x={x} y={y - h / 2 + 37 + k * 17} textAnchor="middle" className="when">{l}</text>
      ))}
    </g>
  )
}
