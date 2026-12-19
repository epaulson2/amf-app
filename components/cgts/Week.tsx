import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from './Shell'
import { Blocks } from './Prose'
import { BASE, CHANNEL_NAME, isLearningPublished, learnHref, PHASE, PRACTICE, SPRINT, TRACK, weekDays } from '@/lib/cgts/registry'
import { orientationBlocks } from '@/lib/cgts/source'

/** The week prospectus, ordered daily lessons and milestone review share the canonical curriculum source. */
export function WeekPage({ week }: { week: 1 | 2 }) {
  const ds = weekDays(week)
  const title = week === 1 ? 'Week 1 — Establish and layer' : 'Week 2 — Transform and internalize'
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={`week-${week}`}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: `Week ${week}` }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · Lessons {ds[0].n}–{ds[ds.length - 1].n}</p>
          <h1>{title}</h1>
          <p className="cg-lead">{week === 1 ? 'Build a musical identity from a pulse, a home pitch and a melody.' : 'Change the familiar material without losing its identity.'}</p>
          <div className="cg-actions">
            {isLearningPublished(ds[0].n) && <Link className="cg-btn cg-btn--primary" href={learnHref(ds[0].n)}>{`Learning · Lesson ${ds[0].n} →`}</Link>}
            <Link className="cg-btn cg-btn--primary" href={ds[0].href}>{`Start Practice ${ds[0].n} →`}</Link>
            <Link className="cg-btn" href={`${PRACTICE}#practice-week-${week}`}>Practice list</Link>
          </div>
          <Blocks blocks={orientationBlocks(week === 1 ? 'Week 1 overview' : 'Week 2 overview', 'week-orientation-')} offset={-1} />
          <h2 className="cg-h cg-h2" id="days">The seven lessons</h2>
          <p>
            Each lesson has a Learning side (the textbook explanation, where published) and a Practice side (the exact guitar
            work and a small creative choice). Follow them in order; repeat or split any lesson, and rest when you need to.
            Lesson numbers are suggested sessions, not calendar deadlines.
          </p>
          <ol className="cg-daylist">
            {ds.map(d => (
              <li key={d.slug}>
                <span className="cg-daylist__title">{`Lesson ${d.n} — ${d.title}`}</span>
                <span className="cg-daylist__obj">{d.objective}</span>
                <span className="cg-daylist__pair">
                  {isLearningPublished(d.n) ? <Link href={learnHref(d.n)}>{`Learning · Lesson ${d.n}`}</Link> : <span>Learning: not yet published</span>}
                  {' · '}<Link href={d.href}>{`Practice ${d.n}`}</Link>
                </span>
              </li>
            ))}
          </ol>
          <Blocks blocks={orientationBlocks(week === 1 ? 'Week 1 review' : 'Week 2 review', 'week-review-')} offset={-1} />
          <p><Link href={`${SPRINT}#readiness`}>Sprint-wide readiness criteria</Link></p>
          <PrevNext
            prev={week === 1 ? { label: 'Sprint 01 overview', href: SPRINT } : { label: 'Week 1 — Establish and layer', href: `${SPRINT}/week-1` }}
            next={{ label: `Practice ${ds[0].n} — ${ds[0].title}`, href: ds[0].href }}
          />
        </Content>
      </SprintFrame>
    </>
  )
}
