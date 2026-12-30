import Link from 'next/link'
import { Breadcrumbs, Content, Masthead } from '@/components/cgts/Shell'
import { FigureView } from '@/components/cgts/Figure'
import { BASE, CHANNEL_NAME, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { FLIPBOOK_BOOKS, FLIPBOOK_HREF, flipbookBookHref } from '@/lib/cgts2/flipbook'

export const dynamic = 'force-static'
export const metadata = metaFor(BASE)

const ALTER = [
  ['Anchor', 'Give the listener something to recognize: a pulse, a home pitch, an ostinato or a repeated motif.'],
  ['Layer', 'Add another musical idea that contributes without destroying that identity.'],
  ['Transform', 'Alter something specific — rhythm, a note, register, context, accent — while keeping enough of the original.'],
  ['Evolve', 'Decide how patterns, their presence and their relationships develop over time: keep, add, withdraw, intensify.'],
  ['Return', 'Restore familiar material, resolve, recover, close intentionally or join the next cycle.'],
]

export default function CgtsLanding() {
  return (
    <>
      <Masthead current="overview" />
      <div className="cg-page">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">A learning channel for the nylon-string guitar</p>
          <h1>{CHANNEL_NAME}</h1>
          <p className="cg-lead">Create music that can live inside a repeating pattern — and change without losing its identity.</p>
          <hr className="cg-rule" />

          <p>
            Classical Guitar Trance Studies brings the architecture of trance — pulse, cycles, layering, expectation,
            breakdown and return — to the nylon-string classical guitar, and combines it with rhythmic, melodic,
            harmonic and expressive principles that transfer to any music you make. You already know a good deal about
            music. Here you learn to use that knowledge within the guitar’s physical constraints: what one hand can hold
            while the other moves, which strings can keep ringing, how a thumb can carry a pulse beneath a melody.
          </p>
          <p>
            The goal is not to reproduce a recording, memorize a large riff library or play fast. You begin with a
            repeating note and a small melody, and discover how a change of timing, harmony, articulation or presence
            alters the musical experience. From the first sprint you build whole miniature pieces — something that
            establishes a world, develops it and returns — rather than isolated drills. Depth comes before breadth:
            fewer patterns, understood and transformed more deeply.
          </p>

          <FigureView id="CG-01" />

          <h2 className="cg-h cg-h2" id="alter">ALTER — how the music is made</h2>
          <p>
            The working method throughout the channel is <strong>ALTER</strong>: Anchor, Layer, Transform, Evolve,
            Return. These are five compositional functions, not five steps to perform in order. A piece may begin with a
            melody and find its bass afterwards; an effective groove may simply be left alone; a return may be a quiet
            recognition of the opening gesture or a full closing cadence.
          </p>
          <div className="cg-table" role="region" aria-label="The five ALTER functions" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Function</th><th scope="col">What it means in actual sound</th></tr></thead>
              <tbody>{ALTER.map(([f, d]) => <tr key={f}><th scope="row">{f}</th><td>{d}</td></tr>)}</tbody>
            </table>
          </div>
          <FigureView id="CG-02" />

          <h2 className="cg-h cg-h2" id="who">Who it is for, and what you need</h2>
          <p>
            The channel is written for an experienced musician or guitarist who is developing classical-guitar
            coordination. It does not reteach triads or intervals as if you were a beginner, and it does not assume you
            already know trance construction, clave, Tamas Bodzsar’s Rhythm Code or his Emotional Map — those are
            taught from the ground up, at the guitar.
          </p>
          <dl className="cg-dl">
            <dt>Instrument</dt><dd>A nylon-string (classical) guitar in standard tuning, E2 A2 D3 G3 B3 E4.</dd>
            <dt>Space</dt><dd>A quiet place and comfortable, supported seating.</dd>
            <dt>Optional</dt><dd>A metronome and something to record yourself with, for listening back.</dd>
            <dt>Not needed</dt><dd>No app instrument, no sign-in and no sight-reading prerequisite. You play a real guitar; the pages explain what to play and what to listen for.</dd>
          </dl>
          <p>
            Trance is the architectural foundation, not the stylistic boundary. Later tracks may draw on other
            traditions to enrich the same framework; this channel does not promise finished fusion pieces, and it makes
            no claim that a particular pattern will produce a trance state.
          </p>

          <h2 className="cg-h cg-h2" id="begin">Where to begin</h2>
          <p>
            Track 01 is a six-month plan in three phases. Its first two-week sprint, <em>Establish the Musical World</em>,
            is published here as fourteen integrated daily lessons, each teaching an idea before you play it. Later sprints and
            phases are shown as an honest roadmap and will be published when they are written.
          </p>
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={TRACK}>Start with Track 01 →</Link>
            <Link className="cg-btn" href={`${BASE}/how-to-study`}>How to study</Link>
            <Link className="cg-btn" href={`${BASE}/journey`}>The six-month journey</Link>
          </div>

          <h2 className="cg-h cg-h2" id="chapter-01-books">Classical Guitar Trance Studies 2.0 · Chapter 1 books</h2>
          <p>
            <strong>Chapter 1 — Establish a Musical World.</strong> Read the textbook, work in the creative workbook, or
            explore the optional deeper material: three page-turning books with matching lessons, contents, search,
            bookmarks and zoom, plus the exact PDF and a text edition of each.
          </p>
          <div className="cg-entry">
            {FLIPBOOK_BOOKS.map(b => (
              <div className="cg-entry__card" key={b.id}>
                <p className="cg-entry__k">{`${b.part} · ${b.role} · ${b.pages} pages`}</p>
                <p className="cg-entry__t"><a href={flipbookBookHref(b.id)}>{b.title}</a></p>
                <p>{b.description}</p>
              </div>
            ))}
          </div>
          <div className="cg-actions">
            <a className="cg-btn cg-btn--primary" href={FLIPBOOK_HREF}>Open Chapter 1 books →</a>
          </div>

          <p className="cg-note">
            Already oriented? Go straight to <Link href={`${SPRINT}/learn/lesson-01`}>Learning · Lesson 1</Link> or <Link href={`${SPRINT}/practice/lesson-01`}>Practice 1</Link> of Sprint 01. The exercises are original music
            checked on paper; proposed fingerings and durations have not yet been confirmed by physical play-testing, so
            treat them as starting points and simplify anything that feels uncomfortable.
          </p>
        </Content>
      </div>
    </>
  )
}
