import './figures.css'

// Section 2.3: similarity search versus graph traversal, side by side.
const COLS = [
  {
    label: 'Similarity search',
    rows: [
      { text: 'Alice works at Shopify', tag: 'Not similar enough, stays valid', bad: true },
      { text: 'Alice lives in Toronto', tag: 'Not similar enough' },
    ],
  },
  {
    label: 'Graph traversal',
    rows: [
      { text: 'Alice WORKS_AT Shopify', tag: 'Invalidated', good: true },
      { text: 'Alice LIVES_IN Toronto', tag: 'Still valid' },
    ],
  },
]

export default function MissedInvalidation() {
  return (
    <figure className="mine-fig fig mi">
      <div className="mi-ep">
        <span className="mi-k">New episode, May 13, 2025</span>
        Alice: “I just got fired from my job.”
      </div>
      <div className="mi-cols">
        {COLS.map((c) => (
          <div key={c.label}>
            <p className="mi-col">{c.label}</p>
            <ul className="mi-rows">
              {c.rows.map((r) => (
                <li key={r.text} className={r.good ? 'found good' : r.bad ? 'bad' : ''}>
                  <span className="mono">{r.text}</span>
                  <span className="mi-tag">{r.tag}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </figure>
  )
}
