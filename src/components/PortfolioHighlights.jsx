import { useEffect, useState } from 'react'
import { ArrowUpRight, Award, Quote } from 'lucide-react'
import { api } from '../api.js'
import Reveal from './Reveal'

export default function PortfolioHighlights() {
  const [content, setContent] = useState(null)
  useEffect(() => {
    let active = true
    const load = () => api('/api/portfolio-highlights').then(data => { if (active) setContent(data) }).catch(() => {})
    load()
    window.addEventListener('focus', load)
    return () => { active = false; window.removeEventListener('focus', load) }
  }, [])
  if (!content || ![content.timeline, content.certificates, content.testimonials].some(items => items?.length)) return null
  return <section className="portfolio-highlights mx-auto max-w-7xl space-y-16 px-4 py-16 sm:px-6 lg:px-8">
    {content.timeline?.length > 0 && <div>
      <p className="highlight-kicker">My journey</p><h2>Career timeline</h2>
      <div className="highlight-timeline">{content.timeline.map((item, i) => <Reveal key={i} y={18}>
        <article className="highlight-milestone">
          {item.date && <p className="highlight-kicker">{item.date}</p>}
          <h3>{item.title}</h3>
          {item.organization && <p className="highlight-muted">{item.organization}</p>}
          {item.description && <p className="highlight-muted whitespace-pre-line">{item.description}</p>}
        </article>
      </Reveal>)}</div>
    </div>}
    {content.certificates?.length > 0 && <div>
      <p className="highlight-kicker">Learning</p><h2>Certificates</h2>
      <div className="highlight-cards">{content.certificates.map((item, i) => <Reveal key={i} y={18}>
        <article className="highlight-card"><Award size={22} className="highlight-icon" aria-hidden="true" />
          <h3>{item.title}</h3><p className="highlight-muted">{[item.issuer, item.date].filter(Boolean).join(' · ')}</p>
          {/^https?:\/\//i.test(item.url || '') && <a href={item.url} target="_blank" rel="noopener noreferrer" className="highlight-link">Verify certificate <ArrowUpRight size={15} /></a>}
        </article>
      </Reveal>)}</div>
    </div>}
    {content.testimonials?.length > 0 && <div>
      <p className="highlight-kicker">Feedback</p><h2>Testimonials</h2>
      <div className="highlight-cards">{content.testimonials.map((item, i) => <Reveal key={i} y={18}>
        <figure className="highlight-card"><Quote size={22} className="highlight-icon" aria-hidden="true" />
          <blockquote className="highlight-muted whitespace-pre-line">{item.quote}</blockquote>
          <figcaption><strong>{item.name}</strong>{item.role && <span className="highlight-muted"> · {item.role}</span>}</figcaption>
        </figure>
      </Reveal>)}</div>
    </div>}
  </section>
}
