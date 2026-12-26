import Link from 'next/link'
import type { Metadata } from 'next'
import { Blocks, Breadcrumbs, Content, Frame, Masthead, Md, StreamSwitch, VideoBlock } from '@/components/piano-rediscovery/Lesson'
import { BASE, PRACTICE, PROGRAM, lesson, onPage, routes } from '@/lib/piano-rediscovery/lesson'

export function generateMetadata(): Metadata {
  const r = routes()[1]
  return { title: `${r.title} — ${PROGRAM} — AMF`, description: r.description }
}

/** Lesson 1 textbook: the complete canonical lesson text with its engraved scores, then the video. */
export default function Lesson01() {
  const l = lesson()
  // The video sits after the teaching (section 7) and before the source notes.
  const cut = l.blocks.findIndex(b => b.kind === 'heading' && b.id === 'sources')
  const main = l.blocks.slice(0, cut), back = l.blocks.slice(cut)
  const sections = [...onPage(main), { id: 'video', label: 'Watch: the lesson video' }, ...onPage(back)]
  return (
    <>
      <Masthead current="learn" />
      <Frame current="learn" onPage={sections}>
        <Breadcrumbs trail={[{ label: PROGRAM, href: BASE }, { label: 'Lesson 1 · Learn' }]} />
        <Content className="cg-learning">
          <StreamSwitch stream="learning" />
          <h1>{l.title}</h1>
          <div className="pr-byline"><Md text={l.byline} /></div>
          <Blocks blocks={main} />
          <VideoBlock />
          <nav className="cg-actions pr-next" aria-label="Continue">
            <Link className="cg-btn cg-btn--primary" href={PRACTICE}>Go to Practice 1 →</Link>
          </nav>
          <Blocks blocks={back} />
        </Content>
      </Frame>
    </>
  )
}
