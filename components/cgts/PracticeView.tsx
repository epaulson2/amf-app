import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame, StreamSwitch } from './Shell'
import { Blocks, Md } from './Prose'
import { BASE, CHANNEL_NAME, dayBlocks, days, isLearningPublished, LEARN, learnHref, PHASE, PRACTICE, practiceHref, SPRINT, TRACK } from '@/lib/cgts/registry'
import { LESSON1_LINKS } from '@/lib/cgts/learning'
import type { Block } from '@/lib/cgts/source'

export function outline(blocks: Block[]) {
  const sections: { id: string; label: string }[] = []
  const readings: { id: string; label: string }[] = []
  for (const b of blocks) {
    if (b.kind === 'heading' && b.level === 3 && !/^(Optional deeper study|Deeper study)/.test(b.text)) sections.push({ id: b.id, label: b.text })
    if (b.kind === 'details') readings.push({ id: b.id, label: b.summary })
  }
  const deeper = blocks.find(b => b.kind === 'heading' && /^(Optional deeper study|Deeper study)/.test(b.text))
  return { sections, readings, deeperId: deeper && deeper.kind === 'heading' ? deeper.id : undefined }
}

/**
 * Practice · Lesson N: the existing integrated workbook session (Day N of daily manual v3.1), unabridged — its own
 * concise explanation, exact music, figures, practice steps, creative reflection and optional readings.
 * `legacy` renders the same page at the former /day-NN address (bookmarks and anchors keep working).
 */
export function PracticeView({ n, legacy = false }: { n: number; legacy?: boolean }) {
  const all = days()
  const d = all[n - 1]
  const blocks = dayBlocks(d.slug)
  const { sections, readings, deeperId } = outline(blocks)
  const prev = n === 1 ? { label: 'Practice index', href: PRACTICE } : { label: `Practice ${n - 1} — ${all[n - 2].title}`, href: practiceHref(n - 1) }
  const next = n === all.length
    ? { label: 'Sprint 01 review and readiness', href: `${SPRINT}#readiness` }
    : { label: `Practice ${n + 1} — ${all[n].title}`, href: practiceHref(n + 1) }
  const learning = isLearningPublished(n)
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={`practice-${n}`} sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: 'Practice', href: PRACTICE }, { label: `Practice ${n}` }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Practice · Sprint 01 · Week {d.week} · Lesson {n} of {all.length}</p>
          <h1>{`Practice · Lesson ${n} — ${d.title}`}</h1>
          {legacy && (
            <p className="cg-note">
              This is the earlier “Day {n}” address. The same session is now <Link href={practiceHref(n)}>Practice · Lesson {n}</Link>;
              lesson numbers are learning sessions, not calendar days.
            </p>
          )}
          <StreamSwitch n={n} stream="practice" />
          <aside className="cg-pair" aria-label={`Learning for lesson ${n}`}>
            {learning ? (
              <>
                <p><strong>Review the textbook:</strong> <Link href={learnHref(n)}>{`Learning · Lesson ${n} — ${d.title}`}</Link> explains everything this session uses, with sources, worked examples and listening.</p>
                {n === 1 && (
                  <p className="cg-pair__links">Concepts:{' '}
                    {LESSON1_LINKS.toLearning.map((l, i) => <span key={l.anchor}>{i ? ' · ' : ''}<Link href={`${learnHref(1)}#${l.anchor}`}>{l.label}</Link></span>)}
                  </p>
                )}
              </>
            ) : (
              <p>
                <strong>Learning · Lesson {n} is not yet published.</strong> This existing practice session keeps its own integrated
                explanation (its “Learn” section) so you can study and play it now. See the <Link href={`${LEARN}#lesson-${n}`}>Learning index</Link> for status.
              </p>
            )}
          </aside>
          <div className="cg-lessonhead">
            <p><strong>Objective.</strong> {d.objective}</p>
            <div className="cg-lessonhead__recall"><strong>Recall / prerequisites.</strong> <Md text={d.recall} /></div>
          </div>
          <nav className="cg-ontoc" aria-label={`Practice ${n} sections`}>
            <p>In this session</p>
            <ol>
              {sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}
              {readings.length > 0 && deeperId && (
                <li>
                  <a href={`#${deeperId}`}>Optional deeper study ({readings.length} {readings.length === 1 ? 'reading' : 'readings'})</a>
                  <ul>{readings.map(r => <li key={r.id}><a href={`#${r.id}`}>{r.label}</a></li>)}</ul>
                </li>
              )}
            </ol>
          </nav>
          <Blocks blocks={blocks} offset={-1} daily />
          {n === all.length && (
            <div className="cg-actions">
              <Link className="cg-btn cg-btn--primary" href={`${SPRINT}#readiness`}>Sprint 01 review and readiness</Link>
              <Link className="cg-btn" href={`${SPRINT}/reference#practice-sheets`}>Practice sheets</Link>
            </div>
          )}
          <p className="cg-note">
            Exact patterns for the music stand are on the <Link href={`${SPRINT}/reference#practice-sheets`}>practice sheets</Link>. Repeat or
            split this session whenever useful — lesson numbers are suggested sessions, not deadlines.
          </p>
          <PrevNext prev={prev} next={next} />
        </Content>
      </SprintFrame>
    </>
  )
}
