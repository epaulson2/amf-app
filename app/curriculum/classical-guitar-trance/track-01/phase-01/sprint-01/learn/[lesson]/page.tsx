import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame, StreamSwitch } from '@/components/cgts/Shell'
import { Blocks } from '@/components/cgts/Prose'
import { BASE, CHANNEL_NAME, days, isLearningPublished, LEARN, learnHref, PHASE, practiceHref, publishedLearning, SPRINT, TRACK } from '@/lib/cgts/registry'
import { lessonMeta } from '@/lib/cgts/learning'
import { metaFor } from '@/lib/cgts/meta'
import { parseBlocks, Slugger, splitLesson, type Block } from '@/lib/cgts/source'

// Learning · Lesson N: only lessons with an authored, vendored textbook are generated; others are 404, never empty.
export const dynamicParams = false
export function generateStaticParams() {
  return publishedLearning().map(n => ({ lesson: `lesson-${String(n).padStart(2, '0')}` }))
}

type Params = { params: Promise<{ lesson: string }> }

/** Words in the core reading path: everything except optional sections, "Deeper study" panels and source notes. */
function coreWords(blocks: Block[], optional: Set<string>): number {
  const words = (t: string) => t.replace(/[#*`>|\-\[\]()]/g, ' ').split(/\s+/).filter(Boolean).length
  let skip = false, n = 0
  const count = (bs: Block[]) => {
    for (const b of bs) {
      if (b.kind === 'md' || b.kind === 'recall') n += words(b.text)
      if (b.kind === 'details' && !/^Deeper study\b/.test(b.summary)) { n += words(b.summary); count(b.blocks) }
    }
  }
  for (const b of blocks) {
    if (b.kind === 'heading' && b.level === 2) skip = optional.has(b.id) || b.id === 'sources'
    if (!skip) count([b])
  }
  return n
}
const num = (s: string) => { const m = /^lesson-(\d\d)$/.exec(s); return m ? Number(m[1]) : 0 }

export async function generateMetadata({ params }: Params) {
  const n = num((await params).lesson)
  return isLearningPublished(n) ? metaFor(learnHref(n)) : {}
}

export default async function LearningLesson({ params }: Params) {
  const n = num((await params).lesson)
  if (!isLearningPublished(n)) notFound()
  const all = days()
  const d = all[n - 1]
  const lesson = splitLesson(n)
  const meta = lessonMeta(n)
  const blocks = parseBlocks(lesson.body, new Slugger(''))
  const sections = blocks.flatMap(b => (b.kind === 'heading' && b.level === 2 ? [{ id: b.id, label: b.text }] : []))
  const path = meta.path
  const optional = new Set(path?.optional ?? [])
  const optionalSections = sections.filter(s => optional.has(s.id))
  if (path && !sections.some(s => s.id === path.practiceFrom)) throw new Error(`CGTS: Lesson ${n} path.practiceFrom ${path.practiceFrom} is not a section`)
  if (path && optionalSections.length !== optional.size) throw new Error(`CGTS: Lesson ${n} path.optional names a missing section`)
  const pub = publishedLearning()
  const i = pub.indexOf(n)
  const prevN = pub[i - 1], nextN = pub[i + 1]
  const prev = prevN ? { label: `Lesson ${prevN} — ${all[prevN - 1].title}`, href: learnHref(prevN) } : { label: 'Learning index', href: LEARN }
  const next = nextN ? { label: `Lesson ${nextN} — ${all[nextN - 1].title}`, href: learnHref(nextN) } : undefined
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={`learn-${n}`} sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: 'Learning', href: LEARN }, { label: `Lesson ${n}` }]} />
        <Content className="cg-prose cg-learning">
          <p className="cg-kicker">Learning · Sprint 01 · Week {d.week} · Lesson {n}</p>
          <h1>{`Learning · Lesson ${n} — ${lesson.title}`}</h1>
          <StreamSwitch n={n} stream="learning" />
          <aside className="cg-pair" aria-label={`Practice for lesson ${n}`}>
            <p>
              <strong>Practise it:</strong> <Link href={practiceHref(n)}>{`Go to Practice ${n} — ${d.title}`}</Link> for the exact
              practice steps, music and reflection. Read first, alternate, or come back here whenever you need the explanation.
            </p>
            {meta.links.toPractice.length > 4 ? (
              <details className="cg-pair__more">
                <summary>{`Jump to a part of Practice ${n} (${meta.links.toPractice.length} links)`}</summary>
                <p className="cg-pair__links">
                  {meta.links.toPractice.map((l, k) => <span key={l.anchor}>{k ? ' · ' : ''}<Link href={`${practiceHref(n)}#${l.anchor}`}>{l.label}</Link></span>)}
                </p>
              </details>
            ) : (
              <p className="cg-pair__links">In Practice {n}:{' '}
                {meta.links.toPractice.map((l, k) => <span key={l.anchor}>{k ? ' · ' : ''}<Link href={`${practiceHref(n)}#${l.anchor}`}>{l.label}</Link></span>)}
              </p>
            )}
          </aside>
          <p className="cg-meta">{lesson.kicker}</p>
          {path && (
            <aside className="cg-path" aria-labelledby="reading-path-h">
              <p className="cg-path__kicker" id="reading-path-h">Reading path</p>
              <p>
                The core path is about <strong>{Math.max(5, Math.round(coreWords(blocks, optional) / 220 / 5) * 5)} minutes</strong> of reading
                {optionalSections.length ? <>; {optionalSections.length === 1 ? 'one section is an optional excursion' : `${optionalSections.length} sections are optional excursions`} ({optionalSections.map((s, k) => <span key={s.id}>{k ? '; ' : ''}<a href={`#${s.id}`}>{s.label}</a></span>)}), to read now or on a later visit</> : null}.
                Panels marked <em>Deeper study</em> are optional too; panels marked <em>Check</em> hold a question and its answer.
              </p>
              <p>
                You can begin <Link href={practiceHref(n)}>{`Practice ${n}`}</Link> after <a href={`#${path.practiceFrom}`}>{sections.find(s => s.id === path.practiceFrom)?.label}</a>.
                Nothing here has to be finished before you pick up the guitar; come back whenever you want the explanation.
              </p>
            </aside>
          )}
          <nav className="cg-ontoc" aria-label={`Lesson ${n} sections`}>
            <p>In this lesson</p>
            <ol>{sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a>{optional.has(s.id) && <span className="cg-ontoc__opt"> · optional</span>}</li>)}</ol>
          </nav>
          <Blocks blocks={blocks} offset={0} lesson={n} />
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={practiceHref(n)}>{`Go to Practice ${n} →`}</Link>
            <Link className="cg-btn" href={LEARN}>Learning index</Link>
          </div>
          {n < all.length && !nextN && (
            <p className="cg-note">
              Learning · Lesson {n + 1} is not yet published. Continue with <Link href={practiceHref(n + 1)}>{`Practice ${n + 1}`}</Link>,
              which includes its own explanation, or see the <Link href={LEARN}>Learning index</Link> for what is available.
            </p>
          )}
          {n === all.length && (
            <p className="cg-note">
              This is the last Learning lesson of Sprint 01. Review the <Link href={`${SPRINT}/week-2`}>Week 2 review</Link> and the{' '}
              <Link href={`${SPRINT}#readiness`}>Sprint 01 readiness</Link> guidance.
            </p>
          )}
          <PrevNext prev={prev} next={next} />
        </Content>
      </SprintFrame>
    </>
  )
}
