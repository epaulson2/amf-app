import type { Metadata } from 'next'
import { Content, Crumbs, Frame, Masthead, Pager } from '@/components/piano-rediscovery/Month1'
import { HubBody } from '@/components/piano-rediscovery/Month1Pages'
import { PROGRAM, R } from '@/lib/piano-rediscovery/month1'

export function generateMetadata(): Metadata {
  return { title: `${PROGRAM} · Track 01 — AMF`, description: 'Piano Rediscovery, Track 01: a three-month track for pianists who read music and want to make musical choices of their own. Month 1 (Introduction, Overview, Chapters 1–2, Learning and Practice 1–4) is published.' }
}

const ON_PAGE = [
  { id: 'start', label: 'Start here' },
  { id: 'month-1', label: 'Month 1 — Establish and respond' },
  { id: 'roadmap-h', label: 'The 12-week roadmap' },
  { id: 'how-it-works', label: 'How the track works' },
]

export default function PianoRediscoveryTrack() {
  return (
    <>
      <Masthead current={R.hub} />
      <Frame current={R.hub} onPage={ON_PAGE}>
        <Crumbs trail={[{ label: PROGRAM }]} />
        <Content>
          <p className="cg-kicker">{`${PROGRAM} · Track 01`}</p>
          <h1>From reading music to making music</h1>
          <p className="pr-lead">For musicians who already read music and would like to make musical choices of their own. Each lesson keeps a familiar written passage as home, offers a small, clearly bounded space to choose, and practises finding the way back.</p>
          <HubBody>
            <h2 id="how-it-works" className="cg-h cg-h2">How the track works</h2>
            <ul>
              <li><strong>Learning</strong> — the textbook: each week’s chapter text explains what an idea is, why it matters and how to hear it, followed by the complete lesson with engraved scores you can play back.</li>
              <li><strong>Practice</strong> — the exercise pages at the piano, printable for the music stand (one spread per week, two in the fuller weeks).</li>
              <li><strong>Watch</strong> — two program films open the track: Film 1, <em>Welcome to Piano Rediscovery</em> (on the Program Overview), then Film 2, <em>The music you know, the music you can make</em> (on the Program Introduction). Lesson 1 also has an optional short video. Each has captions and a transcript; later lessons have no video yet.</li>
            </ul>
            <p>No sign-in, timer, recording or score is needed. Choose your own tempo, take pauses, and simplify whenever it helps. Printed Beethoven bars come from the public-domain first edition (Vienna: Gio. Cappi e Comp., 1802); every other example is an original AMF study.</p>
          </HubBody>
          <Pager current={R.hub} />
        </Content>
      </Frame>
    </>
  )
}
