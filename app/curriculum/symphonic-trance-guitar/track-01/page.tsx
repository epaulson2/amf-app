import Link from 'next/link'
import { Blocks, parseBlocks, sectionsOf } from '@/components/stg/Prose'
import { Breadcrumbs, Content, Masthead, PrevNext } from '@/components/stg/Shell'
import { titled } from '@/components/stg/DocPage'
import { Slugger } from '@/lib/cgts/source'
import { BASE, CHANNEL_NAME, LEARN, metaFor, PRACTICE, readSource, SPRINT, TRACK } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(TRACK)

/** Track 01: the authored track master curriculum (design v1.1), with an honest publication note. */
export default function Track01() {
  const { title, body } = titled(readSource('master-curriculum.md'))
  const blocks = parseBlocks(body, new Slugger(''))
  const sections = sectionsOf(blocks)
  return (
    <>
      <Masthead current="track" />
      <div className="cg-page">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Track 01 · 24-week design</p>
          <h1>{title}</h1>
          <aside className="cg-topicnote" aria-label="What is published">
            <p>
              <span className="cg-status cg-status--open">Published</span> <strong>Phase 01 · Sprint 01</strong> — fourteen paired
              Learning and Practice lessons with their original studies, ending with <em>First Light</em>.{' '}
              <Link href={SPRINT}>Open Sprint 01</Link> · <Link href={LEARN}>Learning</Link> · <Link href={PRACTICE}>Practice</Link>.
            </p>
            <p>
              <span className="cg-planned">Planned</span> Sprints 02–12 exist as design records (lesson briefs), not as published
              lessons; their phase plans are cited below but not linked.
            </p>
          </aside>
          <nav className="cg-ontoc" aria-label="Track 01 sections">
            <p>On this page</p>
            <ol>{sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ol>
          </nav>
          <Blocks blocks={blocks} from="master" />
          <PrevNext prev={{ label: CHANNEL_NAME, href: BASE }} next={{ label: 'Sprint 01 — A musical identity worth repeating', href: SPRINT }} />
        </Content>
      </div>
    </>
  )
}
