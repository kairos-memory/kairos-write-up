import { useEffect, useRef, useState } from 'react'
import './story.css'

// "How Kairos works" as a graph that builds from left to right: Kairos ingests episodes, Graphiti
// turns them into a bi-temporal graph of facts, and search serves those facts to AI agents through
// the HTTP API and the MCP server. Wide screens get a horizontal row; narrow screens the same graph
// running top to bottom. Edges are [from, label, to] in the order they draw.

const MAIN = ['Kairos', 'Episodes', 'Graphiti', 'Bi-temporal graph', 'Facts', 'Search', 'HTTP API', 'MCP server', 'AI agents']
const MAIN_LABELS = ['ingests', 'extracted by', 'builds', 'holds', 'found by', 'served by', 'called by', 'used by']
const EDGES = [
  ['Kairos', 'is', 'Open source'],
  ['Kairos', 'is', 'Self-hosted'],
  ...MAIN.slice(1).map((id, i) => [MAIN[i], MAIN_LABELS[i], id]),
]
// Python SDK draws right after the HTTP API it calls
EDGES.splice(EDGES.findIndex(([a]) => a === 'HTTP API') + 1, 0, ['HTTP API', 'called by', 'Python SDK'])

const R = 18
const RK = 34
const STEP = 0.5 // seconds between edges

// Wide layout: one row, node names under the circles, edge labels above the lines
const WIDE = (() => {
  const pos = {}
  // laid out for a 1280px text column (x 160 to 1440; the viewBox crops to it): Open source's name starts at
  // the column's left edge and AI agents' name ends at its right edge
  MAIN.forEach((id, i) => { pos[id] = [206 + i * 149.4, 80] })
  pos['Open source'] = [206, 205]
  pos['Self-hosted'] = [340, 205]
  pos['Python SDK'] = [pos['HTTP API'][0], 205]
  return { pos, x0: 160, w: 1280, h: 270, rk: RK, names: 'below' }
})()

// Narrow layout: one column down the left, names to the right of the circles
const TALL = (() => {
  const pos = {}
  const api = MAIN.indexOf('HTTP API')
  // extra room under Kairos for its two branches, and under HTTP API for the Python SDK branch
  MAIN.forEach((id, i) => { pos[id] = [40, 50 + i * 92 + (i ? 40 : 0) + (i > api ? 40 : 0)] })
  pos['Open source'] = [190, 36]
  pos['Self-hosted'] = [190, 104]
  pos['Python SDK'] = [200, pos['HTTP API'][1] + 72]
  // the narrow graph stops at Graphiti, so it stays short when it builds downwards
  const keep = ['Kairos', 'Open source', 'Self-hosted', 'Episodes', 'Graphiti']
  return { pos, x0: 0, w: 360, h: pos['Graphiti'][1] + 30, rk: 30, names: 'right', edges: EDGES.filter(([a, , b]) => keep.includes(a) && keep.includes(b)) }
})()

function edge(L, a, b) {
  const [x1, y1] = L.pos[a]
  const [x2, y2] = L.pos[b]
  const ra = a === 'Kairos' ? L.rk : R
  const rb = b === 'Kairos' ? L.rk : R
  const l = Math.hypot(x2 - x1, y2 - y1)
  const ux = (x2 - x1) / l
  const uy = (y2 - y1) / l
  // in the wide layout an edge leaving a non-hub node downward starts below the node's name
  const k0 = L.names === 'below' && a !== 'Kairos' && uy > 0.3 ? (R + 30) / uy : ra
  const s = [x1 + ux * k0, y1 + uy * k0]
  const e = [x2 - ux * (rb + 4), y2 - uy * (rb + 4)]
  const mx = (s[0] + e[0]) / 2
  const my = (s[1] + e[1]) / 2
  let lab
  if (Math.abs(uy) < 0.2) lab = { x: mx, y: my - 9, anchor: 'middle' } // level: above
  else if (Math.abs(ux) < 0.2) lab = { x: mx + 12, y: my + 4, anchor: 'start' } // vertical: to the right
  else if (L.names === 'right') lab = { x: mx + 8, y: my - 8, anchor: 'start' }
  else lab = { x: mx + (ux < 0 ? -12 : 12), y: my, anchor: ux < 0 ? 'end' : 'start' }
  return { d: `M${s[0]},${s[1]} L${e[0]},${e[1]}`, lab }
}

function Graph({ L }) {
  const E = L.edges || EDGES
  const at = E.map((_, i) => 0.6 + i * STEP)
  const appear = { Kairos: 0.2 }
  E.forEach(([, , b], i) => { if (appear[b] === undefined) appear[b] = at[i] + 0.28 })
  const order = ['Kairos', ...E.map(([, , b]) => b)]
  return (
    <svg className={`flow-graph flow-${L.names === 'below' ? 'wide' : 'tall'}`} viewBox={`${L.x0} 0 ${L.w} ${L.h}`} aria-hidden="true">
      <defs>
        <marker id={`fg-arrow-${L.names}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9.5" markerHeight="9.5" orient="auto">
          <path d="M0 1 L9 5 L0 9 Z" className="story-mk" />
        </marker>
      </defs>
      {E.map(([a, rel, b], i) => {
        const g = edge(L, a, b)
        return (
          <g key={i} className="story-edge" style={{ '--d': `${at[i]}s` }}>
            <path d={g.d} pathLength="1" markerEnd={`url(#fg-arrow-${L.names})`} />
            <text x={g.lab.x} y={g.lab.y} textAnchor={g.lab.anchor}>{rel}</text>
          </g>
        )
      })}
      {order.map((id) => {
        const [x, y] = L.pos[id]
        const hub = id === 'Kairos'
        return (
          <g key={id} className={`story-node${hub ? ' hub' : ''}`} style={{ '--d': `${appear[id]}s` }}>
            <circle cx={x} cy={y} r={hub ? L.rk : R} />
            {hub ? (
              <text x={x} y={y + 5} textAnchor="middle">Kairos</text>
            ) : L.names === 'below' ? (
              <text x={x} y={y + R + 20} textAnchor="middle">{id}</text>
            ) : (
              <text x={x + R + 12} y={y + 5}>{id}</text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

// The build starts when the graph scrolls into view.
export default function FlowGraph({ wide }) {
  const ref = useRef(null)
  const [go, setGo] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || go) return
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setGo(true) }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [go])
  const L = wide ? WIDE : TALL
  return (
    <figure className={`flow-fig flow-fig-${wide ? 'wide' : 'tall'}`} ref={ref} style={{ aspectRatio: `${L.w} / ${L.h}` }}>
      {go && <Graph L={L} />}
      <figcaption className="sr-only">
        Kairos is open source and self-hosted. Kairos ingests episodes; Graphiti extracts them into a bi-temporal graph that holds facts.
        Search finds those facts and is served by the HTTP API, which is called by the MCP server and the Python SDK; AI agents use the MCP server.
      </figcaption>
    </figure>
  )
}
