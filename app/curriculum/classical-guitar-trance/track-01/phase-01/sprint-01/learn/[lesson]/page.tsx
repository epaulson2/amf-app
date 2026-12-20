import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame, StreamSwitch } from '@/components/cgts/Shell'
import { Blocks } from '@/components/cgts/Prose'
import { BASE, CHANNEL_NAME, days, isLearningPublished, LEARN, learnHref, PHASE, practiceHref, publishedLearning, SPRINT, TRACK } from '@/lib/cgts/registry'
import { lessonMeta } from '@/lib/cgts/learning'
import { metaFor } from '@/lib/cgts/meta'
import { parseBlocks, Slugger, splitLesson } from '@/lib/cgts/source'

// Learning · Lesson N: only lessons with an authored, vendored textbook are generated; others are 404, never empty.
export const dynamicParams = false
export function generateStaticParams() {
  return publishedLearning().map(n => ({ lesson: `lesson-${String(n).padStart(2, '0')}` }))
}

type Params = { params: Promise<{ lesson: string }> }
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
            <p className="cg-pair__links">In Practice {n}:{' '}
              {meta.links.toPractice.map((l, k) => <span key={l.anchor}>{k ? ' · ' : ''}<Link href={`${practiceHref(n)}#${l.anchor}`}>{l.label}</Link></span>)}
            </p>
          </aside>
          <p className="cg-meta">{lesson.kicker}</p>
          <nav className="cg-ontoc" aria-label={`Lesson ${n} sections`}>
            <p>In this lesson</p>
            <ol>{sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ol>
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
