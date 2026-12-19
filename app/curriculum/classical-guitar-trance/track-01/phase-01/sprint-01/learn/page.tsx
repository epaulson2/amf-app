import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { BASE, CHANNEL_NAME, days, isLearningPublished, LEARN, learnHref, PHASE, PRACTICE, practiceHref, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'

export const dynamic = 'force-static'
export const metadata = metaFor(LEARN)

/** Learning index: the textbook stream, grouped by week, with honest publication status for every lesson. */
export default function LearningIndex() {
  const ds = days()
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current="learn">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: 'Learning' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · Learning stream</p>
          <h1>Learning — Sprint 01 textbook</h1>
          <p className="cg-lead">The ideas, sources, worked examples and listening behind each practice session, taught before you use them.</p>
          <p>
            Learning is the textbook side of the course. A Learning lesson explains the musical relationships, the source
            methods it draws on and how CGTS adapts them, with original diagrams and listening comparisons; the
            {' '}<Link href={PRACTICE}>Practice</Link> session with the same number is where you play. Both have their own
            addresses, so you can look a lesson up again without going through the practice, or practise without
            re-reading the lesson.
          </p>
          <p className="cg-note">
            <strong>What is published now.</strong> Lesson 1 is the first complete textbook lesson. Lessons 2–14 of the
            textbook are being written and are not yet published. Until each appears, its Practice session keeps its own
            integrated explanation, so the whole sprint can be studied and played today.
          </p>
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={learnHref(1)}>Read Lesson 1 →</Link>
            <Link className="cg-btn" href={PRACTICE}>Practice index</Link>
          </div>
          {([1, 2] as const).map(w => (
            <section key={w} aria-labelledby={`learning-week-${w}`}>
              <h2 className="cg-h cg-h2" id={`learning-week-${w}`}>{w === 1 ? 'Week 1 — Establish and layer (Lessons 1–7)' : 'Week 2 — Transform and internalize (Lessons 8–14)'}</h2>
              <p className="cg-meta"><Link href={`${SPRINT}/week-${w}`}>Week {w} overview and review</Link></p>
              <ol className="cg-daylist">
                {ds.filter(d => d.week === w).map(d => (
                  <li key={d.slug} id={`lesson-${d.n}`} className={isLearningPublished(d.n) ? undefined : 'cg-daylist--pending'}>
                    {isLearningPublished(d.n)
                      ? <Link href={learnHref(d.n)} className="cg-daylist__title">{`Lesson ${d.n} — ${d.title}`}</Link>
                      : <span className="cg-daylist__title">{`Lesson ${d.n} — ${d.title}`} <span className="cg-planned">Not yet published</span></span>}
                    <span className="cg-daylist__obj">{d.objective}</span>
                    <span className="cg-daylist__pair"><Link href={practiceHref(d.n)}>{`Practice ${d.n}`}</Link>{isLearningPublished(d.n) ? '' : ' — available now, with its own explanation'}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <p className="cg-note">
            To print Lesson 1, open it and use your browser’s Print command; the whole lesson prints with its figures (open
            any check you want printed). The <Link href={`${SPRINT}/read-all`}>complete manual</Link> prints Lesson 1 with every
            check and reading open, together with all fourteen practice sessions.
          </p>
          <PrevNext prev={{ label: 'Sprint 01 overview', href: SPRINT }} next={{ label: `Lesson 1 — ${ds[0].title}`, href: learnHref(1) }} />
        </Content>
      </SprintFrame>
    </>
  )
}
