import { useEffect, useState } from 'react'
import './story.css'

// Home page graph that runs through the page margins in a U: down the left margin from under the
// banner's K, across the space below the team section, and up the right margin to under the S.
// A main path of SPINE nodes follows the U; each BRANCH node sits just off its parent.
// Edges are [from, label, to], listed in the order they draw.
const SPINE = ['Kairos', 'Episodes', 'Graphiti', 'Bi-temporal graph', 'Facts', 'Search', 'HTTP API', 'MCP server', 'AI agents']
const BRANCH = {
  Kairos: ['Open source', 'Self-hosted'],
  Episodes: ['PostgreSQL'],
  'Bi-temporal graph': ['Neo4j'],
  Facts: ['Entities', 'Event time', 'System time'],
  Search: ['BM25', 'Vector similarity', 'Graph traversal'],
  'HTTP API': ['Python SDK'],
}
// The build runs in two passes: down the left margin from Kairos to Facts, then a pause, then down the
// right margin from AI agents, ending with the edge that joins Search to Facts.
const PASS_1 = [
  ['Kairos', 'is', 'Open source'],
  ['Kairos', 'is', 'Self-hosted'],
  ['Kairos', 'ingests', 'Episodes'],
  ['Episodes', 'kept in', 'PostgreSQL'],
  ['Episodes', 'extracted by', 'Graphiti'],
  ['Graphiti', 'builds', 'Bi-temporal graph'],
  ['Bi-temporal graph', 'stored in', 'Neo4j'],
  ['Bi-temporal graph', 'holds', 'Facts'],
  ['Facts', 'connect', 'Entities'],
  ['Facts', 'track', 'Event time'],
  ['Facts', 'track', 'System time'],
]
const PASS_2 = [
  ['AI agents', 'connect through', 'MCP server'],
  ['MCP server', 'calls', 'HTTP API'],
  ['Python SDK', 'calls', 'HTTP API'],
  ['HTTP API', 'exposes', 'Search'],
  ['Search', 'uses', 'BM25'],
  ['Search', 'uses', 'Vector similarity'],
  ['Search', 'uses', 'Graph traversal'],
  ['Search', 'finds', 'Facts'],
]
const EDGES = [...PASS_1, ...PASS_2]
const START_1 = 0.8 // seconds: first edge of pass 1
const START_2 = START_1 + PASS_1.length * 0.9 + 1.6 // pause after Facts, then AI agents appears
const ORDER = SPINE.flatMap((id) => [id, ...(BRANCH[id] || [])])
const R = 18
const RK = 32
const STEP = 0.9 // seconds between edges

// layout: geometry of the page in main-relative pixels
function place({ W, H, gutter, yTop, yBottom }) {
  const lx = gutter * 0.5
  const rx = W - gutter * 0.5
  const segs = [
    { a: [lx, yTop], b: [lx, yBottom], out: [-1, 0] },
    { a: [lx, yBottom], b: [rx, yBottom], out: [0, 1] },
    { a: [rx, yBottom], b: [rx, yTop], out: [1, 0] },
  ]
  const lens = segs.map((s) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]))
  const total = lens.reduce((x, y) => x + y, 0)
  const at = (d) => {
    let k = 0
    while (k < segs.length - 1 && d > lens[k]) { d -= lens[k]; k++ }
    const sg = segs[k]
    const t = lens[k] ? Math.min(1, d / lens[k]) : 0
    const dir = [(sg.b[0] - sg.a[0]) / lens[k], (sg.b[1] - sg.a[1]) / lens[k]]
    return { p: [sg.a[0] + (sg.b[0] - sg.a[0]) * t, sg.a[1] + (sg.b[1] - sg.a[1]) * t], dir, out: sg.out, k }
  }
  const pos = {}
  const side = Math.min(gutter * 0.3, 95) // how far a branch sits from the main path
  const along = 64
  SPINE.forEach((id, i) => {
    const { p, dir, out, k } = at((i / (SPINE.length - 1)) * total)
    pos[id] = p
    const kids = BRANCH[id] || []
    kids.forEach((kid, j) => {
      // spread children along the path; on the side runs alternate outward / inward, on the bottom run go below
      const spread = k === 1 ? 150 : along * 1.15 // the bottom run has room to spread children wide
      const a = kids.length > 1 ? (j - (kids.length - 1) / 2) * spread : along * 0.6
      const n = k === 1 ? 1 : (j % 2 === 0 ? 1 : -1)
      const d = k === 1 ? 110 : side
      pos[kid] = [p[0] + dir[0] * a + out[0] * n * d, p[1] + dir[1] * a + out[1] * n * d]
    })
  })
  return { pos, W, H }
}

