import './diagrams.css'

/* Minimal diagram kit, matching the "Knowledge graph diagrams" chat:
   grey circles with a dark outline for nodes, boxed mono uppercase labels for facts,
   dark text for event time (valid_at / invalid_at), grey for system time (created_at / expired_at), magenta only for the current fact,
   dashed grey + strikethrough for invalidated facts. Colours come from the active look. */

function Node({ label, sub, dim, small, c }) {
  return (
    <div className={`dg-nodewrap${small ? ' small' : ''}`}>
      <div className={`dg-node${dim ? ' dim' : ''}${c ? ` ${c}` : ''}`}>{label}</div>
      {sub && <div className="dg-sub">{sub}</div>}
    </div>
  )
}

// A timestamp pair ("valid_at: X · invalid_at: Y") renders as two halves so phones can stack them
function Ts({ t }) {
  if (typeof t !== 'string' || !t.includes(' · ')) return t
  const [a, b] = t.split(' · ')
  return <><span className="ts-a">{a}</span><span className="ts-sep"> · </span><span className="ts-b">{b}</span></>
}

function Edge({ rel, meta = [], state = '', both = false }) {
  return (
    <div className={`dg-edge ${state}${both ? ' both' : ''}`}>
      <span className="dg-line" aria-hidden="true" />
      {rel && <span className="dg-rel">{rel}</span>}
      {meta.map((m) => (
        <span key={m.key || m.t} className={`dg-meta ${m.k || ''}`}><Ts t={m.t} /></span>
      ))}
    </div>
  )
}

function Triple({ a, rel, b, meta, state, bDim }) {
  return (
    <div className="dg-row">
      <Node label={a} />
      <Edge rel={rel} meta={meta} state={state} />
      <Node label={b} dim={bDim} />
    </div>
  )
}


