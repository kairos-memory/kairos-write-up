import Duck from './Duck.jsx'
import { useEffect, useState } from 'react'
import './case.css'
import './docs/docs.css'

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const Html = ({ as: Tag = 'span', html, ...rest }) => <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />

function Block({ b }) {
  switch (b.t) {
    case 'h2': return <h2 id={slug(b.text)}>{b.text}</h2>
    case 'h3': return <h3>{b.text}</h3>
    case 'p': return <Html as="p" html={b.html} />
    case 'ul': return <ul>{b.items.map((h, i) => <Html as="li" key={i} html={h} />)}</ul>
    case 'ol': return <ol>{b.items.map((h, i) => <Html as="li" key={i} html={h} />)}</ol>
    case 'pre': return <pre className="code"><code>{b.text}</code></pre>
    case 'endpoint':
      return (
        <p className="doc-ep">
          <span className={`doc-method m-${b.method.toLowerCase()}`}>{b.method}</span>
          <code className="doc-path">{b.path}</code>
          <span className="doc-ep-desc">{b.desc}</span>
        </p>
      )
    case 'table':
      return (
        <div className="dd-wrap">
          <table className="dd-table doc-table">
            <thead><tr>{b.head.map((h, i) => <Html as="th" key={i} html={h} />)}</tr></thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>{r.map((c, j) => <Html as="td" key={j} html={c} data-label={b.head[j].replace(/<[^>]+>/g, '')} />)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    default: return null
  }
}

function useActive(ids) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean)
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (vis[0]) setActive(vis[0].target.id)
    }, { rootMargin: '-80px 0px -60% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids.join()])
  return active
}

export default function DocPage({ tones, doc }) {
  const heads = doc.blocks.filter((b) => b.t === 'h2').map((b) => ({ id: slug(b.text), title: b.text }))
  const active = useActive(heads.map((h) => h.id))
  const go = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <main>
      <section className={`region cs-head ${tones.hero}`}>
        <div className="wrap">
          <div className="bleed-row cs-banner" aria-hidden="true"><span className="bleed-name">Kairos<Duck className="bleed-duck" /></span></div>
          <h1>{doc.title}</h1>
        </div>
      </section>
      <div className={`region ${tones.read}`}>
        <div className="wrap cs-layout">
          <aside className="toc" aria-label="Contents">
            <p className="toc-k">Contents</p>
            <ol>
              {heads.map((h) => (
                <li key={h.id}>
                  <a href={`#${doc.route}`} onClick={go(h.id)} aria-current={active === h.id ? 'true' : undefined}>{h.title}</a>
                </li>
              ))}
            </ol>
          </aside>
          <article className="prose doc">
            <p className="doc-lede">{doc.lede}</p>
            {doc.blocks.map((b, i) => <Block key={i} b={b} />)}
          </article>
        </div>
      </div>
    </main>
  )
}
