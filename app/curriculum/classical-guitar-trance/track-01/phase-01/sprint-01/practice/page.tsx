import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { BASE, CHANNEL_NAME, days, isLearningPublished, LEARN, learnHref, PHASE, PRACTICE, practiceHref, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'

export const dynamic = 'force-static'
export const metadata = metaFor(PRACTICE)

/** Practice index: all fourteen workbook sessions grouped by week, independent of the Learning stream. */
export default function PracticeIndex() {
  const ds = days()
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current="practice">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: 'Practice' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · Practice stream</p>
          <h1>Practice — Sprint 01 workbook</h1>
          <p className="cg-lead">Fourteen practice sessions with the exact music, the steps at the guitar and a creative choice to finish.</p>
          <p>
            Practice is the workbook side of the course. Each session has a short explanation of what it uses, the exact
            patterns and figures, listening and exploration, the guitar work and a reflection; optional deeper readings sit
            at the end. You can open any session directly, repeat it, or come back to one exercise without going through
            the textbook. The matching <Link href={LEARN}>Learning</Link> lesson with the same number explains the ideas in
            full where it has been published.
          </p>
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={practiceHref(1)}>Start Practice 1 →</Link>
            <Link className="cg-btn" href={`${PRACTICE}/read-all`}>All sessions on one page</Link>
          </div>
          {([1, 2] as const).map(w => (
            <section key={w} aria-labelledby={`practice-week-${w}`}>
              <h2 className="cg-h cg-h2" id={`practice-week-${w}`}>{w === 1 ? 'Week 1 — Establish and layer (Lessons 1–7)' : 'Week 2 — Transform and internalize (Lessons 8–14)'}</h2>
              <p className="cg-meta"><Link href={`${SPRINT}/week-${w}`}>Week {w} overview and review</Link></p>
              <ol className="cg-daylist">
                {ds.filter(d => d.week === w).map(d => (
                  <li key={d.slug} id={`lesson-${d.n}`}>
                    <Link href={practiceHref(d.n)} className="cg-daylist__title">{`Practice ${d.n} — ${d.title}`}</Link>
                    <span className="cg-daylist__obj">{d.objective}</span>
                    <span className="cg-daylist__pair">
                      {isLearningPublished(d.n)
                        ? <Link href={learnHref(d.n)}>{`Learning · Lesson ${d.n} (textbook)`}</Link>
                        : `Learning · Lesson ${d.n}: not yet published — this session includes its own explanation.`}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <p className="cg-note">
            Lesson numbers are learning sessions, not calendar days: split, repeat or rest as you need. The former “Day 1–14”
            addresses still open the same sessions.
          </p>
          <PrevNext prev={{ label: 'Sprint 01 overview', href: SPRINT }} next={{ label: `Practice 1 — ${ds[0].title}`, href: practiceHref(1) }} />
        </Content>
      </SprintFrame>
    </>
  )
}
