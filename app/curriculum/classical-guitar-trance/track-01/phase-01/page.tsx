import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext } from '@/components/cgts/Shell'
import { Blocks } from '@/components/cgts/Prose'
import { BASE, CHANNEL_NAME, PHASE, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { fromHeading, parseBlocks, readSource, Slugger } from '@/lib/cgts/source'
import { phase01Sprints, sprintProgression } from '@/lib/cgts/track'

export const dynamic = 'force-static'
export const metadata = metaFor(PHASE)

export default function Phase01() {
  const sprints = phase01Sprints()
  const core = sprintProgression().filter(r => r.phase === '01')
  const outline = parseBlocks(fromHeading(readSource('phase-01-foundations.md'), '## Purpose'), new Slugger('outline-'))
  return (
    <>
      <Masthead current="track" />
      <div className="cg-page">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Track 01 · Phase 01 · weeks 1–8</p>
          <h1>Phase 01 — Foundations</h1>
          <p className="cg-lead">Study fewer patterns, but understand and manipulate them more deeply.</p>
          <hr className="cg-rule" />

          <h2 className="cg-h cg-h2" id="overview">What this phase is for</h2>
          <p>
            Phase 01 is eight weeks — four two-week sprints — in which you create, vary and perform complete
            trance-inspired music with accessible nylon-string technique. Weeks 1–4 stay entirely in <strong>Zone 1</strong>{' '}
            (open strings to fret 4); weeks 5–8 add <strong>Zone 2</strong> (frets 3–7) while keeping Zone 1, joined by the
            shared frets 3–4. Zones 3 and 4 wait for Phase 02.
          </p>
          <p>
            The home is <strong>E natural minor</strong>, chosen because open E, B and G resonate so readily on the guitar
            — but E has to be established as home by what you play, not by the pitch collection alone. A simple anchor (an E
            pedal and a recurring bass) and one recognizable motif carry the whole first month. Classical technique is
            learned in service of that music: relaxed thumb and fingers, prepared left-hand fingers, coordinated and
            independent attacks, holds, releases and balance. Rhythm grows from a felt pulse, the 4/4 Lap Map, spoken
            groups and written note values (read and echoed fresh, not only memorized) through additive cells such as
            3+3+2 to both orientations of son clave; harmony and emotion grow from hearing a note’s key-relative role and
            its chord support, beginning with the Em↔C common-tone comparison, and widen to all seven Aeolian triads by
            Sprint 04. Each concept is explained before it is practised; excursions stay optional. Every sprint ends in composition: a short complete piece with a beginning, a change and a
            return or intentional ending.
          </p>
          <p>
            Six strands run concurrently through all four sprints — fretboard fluency, classical guitar technique,
            rhythmic language, emotional and harmonic language, melodic vocabulary, and composition and improvisation —
            each described in full in the approved outline below. Readiness at the end of the phase is musical and
            physical: a secure relaxed pulse, meaningful bass/melody interaction, a useful vocabulary in Zones 1 and 2, both
            clave orientations, a contrast built from the same material and at least one complete original piece. No
            fluency in Zones 3 and 4 is expected yet.
          </p>

          <h2 className="cg-h cg-h2" id="sprints">The four sprints</h2>
          <div className="cg-grid">
            {sprints.map(s => (
              <div key={s.code} className={`cg-card${s.status === 'planned' ? ' cg-card--planned' : ''}`}>
                <span className={`cg-status${s.status === 'open' ? ' cg-status--open' : ''}`}>{s.status === 'open' ? 'Available' : 'Planned'}</span>
                <h3>{s.href ? <Link href={s.href}>Sprint 0{s.n} — {s.title}</Link> : <>Sprint 0{s.n} — {s.title}</>}</h3>
                <p><strong>Weeks {s.weeks}</strong> · {s.zones}</p>
                <p>{s.emphasis}</p>
                <p><strong>Outcome:</strong> {s.outcome}</p>
                <p className="cg-meta"><strong>Core harmony:</strong> {core[s.n - 1].harmony}</p>
                <p className="cg-meta"><strong>Core rhythm:</strong> {core[s.n - 1].rhythm}</p>
                <p className="cg-meta"><strong>Optional or later depth:</strong> {core[s.n - 1].optional}</p>
              </div>
            ))}
          </div>
          <p className="cg-note">
            Each sprint is taught as fourteen daily lessons. Sprints 02–04 are approved outlines only; their lessons have not been written. Eight weeks is a plan, not a
            deadline — extend any sprint where you need to.
          </p>
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={SPRINT}>Begin Sprint 01 →</Link>
            <Link className="cg-btn" href={`${SPRINT}/learn/lesson-01`}>Go straight to Lesson 1</Link>
          </div>

          <h2 className="cg-h cg-h2" id="outline">The approved Phase 01 outline</h2>
          <p className="cg-meta">
            Phase 01 outline v1.4 (2026-12-13), owner-approved with the integrated daily learning architecture. Detailed
            daily lessons exist for Sprint 01 only; physical play-testing is still pending.
          </p>
          <Blocks blocks={outline} offset={1} />
          <PrevNext prev={{ label: 'Track 01', href: TRACK }} next={{ label: 'Sprint 01 — Establish the Musical World', href: SPRINT }} />
        </Content>
      </div>
    </>
  )
}
