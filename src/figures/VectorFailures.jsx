import './figures.css'

// Section 2.2: the two failure modes of vector search (examples from the case study draft).
const CASES = [
  {
    label: 'Temporal blindness',
    query: 'Where does Ivy work?',
    rows: [
      { text: 'Ivy works at Google', tag: 'Equally similar' },
      { text: 'Ivy works at Shopify', tag: 'Equally similar' },
    ],
  },
  {
    label: 'Relational blindness',
    query: 'Where does Ivy’s manager live?',
    rows: [
      { text: 'Ivy reports to Bob', tag: 'Retrieved' },
      { text: 'Bob lives in Vancouver', tag: 'Not retrieved', miss: true },
    ],
  },
]

export default function VectorFailures() {
  return (
    <figure className="mine-fig fig vf">
      <div className="mi-cols">
        {CASES.map((c) => (
          <div key={c.label}>
            <p className="mi-col">{c.label}</p>
            <div className="mi-ep">{c.query}</div>
            <ul className="mi-rows">
              {c.rows.map((r) => (
                <li key={r.text} className={r.miss ? 'bad' : 'found'}>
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
