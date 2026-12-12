import './figures.css'

// Sections 1.2 to 1.5: the same question under four memory setups, side by side.
const STATES = [
  {
    label: 'No memory',
    turns: [
      { session: 'Session 1', who: 'Mark', text: 'Our application only accepts credit cards.' },
      { session: 'Session 1', who: 'Mark', text: 'What payment methods do we support?' },
    ],
    answer: { text: 'I don’t know.', ok: false },
    context: ['user: What payment methods do we support?'],
    note: 'Each request is processed on its own.',
  },
  {
    label: 'Context window',
    turns: [
      { session: 'Session 1', who: 'Mark', text: 'Our application only accepts credit cards.' },
      { session: 'Session 1', who: 'Mark', text: 'What payment methods do we support?' },
    ],
    answer: { text: 'Only credit cards.', ok: true },
    context: ['user: Our application only accepts credit cards.', 'user: What payment methods do we support?'],
    hit: 0,
    note: 'The app resends the conversation with each request.',
  },
  {
    label: 'New session',
    turns: [
      { session: 'Session 1', who: 'Mark', text: 'Our application only accepts credit cards.' },
      { session: 'Session 2', who: 'Mark', text: 'What payment methods do we support?' },
    ],
    answer: { text: 'I don’t know.', ok: false },
    context: ['user: What payment methods do we support?'],
    note: 'Session 2 starts with an empty context window.',
  },
  {
    label: 'Long-term memory',
    turns: [
      { session: 'Session 1', who: 'Mark', text: 'Our application only accepts credit cards.' },
      { session: 'Session 2', who: 'Mark', text: 'What payment methods do we support?' },
    ],
    answer: { text: 'Only credit cards.', ok: true },
    context: ['memory: Checkout accepts credit cards only.', 'user: What payment methods do we support?'],
    hit: 0,
    note: 'Session 1 was saved; session 2 retrieves the fact.',
  },
]

export default function MemorySteps({ only }) {
  const shown = only ? STATES.filter((_, i) => only.includes(i)) : STATES
  return (
    <figure className="mine-fig fig ms">
      <ol className={only && only.length === 1 ? 'ms-grid single' : 'ms-grid'}>
        {shown.map((s, i) => (
          <li key={s.label} className="ms-card">
            <p className="ms-title"><span className="ms-n">{(only ? only[i] : i) + 1}</span>{s.label}</p>
            {s.turns.map((t, k) => (
              <p key={k} className="ms-line"><span className="ms-who">{t.session}, {t.who}</span>{t.text}</p>
            ))}
            <p className={s.answer.ok ? 'ms-line ms-ans good' : 'ms-line ms-ans bad'}>
              <span className="ms-who">Agent</span>{s.answer.text}
            </p>
            <div className="ms-ctx">
              <p className="ms-label">Model sees</p>
              {s.context.map((c, k) => <p key={k} className={k === s.hit ? 'mono hit' : 'mono'}>{c}</p>)}
            </div>
          </li>
        ))}
      </ol>
    </figure>
  )
}
