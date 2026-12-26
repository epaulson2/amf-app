import Link from 'next/link'
import type { Metadata } from 'next'
import { Breadcrumbs, Content, Downloads, Frame, Masthead, Roadmap } from '@/components/piano-rediscovery/Lesson'
import { LEARN, PRACTICE, PROGRAM, TRACK_TITLE, routes } from '@/lib/piano-rediscovery/lesson'

export function generateMetadata(): Metadata {
  return { title: `${PROGRAM} · Track 01 — AMF`, description: routes()[0].description }
}

const ON_PAGE = [
  { id: 'lesson-1', label: 'Lesson 1 — available now' },
  { id: 'how-it-works', label: 'How the track works' },
  { id: 'roadmap', label: 'The 12-week roadmap' },
]

export default function PianoRediscoveryTrack() {
  return (
    <>
      <Masthead current="track" />
      <Frame current="track" onPage={ON_PAGE}>
        <Breadcrumbs trail={[{ label: PROGRAM }]} />
        <Content>
          <p className="cg-kicker">{`${PROGRAM} · Track 01`}</p>
          <h1>{TRACK_TITLE}</h1>
          <p className="pr-lead">For musicians who already read music and would like to make musical choices of their own. Each lesson keeps a familiar written passage as home, offers a small, clearly bounded space to choose, and practises finding the way back.</p>

          <h2 id="lesson-1" className="cg-h cg-h2">Lesson 1 — available now</h2>
          <div className="pr-lesson-card">
            <p className="pr-lesson-card__k">Sprint 01 · Lesson 1</p>
            <p className="pr-lesson-card__t">{TRACK_TITLE}</p>
            <p>A calm left-hand pulse, one choice from three chord tones, and your first Home → Explore → Return loop, with a one-bar look at the opening of Beethoven&apos;s <em>Moonlight Sonata</em>.</p>
            <div className="cg-actions">
              <Link className="cg-btn cg-btn--primary" href={LEARN}>Read Lesson 1</Link>
              <Link className="cg-btn" href={PRACTICE}>Practice 1</Link>
            </div>
            <Downloads />
          </div>

          <h2 id="how-it-works" className="cg-h cg-h2">How the track works</h2>
          <ul>
            <li><strong>Learn</strong> — an online textbook lesson that explains what each idea is, why it helps and how to hear it, with engraved scores you can play back.</li>
            <li><strong>Practice</strong> — the exercises at the piano, with a printable two-page workbook that works on its own, offline.</li>
            <li><strong>Watch</strong> — an optional short video with the same scores, captions and a transcript.</li>
          </ul>
          <p>No sign-in, timer, recording or score is needed. Choose your own tempo, take pauses, and simplify whenever it helps.</p>

          <h2 id="roadmap" className="cg-h cg-h2">The 12-week roadmap</h2>
          <p>Track 01 is planned as six two-week sprints around one familiar work, Beethoven&apos;s <em>Moonlight Sonata</em> (first movement, from the public-domain 1802 first edition). Only Lesson 1 is published so far; the rest is a plan, not a schedule, and will be published lesson by lesson.</p>
          <Roadmap />
        </Content>
      </Frame>
    </>
  )
}
