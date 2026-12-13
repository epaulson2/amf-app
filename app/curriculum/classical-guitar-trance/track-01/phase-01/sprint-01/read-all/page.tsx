import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { Blocks } from '@/components/cgts/Prose'
import { BASE, chapterBlocks, chapters, CHANNEL_NAME, PHASE, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { parseBlocks, Slugger, splitGuide } from '@/lib/cgts/source'

export const dynamic = 'force-static'
export const metadata = metaFor(`${SPRINT}/read-all`)

// The whole Sprint 01 textbook composed from the same chapter registry as the chapter pages (no second copy):
// every deeper reading is open so that it reads continuously and prints completely.
export default function ReadAll() {
  const guide = splitGuide()
  const chs = chapters()
  const pre = parseBlocks(guide.preamble, new Slugger('intro-'))
  const notes = parseBlocks(guide.sourceNotes, new Slugger('notes-'))
  const sections = [...chs.map(c => ({ id: `chapter-${c.n}`, label: `${c.n}. ${c.title}` })), { id: 'source-notes', label: 'Source notes and scope' }]
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current="read-all" sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: 'Complete manual' }]} />
        <Content className="cg-prose cg-manual">
          <p className="cg-kicker">Track 01 · Phase 01 · Sprint 01</p>
          <h1>Sprint 01 — Complete learning manual</h1>
          <p className="cg-lead">{guide.title}: {guide.subtitle.charAt(0).toLowerCase() + guide.subtitle.slice(1)}.</p>
          <p className="cg-note cg-noprint">
            All eight chapters with every deeper reading open, the figures and the exact syllabus excerpts — the same
            content as the <Link href={chs[0].href}>chapter pages</Link>. To print or save as PDF, use your browser’s Print
            command; site navigation is left off the page.
          </p>
          <Blocks blocks={pre} offset={0} openAll />
          <nav aria-label="Manual contents" className="cg-ontoc">
            <p>Contents</p>
            <ol>{sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ol>
          </nav>
          {chs.map(c => (
            <section key={c.slug} aria-labelledby={`chapter-${c.n}`}>
              <h2 className="cg-h cg-h2" id={`chapter-${c.n}`}>{c.heading}</h2>
              <Blocks blocks={chapterBlocks(c.slug, `c${c.n}-`)} offset={0} openAll figurePrefix={`c${c.n}-`} />
            </section>
          ))}
          <section aria-labelledby="source-notes">
            <h2 className="cg-h cg-h2" id="source-notes">Source notes and scope</h2>
            <Blocks blocks={notes} offset={0} openAll />
            <p><Link href={`${SPRINT}/reference#source-notes`}>Cited sources and references</Link> · <Link href={`${SPRINT}/reference#practice-sheets`}>Practice sheets</Link></p>
          </section>
          <PrevNext prev={{ label: 'Reference and practice sheets', href: `${SPRINT}/reference` }} next={{ label: 'Sprint 01 overview', href: SPRINT }} />
        </Content>
      </SprintFrame>
    </>
  )
}
