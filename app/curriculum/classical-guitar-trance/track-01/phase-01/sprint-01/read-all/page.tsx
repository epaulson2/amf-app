import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { Blocks, Md } from '@/components/cgts/Prose'
import { BASE, chapters, CHANNEL_NAME, dayBlocks, days, PHASE, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { parseBlocks, Slugger, splitDaily } from '@/lib/cgts/source'

export const dynamic = 'force-static'
export const metadata = metaFor(`${SPRINT}/read-all`)

// The whole Sprint 01 course composed from the same daily registry as the day pages (no second copy). Every
// optional reading is open so it reads continuously and prints completely; ids are namespaced per day.
export default function ReadAll() {
  const daily = splitDaily()
  const ds = days()
  const pre = parseBlocks(daily.preamble, new Slugger('intro-'))
  const notes = parseBlocks(daily.sourceNotes, new Slugger('notes-'))
  const sections = [...ds.map(d => ({ id: `day-${d.n}`, label: `Day ${d.n}. ${d.title}` })), { id: 'source-notes', label: 'Source notes and scope' }]
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current="read-all" sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: 'Complete manual' }]} />
        <Content className="cg-prose cg-manual">
          <p className="cg-kicker">Track 01 · Phase 01 · Sprint 01</p>
          <h1>Sprint 01 — Complete learning manual</h1>
          <p className="cg-lead">All fourteen daily lessons in order, with every optional reading open.</p>
          <p className="cg-note cg-noprint">
            The same lessons as the <Link href={ds[0].href}>daily pages</Link>, on one page. To print or save as PDF, use your
            browser’s Print command; site navigation is left off the page.
          </p>
          <Blocks blocks={pre} offset={0} openAll />
          <nav aria-label="Manual contents" className="cg-ontoc">
            <p>Contents</p>
            <ol>{sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ol>
          </nav>
          {ds.map(d => (
            <section key={d.slug} aria-labelledby={`day-${d.n}`}>
              <h2 className="cg-h cg-h2" id={`day-${d.n}`}>{`Day ${d.n} — ${d.title}`}</h2>
              <div className="cg-lessonhead">
                <p><strong>Week {d.week} · Objective.</strong> {d.objective}</p>
                <div className="cg-lessonhead__recall"><strong>Recall / prerequisites.</strong> <Md text={d.recall} /></div>
              </div>
              <Blocks blocks={dayBlocks(d.slug, `d${d.n}-`)} offset={0} openAll daily figurePrefix={`d${d.n}-`} />
            </section>
          ))}
          <section aria-labelledby="source-notes">
            <h2 className="cg-h cg-h2" id="source-notes">Source notes and scope</h2>
            <Blocks blocks={notes} offset={0} openAll />
          </section>
          <section aria-labelledby="topic-reference" className="cg-noprint">
            <h2 className="cg-h cg-h2" id="topic-reference">Topic reference</h2>
            <p>The original topic-organized chapters remain available for optional lookup:</p>
            <ol>
              {chapters().map(c => <li key={c.slug} id={`chapter-${c.n}`}><Link href={c.href}>{c.title}</Link></li>)}
            </ol>
            <p><Link href={`${SPRINT}/reference#source-notes`}>Cited sources and references</Link> · <Link href={`${SPRINT}/reference#practice-sheets`}>Practice sheets</Link></p>
          </section>
          <PrevNext prev={{ label: 'Reference and practice sheets', href: `${SPRINT}/reference` }} next={{ label: 'Sprint 01 overview', href: SPRINT }} />
        </Content>
      </SprintFrame>
    </>
  )
}
