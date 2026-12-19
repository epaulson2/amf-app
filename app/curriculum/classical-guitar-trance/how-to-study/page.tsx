import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext } from '@/components/cgts/Shell'
import { BASE, CHANNEL_NAME, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { INTERVAL_COLORS } from '@/lib/cgts/music'

export const dynamic = 'force-static'
export const metadata = metaFor(`${BASE}/how-to-study`)

const CYCLE = [
  ['Understand', 'Read the day’s Learn section to know what to notice. One idea at a time.'],
  ['Hear', 'Play or sing the actual sound. A concept is not learned until you can hear it.'],
  ['Try', 'Isolate the single movement or relationship it needs — one string, one hand, one bar.'],
  ['Compare', 'Change only one meaningful thing and listen to the difference before changing anything else.'],
  ['Explain', 'Say what changed and why. If you cannot, listen again rather than read more.'],
  ['Create', 'Reconnect it to music: put the change into a short whole passage, then decide whether to keep it.'],
]

const NOTATION: [string, string][] = [
  ['6/0, 1/3, 5/2', 'String / fret. Strings are numbered 6 (low E) to 1 (high E). Fret 0 means the open string.'],
  ['E2, B3, F♯4', 'Sounding pitch with its octave number. E2 is the open sixth string; E4 is the open first string.'],
  ['String 1', 'Always the highest-sounding string (E4), even though it is nearest the floor.'],
  ['p, i, m, a', 'Right-hand thumb, index, middle and ring fingers (classical convention).'],
  ['1, 2, 3, 4 (left hand)', 'Left-hand index to little finger. A fret number says where a note sounds; a finger number says how you might produce it.'],
  ['1 & 2 & 3 & 4 &', 'The eight eighth-note slots of a 4/4 bar, numbered 0–7 in the grids.'],
  ['A / ●', 'Attack (onset): a new beginning of a note.'],
  ['H', 'Hold: the previous note is still ringing. A hold is not a new attack.'],
  ['R', 'Rest: intended silence in that voice.'],
  ['· (onset-only grids)', 'No new attack in this slot — not necessarily silence. The note before may still ring.'],
  ['– (in TAB)', 'Dashes mark slots without an attack. TAB shows attacks only; read durations from the grid.'],
]

export default function HowToStudy() {
  return (
    <>
      <Masthead current="how-to-study" />
      <div className="cg-page">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'How to study' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Before you begin</p>
          <h1>How to study</h1>
          <p className="cg-lead">Each concept should become something you can hear, recognize, control and use at the guitar.</p>
          <hr className="cg-rule" />
          <p>
            The course is taught as <strong>daily lessons</strong>: open the next day and follow it. Each lesson teaches a
            small idea, lets you hear it, gives the exact guitar work and ends with a creative choice — learning and practice
            together. Don’t try to read a whole sprint or memorize every table before playing. A good practice
            sequence moves from the sound to the hands and back to music: <strong>hear → see → isolate → compare →
            integrate → create → listen back</strong>.
          </p>

          <h2 className="cg-h cg-h2" id="cycle">The learning cycle</h2>
          <div className="cg-table" role="region" aria-label="The learning cycle" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Step</th><th scope="col">What you do</th></tr></thead>
              <tbody>{CYCLE.map(([s, d]) => <tr key={s}><th scope="row">{s}</th><td>{d}</td></tr>)}</tbody>
            </table>
          </div>
          <p>
            Apply it flexibly. Compare only one meaningful difference at first — the same melody with a different ending,
            the same bass with a different sustain — then integrate it into a short passage and listen. Listening back
            means judging musical intent (did the change do what you wanted?) rather than scoring yourself.
          </p>

          <h2 className="cg-h cg-h2" id="depth">Core reading and optional depth</h2>
          <p>
            Every lesson has a <strong>main lesson</strong> that is always shown and complete on its own, and most days end
            with <strong>optional deeper study</strong> readings you can open. The deeper readings explain mechanisms, worked relationships and listening
            comparisons in more detail. They are there to help you understand, not a homework quota: open them when a
            question arises, or read them later. The <Link href={`${SPRINT}/read-all`}>complete learning manual</Link>{' '}
            shows all fourteen days with everything open, for continuous reading or printing. The original topic-organized
            chapters remain as an optional <Link href={`${SPRINT}/reference#topic-reference`}>topic reference</Link>.
          </p>

          <h2 className="cg-h cg-h2" id="pacing">Pacing your practice</h2>
          <p>
            A comfortable session of about 15–25 minutes is a useful example — extend or shorten it as you need. Start
            with recall of something familiar, isolate one new relationship or movement, combine it at a relaxed tempo,
            play a short whole piece, then listen back. Choose a few useful comparisons per session; repetition and rest
            are legitimate practice. Sprints, weeks and suggested blocks are planning targets, never deadlines: move at
            your own pace and revisit freely.
          </p>
          <p>
            Keep three kinds of progress separate: <strong>knowing</strong> (you can explain the idea),{' '}
            <strong>hearing</strong> (you can recognize it in sound) and <strong>doing</strong> (your hands can play it
            comfortably). It is normal for one to be ahead of the others. If you understand a rhythm but cannot yet
            coordinate it, clap it, sing it or play it on a single open string first.
          </p>

          <h2 className="cg-h cg-h2" id="technique">Safe, comfortable technique</h2>
          <p>
            Use a supported guitar position, relaxed shoulders and an unforced wrist. Use the sound — not force — as your
            feedback. <strong>Stop any movement that hurts.</strong> If something feels tense, choose the simpler version:
            the open-string pedal instead of the moving bass, two voices instead of three. A simpler version is a valid
            learning path, not a failure. Proposed fingerings in this course are checked on paper only; adapt them to your
            hands.
          </p>

          <h2 className="cg-h cg-h2" id="notation">Reading the notation</h2>
          <div className="cg-table" role="region" aria-label="Notation guide" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">You see</th><th scope="col">It means</th></tr></thead>
              <tbody>{NOTATION.map(([s, d]) => <tr key={s}><th scope="row">{s}</th><td>{d}</td></tr>)}</tbody>
            </table>
          </div>
          <p>
            All pitches are <strong>sounding</strong> pitches. Guitar music is often written an octave higher than it
            sounds; here E2 really is the open sixth string.
          </p>

          <h2 className="cg-h cg-h2" id="colours">Colours in the figures</h2>
          <p>
            Note circles are coloured by their <strong>interval above E</strong>, using one fixed palette across every
            figure, with the note name in white. The colours are memory aids for a relationship to a stated reference —
            they are not permanent pitch colours and they do not encode emotions. Voices are distinguished by labelled
            lanes and line styles, never by colour alone.
          </p>
          <ul className="cg-swatches" aria-label="Interval colours used for the core Sprint 01 notes">
            {([['E', 0, 'root'], ['F♯', 2, 'major second'], ['G', 3, 'minor third'], ['B', 7, 'perfect fifth']] as const).map(([n, i, label]) => (
              <li key={n}><span className="cg-swatch" style={{ background: INTERVAL_COLORS[i] }} aria-hidden="true">{n}</span> {n} — {label} above E</li>
            ))}
          </ul>

          <h2 className="cg-h cg-h2" id="figures">Using figures and text together</h2>
          <p>
            Each figure sits next to the paragraph it teaches and is followed by a short <em>How to read this
            figure</em> note and, where useful, <em>At the guitar</em> — the exact action and what to listen for. The
            text and the exact tables remain the authority for the music: some approved illustrations show broader
            Month 1 examples, and those are clearly labelled <em>Additional listening example</em> or{' '}
            <em>Supplemental context</em> so you never mistake them for the required exercise. On a narrow screen, use the
            adjacent table or open the full-size image rather than pinching to zoom.
          </p>

          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={`${SPRINT}/learn/lesson-01`}>Start with Learning · Lesson 1 →</Link>
            <Link className="cg-btn" href={TRACK}>Track 01 overview</Link>
            <Link className="cg-btn" href={`${BASE}/journey`}>See the six-month journey</Link>
          </div>
          <PrevNext prev={{ label: 'Overview', href: BASE }} next={{ label: 'The six-month journey', href: `${BASE}/journey` }} />
        </Content>
      </div>
    </>
  )
}
