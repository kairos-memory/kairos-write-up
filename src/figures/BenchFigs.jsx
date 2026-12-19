import { useEffect, useState } from 'react'
import './bench.css'

// Phones get their own chart geometry, so the SVG is drawn close to 1:1 instead of being shrunk
const NARROW_QUERY = '(max-width: 640px)'
function useNarrow() {
  const [narrow, setNarrow] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(NARROW_QUERY).matches)
  useEffect(() => {
    const mq = matchMedia(NARROW_QUERY)
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

// Section 6 benchmarking charts. Numbers from kairos-benchmarking-compilation.md (Dec 10, 2026); Supermemory from supermemory.ai/research (Nov 2026).

/* ---------- shared pieces ---------- */
function HBars({ title, rows, min = 0, max, fmt, note, sources }) {
  const pos = (v) => ((v - min) / (max - min)) * 100
  return (
    <figure className="mine-fig dg bx">
      <p className="dg-k">{title}</p>
      <div className="bx-bars">
        {rows.map((r) => (
          <div key={r.label} className={`bx-row${r.ours ? ' ours' : ''}${r.co ? ` co-${r.co}` : ''}`}>
            <span className="bx-lab">{r.label}</span>
            <span className={`bx-track${min < 0 ? ' signed' : ''}`} style={{ '--zero': `${pos(0)}%` }}>
              <span className={`bx-bar${r.v < 0 ? ' neg' : ''}`} style={{ left: `${pos(Math.min(0, r.v))}%`, width: `${pos(Math.max(0, r.v)) - pos(Math.min(0, r.v))}%` }} />
            </span>
            <span className="bx-val">{fmt(r.v)}</span>
          </div>
        ))}
      </div>
      {note && <p className="bx-note-sm">{note}</p>}
      {sources && <Sources lines={sources} />}
    </figure>
  )
}

// Fine print under a chart: one line per company, saying which models ran the test and where and when it was published.
// Each line starts with a swatch in that company's chart colour.
function Sources({ lines }) {
  return (
    <ul className="bx-src">
      {lines.map(([co, text]) => (
        <li key={text}>
          <span className="bx-sws" aria-hidden="true">
            {[].concat(co).map((c) => <span key={c} className={`bx-sw co-${c}`} />)}
          </span>
          {text}
        </li>
      ))}
    </ul>
  )
}

// Scatter of accuracy (y) against context tokens (x). Each point gets a two-line label: the system, then its
// accuracy and token count, under the point.
const tok = (v) => `${(v / 1000).toFixed(1)}k tok`
function Scatter({ title, pts, xTicks, xMin, xMax, yMin, yMax, yTicks, xLabel, linear = false, note, sources }) {
  const narrow = useNarrow()
  // On phones the point labels would collide, so the points carry colour only and a legend lists the values
  const W = narrow ? 360 : 640, H = narrow ? 300 : 340, L = narrow ? 40 : 48, R = narrow ? 12 : 24, T = 16, B = 44
  const x = linear
    ? (v) => L + ((v - xMin) / (xMax - xMin)) * (W - L - R)
    : (v) => L + ((Math.log10(v) - Math.log10(xMin)) / (Math.log10(xMax) - Math.log10(xMin))) * (W - L - R)
  const y = (v) => T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B)
  return (
    <figure className="mine-fig dg bx">
      <p className="dg-k">{title}</p>
      <svg className="bx-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        {yTicks.map((t) => (
          <g key={t}>
            <line className="bx-grid" x1={L} x2={W - R} y1={y(t)} y2={y(t)} />
            <text className="bx-tick" x={L - 8} y={y(t) + 4} textAnchor="end">{t}%</text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={t} className="bx-tick" x={x(t)} y={H - B + 18} textAnchor="middle">{t >= 1000 ? `${t / 1000}k` : t}</text>
        ))}
        <text className="bx-axis" x={(L + W - R) / 2} y={H - 6} textAnchor="middle">{xLabel}</text>
        {/* up and to the left = more accurate with less context */}
        <text className="bx-better" x={L + 10} y={T + 16}>↖ Better</text>
        {pts.map((p) => {
          // label sits under its point; `align` lines it up with the point's left edge, centre (default) or right edge
          const cx = x(p.x), cy = y(p.y)
          const align = p.align || 'middle'
          const lx = align === 'start' ? cx - 8 : align === 'end' ? cx + 8 : cx
          const ly = cy + 24
          const anchor = align
          const [name, model] = p.label.split(', ')
          return (
            <g key={p.label} className={`${p.ours ? 'ours' : ''}${p.co ? ` co-${p.co}` : ''}`}>
              <circle className="bx-dot" cx={cx} cy={cy} r={p.ours ? 7 : 5.5} />
              {!narrow && <>
              <text className="bx-pl" x={lx} y={ly} textAnchor={anchor}>
                {name}{model && <tspan className="bx-model">, {model}</tspan>}
              </text>
              <text className="bx-pv" x={lx} y={ly + 15} textAnchor={anchor}>
                {p.y.toFixed(1)}% · {p.tok || tok(p.x)}
              </text>
              </>}
            </g>
          )
        })}
      </svg>
      {narrow && (
        <ul className="bx-legend">
          {pts.map((p) => (
            <li key={p.label} className={`${p.ours ? 'ours ' : ''}co-${p.co || 'graphiti'}`}>
              <span className="bx-sw" aria-hidden="true" />
              <span className="bx-legend-n">{p.label.split(', ')[0]}</span>
              <span className="bx-legend-v">{p.y.toFixed(1)}% · {p.tok || tok(p.x)}</span>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="dg-k bx-note">{note}</p>}
      {sources && <Sources lines={sources} />}
    </figure>
  )
}

// Before -> after dumbbells
function Dumbbell({ title, rows, min = 0, max, fmt, before }) {
  return (
    <figure className="mine-fig dg bx">
      <p className="dg-k">{title}</p>
      <div className="bx-db-key"><span className="bx-key before">{before}</span><span className="bx-key after">Kairos</span></div>
      <div className="bx-bars">
        {rows.map((r) => {
          const a = ((r.a - min) / (max - min)) * 100, b = ((r.b - min) / (max - min)) * 100
          return (
            <div key={r.label} className="bx-row db">
              <span className="bx-lab">{r.label}</span>
              <span className="bx-track db">
                <span className="bx-link" style={{ left: `${Math.min(a, b)}%`, width: `${Math.abs(b - a)}%` }} />
                <span className="bx-pt before" style={{ left: `${a}%` }} />
                <span className="bx-pt after" style={{ left: `${b}%` }} />
              </span>
              <span className="bx-val">{fmt(r.a)} → <b>{fmt(r.b)}</b></span>
            </div>
          )
        })}
      </div>
    </figure>
  )
}

/* ---------- A. LoCoMo accuracy vs published systems ---------- */
export function BenchLocomoBars() {
  return (
    <HBars
      title="LoCoMo accuracy (1,540 questions)"
      max={100}
      fmt={(v) => `${v.toFixed(1)}%`}
      rows={[
        { label: 'Kairos', v: 90.8, ours: true },
        { label: 'Zep Smart Context', v: 86.5 },
        { label: 'Zep / Graphiti facts', v: 75.1 },
        { label: 'Full context', v: 72.9 },
        { label: 'Mem0 graph', v: 68.4 },
        { label: 'Mem0 vector', v: 66.9 },
      ]}
    />
  )
}

/* ---------- B. LoCoMo accuracy vs context size ---------- */
export function BenchLocomoScatter() {
  return (
    <Scatter
      linear
      title="LoCoMo accuracy vs. context window size"
      xLabel="Context tokens"
      xMin={1000} xMax={8000} xTicks={[1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000]}
      yMin={65} yMax={100} yTicks={[70, 80, 90, 100]}
      note="Full context: 26,031 tokens, 72.9%"
      sources={[
        ['kairos', 'Kairos: answered by gpt-6-luna, judged by gpt-4o-mini with Mem0’s judge prompt. Our runs, Dec 2026.'],
        ['zep', 'Zep: answered and judged by gpt-5.4. Zep’s memory benchmarks page, published by May 2026.'],
        ['mem0', 'Mem0: answer and judge models not stated. Mem0’s token-efficient algorithm post, Apr 2026 (updated Sep 2026).'],
        ['full', 'Full context: answered by gpt-4o-mini; judge model not stated. The Mem0 paper, Apr 2025.'],
      ]}
      pts={[
        { label: 'Kairos', x: 2185, y: 90.8, ours: true, co: 'kairos' },
        { label: 'Zep (2026)', x: 5760, y: 94.7, align: 'end', co: 'zep' },
        { label: 'Mem0 (2026)', x: 6956, y: 92.5, co: 'mem0' },
      ]}
    />
  )
}

/* ---------- C. LongMemEval-S accuracy vs context size ---------- */
export function BenchLmeScatter() {
  return (
    <Scatter
      linear
      title="LongMemEval-S accuracy vs. context window size"
      xLabel="Context tokens"
      xMin={1000} xMax={8000} xTicks={[1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000]}
      yMin={65} yMax={100} yTicks={[70, 80, 90, 100]}
      note="Full context: ~115,000 tokens, 60.2%"
      sources={[
        ['kairos', 'Kairos: answered by gpt-6-luna (medium reasoning), judged by gpt-4o-2024-08-06. Our runs on 50 questions, Dec 2026.'],
        ['zep', 'Zep: answered and judged by gpt-5.4. Zep’s memory benchmarks page, published by May 2026.'],
        ['supermemory', 'Supermemory: answered by Claude Sonnet 5.5, judged by gpt-4o-2024-08-06. supermemory.ai research, Nov 2026.'],
        ['mem0', 'Mem0: answer and judge models not stated, and the post says “LongMemEval” without naming the variant. Mem0’s token-efficient algorithm post, Apr 2026 (updated Sep 2026).'],
        ['full', 'Full context: answered and judged by gpt-4o. The Zep paper, Jan 2025.'],
      ]}
      pts={[
        { label: 'Kairos', x: 2614, y: 90.0, ours: true, co: 'kairos' },
        { label: 'Zep (2026)', x: 4408, y: 90.2, co: 'zep' },
        { label: 'Supermemory (2026)', x: 5012, y: 94.0, align: 'start', co: 'supermemory' },
        { label: 'Mem0 (2026)', x: 6787, y: 94.4, align: 'start', co: 'mem0' },
      ]}
    />
  )
}

/* ---------- D. Search latency ---------- */
export function BenchLatency() {
  return (
    <HBars
      title="Search latency, p95 (lower is better)"
      max={656}
      fmt={(v) => `${v.toLocaleString()} ms`}
      sources={[
        ['kairos', 'Kairos: local BAAI/bge-base-en-v1.5 embeddings. Our runs on LoCoMo conv-26, Dec 2026.'],
        ['zep', 'Zep: embedding model not stated. Zep’s memory benchmarks page, published by May 2026.'],
        ['mem0', 'Mem0: vector search; embedding model not stated. The Mem0 paper, Apr 2025 (Mem0’s 2026 posts don’t publish search latency).'],
        ['graphiti', 'Graphiti out of the box: OpenAI text-embedding-3-small, its default. Our runs on LoCoMo conv-26, Dec 2026.'],
      ]}
      rows={[
        { label: 'Kairos', v: 92, ours: true },
        { label: 'Zep', v: 155, co: 'zep' },
        { label: 'Mem0 vector', v: 200, co: 'mem0' },
        { label: 'Graphiti out of the box', v: 656, co: 'graphiti' },
      ]}
    />
  )
}

/* ---------- E. Context window: full history vs Kairos, area to scale ---------- */
export function BenchContextBlocks() {
  const big = 260
  const small = Math.round(big * Math.sqrt(2614 / 115000))
  return (
    <figure className="mine-fig dg bx">
      <p className="dg-k">Context window per question, LongMemEval-S (area to scale)</p>
      <div className="bx-blocks">
        <div className="bx-block">
          <span className="bx-sq full" style={{ width: big, height: big }} />
          <span className="bx-bl">Full history</span>
          <span className="bx-bn">~115,000 tokens</span>
        </div>
        <div className="bx-block">
          <span className="bx-sq kairos" style={{ width: small, height: small }} />
          <span className="bx-bl">Kairos</span>
          <span className="bx-bn">2,614 tokens</span>
        </div>
      </div>
    </figure>
  )
}

/* ---------- F. LoCoMo accuracy over 12 iterations ---------- */
const PROG = [
  ['AC v2', 75.5], ['Re-ingest', 79.5], ['+Summaries', 80.7], ['50 facts', 81.0], ['Fact endpoints', 81.2],
  ['Whole episodes', 85.2], ['Excerpts r=2', 88.1], ['Excerpts r=1', 88.4], ['Kairos Context', 88.0],
  ['Joint Extractor', 89.9], ['Event protection', 90.1], ['Final', 90.8],
]
export function BenchProgression() {
  const W = 640, H = 320, L = 48, R = 24, T = 20, B = 30
  const yMin = 70, yMax = 95
  const x = (i) => L + (i / (PROG.length - 1)) * (W - L - R)
  const y = (v) => T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B)
  const d = PROG.map(([, v], i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
  const callouts = { 0: 'below', 5: 'right', 6: 'above', 11: 'above' }
  return (
    <figure className="mine-fig dg bx">
      <p className="dg-k">LoCoMo accuracy across 12 iterations</p>
      <svg className="bx-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="LoCoMo accuracy across 12 iterations">
        {[70, 80, 90].map((t) => (
          <g key={t}>
            <line className="bx-grid" x1={L} x2={W - R} y1={y(t)} y2={y(t)} />
            <text className="bx-tick" x={L - 8} y={y(t) + 4} textAnchor="end">{t}%</text>
          </g>
        ))}
        <line className="bx-ref" x1={L} x2={W - R} y1={y(86.5)} y2={y(86.5)} />
        <text className="bx-reft" x={L + 6} y={y(86.5) + 16}>Zep Smart Context 86.5%</text>
        <path className="bx-line" d={d} />
        {PROG.map(([lab, v], i) => (
          <g key={lab}>
            <circle className={`bx-dot${i === PROG.length - 1 ? ' fin' : ''}`} cx={x(i)} cy={y(v)} r={i === PROG.length - 1 ? 6.5 : 4.5} />
            {callouts[i] && (
              <text className="bx-pl" x={x(i) + (callouts[i] === 'right' ? 12 : callouts[i] === 'below' ? 8 : -8)} y={y(v) + (callouts[i] === 'below' ? 20 : callouts[i] === 'right' ? 4 : -12)} textAnchor={callouts[i] === 'above' ? 'end' : 'start'}>
                {lab} {v}%
              </text>
            )}
          </g>
        ))}
        <text className="bx-tick" x={x(0)} y={H - 6} textAnchor="start">Iteration 1</text>
        <text className="bx-tick" x={x(PROG.length - 1)} y={H - 6} textAnchor="end">Iteration 12</text>
      </svg>
    </figure>
  )
}

/* ---------- G. Chat ingestion cost ---------- */
export function BenchCost() {
  return (
    <HBars
      title="Chat ingestion cost per 1,000 sessions (lower is better)"
      max={5.5}
      fmt={(v) => `$${v.toFixed(2)}`}
      note="Kairos is 51.8% cheaper than Graphiti out of the box. LoCoMo chat sessions, with cache writes billed at the real 1.25× rate."
      sources={[
        [['kairos', 'graphiti'], 'Kairos and Graphiti out of the box: both extract with gpt-6-luna; Graphiti runs without prompt caching. Our runs, Dec 2026.'],
      ]}
      rows={[
        { label: 'Kairos', v: 2.65, ours: true },
        { label: 'Graphiti out of the box (uncached)', v: 5.5, co: 'graphiti' },
      ]}
    />
  )
}

/* ---------- H. LoCoMo by question category, before -> after ---------- */
export function BenchCategories() {
  return (
    <Dumbbell
      title="LoCoMo accuracy by question type"
      before="Early baseline"
      min={50}
      max={100}
      fmt={(v) => `${v.toFixed(1)}%`}
      rows={[
        { label: 'Single-hop', a: 81.2, b: 95.2 },
        { label: 'Temporal', a: 77.6, b: 91.0 },
        { label: 'Multi-hop', a: 83.7, b: 86.5 },
        { label: 'Open-domain', a: 58.3, b: 63.5 },
      ]}
    />
  )
}

/* ---------- I. Episodes that produced no facts ---------- */
export function BenchZeroFact() {
  return (
    <Dumbbell
      title="Episodes that produced zero facts (lower is better)"
      before="No configuration"
      max={60}
      fmt={(v) => `${v.toFixed(1)}%`}
      rows={[
        { label: 'Engineering team', a: 53, b: 8 },
        { label: 'LongMemEval-S', a: 41, b: 2.2 },
        { label: 'Healthcare', a: 29.1, b: 0 },
      ]}
    />
  )
}

/* ---------- LongMemEval-S accuracy (bars, like A) ---------- */
export function BenchLmeBars() {
  return (
    <HBars
      title="LongMemEval-S accuracy"
      max={100}
      fmt={(v) => `${v.toFixed(1)}%`}
      rows={[
        { label: 'Zep (2026)', v: 90.2 },
        { label: 'Kairos', v: 90.0, ours: true },
        { label: 'Mastra OM', v: 84.2 },
        { label: 'Zep (2025 paper)', v: 71.2 },
        { label: 'Full context', v: 60.2 },
      ]}
    />
  )
}

/* ---------- accuracy gained over the full-context baseline, per 1,000 context tokens
   = (accuracy % - full-context accuracy %) / (context tokens / 1000) ---------- */
function GainPerToken({ title, base, systems }) {
  const rows = systems
    .map((r) => ({ ...r, v: Math.round(((r.acc - base) / (r.tok / 1000)) * 10) / 10 }))
    .sort((a, b) => b.v - a.v)
  const lo = Math.min(0, ...rows.map((r) => r.v))
  const hi = Math.max(...rows.map((r) => r.v))
  return (
    <HBars title={title} min={lo} max={hi} rows={rows}
      fmt={(v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}`} />
  )
}
export function BenchLocomoPerToken() {
  return (
    <GainPerToken
      title="LoCoMo accuracy gained over full context, per 1,000 tokens"
      base={72.9}
      systems={[
        { label: 'Kairos', acc: 90.8, tok: 2185, ours: true },
        { label: 'Zep (2026)', acc: 94.7, tok: 5760 },
        { label: 'Zep / Graphiti facts', acc: 75.1, tok: 1600 },
        { label: 'Mem0 graph', acc: 68.4, tok: 3600 },
        { label: 'Mem0 vector', acc: 66.9, tok: 1800 },
      ]}
    />
  )
}
export function BenchLmePerToken() {
  return (
    <GainPerToken
      title="LongMemEval-S accuracy gained over full context, per 1,000 tokens"
      base={60.2}
      systems={[
        { label: 'Kairos', acc: 90.0, tok: 2614, ours: true },
        { label: 'Zep (2026)', acc: 90.2, tok: 4408 },
        { label: 'Zep (2025 paper)', acc: 71.2, tok: 2000 },
        { label: 'Mastra OM', acc: 84.2, tok: 30000 },
      ]}
    />
  )
}
