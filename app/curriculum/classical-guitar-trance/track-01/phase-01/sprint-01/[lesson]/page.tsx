import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { Blocks, Md } from '@/components/cgts/Prose'
import {
  BASE, chapterBlocks, chapterBySlug, chapterDays, chapters, CHANNEL_NAME, dayBlocks, dayBySlug, days, PHASE, SPRINT, TRACK,
} from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import type { Block } from '@/lib/cgts/source'

// One static segment for the 14 daily lessons (primary path) and the 8 topic-reference chapters (optional lookup).
export const dynamicParams = false
export function generateStaticParams() {
  return [...days().map(d => ({ lesson: d.slug })), ...chapters().map(c => ({ lesson: c.slug }))]
}

type Params = { params: Promise<{ lesson: string }> }

export async function generateMetadata({ params }: Params) {
  const { lesson } = await params
  const d = dayBySlug(lesson) ?? chapterBySlug(lesson)
  return d ? metaFor(d.href) : {}
}

function outline(blocks: Block[]) {
  const sections: { id: string; label: string }[] = []
  const readings: { id: string; label: string }[] = []
  for (const b of blocks) {
    if (b.kind === 'heading' && b.level === 3 && !/^(Optional deeper study|Deeper study)/.test(b.text)) sections.push({ id: b.id, label: b.text })
    if (b.kind === 'details') readings.push({ id: b.id, label: b.summary })
  }
  const deeper = blocks.find(b => b.kind === 'heading' && /^(Optional deeper study|Deeper study)/.test(b.text))
  return { sections, readings, deeperId: deeper && deeper.kind === 'heading' ? deeper.id : undefined }
}

export default async function LessonPage({ params }: Params) {
  const { lesson } = await params
  const day = dayBySlug(lesson)
  if (day) return <DayView slug={lesson} />
  if (chapterBySlug(lesson)) return <TopicView slug={lesson} />
  notFound()
}

function DayView({ slug }: { slug: string }) {
  const all = days()
  const d = all.find(x => x.slug === slug)!
  const blocks = dayBlocks(slug)
  const { sections, readings, deeperId } = outline(blocks)
  const prev = d.n === 1 ? { label: 'Sprint 01 overview', href: SPRINT } : { label: `Day ${d.n - 1} — ${all[d.n - 2].title}`, href: all[d.n - 2].href }
  const next = d.n === all.length
    ? { label: 'Sprint 01 review and readiness', href: `${SPRINT}#readiness` }
    : { label: `Day ${d.n + 1} — ${all[d.n].title}`, href: all[d.n].href }
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={slug} sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: `Week ${d.week}`, href: `${SPRINT}/week-${d.week}` }, { label: `Day ${d.n}` }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · Week {d.week} · Day {d.n} of {all.length}</p>
          <h1>{`Day ${d.n} — ${d.title}`}</h1>
          <div className="cg-lessonhead">
            <p><strong>Objective.</strong> {d.objective}</p>
            <div className="cg-lessonhead__recall"><strong>Recall / prerequisites.</strong> <Md text={d.recall} /></div>
          </div>
          <nav className="cg-ontoc" aria-label={`Day ${d.n} sections`}>
            <p>In this lesson</p>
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
          {d.n === all.length && (
            <div className="cg-actions">
              <Link className="cg-btn cg-btn--primary" href={`${SPRINT}#readiness`}>Sprint 01 review and readiness</Link>
              <Link className="cg-btn" href={`${SPRINT}/reference#practice-sheets`}>Practice sheets</Link>
            </div>
          )}
          <p className="cg-note">
            Exact patterns for the music stand are on the <Link href={`${SPRINT}/reference#practice-sheets`}>practice sheets</Link>. Repeat or
            split this day whenever useful — the days are suggested sessions, not deadlines.
          </p>
          <PrevNext prev={prev} next={next} />
        </Content>
      </SprintFrame>
    </>
  )
}

function TopicView({ slug }: { slug: string }) {
  const all = chapters()
  const c = all.find(x => x.slug === slug)!
  const blocks = chapterBlocks(slug)
  const { sections, readings, deeperId } = outline(blocks)
  const taught = chapterDays()[slug] ?? []
  const prev = c.n === 1 ? { label: 'Topic reference index', href: `${SPRINT}/reference#topic-reference` } : { label: `Topic ${c.n - 1} — ${all[c.n - 2].title}`, href: all[c.n - 2].href }
  const next = c.n === all.length ? { label: 'Reference and practice sheets', href: `${SPRINT}/reference` } : { label: `Topic ${c.n + 1} — ${all[c.n].title}`, href: all[c.n].href }
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={slug} sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: 'Topic reference', href: `${SPRINT}/reference#topic-reference` }, { label: `Topic ${c.n}` }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · Topic reference · {c.n} of {all.length}</p>
          <h1>{c.title}</h1>
          <aside className="cg-topicnote" aria-label="About this page">
            <p>
              <strong>Optional topic reference.</strong> This page keeps the original topic-organized text for lookup. The
              course itself is taught in the <Link href={SPRINT}>daily lessons</Link>, where each idea is introduced before you
              use it.{taught.length > 0 && <> Its material is taught on {taught.map((d, i) => (
                <span key={d.slug}>{i ? (i === taught.length - 1 ? ' and ' : ', ') : ''}<Link href={d.href}>{`Day ${d.n}`}</Link></span>
              ))}.</>}
            </p>
          </aside>
          <nav className="cg-ontoc" aria-label={`Topic ${c.n} sections`}>
            <p>On this page</p>
            <ol>
              {sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}
              {deeperId && (
                <li>
                  <a href={`#${deeperId}`}>Deeper study — optional ({readings.length} readings)</a>
                  <ul>{readings.map(r => <li key={r.id}><a href={`#${r.id}`}>{r.label}</a></li>)}</ul>
                </li>
              )}
            </ol>
          </nav>
          <Blocks blocks={blocks} offset={-1} />
          <p className="cg-note">
            Sources are listed in the <Link href={`${SPRINT}/reference#source-notes`}>source notes</Link>.
          </p>
          <PrevNext prev={prev} next={next} prevWord="Previous topic" nextWord="Next topic" />
        </Content>
      </SprintFrame>
    </>
  )
}
