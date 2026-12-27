import Link from 'next/link'
import type { Metadata } from 'next'
import { Blocks, Md, VideoBlock } from '@/components/piano-rediscovery/Lesson'
import { Content, Crumbs, Frame, Masthead, Pager, Stream } from '@/components/piano-rediscovery/Month1'
import { ChapterLearningPart, chapterLearningToc } from '@/components/piano-rediscovery/Month1Pages'
import { PROGRAM, lesson, onPage } from '@/lib/piano-rediscovery/lesson'
import { R } from '@/lib/piano-rediscovery/month1'

export function generateMetadata(): Metadata {
  return { title: `Learning 1 — Making Music Without a Script — ${PROGRAM} — AMF`, description: 'Learning 1: the Chapter 1 textbook for Week 1, then the complete Lesson 1 with playable scores and the short Lesson 1 video.' }
}

/** Learning 1: the chapter's textbook for Week 1, then the complete canonical Lesson 1 (unchanged pilot content:
 * text, engraved scores and the Cream Steps / Eldrin lesson film). */
export default function Lesson01() {
  const l = lesson()
  // The video sits after the teaching (section 7) and before the source notes.
  const cut = l.blocks.findIndex(b => b.kind === 'heading' && b.id === 'sources')
  const main = l.blocks.slice(0, cut), back = l.blocks.slice(cut)
  const sections = [...chapterLearningToc(1), { id: 'lesson', label: `At the piano: ${l.title}` }, ...onPage(main), { id: 'video', label: 'Watch: the lesson video' }, ...onPage(back)]
  return (
    <>
      <Masthead current={R.learn(1)} />
      <Frame current={R.learn(1)} onPage={sections}>
        <Crumbs trail={[{ label: PROGRAM, href: R.hub }, { label: 'Chapter 1', href: R.chapter(1) }, { label: 'Learning 1' }]} />
        <Content className="cg-learning">
          <Stream n={1} on="learning" />
          <p className="cg-kicker">{`${PROGRAM} · Track 01 · Chapter 1 · Learning 1`}</p>
          <h1>{`Learning 1 — ${l.title}`}</h1>
          <p className="pr-lead">This page has two parts: the chapter’s textbook for this week, then the complete lesson with every exercise, engraved score and the lesson video. Practise from <Link href={R.practice(1)}>Practice 1</Link> and its printable workbook.</p>
          <ChapterLearningPart n={1} />
          <section aria-labelledby="lesson" className="pr-part">
            <p className="pr-part__k">The lesson in detail</p>
            <h2 id="lesson" className="cg-h cg-h2">{`At the piano: ${l.title}`}</h2>
            <div className="pr-byline"><Md text={l.byline} /></div>
            <Blocks blocks={main} />
            <VideoBlock />
            <nav className="cg-actions pr-next" aria-label="Continue">
              <Link className="cg-btn cg-btn--primary" href={R.practice(1)}>Go to Practice 1 →</Link>
            </nav>
            <Blocks blocks={back} />
          </section>
          <Pager current={R.learn(1)} />
        </Content>
      </Frame>
    </>
  )
}
