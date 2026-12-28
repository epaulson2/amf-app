// STG channel shell: the CGTS masthead, sprint contents (sidebar / compact), Learning ↔ Practice switch and frame,
// with STG's own routes. Breadcrumbs, previous/next and the content wrapper are the shared CGTS components.
import Link from 'next/link'
import { SectionSpy } from '@/components/cgts/SectionSpy'
import { AUTHORING, BASE, LEARN, learnHref, lessons, PRACTICE, practiceHref, SCOREBOOK, SPRINT, TRACK, weekHref } from '@/lib/stg/registry'

export { Breadcrumbs, Content, PrevNext } from '@/components/cgts/Shell'

const MAST_LINKS = [
  { key: 'overview', label: 'Overview', href: BASE },
  { key: 'track', label: 'Track 01', href: TRACK },
  { key: 'sprint', label: 'Sprint 01', href: SPRINT },
] as const
export type MastKey = (typeof MAST_LINKS)[number]['key']

export function Masthead({ current }: { current?: MastKey }) {
  return (
    <header className="cg-mast">
      <a className="cg-skip" href="#cg-content">Skip to content</a>
      <div className="cg-mast__inner">
        <Link href={BASE} className="cg-mast__brand">
          <span className="cg-mast__abbr">STG</span>
          <span className="cg-mast__name">Symphonic Trance Guitar</span>
        </Link>
        <nav aria-label="Symphonic Trance Guitar">
          <ul className="cg-mast__nav">
            {MAST_LINKS.map(l => (
              <li key={l.key}><Link href={l.href} aria-current={current === l.key ? 'page' : undefined}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

type Section = { id: string; label: string }

function SprintToc({ current, sections, idSuffix }: { current: string; sections: Section[]; idSuffix: string }) {
  const item = (key: string, label: string, href: string) => {
    const on = key === current
    return (
      <li key={key} className={on ? 'is-current' : undefined}>
        <Link href={href} aria-current={on ? 'page' : undefined}>{label}</Link>
        {on && sections.length > 0 && (
          <ul className="cg-toc__sections" aria-label="On this page">
            {sections.map(s => <li key={s.id}><a href={`#${s.id}`} data-spy={s.id}>{s.label}</a></li>)}
          </ul>
        )}
      </li>
    )
  }
  const ls = lessons()
  const weekLabel = (w: 1 | 2) => (w === 1 ? 'Week 1 · Lessons 1–7' : 'Week 2 · Lessons 8–14')
  return (
    <div className="cg-toc" id={`stg-toc${idSuffix}`}>
      <p className="cg-toc__group">Sprint 01</p>
      <ul>
        {item('overview', 'Sprint overview', SPRINT)}
        {item('week-1', 'Week 1 orientation and review', weekHref(1))}
        {item('week-2', 'Week 2 orientation and sprint review', weekHref(2))}
      </ul>
      <p className="cg-toc__stream" id={`stg-toc-learning${idSuffix}`}>Learning <span>textbook</span></p>
      <ul aria-labelledby={`stg-toc-learning${idSuffix}`}>{item('learn', 'Learning index', LEARN)}</ul>
      {([1, 2] as const).map(w => (
        <div key={`l${w}`}>
          <p className="cg-toc__group">{weekLabel(w)}</p>
          <ol className="cg-toc__days">{ls.filter(l => l.week === w).map(l => item(`learn-${l.n}`, `Lesson ${l.n} — ${l.title}`, learnHref(l.n)))}</ol>
        </div>
      ))}
      <p className="cg-toc__stream" id={`stg-toc-practice${idSuffix}`}>Practice <span>workbook</span></p>
      <ul aria-labelledby={`stg-toc-practice${idSuffix}`}>{item('practice', 'Practice index', PRACTICE)}</ul>
      {([1, 2] as const).map(w => (
        <div key={`p${w}`}>
          <p className="cg-toc__group">{weekLabel(w)}</p>
          <ol className="cg-toc__days">{ls.filter(l => l.week === w).map(l => item(`practice-${l.n}`, `Practice ${l.n} — ${l.title}`, practiceHref(l.n)))}</ol>
        </div>
      ))}
      <p className="cg-toc__group">Reference</p>
      <ul>
        {item('scorebook', 'Original study scorebook', SCOREBOOK)}
        {item('authorship', 'Authorship and checks', AUTHORING)}
      </ul>
    </div>
  )
}

/** Learning ↔ Practice switch for one lesson number. */
export function StreamSwitch({ n, stream }: { n: number; stream: 'learning' | 'practice' }) {
  return (
    <nav className="cg-stream" aria-label={`Lesson ${n}: Learning or Practice`}>
      <Link href={learnHref(n)} aria-current={stream === 'learning' ? 'page' : undefined} className={stream === 'learning' ? 'is-on' : undefined}>
        <span className="cg-stream__k">Learning</span><span className="cg-stream__v">{`Lesson ${n} textbook`}</span>
      </Link>
      <Link href={practiceHref(n)} aria-current={stream === 'practice' ? 'page' : undefined} className={stream === 'practice' ? 'is-on' : undefined}>
        <span className="cg-stream__k">Practice</span><span className="cg-stream__v">{`Practice ${n} workbook`}</span>
      </Link>
    </nav>
  )
}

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
