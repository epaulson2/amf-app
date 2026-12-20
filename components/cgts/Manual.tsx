import Link from 'next/link'
import { Fragment } from 'react'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from './Shell'
import { Blocks, Md } from './Prose'
import { BASE, chapters, CHANNEL_NAME, dayBlocks, days, isLearningPublished, LEARN, learnHref, PHASE, PRACTICE, publishedLearning, SPRINT, TRACK } from '@/lib/cgts/registry'
import { orientationBlocks, parseBlocks, Slugger, splitDaily, splitLesson } from '@/lib/cgts/source'

/**
 * Continuous views composed from the same registries as the individual pages (no second copy); every optional
 * reading is open so it reads continuously and prints completely; ids are namespaced per lesson.
 * combined: orientation, each published Learning lesson before its Practice session, all fourteen Practice sessions,
 *   week reviews. practice: without Learning. learning: orientation, every published Learning lesson, week reviews.
 */
export function Manual({ mode }: { mode: 'combined' | 'practice' | 'learning' }) {
  const combined = mode === 'combined'
  const showLearning = mode !== 'practice'
  const showPractice = mode !== 'learning'
  const lessons = new Map(publishedLearning().map(n => {
    const l = splitLesson(n)
    return [n, { ...l, blocks: parseBlocks(l.body, new Slugger(`l${n}-`)) }] as const
  }))
  const daily = splitDaily()
  const ds = days()
  const pre = parseBlocks(daily.preamble, new Slugger('intro-'))
  const notes = parseBlocks(daily.sourceNotes, new Slugger('notes-'))
  const daySections = (week: 1 | 2) => ds.filter(d => d.week === week).flatMap(d => [
    ...(showLearning && isLearningPublished(d.n) ? [{ id: `learning-${d.n}`, label: `Learning · Lesson ${d.n}. ${d.title}` }] : []),
    ...(showPractice ? [{ id: `day-${d.n}`, label: `Practice · Lesson ${d.n}. ${d.title}` }] : []),
  ])
  const sections = [
    { id: 'sprint-overview', label: 'Sprint overview' },
    { id: 'week-1-overview', label: 'Week 1 overview' }, ...daySections(1), { id: 'week-1-review', label: 'Week 1 review' },
    { id: 'week-2-overview', label: 'Week 2 overview' }, ...daySections(2), { id: 'week-2-review', label: 'Week 2 review' },
    ...(showPractice ? [{ id: 'source-notes', label: 'Source notes and scope' }] : []),
  ]
  const pubCount = lessons.size
  const title = combined ? 'Sprint 01 — Complete learning manual' : mode === 'practice' ? 'Practice — all fourteen sessions' : 'Learning — all textbook lessons'
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={combined ? 'read-all' : `${mode === 'practice' ? 'practice' : 'learn'}-read-all`} sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT },
          ...(combined ? [{ label: 'Complete manual' }] : mode === 'practice' ? [{ label: 'Practice', href: PRACTICE }, { label: 'All sessions' }] : [{ label: 'Learning', href: LEARN }, { label: 'All lessons' }])]} />
        <Content className="cg-prose cg-manual">
          <p className="cg-kicker">Track 01 · Phase 01 · Sprint 01</p>
          <h1>{title}</h1>
          <p className="cg-lead">
            {combined
              ? `Sprint and week overviews, each Learning lesson followed by its Practice session (${pubCount} of 14 Learning lessons published), and both week reviews; every optional reading and check is open.`
              : mode === 'practice'
                ? 'Sprint and week overviews, all fourteen Practice sessions in order and both week reviews; every optional reading is open.'
                : `Sprint and week overviews, every published Learning lesson in order (${pubCount} of 14) and both week reviews; every check and expansion is open.`}
          </p>
          <p className="cg-note cg-noprint">
            The same text as the individual <Link href={LEARN}>Learning</Link> and <Link href={PRACTICE}>Practice</Link> pages, on one
            page.{showLearning && pubCount < 14 ? ' Learning lessons not yet published are left out; each Practice session keeps its own explanation.' : ''} To
            print or save as PDF, use your browser’s Print command; site navigation is left off the page.
          </p>
          {showPractice && <Blocks blocks={pre} offset={0} openAll />}
          <nav aria-label="Manual contents" className="cg-ontoc">
            <p>Contents</p>
            <ol>{sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ol>
          </nav>
          <section aria-labelledby="sprint-overview">
            <h2 className="cg-h cg-h2" id="sprint-overview">Sprint overview</h2>
            <Blocks blocks={orientationBlocks('Sprint overview', 'manual-sprint-orientation-')} offset={0} openAll />
          </section>
          {ds.map(d => (
            <Fragment key={d.slug}>
              {(d.n === 1 || d.n === 8) && (
                <section aria-labelledby={`week-${d.week}-overview`}>
                  <h2 className="cg-h cg-h2" id={`week-${d.week}-overview`}>{`Week ${d.week} overview`}</h2>
                  <Blocks blocks={orientationBlocks(d.week === 1 ? 'Week 1 overview' : 'Week 2 overview', `manual-week-${d.week}-orientation-`)} offset={0} openAll />
                </section>
              )}
              {showLearning && lessons.has(d.n) && (
                <section aria-labelledby={`learning-${d.n}`} className="cg-learning">
                  <h2 className="cg-h cg-h2" id={`learning-${d.n}`}>{`Learning · Lesson ${d.n} — ${lessons.get(d.n)!.title}`}</h2>
                  <p className="cg-meta">{lessons.get(d.n)!.kicker} · <Link href={learnHref(d.n)} className="cg-noprint">open as its own page</Link></p>
                  <Blocks blocks={lessons.get(d.n)!.blocks} offset={1} openAll figurePrefix={`l${d.n}-`} lesson={d.n} />
                </section>
              )}
              {showPractice && <section aria-labelledby={`day-${d.n}`}>
                <h2 className="cg-h cg-h2" id={`day-${d.n}`}>{`Practice · Lesson ${d.n} — ${d.title}`}</h2>
                <div className="cg-lessonhead">
                  <p><strong>Week {d.week} · Objective.</strong> {d.objective}</p>
                  <div className="cg-lessonhead__recall"><strong>Recall / prerequisites.</strong> <Md text={d.recall} /></div>
                </div>
                <Blocks blocks={dayBlocks(d.slug, `d${d.n}-`)} offset={0} openAll daily figurePrefix={`d${d.n}-`} />
              </section>}
              {(d.n === 7 || d.n === 14) && (
                <section aria-labelledby={`week-${d.week}-review`}>
                  <h2 className="cg-h cg-h2" id={`week-${d.week}-review`}>{`Week ${d.week} review`}</h2>
                  <Blocks blocks={orientationBlocks(d.week === 1 ? 'Week 1 review' : 'Week 2 review', `manual-week-${d.week}-review-`)} offset={0} openAll />
                </section>
              )}
            </Fragment>
          ))}
          {showPractice && (
            <section aria-labelledby="source-notes">
              <h2 className="cg-h cg-h2" id="source-notes">Source notes and scope</h2>
              <Blocks blocks={notes} offset={0} openAll />
            </section>
          )}
          <section aria-labelledby="topic-reference" className="cg-noprint">
            <h2 className="cg-h cg-h2" id="topic-reference">Topic reference</h2>
            <p>The original topic-organized chapters remain available for optional lookup:</p>
            <ol>
              {chapters().map(c => <li key={c.slug} id={`chapter-${c.n}`}><Link href={c.href}>{c.title}</Link></li>)}
            </ol>
            <p><Link href={`${SPRINT}/reference#source-notes`}>Cited sources and references</Link> · <Link href={`${SPRINT}/reference#practice-sheets`}>Practice sheets</Link></p>
          </section>
          <PrevNext prev={combined ? { label: 'Reference and practice sheets', href: `${SPRINT}/reference` } : mode === 'practice' ? { label: 'Practice index', href: PRACTICE } : { label: 'Learning index', href: LEARN }} next={{ label: 'Sprint 01 overview', href: SPRINT }} />
        </Content>
      </SprintFrame>
    </>
  )
}
