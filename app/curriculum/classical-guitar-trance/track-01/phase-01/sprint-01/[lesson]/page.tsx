import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { Blocks, Md } from '@/components/cgts/Prose'
import {
  BASE, chapterBlocks, chapterBySlug, chapterDays, chapters, CHANNEL_NAME, dayBySlug, days, PHASE, practiceHref, SPRINT, TRACK,
} from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { outline, PracticeView } from '@/components/cgts/PracticeView'

// One static segment for the former Day 1–14 addresses (compatibility: they render Practice · Lesson N unchanged, so
// bookmarks and #anchors keep working) and the 8 topic-reference chapters (optional lookup).
export const dynamicParams = false
export function generateStaticParams() {
  return [...days().map(d => ({ lesson: d.slug })), ...chapters().map(c => ({ lesson: c.slug }))]
}

type Params = { params: Promise<{ lesson: string }> }

export async function generateMetadata({ params }: Params) {
  const { lesson } = await params
  const d = dayBySlug(lesson) ?? chapterBySlug(lesson)
  if (!d) return {}
  const day0 = dayBySlug(lesson)
  const m = metaFor(day0 ? day0.legacy : d.href)
  // The former Day N address declares Practice · Lesson N as canonical.
  const day = dayBySlug(lesson)
  return day ? { ...m, alternates: { canonical: practiceHref(day.n) } } : m
}

export default async function LessonPage({ params }: Params) {
  const { lesson } = await params
  const day = dayBySlug(lesson)
  if (day) return <PracticeView n={day.n} legacy />
  if (chapterBySlug(lesson)) return <TopicView slug={lesson} />
  notFound()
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
              course itself is taught in the <Link href={SPRINT}>Learning and Practice lessons</Link>, where each idea is introduced before you
              use it.{taught.length > 0 && <> Its material is practised in {taught.map((d, i) => (
                <span key={d.slug}>{i ? (i === taught.length - 1 ? ' and ' : ', ') : ''}<Link href={practiceHref(d.n)}>{`Practice ${d.n}`}</Link></span>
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
