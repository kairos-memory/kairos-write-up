import './story.css'

// Home page background: the Kairos graph builds itself node by node, in the order below.
// Coordinates are in a 1600 x 730 viewBox. Facts from the case study and the Quick start / API pages.
const N = {
  Kairos: [800, 311],
  'Open source': [600, 188],
  'Self-hosted': [1000, 188],
  'AI agents': [800, 116],
  Episodes: [480, 318],
  PostgreSQL: [230, 275],
  Graphiti: [640, 469],
  'Bi-temporal graph': [400, 520],
  Entities: [190, 419],
  Facts: [210, 592],
  'Event time': [80, 656],
  'System time': [370, 656],
  Neo4j: [600, 628],
  'Graph traversal': [990, 476],
  BM25: [1170, 548],
  'Vector similarity': [980, 624],
  'HTTP API': [1180, 318],
  'Python SDK': [1320, 210],
  'MCP server': [1330, 426],
  'Case study': [1060, 52],
  'Quick start': [540, 52],
  'API docs': [1460, 318],
}

// [from, label, to], in the order they appear
const E = [
  ['Kairos', 'is', 'Open source'],
  ['Kairos', 'is', 'Self-hosted'],
  ['Kairos', 'gives memory to', 'AI agents'],
  ['Kairos', 'ingests', 'Episodes'],
  ['Episodes', 'kept in', 'PostgreSQL'],
  ['Kairos', 'builds on', 'Graphiti'],
  ['Graphiti', 'builds', 'Bi-temporal graph'],
  ['Bi-temporal graph', 'holds', 'Entities'],
  ['Bi-temporal graph', 'holds', 'Facts'],
  ['Facts', 'connect', 'Entities'],
  ['Facts', 'track', 'Event time'],
  ['Facts', 'track', 'System time'],
  ['Bi-temporal graph', 'stored in', 'Neo4j'],
  ['Kairos', 'searches with', 'Graph traversal'],
  ['Kairos', 'searches with', 'BM25'],
  ['Kairos', 'searches with', 'Vector similarity'],
  ['Kairos', 'serves', 'HTTP API'],
  ['Kairos', 'serves', 'Python SDK'],
  ['Kairos', 'serves', 'MCP server'],
  ['Case study', 'explains', 'Kairos'],
  ['Quick start', 'sets up', 'Kairos'],
  ['API docs', 'documents', 'HTTP API'],
]

const ABOVE = new Set(['Bi-temporal graph']) // labels drawn above the node to avoid an edge label
const STEP = 0.5 // seconds between edges
const R = 26 // node radius
const RK = 46 // Kairos node radius

export default function StoryGraph() {
  // when each node appears: Kairos first, every other node when its first edge draws
  const appear = { Kairos: 0 }
  E.forEach(([a, , b], i) => {
    const t = 0.6 + i * STEP
    if (appear[a] === undefined) appear[a] = t + 0.35
    if (appear[b] === undefined) appear[b] = t + 0.35
  })
  const rad = (n) => (n === 'Kairos' ? RK : R)

  return (
    <svg className="story" viewBox="0 0 1600 730" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <marker id="story-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 1 L9 5 L0 9 Z" className="story-mk" />
        </marker>
      </defs>
      {E.map(([a, rel, b], i) => {
        const [x1, y1] = N[a]
        const [x2, y2] = N[b]
        const len = Math.hypot(x2 - x1, y2 - y1)
        const ux = (x2 - x1) / len
        const uy = (y2 - y1) / len
        const sx = x1 + ux * rad(a)
        const sy = y1 + uy * rad(a)
        const ex = x2 - ux * (rad(b) + 4)
        const ey = y2 - uy * (rad(b) + 4)
        const d = 0.6 + i * STEP
        const mx = (sx + ex) / 2
        const my = (sy + ey) / 2
        return (
          <g key={i} className="story-edge" style={{ '--d': `${d}s` }}>
            <line x1={sx} y1={sy} x2={ex} y2={ey} pathLength="1" markerEnd="url(#story-arrow)" />
            <text x={mx} y={my - 7} textAnchor="middle">{rel}</text>
          </g>
        )
      })}
      {Object.entries(N).map(([id, [x, y]]) => (
        <g key={id} className={`story-node${id === 'Kairos' ? ' hub' : ''}`} style={{ '--d': `${appear[id]}s`, transformOrigin: `${x}px ${y}px` }}>
          <circle cx={x} cy={y} r={rad(id)} />
          {id === 'Kairos'
            ? <text x={x} y={y + 6} textAnchor="middle">Kairos</text>
            : <text x={x} y={ABOVE.has(id) ? y - R - 12 : y + R + 22} textAnchor="middle">{id}</text>}
        </g>
      ))}
    </svg>
  )
}
