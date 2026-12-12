import './figures.css'

// Section 6.1: one episode, its entities, its facts.
export default function Vocab() {
  return (
    <figure className="mine-fig fig vocab">
      <div className="vocab-grid">
        <div>
          <p className="vocab-k">Episode</p>
          <p className="vocab-ep">Ivy: “During checkout, review the inventory first before accepting an order.”</p>
        </div>
        <div>
          <p className="vocab-k">Entities</p>
          <p className="chips">
            {['Checkout', 'Inventory', 'Order'].map((e) => <span key={e} className="chip">{e}</span>)}
          </p>
        </div>
        <div>
          <p className="vocab-k">Facts</p>
          <ul className="facts">
            <li><span className="chip">Checkout</span><span className="rel mono">REVIEWS</span><span className="chip">Inventory</span></li>
            <li><span className="chip">Checkout</span><span className="rel mono">ACCEPTS</span><span className="chip">Order</span></li>
          </ul>
        </div>
      </div>
    </figure>
  )
}