/* One node on the left, two angled edges to two nodes on the right */
function Fork({ a, aC, edges, nodes }) {
  return (
    <div className="dg-fork">
      <Node label={a} c={aC} />
      <div className="dg-forkedges">
        <svg className="dg-forksvg" aria-hidden="true">
          <defs>
            {['ink', 'retired', 'now', 'c1', 'c2', 'c3', 'c4', 'c5'].map((k) => (
              <marker key={k} id={`dg-arrow-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
                <path d="M0 1 L9 5 L0 9 Z" className={`dg-mk ${k}`} />
              </marker>
            ))}
          </defs>
          {edges.map((e, i) => (
            <line key={i} x1="0" y1="50%" x2="100%" y2={i === 0 ? '21%' : '79%'}
              className={`dg-fl ${e.state || 'ink'}`} markerEnd={`url(#dg-arrow-${e.state || 'ink'})`} />
          ))}
        </svg>
        {edges.map((e, i) => (
          <div key={i} className={`dg-flabel ${i === 0 ? 'up' : 'down'} ${e.state || ''}`}>
            {i === 0 && (e.meta || []).map((m) => <span key={m.t} className={`dg-meta ${m.k || ''}`}><Ts t={m.t} /></span>)}
            <span className="dg-rel">{e.rel}</span>
            {i === 1 && (e.meta || []).map((m) => <span key={m.t} className={`dg-meta ${m.k || ''}`}><Ts t={m.t} /></span>)}
          </div>
        ))}
      </div>
      <div className="dg-forknodes">
        {nodes.map((n) => <Node key={n.label} label={n.label} dim={n.dim} c={n.c} />)}
      </div>
    </div>
  )
}

/* Section 1: the team and their scattered project knowledge */
export function TeamScenario() {
  return (
    <figure className="mine-fig dg">
      <div className="dg-team">
        {['Mark', 'Ivy', 'Alex'].map((n) => (
          <div key={n} className="dg-person">
            <Node label={n} />
            <span className="dg-pill">{n}’s agent</span>
          </div>
        ))}
      </div>
      <p className="dg-k">Project knowledge</p>
      <div className="dg-scatter">
        {['Agent chats', 'Meeting notes', 'Linear issues', 'GitHub'].map((s) => (
          <span key={s} className="dg-chip">{s}</span>
        ))}
      </div>
    </figure>
  )
}

/* 1.1: the three parts of an agentic application, then one request passing through them */
export function AppLoop() {
  return (
    <figure className="mine-fig dg ct">
      <div className="al-row">
        {[['End user', 'Mark'], ['Application', 'Claude'], ['LLM', 'Opus 5.5']].map(([k, v], i) => (
          <div key={k} className="al-cell">
            {i > 0 && <span className="al-line" aria-hidden="true" />}
            <div className="al-part">
              <span className="dg-k">{k}</span>
              <span className="al-box">{v}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="ct-thread al-thread">
        <Bubble who="Mark" side="right" text="What are some common payment methods for an e-commerce application?" />
        <Bubble who="LLM" side="left" text="Common options include credit cards, digital wallets and bank transfers." />
      </div>
      <figcaption className="ct-caption">The application passes Mark’s question to the LLM and returns its answer.</figcaption>
    </figure>
  )
}

/* 1.2 and 1.3: the same two turns, without and with the conversation in the context window */
export function Turns({ withContext = false }) {
  const turns = withContext
    ? [
        { said: 'Our application only accepts credit cards.', ctx: [], reply: 'OK.', ok: true },
        { said: 'What payment methods do we support?', ctx: ['Our application only accepts credit cards.', 'OK.'], reply: 'Only credit cards.', ok: true },
      ]
    : [
        { said: 'Our application only accepts credit cards.', ctx: [], reply: 'OK.', ok: true },
        { said: 'What payment methods do we support?', ctx: [], reply: 'I don’t know.', ok: false },
      ]
  return (
    <figure className="mine-fig dg">
      <div className="dg-turns">
        <span className="dg-k">Mark</span>
        <span className="dg-k">Context window</span>
        <span className="dg-k">LLM</span>
        {turns.map((t, i) => (
          <div key={i} className="dg-turn">
            <p className="dg-bubble">{t.said}</p>
            <p className={`dg-ctx mono${t.ctx.length ? ' full' : ''}`}>
              {t.ctx.length ? t.ctx.map((c) => <span key={c}>{c}</span>) : <span>[ empty ]</span>}
            </p>
            <p className={`dg-bubble reply${t.ok ? (withContext && i === 1 ? ' now' : '') : ' bad'}`}>{t.reply}</p>
          </div>
        ))}
      </div>
    </figure>
  )
}

/* Sections 1.2 / 1.3: a chat thread. Mark's messages sit on the right, the LLM's on the left, and a divider
   marks where a new request begins. With history, the earlier turn rides along (dashed) inside the new request. */
function Bubble({ who, text, side, history = false, good = false, retrieved = false }) {
  return (
    <div className={`ct-row ${side}`}>
      <p className={`ct-bubble ${side}${history ? ' history' : ''}${good ? ' good' : ''}${retrieved ? ' retrieved' : ''}`}>
        <span className="ct-who">{who}{history && ' · history'}{retrieved && ' · retrieved'}</span>
        {text}
      </p>
    </div>
  )
}

export function ChatThread({ withHistory = false }) {
  return (
    <figure className="mine-fig dg ct">
      <div className="ct-thread">
        <Bubble who="Mark" side="right" text="Our application only accepts credit cards." />
        <Bubble who="LLM" side="left" text="OK." />
        <p className="ct-divider"><span>{withHistory ? 'New request · history sent along' : 'New request · no history'}</span></p>
        {withHistory && (
          <div className="ct-carried">
            <Bubble who="Mark" side="right" history text="Our application only accepts credit cards." />
            <Bubble who="LLM" side="left" history text="OK." />
          </div>
        )}
        <Bubble who="Mark" side="right" text="What payment methods do we support?" />
        {withHistory
          ? <Bubble who="LLM" side="left" good text="Only credit cards." />
          : <Bubble who="LLM" side="left" text="I don’t know." />}
      </div>
      <figcaption className="ct-caption">
        {withHistory
          ? 'Now that it can see the history, the LLM can answer the question.'
          : 'Each request starts from nothing: the LLM keeps no memory between requests.'}
      </figcaption>
    </figure>
  )
}

/* Sections 2.1 / 2.2: what gets extracted into the memory database and what gets retrieved into the next session */
function VArrow({ label, into = false }) {
  return (
    <div className={`dg-varrow${into ? ' into' : ''}`}>
      <span className="dg-vline" aria-hidden="true" />
      {label && <span className="dg-rel">{label}</span>}
    </div>
  )
}
/* 2.1: full-context memory, told with the chat bubbles from 1.2 and 1.3.
   Session 1 is two ordinary turns. Every message is saved as the message history, and in session 2
   that whole history is sent first, in order, with Mark's new message at the end. */
const S1 = [
  ['Mark', 'right', 'Our application only accepts credit cards.'],
  ['LLM', 'left', 'OK.'],
  ['Mark', 'right', 'We ship to Canada and the US.'],
  ['LLM', 'left', 'Got it.'],
]
function FullHistory({ vector = false }) {
  // With vector memory, only Mark's message that matches the new question is sent along.
  const sent = vector ? S1.slice(0, 1) : S1
  return (
    <figure className="mine-fig dg ct fh">
      <p className="dg-k">Session 1</p>
      <div className="ct-thread">
        {S1.map(([w, side, t], i) => <Bubble key={t} who={w} side={side} text={t} retrieved={false} />)}
      </div>
      <p className="ct-divider fh-div">
        <span>{vector ? 'Only messages similar to the new question are passed along' : 'Conversation is saved and passed along with the next request'}</span>
      </p>
      <p className="dg-k">Session 2</p>
      <div className="ct-thread">
        <div className="ct-carried fh-req">
          <span className="fh-req-k">Request sent to the LLM</span>
          {sent.map(([w, side, t]) => vector
            ? <Bubble key={t} who={w} side={side} retrieved text={t} />
            : <Bubble key={t} who={w} side={side} history text={t} />)}
          {vector && <p className="fh-skip">Not sent: “We ship to Canada and the US.”</p>}
          <Bubble who="Mark" side="right" text="What payment methods do we support?" />
        </div>
        <Bubble who="LLM" side="left" good text="Only credit cards." />
      </div>
      <figcaption className="ct-caption">
        {vector
          ? 'Only the message that matches Mark’s new question is retrieved. The rest of the conversation stays in storage.'
          : 'The message history is every message from Mark and every answer from the LLM. In the next session, the whole history goes first in the request, followed by Mark’s new message.'}
      </figcaption>
    </figure>
  )
}

export function SessionMemory({ mode = 'full' }) {
  return <FullHistory vector={mode !== 'full'} />
}

/* Section 2.3: adding validity metadata to facts, then invalidating similar facts that a new fact contradicts */
function Fact({ text, valid, invalid, state = '' }) {
  return (
    <div className={`dg-fact ${state}`}>
      <span className="dg-fact-t">“{text}”</span>
      <span className="dg-fact-m">
        <span className="dg-meta">valid_at: {valid}</span>
        {invalid && <span className="dg-meta inv">invalid_at: {invalid}</span>}
      </span>
    </div>
  )
}
export function TemporalMeta({ episode = 1 }) {
  const one = episode === 1
  return (
    <figure className="mine-fig dg dg-tm">
      <p className="dg-k">Episode {episode}<span className="dg-tm-date">{one ? 'September 14, 2024' : 'May 13, 2025'}</span></p>
      <div className="dg-tm-said">
        <Node label="Alice" small />
        <p className="dg-say tail-left"><span className="dg-say-who">Alice</span>{one ? 'I work at Shopify.' : 'I just got fired from Shopify.'}</p>
      </div>
      <div className="dg-tm-col">
        <VArrow label="Store" />
        {one ? (
          <Fact text="Alice: I work at Shopify" valid="September 14, 2024" state="now" />
        ) : (
          <>
            <Fact text="Alice: I just got fired from Shopify" valid="May 13, 2025" state="now" />
            <VArrow label="Find similar facts" />
            <Fact text="Alice: I work at Shopify" valid="September 14, 2024" />
            <VArrow label="Evaluate each similar fact for contradictions" />
            <div className="dg-tm-check">
              <p className="dg-say tail-right"><span className="dg-say-who">Memory system</span>Does “Alice: I just got fired from Shopify” contradict “Alice: I work at Shopify”?</p>
              <Node label="LLM" small />
              <p className="dg-say tail-left"><span className="dg-say-who">LLM</span>Yes.</p>
            </div>
            <VArrow label="Update temporal metadata on contradicted facts" />
            <Fact text="Alice: I work at Shopify" valid="September 14, 2024" invalid="May 13, 2025" state="retired" />
          </>
        )}
      </div>
    </figure>
  )
}

/* Section 5: competitive comparison. y = yes, n = no, any other text is shown as written */
const CMP_COLS = ['Zep', 'Mem0', 'Graphiti', 'Cognee', 'Kairos']
const CMP_ROWS = [
  { label: 'Open source', v: ['n', 'y', 'y', 'y', 'y'] },
  { label: 'Self-hostable', v: ['Enterprise only', 'y', 'y', 'y', 'y'] },
  { label: 'Temporal knowledge graph', v: ['y', 'n', 'y', 'Timestamps only', 'y'] },
  { label: 'Complete memory service', v: ['y', 'y', 'n', 'y', 'y'] },
  { label: 'Cost', v: ['$$', '$', '$', '$', '$'] },
]
function Mark({ v }) {
  if (v.startsWith('$')) return <span className="dg-cmp-cost">{v}</span>
  // Ratings read as a scale: None (best) → Low → Medium → High (worst)
  const lvl = { None: 'l0', Low: 'l1', Medium: 'l2', High: 'l3' }[v]
  if (v !== 'y' && v !== 'n') return <span className={`dg-cmp-txt${lvl ? ` ${lvl}` : ''}`}>{v}</span>
  const label = { y: 'Yes', n: 'No' }[v]
  return (
    <svg className={`dg-cmp-ic ${v}`} viewBox="0 0 20 20" role="img" aria-label={label}>
      {v === 'y' && <path d="M4 10.5l4 4 8-9" />}
      {v === 'n' && <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />}
    </svg>
  )
}
export function CompareTable({ cols = CMP_COLS, rows = CMP_ROWS, notes, ours = 'Kairos' }) {
  return (
    <figure className={`mine-fig dg dg-cmp${cols.length > 5 ? ' wide' : ''}`}>
      <table>
        <thead>
          <tr>
            <th aria-label="Criteria" />
            {cols.map((c) => <th key={c} scope="col" className={c === ours ? 'ours' : ''}><span className="dg-rel">{c}</span></th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              {r.v.map((v, i) => <td key={i} className={cols[i] === ours ? 'ours' : ''}><Mark v={v} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {notes && <ul className="bx-src dg-cmp-notes">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
    </figure>
  )
}

/* Option 1: open-source cores only, one tier per column */
export function CompareOSS() {
  return (
    <CompareTable
      cols={['Mem0 OSS', 'Cognee', 'Graphiti', 'Kairos']}
      rows={[
        { label: 'Multi-hop queries', v: ['n', 'y', 'y', 'y'] },
        { label: 'Validity queries (“still true?”)', v: ['n', 'Dates only', 'y', 'y'] },
        { label: 'Multi-user service (auth, access control, APIs)', v: ['Verify', 'Verify', 'n', 'y'] },
      ]}
      notes={[
        'Open-source editions only, self-hosted. Managed tiers are not compared here.',
        'Mem0 OSS: graph memory was removed from the open-source SDK and now sits on the managed Platform.',
        'Cognee: tracks dates for time-based queries but does not mark facts as no longer true.',
        'Graphiti: a library; access control, source records and a service layer are left to the developer.',
      ]}
    />
  )
}

/* Option 2: approaches, not vendors */
export function CompareApproaches() {
  return (
    <CompareTable
      cols={['DIY', 'Open-source library', 'Managed service', 'Kairos']}
      rows={[
        { label: 'Data stays on your infrastructure', v: ['y', 'y', 'Usually not', 'y'] },
        { label: 'Vendor lock-in', v: ['None', 'Low', 'High', 'Low'] },
        { label: 'You control the cost', v: ['y', 'y', 'n', 'y'] },
        { label: 'Work to build it', v: ['High', 'Medium', 'Low', 'Low'] },
        { label: 'You run the servers', v: ['y', 'y', 'n', 'y'] },
        { label: 'Temporal reasoning out of the box', v: ['n', 'Depends', 'Depends', 'y'] },
      ]}
    />
  )
}

/* Option 3: vendors, with every tier named and a pricing model instead of dollar signs */
export function CompareTiers() {
  return (
    <CompareTable
      cols={['Mem0 OSS', 'Mem0 Platform', 'Cognee', 'Cognee Cloud', 'Graphiti', 'Zep', 'Kairos']}
      rows={[
        { label: 'Self-hosted', v: ['y', 'Enterprise only', 'y', 'n', 'y', 'Enterprise (BYOC) only', 'y'] },
        { label: 'Multi-hop queries', v: ['n', 'Pro tier and up', 'y', 'y', 'y', 'y', 'y'] },
        { label: 'Validity queries', v: ['n', 'Verify', 'Dates only', 'Dates only', 'y', 'y', 'y'] },
        { label: 'Pricing model', v: ['Free, you host', 'Free tier, then $19–$249/mo', 'Free, you host', 'Free tier, then usage-based', 'Free, you host', 'Credits, from $125/mo', 'Free, you host'] },
      ]}
      notes={[
        'Mem0: pricing page (Hobby free, Starter $19/mo, Pro $249/mo, Enterprise custom); graph memory starts at Pro; on-prem is Enterprise only. Checked Dec 2026.',
        'Cognee: open-source engine is free to self-host; Cognee Cloud has a free account, then paid plans. Checked Dec 2026.',
        'Zep: self-serve plans are credit based (Flex $125/mo); BYOC is an Enterprise option; Community Edition is discontinued. Checked Dec 2026.',
      ]}
    />
  )
}

/* Section 2.5: the two vector-search failures from 2.2, resolved on the graph */
export function GraphFixes() {
  return (
    <figure className="mine-fig dg dg-gf">
      <div className="dg-gf-case">
        <p className="dg-k">Temporal blindness</p>
        <p className="dg-say dg-gf-say"><span className="dg-say-who">Ivy</span>I retired from my job.</p>
        <Triple a="Ivy" rel="Works at" b="Google" state="retired" bDim
          meta={[
            { key: 'event', t: <><span className="ts-a">valid_at: Feb 3</span><span className="ts-sep"> · </span><b className="ts-hl ts-b">invalid_at: Jun 1</b></>, k: 'retired ts' },
            { t: 'created_at: Feb 5 · expired_at: Jun 2', k: 'retired ts' },
          ]} />
      </div>
      <div className="dg-gf-case">
        <p className="dg-k">Relational blindness</p>
        <p className="dg-say dg-gf-say"><span className="dg-say-who">Query</span>Where does Ivy’s manager live?</p>
        <div className="dg-row dg-gf-chain">
          <Node label="Ivy" />
          <Edge rel="Reports to" />
          <Node label="Bob" />
          <Edge rel="Lives in" />
          <Node label="Vancouver" />
        </div>
        {/* On a phone the three-node chain is too tight, so it splits into two hops */}
        <div className="dg-gf-hops">
          <Triple a="Ivy" rel="Reports to" b="Bob" />
          <Triple a="Bob" rel="Lives in" b="Vancouver" />
        </div>
      </div>
    </figure>
  )
}

/* Section 4: knowledge graph, then one timestamp, then two, then an invalidated fact kept beside the new one */
export function KG({ step }) {
  if (step === 4) {
    return (
      <figure className="mine-fig dg">
        <Fork a="Maya"
          edges={[
            { rel: 'Works at', state: 'retired', meta: [{ t: 'valid_at: Jan 15 · invalid_at: Jun 1', k: 'retired ts' }, { t: 'created_at: Mar 3 · expired_at: Jun 4', k: 'retired ts' }] },
            { rel: 'Works at', state: 'now', meta: [{ t: 'valid_at: Jun 1 · invalid_at: None', k: 'ts' }, { t: 'created_at: Jun 4 · expired_at: None', k: 'rec ts' }] },
          ]}
          nodes={[{ label: 'Acme', dim: true }, { label: 'Globex' }]} />
      </figure>
    )
  }
  // Field names match the prose. Each line pairs one time dimension: valid_at / invalid_at (event time),
  // created_at / expired_at (system time). A field not set yet reads None.
  const meta = step === 2
    ? [{ t: 'valid_at: Jan 15 · invalid_at: None', k: 'ts' }]
    : step === 3
      ? [{ t: 'valid_at: Jan 15 · invalid_at: None', k: 'ts' }, { t: 'created_at: Mar 3 · expired_at: None', k: 'rec ts' }]
      : []
  return (
    <figure className="mine-fig dg dg-narrow">
      <Triple a="Maya" rel="Works at" b="Acme" meta={meta} />
    </figure>
  )
}

/* 6.1: user graph and shared graph */
export function GraphKinds() {
  return (
    <figure className="mine-fig dg">
      <div className="dg-pair">
        <div>
          <p className="dg-k">Mark’s user graph</p>
          <p className="dg-bubble">Mark: “I prefer small pull requests with tests in the same commit.”</p>
          <Triple a="Mark" rel="Prefers" b="Small PRs" />
        </div>
        <div>
          <p className="dg-k">Team shared graph</p>
          <p className="dg-bubble">Alex: “We decided to use PostgreSQL for orders.”</p>
          <Triple a="Orders" rel="Uses" b="Postgres" />
        </div>
      </div>
    </figure>
  )
}

/* 6.1: Ivy's episode, its entities and facts */
export function VocabGraph() {
  // Each word in the episode wears the colour of the entity or fact it becomes.
  const W = ({ c, children }) => <b className={`vw ${c}`}>{children}</b>
  return (
    <figure className="mine-fig dg">
      <p className="dg-k">Episode</p>
      <p className="dg-bubble">
        Ivy: “During <W c="c1">checkout</W>, <W c="c4">review</W> the <W c="c2">inventory</W> first before{' '}
        <W c="c5">accepting</W> an <W c="c3">order</W>.”
      </p>
      <p className="dg-k">Entities and facts</p>
      <Fork a="Checkout" aC="c1"
        edges={[{ rel: 'Reviews', state: 'c4' }, { rel: 'Accepts', state: 'c5' }]}
        nodes={[{ label: 'Inventory', c: 'c2' }, { label: 'Order', c: 'c3' }]} />
    </figure>
  )
}

/* 6.2 Step 0: what a per-graph ingestion configuration holds */
export function ConfigFig() {
  return (
    <figure className="mine-fig dg">
      <div className="dg-config">
        <div>
          <p className="dg-k">Entity types</p>
          {['Feature', 'Bug', 'Decision'].map((e) => <span key={e} className="dg-chip solid">{e}</span>)}
        </div>
        <div>
          <p className="dg-k">Relationship types</p>
          {['FIXES', 'AFFECTS', 'DECIDED_BY'].map((e) => <span key={e} className="dg-chip solid mono">{e}</span>)}
        </div>
        <div>
          <p className="dg-k">Instructions</p>
          <p className="dg-bubble">Record every architectural decision with the reason given.</p>
        </div>
      </div>
    </figure>
  )
}
