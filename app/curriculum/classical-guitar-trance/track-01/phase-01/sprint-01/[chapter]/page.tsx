import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { Blocks } from '@/components/cgts/Prose'
import { BASE, chapterBlocks, chapterBySlug, chapters, CHANNEL_NAME, PHASE, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import type { Block } from '@/lib/cgts/source'

export const dynamicParams = false
export function generateStaticParams() {
  return chapters().map(c => ({ chapter: c.slug }))
}

type Params = { params: Promise<{ chapter: string }> }

export async function generateMetadata({ params }: Params) {
  const { chapter } = await params
  const c = chapterBySlug(chapter)
  return c ? metaFor(c.href) : {}
}

export default async function ChapterPage({ params }: Params) {
  const { chapter } = await params
  const c = chapterBySlug(chapter)
  if (!c) notFound()
  const all = chapters()
  const blocks = chapterBlocks(c.slug)
  // Section list for the contents sidebar and the on-page contents: core subheadings and deeper readings.
  const sections: { id: string; label: string }[] = []
  const readings: { id: string; label: string }[] = []
  blocks.forEach((b: Block) => {
    if (b.kind === 'heading' && b.level === 3 && !/^Deeper study/.test(b.text)) sections.push({ id: b.id, label: b.text })
    if (b.kind === 'details') readings.push({ id: b.id, label: b.summary })
  })
  const prev = c.n === 1 ? { label: 'Sprint 01 overview', href: SPRINT } : { label: `Chapter ${c.n - 1} — ${all[c.n - 2].title}`, href: all[c.n - 2].href }
  const next = c.n === all.length
    ? { label: 'Reference, practice sheets and readiness', href: `${SPRINT}/reference` }
    : { label: `Chapter ${c.n + 1} — ${all[c.n].title}`, href: all[c.n].href }
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={c.slug} sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: `Chapter ${c.n}` }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · Chapter {c.n} of {all.length}</p>
          <h1>{c.title}</h1>
          <nav className="cg-ontoc" aria-label={`Chapter ${c.n} sections`}>
            <p>In this chapter</p>
            <ol>
              {sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}
              <li>
                <a href={`#${readings[0]?.id}`}>Deeper study — optional ({readings.length} readings)</a>
                <ul>{readings.map(r => <li key={r.id}><a href={`#${r.id}`}>{r.label}</a></li>)}</ul>
              </li>
            </ol>
          </nav>
          <Blocks blocks={blocks} offset={-1} />
          {c.n === all.length && (
            <div className="cg-actions">
              <Link className="cg-btn cg-btn--primary" href={`${SPRINT}/reference#10-readiness-for-sprint-02`}>Readiness for Sprint 02</Link>
              <Link className="cg-btn" href={`${SPRINT}/reference#practice-sheets`}>Practice sheets</Link>
              <Link className="cg-btn" href={SPRINT}>Back to the Sprint 01 overview</Link>
            </div>
          )}
          <p className="cg-note">
            Sources for this chapter are listed in the <Link href={`${SPRINT}/reference#source-notes`}>source notes</Link>. Prefer
            the whole textbook on one page? Open the <Link href={`${SPRINT}/read-all#chapter-${c.n}`}>complete learning manual</Link>.
          </p>
          <PrevNext prev={prev} next={next} />
        </Content>
      </SprintFrame>
    </>
  )
}
