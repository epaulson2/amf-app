import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { Blocks } from '@/components/cgts/Prose'
import { BASE, CHANNEL_NAME, days, PHASE, SPRINT, syllabusExcerpt, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { parseBlocks, Slugger, splitDaily } from '@/lib/cgts/source'

export const dynamic = 'force-static'
export const metadata = metaFor(SPRINT)

const CORE_OPTIONAL: [string, string, string][] = [
  ['Bass', 'B0 — open E2 on every beat (p)', 'B1 — E2, B2, E3, E2; B1 combined with the melody'],
  ['Melody', 'M (E4–G4–F♯4) and M-home (E4–G4–E4) on string 1 (m)', 'a instead of m; m/a alternation as a separate exercise'],
  ['Rhythm', 'R0 (1, 2, 4) and R1 (1, &2, 4)', 'R2 and R3 rotations — clap or play on one note; mixed subdivisions'],
  ['Rhythm reading', '4/4 Lap Map and spoken groups (ta / ta ka / ta ki ta / ta ka di mi); quarter, eighth, half and dotted-quarter values, simple rests and ties; fresh reading and short echo drills', 'Further companion explorations away from the guitar'],
  ['Middle voice', '—', 'Open B3 with i on & of 1, released at & of 4; three-voice execution'],
  ['Clave', 'Clap or vocalize 3–2 and 2–3 son clave', 'A slow bass + single-note clave trial, only if comfortable'],
  ['Emotional Map and harmony', 'Compare M and M-home endings over B0; hear Em/G ↔ C/G (m8M, M4m) as a separate sequential listening/playing comparison — E and G stay, B moves to C', 'Em versus Cmaj7 listening demonstration; other modes and rings'],
  ['Pieces', 'Week 1 four-bar miniature; Week 2 12-bar Still Current', 'Alternative routes and endings; accent-only experiment'],
]

export default function Sprint01() {
  const daily = splitDaily()
  const pre = parseBlocks(daily.preamble, new Slugger('manual-'))
  const ds = days()
  const readiness = parseBlocks(syllabusExcerpt('## 10. Readiness'), new Slugger('rd-'))
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current="overview">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Track 01 · Phase 01 · Sprint 01 · weeks 1–2</p>
          <h1>Sprint 01 — Establish the Musical World</h1>
          <p className="cg-lead">
            Play a small, complete piece that has a recognizable identity, develops and returns — from one bass family and
            one three-note melody.
          </p>
          <hr className="cg-rule" />
          <p>
            For two weeks you work in standard tuning, in <strong>Zone 1</strong> (open strings to fret 4), with{' '}
            <strong>E natural minor</strong> as the intended home, in 4/4 with quarter and eighth notes. Try quarter = 60 or
            slower, as an experiment rather than a target, and go faster only if the pulse, sound and relaxation stay
            comfortable. The material is deliberately small: one bass family (a pedal and a moving variant), one melodic
            seed with an answering ending, a few rhythmic placements of the same three pitches, and one optional open-string
            response. From it you make a four-bar miniature in Week 1 and the twelve-bar <em>Still Current</em> in Week 2.
          </p>
          <p>
            The whole method is present from the start — anchor, layer, transform, evolve, return — so nothing more is
            needed: no compulsory third voice, no barre, no demanding stretch, no fast tempo and no chord progression.
          </p>
          <p>
            The sprint is taught as <strong>fourteen integrated daily lessons</strong>. Each one introduces what it needs
            before you use it, lets you hear it, gives the exact guitar work and ends with a small creative choice. Open the
            next day and follow it; everything else on this page is support.
          </p>
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={ds[0].href}>Start Day 1 →</Link>
            <Link className="cg-btn" href="#sessions">See all 14 lessons</Link>
          </div>

          <h2 className="cg-h cg-h2" id="outcomes">What you will be able to do</h2>
          <ul>
            <li>Find the core bass and melody notes (E, B, G, F♯) in Zone 1 by their relationships, not a scale chart.</li>
            <li>Keep a recognizable pulse with the thumb while a melody attacks with or between bass notes.</li>
            <li>Distinguish attack from hold and rest, and hear how the same pitches change with placement (R0 versus R1).</li>
            <li>Speak familiar groups over the 4/4 Lap Map, and read or echo a short unfamiliar rhythm written in the note values already taught.</li>
            <li>Clap or vocalize son clave in both orientations, and identify stops in the Rhythm Code sense.</li>
            <li>Hear and describe how an ending (F♯ or E) changes the same motif, separating key-relative role from chord support; hear Em/G ↔ C/G keep E and G while B moves to C.</li>
            <li>Play a complete short journey, vary one choice deliberately, and recover to a simple E anchor if you lose your place.</li>
          </ul>

          <h2 className="cg-h cg-h2" id="core-optional">Core and optional material</h2>
          <div className="cg-table" role="region" aria-label="Core and optional material" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Area</th><th scope="col">Core</th><th scope="col">Optional extension</th></tr></thead>
              <tbody>{CORE_OPTIONAL.map(([a, c, o]) => <tr key={a}><th scope="row">{a}</th><td>{c}</td><td>{o}</td></tr>)}</tbody>
            </table>
          </div>
          <p>
            <strong>Materials:</strong> your classical guitar in standard tuning, a quiet place and supported seating; a
            metronome and a way to record yourself are optional. The <Link href={`${SPRINT}/reference#practice-sheets`}>practice
            sheets</Link> gather every exact pattern on one printable page.
          </p>

          <h2 className="cg-h cg-h2" id="sessions">The fourteen lessons</h2>
          {([1, 2] as const).map(w => (
            <section key={w} aria-labelledby={`sessions-week-${w}`}>
              <h3 className="cg-h cg-h3" id={`sessions-week-${w}`}>
                <Link href={`${SPRINT}/week-${w}`}>{w === 1 ? 'Week 1 — Establish and layer (Days 1–7)' : 'Week 2 — Transform and internalize (Days 8–14)'}</Link>
              </h3>
              <ol className="cg-daylist">
                {ds.filter(d => d.week === w).map(d => (
                  <li key={d.slug}>
                    <Link href={d.href} className="cg-daylist__title">{`Day ${d.n} — ${d.title}`}</Link>
                    <span className="cg-daylist__obj">{d.objective}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
          <p className="cg-note">
            Suggested sessions, not deadlines: a comfortable 15–25 minutes is an example; repeat, split or rest as needed.
            Day 7 is the first complete four-bar piece; Day 13 assembles the twelve-bar <em>Still Current</em>.
          </p>

          <h2 className="cg-h cg-h2" id="tools">Reference tools</h2>
          <ul>
            <li><Link href={`${SPRINT}/reference#practice-sheets`}>Practice sheets</Link> and the <Link href={`${SPRINT}/reference#syllabus`}>exact musical syllabus</Link> — every pattern on one printable page.</li>
            <li><Link href={`${SPRINT}/read-all`}>Complete manual</Link> — all fourteen lessons in order, every optional reading open, ready to print.</li>
            <li><Link href={`${SPRINT}/reference#topic-reference`}>Topic reference</Link> — the original eight topic-organized chapters, kept for optional lookup by subject.</li>
          </ul>

          <h2 className="cg-h cg-h2" id="readiness">Readiness for Sprint 02</h2>
          <p>
            Readiness is musical and physical, not an exam score. The syllabus describes it like this:
          </p>
          <Blocks blocks={readiness} offset={1} />

          <h2 className="cg-h cg-h2" id="about-the-manual">About the daily manual</h2>
          <Blocks blocks={pre} offset={1} />

          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={ds[0].href}>Start Day 1 →</Link>
            <Link className="cg-btn" href={`${SPRINT}/read-all`}>Read the complete manual</Link>
          </div>
          <PrevNext prev={{ label: 'Phase 01 — Foundations', href: PHASE }} next={{ label: `Day 1 — ${ds[0].title}`, href: ds[0].href }} />
        </Content>
      </SprintFrame>
    </>
  )
}

