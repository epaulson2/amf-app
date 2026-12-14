import Link from 'next/link'
import { BASE, chapters, days, SPRINT, TRACK } from '@/lib/cgts/registry'
import { SectionSpy } from './SectionSpy'

export type Crumb = { label: string; href?: string }

const MAST_LINKS = [
  { key: 'overview', label: 'Overview', href: BASE },
  { key: 'how-to-study', label: 'How to Study', href: `${BASE}/how-to-study` },
  { key: 'journey', label: 'Journey', href: `${BASE}/journey` },
  { key: 'track', label: 'Track 01', href: TRACK },
] as const

export type MastKey = (typeof MAST_LINKS)[number]['key']

/** Channel masthead with skip link, compact title and section navigation. */
export function Masthead({ current }: { current?: MastKey }) {
  return (
    <header className="cg-mast">
      <a className="cg-skip" href="#cg-content">Skip to content</a>
      <div className="cg-mast__inner">
        <Link href={BASE} className="cg-mast__brand">
          <span className="cg-mast__abbr">CGTS</span>
          <span className="cg-mast__name">Classical Guitar Trance Studies</span>
        </Link>
        <nav aria-label="Classical Guitar Trance Studies">
          <ul className="cg-mast__nav">
            {MAST_LINKS.map(l => (
              <li key={l.key}>
                <Link href={l.href} aria-current={current === l.key ? 'page' : undefined}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="cg-crumbs">
      <ol>
        <li><Link href="/curriculum">Curriculum</Link></li>
        {trail.map((c, i) => (
          <li key={i}>
            {c.href && i < trail.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function PrevNext({ prev, next, prevWord = 'Previous', nextWord = 'Next' }: { prev?: Crumb & { href: string }; next?: Crumb & { href: string }; prevWord?: string; nextWord?: string }) {
  return (
    <nav aria-label="Previous and next" className="cg-prevnext">
      {prev ? <Link href={prev.href} rel="prev" className="cg-prevnext__prev"><span>{prevWord}</span>{prev.label}</Link> : <span />}
      {next ? <Link href={next.href} rel="next" className="cg-prevnext__next"><span>{nextWord}</span>{next.label}</Link> : <span />}
    </nav>
  )
}

type Section = { id: string; label: string }

function SprintToc({ current, sections, idSuffix }: { current: string; sections: Section[]; idSuffix: string }) {
  const item = (slug: string, label: string, href: string) => {
    const on = slug === current
    return (
      <li key={slug} className={on ? 'is-current' : undefined}>
        <Link href={href} aria-current={on ? 'page' : undefined}>{label}</Link>
        {on && sections.length > 0 && (
          <ul className="cg-toc__sections" aria-label="On this page">
            {sections.map(s => <li key={s.id}><a href={`#${s.id}`} data-spy={s.id}>{s.label}</a></li>)}
          </ul>
        )}
      </li>
    )
  }
  const ds = days()
  const onChapter = /^chapter-0\d$/.test(current)
  return (
    <div className="cg-toc" id={`cg-toc${idSuffix}`}>
      <p className="cg-toc__group">Sprint 01</p>
      <ul>{item('overview', 'Sprint overview', SPRINT)}</ul>
      {([1, 2] as const).map(w => (
        <div key={w}>
          <p className="cg-toc__group">{w === 1 ? 'Week 1 — Days 1–7' : 'Week 2 — Days 8–14'}</p>
          <ol className="cg-toc__days">
            {item(`week-${w}`, `Week ${w} overview`, `${SPRINT}/week-${w}`)}
            {ds.filter(d => d.week === w).map(d => item(d.slug, `Day ${d.n} — ${d.title}`, d.href))}
          </ol>
        </div>
      ))}
      <p className="cg-toc__group">Reference (optional)</p>
      <ul>
        {item('reference', 'Reference and practice sheets', `${SPRINT}/reference`)}
        {item('read-all', 'Complete manual (all 14 days)', `${SPRINT}/read-all`)}
        {onChapter
          ? chapters().map(c => item(c.slug, `Topic ${c.n}. ${c.title}`, c.href))
          : item('topics', 'Topic reference — 8 chapters', `${SPRINT}/reference#topic-reference`)}
      </ul>
    </div>
  )
}

/** Sprint pages: sidebar contents on wide screens, a native collapsible contents list on narrow ones. */
export function SprintFrame({ current, sections = [], children }: { current: string; sections?: Section[]; children: React.ReactNode }) {
  return (
    <div className="cg-frame">
      <nav className="cg-frame__side" aria-label="Sprint 01 contents">
        <p className="cg-frame__side-title">Sprint 01 contents</p>
        <SprintToc current={current} sections={sections} idSuffix="-side" />
      </nav>
      <div className="cg-frame__main">
        <details className="cg-frame__mobile-toc">
          <summary>Sprint 01 contents</summary>
          <nav aria-label="Sprint 01 contents (compact)">
            <SprintToc current={current} sections={sections} idSuffix="-compact" />
          </nav>
        </details>
        {children}
      </div>
      {sections.length > 0 && <SectionSpy ids={sections.map(s => s.id)} />}
    </div>
  )
}

export function Content({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div id="cg-content" tabIndex={-1} className={`cg-content ${className}`}>{children}</div>
}