const rad = (id) => (id === 'Kairos' ? RK : R)

function edgeGeom(p1, p2, ida, idb) {
  const [x1, y1] = p1
  const [x2, y2] = p2
  const l = Math.hypot(x2 - x1, y2 - y1) || 1
  const ux = (x2 - x1) / l
  const uy = (y2 - y1) / l
  const s = [x1 + ux * rad(ida), y1 + uy * rad(ida)]
  const e = [x2 - ux * (rad(idb) + 4), y2 - uy * (rad(idb) + 4)]
  // label sits a little past the middle on downward edges so it clears the node name under the start node
  const t = uy > 0.5 ? 0.62 : 0.5
  return { d: `M${s[0]},${s[1]} L${e[0]},${e[1]}`, lx: s[0] + (e[0] - s[0]) * t, ly: s[1] + (e[1] - s[1]) * t }
}

export default function MarginGraph({ mainRef }) {
  const [geo, setGeo] = useState(null)

  // measure the page: where the text column starts, the banner bottom, and the end of the team section
  // runs after mount (not as a layout effect) so the parent's ref to <main> is attached
  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    const measure = () => {
      const m = main.getBoundingClientRect()
      // the page may be zoomed to keep its proportions; convert screen pixels back to page pixels
      const k = main.offsetWidth ? m.width / main.offsetWidth : 1
      const col = main.querySelector('.band-title') || main.querySelector('.wrap')
      const banner = main.querySelector('.bleed-row')
      const team = main.querySelector('#team')
      if (!col || !banner || !team) return
      const gutter = (col.getBoundingClientRect().left - m.left) / k
      const yTop = (banner.getBoundingClientRect().bottom - m.top) / k + 40
      const yBottom = (team.getBoundingClientRect().bottom - m.top) / k + 70
      setGeo({ W: m.width / k, H: m.height / k, gutter, yTop, yBottom })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(main)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [mainRef])

  const lay = geo ? place(geo) : null

  if (!lay) return null
  const { pos, W, H } = lay

  // Kairos and AI agents each start a pass; every other node appears with its first edge
  const at = EDGES.map((_, i) => (i < PASS_1.length ? START_1 + i * STEP : START_2 + 0.6 + (i - PASS_1.length) * STEP))
  const appear = { Kairos: 0.2, 'AI agents': START_2 }
  EDGES.forEach(([a, , b], i) => {
    if (appear[a] === undefined) appear[a] = at[i] + 0.35
    if (appear[b] === undefined) appear[b] = at[i] + 0.35
  })

  return (
    <svg className="margin-graph" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <marker id="mg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 1 L9 5 L0 9 Z" className="story-mk" />
        </marker>
      </defs>
      {EDGES.map(([a, rel, b], i) => {
        const g = edgeGeom(pos[a], pos[b], a, b)
        return (
          <g key={i} className="story-edge" style={{ '--d': `${at[i]}s` }}>
            <path d={g.d} pathLength="1" markerEnd="url(#mg-arrow)" />
            <text x={g.lx} y={g.ly - 6} textAnchor="middle">{rel}</text>
          </g>
        )
      })}
      {ORDER.map((id) => {
        const [x, y] = pos[id]
        return (
          <g key={id} className={`story-node${id === 'Kairos' ? ' hub' : ''}`} style={{ '--d': `${appear[id]}s` }}>
            <circle cx={x} cy={y} r={rad(id)} />
            {id === 'Kairos'
              ? <text x={x} y={y + 5} textAnchor="middle">Kairos</text>
              : <text x={x} y={y + R + 18} textAnchor="middle">{id}</text>}
          </g>
        )
      })}
    </svg>
  )
}
