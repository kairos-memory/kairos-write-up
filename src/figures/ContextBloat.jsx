import './figures.css'

// Section 2.1: full-context memory sends everything; the one message that matters sits in the middle.
const N = 48
const HIT = 23

export default function ContextBloat() {
  return (
    <figure className="mine-fig fig cb">
      <div className="cb-head">
        <span className="mi-k">Session 9, Mark asks</span>
        <span className="cb-q">What payment methods do we support?</span>
      </div>
      <p className="cb-label">Context window: every message from sessions 1 to 8</p>
      <div className="cb-strip" role="img" aria-label="48 earlier messages sent to the model; the one about credit cards is number 24, in the middle">
        {Array.from({ length: N }, (_, i) => (
          <span key={i} className={i === HIT ? 'cb-msg hit' : 'cb-msg'} />
        ))}
      </div>
      <div className="cb-zones" aria-hidden="true">
        <span>Start: used well</span>
        <span className="mid">Middle: often missed</span>
        <span>End: used well</span>
      </div>
    </figure>
  )
}
