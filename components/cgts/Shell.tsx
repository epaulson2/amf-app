import Link from 'next/link'
import { BASE, chapters, days, isLearningPublished, LEARN, learnHref, PRACTICE, practiceHref, SPRINT, TRACK } from '@/lib/cgts/registry'
import { FLIPBOOK_HREF } from '@/lib/cgts2/flipbook'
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
            {/* Static reader mounted outside the Next.js page tree: a plain anchor, not a client-side Link. */}
            <li><a href={FLIPBOOK_HREF}>Chapter 1 books (2.0)</a></li>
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
  const weekLabel = (w: 1 | 2) => (w === 1 ? 'Week 1 · Lessons 1–7' : 'Week 2 · Lessons 8–14')
  return (
    <div className="cg-toc" id={`cg-toc${idSuffix}`}>
      <p className="cg-toc__group">Sprint 01</p>
      <ul>
        {item('overview', 'Sprint overview', SPRINT)}
        {item('week-1', 'Week 1 overview and review', `${SPRINT}/week-1`)}
        {item('week-2', 'Week 2 overview and review', `${SPRINT}/week-2`)}
      </ul>
      <p className="cg-toc__stream" id={`toc-learning${idSuffix}`}>Learning <span>textbook</span></p>
      <ul aria-labelledby={`toc-learning${idSuffix}`}>
        {item('learn', 'Learning index', LEARN)}
      </ul>
      {([1, 2] as const).map(w => {
        const wk = ds.filter(d => d.week === w)
        const pub = wk.filter(d => isLearningPublished(d.n))
        const rest = wk.filter(d => !isLearningPublished(d.n))
        return (
          <div key={`l${w}`}>
            <p className="cg-toc__group">{weekLabel(w)}</p>
            <ol className="cg-toc__days">
              {pub.map(d => item(`learn-${d.n}`, `Lesson ${d.n} — ${d.title}`, learnHref(d.n)))}
              {rest.length > 0 && (
                <li className="cg-toc__pending">{`Lessons ${rest[0].n}–${rest[rest.length - 1].n}: not yet published`}</li>
              )}
            </ol>
          </div>
        )
      })}
      <p className="cg-toc__stream" id={`toc-practice${idSuffix}`}>Practice <span>workbook</span></p>
      <ul aria-labelledby={`toc-practice${idSuffix}`}>
        {item('practice', 'Practice index', PRACTICE)}
      </ul>
      {([1, 2] as const).map(w => (
        <div key={`p${w}`}>
          <p className="cg-toc__group">{weekLabel(w)}</p>
          <ol className="cg-toc__days">
            {ds.filter(d => d.week === w).map(d => item(`practice-${d.n}`, `Practice ${d.n} — ${d.title}`, practiceHref(d.n)))}
          </ol>
        </div>
      ))}
      <p className="cg-toc__group">Reference (optional)</p>
      <ul>
        {item('reference', 'Reference and practice sheets', `${SPRINT}/reference`)}
        {item('read-all', 'Complete manual (Learning + Practice)', `${SPRINT}/read-all`)}
        {item('learn-read-all', 'All Learning lessons on one page', `${LEARN}/read-all`)}
        {item('practice-read-all', 'All Practice sessions on one page', `${PRACTICE}/read-all`)}
        {onChapter
          ? chapters().map(c => item(c.slug, `Topic ${c.n}. ${c.title}`, c.href))
          : item('topics', 'Topic reference — 8 chapters', `${SPRINT}/reference#topic-reference`)}
      </ul>
    </div>
  )
}

/** Learning ↔ Practice switch for one lesson number: the other stream's page for the same lesson where it exists. */
export function StreamSwitch({ n, stream }: { n: number; stream: 'learning' | 'practice' }) {
  const learning = isLearningPublished(n) ? learnHref(n) : `${LEARN}#lesson-${n}`
  return (
    <nav className="cg-stream" aria-label={`Lesson ${n}: Learning or Practice`}>
      <Link href={learning} aria-current={stream === 'learning' ? 'page' : undefined} className={stream === 'learning' ? 'is-on' : undefined}>
        <span className="cg-stream__k">Learning</span>
        <span className="cg-stream__v">{isLearningPublished(n) ? `Lesson ${n} textbook` : 'Not yet published'}</span>
      </Link>
      <Link href={practiceHref(n)} aria-current={stream === 'practice' ? 'page' : undefined} className={stream === 'practice' ? 'is-on' : undefined}>
        <span className="cg-stream__k">Practice</span>
        <span className="cg-stream__v">{`Practice ${n} workbook`}</span>
      </Link>
    </nav>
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
