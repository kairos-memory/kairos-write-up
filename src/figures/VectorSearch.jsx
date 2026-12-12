import { useWidth } from '../lib.js'
import './figures.css'

// Section 3.2: the same query, plain vector search versus validity windows, side by side.
// Positions and similarity scores are illustrative, ordered as in the case study draft.
const POINTS = [
  { id: 'a', x: 0.6, y: 0.3, label: 'I work at Shopify', short: 'Works at Shopify', date: 'Sep 14, 2024', score: 0.86, status: 'retired', note: 'Ended May 13, 2025', dx: 14, dy: -10 },
  { id: 'b', x: 0.75, y: 0.52, label: 'I just got a new job at Acme!', short: 'New job at Acme', date: 'Dec 4, 2026', score: 0.79, status: 'current', note: 'Current', dx: 0, dy: 24, mid: true },
  { id: 'c', x: 0.46, y: 0.6, label: 'I just got fired from Shopify', short: 'Fired from Shopify', date: 'May 13, 2025', score: 0.71, status: 'history', note: 'Still true, older event', dx: -14, dy: 18, end: true },
  { id: 'd', x: 0.14, y: 0.2, label: 'Checkout accepts credit cards', dx: 12, dy: -8, other: true },
  { id: 'e', x: 0.2, y: 0.82, label: 'Mark prefers small pull requests', dx: 12, dy: 4, other: true },
  { id: 'f', x: 0.88, y: 0.88, label: 'Ivy owns inventory', dx: -12, dy: -10, end: true, other: true },
]
const Q = { x: 0.63, y: 0.46 }

export default function VectorSearch() {
  const [ref, W] = useWidth()
  const narrow = W > 0 && W < 560
  const H = narrow ? 260 : 300
  const px = (p) => [24 + p.x * (W - 48), 18 + p.y * (H - 36)]
  const [qx, qy] = px(Q)
  const hits = POINTS.filter((p) => !p.other)

  return (
    <figure className="mine-fig fig vs">
      <div className="vs-space" ref={ref} style={{ height: H }}>
        {W > 0 && (
          <svg width={W} height={H} role="img" aria-label="Memories plotted by meaning; the query sits closest to the three things Alice said">
            <rect x={1} y={1} width={W - 2} height={H - 2} rx={8} className="vs-frame" />
            {hits.map((p) => {
              const [x, y] = px(p)
              return <line key={p.id} x1={qx} y1={qy} x2={x} y2={y} className="vs-link" />
            })}
            {POINTS.map((p) => {
              const [x, y] = px(p)
              return (
                <g key={p.id} className={`vs-pt ${p.other ? 'other' : 'hit'}`}>
                  <circle cx={x} cy={y} r={p.other ? 4.5 : 6.5} />
                  {(!narrow || !p.other) && (
                    <text x={x + p.dx} y={y + p.dy} textAnchor={p.mid ? 'middle' : p.end ? 'end' : 'start'}>
                      {narrow ? p.short : p.label}
                    </text>
                  )}
                </g>
              )
            })}
            <g className="vs-query">
              <path d={`M${qx} ${qy - 9} L${qx + 9} ${qy} L${qx} ${qy + 9} L${qx - 9} ${qy} Z`} />
              <text x={qx - 14} y={qy - 12} textAnchor="end">Where does Alice work?</text>
            </g>
          </svg>
        )}
      </div>

      <div className="vs-compare">
        <div>
          <p className="vs-colk">Vector search returns</p>
          <ol className="vs-list">
            {hits.map((p) => (
              <li key={p.id}>
                <span className="vs-text">Alice: “{p.label}”</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="vs-colk">With validity windows</p>
          <ol className="vs-list">
            {hits.map((p) => (
              <li key={p.id} className={`t-${p.status}`}>
                <span className="vs-text">Alice: “{p.label}”</span>
                <span className="vs-status">{p.note}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </figure>
  )
}
