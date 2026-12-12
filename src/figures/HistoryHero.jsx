import './figures.css'

// Landing hero: an invalidated fact stays in the graph and still answers a question.
export default function HistoryHero() {
  return (
    <figure className="hh" aria-label="An invalidated fact kept in memory is used to answer a question">
      <p className="hh-k hh-k1">Kairos memory: facts about Alice</p>
      <p className="hh-k hh-k2">An agent asks</p>

      <div className="hh-fact current hh-r1">
        <span className="mono">Alice WORKS_AT Acme</span>
        <span className="hh-tag">Current</span>
      </div>
      <p className="hh-q hh-r1b">Where did Alice work before Acme?</p>

      <div className="hh-fact old used hh-r2">
        <span className="mono">Alice WORKS_AT Shopify</span>
        <span className="hh-tag">Invalidated, kept as history</span>
      </div>
      <div className="hh-arrow hh-r2m" aria-hidden="true" />
      <p className="hh-a hh-r2b">At Shopify. That job ended in May 2025.</p>

    </figure>
  )
}
