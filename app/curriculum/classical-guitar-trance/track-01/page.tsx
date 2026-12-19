import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext } from '@/components/cgts/Shell'
import { BASE, CHANNEL_NAME, PHASE, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { phase01Sprints, plannedSprints, PHASES, STRANDS, ZONES } from '@/lib/cgts/track'

export const dynamic = 'force-static'
export const metadata = metaFor(TRACK)

export default function Track01() {
  const sprintsByPhase: Record<string, { n: number; title: string; weeks: string; outcome: string; href?: string }[]> = {
    '01': phase01Sprints(),
    '02': plannedSprints('phase-02-expansion.md'),
    '03': plannedSprints('phase-03-creative-freedom.md'),
  }
  return (
    <>
      <Masthead current="track" />
      <div className="cg-page">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Track 01 · about six months</p>
          <h1>Track 01 — Classical Guitar Trance</h1>
          <p className="cg-lead">
            Hear a direction, recall a few useful relationships, choose a playable transformation — and carry a complete
            piece through an unfolding arc, eventually improvising much of it.
          </p>
          <hr className="cg-rule" />

          <h2 className="cg-h cg-h2" id="purpose">Purpose and outcomes</h2>
          <p>
            Track 01 develops a compact way of composing and improvising complete trance-inspired journeys on the
            classical guitar. Its aim is a small, memorable set of relationships that keeps revealing more possibilities
            as your playing deepens — not a catalogue to memorize. Musical sophistication here does not mean more speed,
            density or difficulty.
          </p>
          <p>By the end of the track the intention is that you can:</p>
          <ul>
            <li>establish and sustain a musical world from a pulse, a bass pattern and a recognizable motif;</li>
            <li>layer and transform that material — rhythm, a note, register, context, accent — while keeping its identity;</li>
            <li>hear and use emotional and harmonic relationships rather than assigning fixed feelings to notes;</li>
            <li>navigate all four fretboard zones with prepared, economical movement;</li>
            <li>shape a complete performance with development, contrast and return, increasingly by choice in the moment.</li>
          </ul>

          <h2 className="cg-h cg-h2" id="phases">Three phases</h2>
          <div className="cg-grid">
            {PHASES.map(p => (
              <div key={p.n} className={`cg-card${p.status === 'planned' ? ' cg-card--planned' : ''}`}>
                <span className={`cg-status${p.status === 'open' ? ' cg-status--open' : ''}`}>{p.status === 'open' ? 'Sprint 01 available' : 'Planned'}</span>
                <h3>{p.href ? <Link href={p.href}>Phase {p.n} — {p.name}</Link> : <>Phase {p.n} — {p.name}</>}</h3>
                <p><strong>Weeks {p.weeks}</strong> · {p.zones}</p>
                <p>{p.summary}</p>
                <ol className="cg-sprintlist">
                  {sprintsByPhase[p.n].map(s => (
                    <li key={s.n}>
                      {s.href ? <Link href={s.href}>Sprint 0{s.n} — {s.title}</Link> : <>Sprint 0{s.n} — {s.title} <span className="cg-planned">Planned</span></>}
                      <span className="cg-sprintlist__weeks"> · weeks {s.weeks}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p>
            Each phase is eight weeks of four two-week sprints, and sprint numbering restarts in every phase. Phase 02 and
            Phase 03 have approved outlines; their lessons have not been written and are not published. The{' '}
            <Link href={`${BASE}/journey#sprints`}>sprint-by-sprint progression</Link> shows the planned emphasis of every sprint.
          </p>

          <h2 className="cg-h cg-h2" id="zones">Four zones</h2>
          <p>
            The fretboard grows cumulatively: one new zone per month for the first four months, with open strings available
            throughout. {ZONES.map(z => `Zone ${z.zone} is frets ${z.frets}`).join('; ')}. Month 1 works in Zone 1, Month 2
            in Zones 1–2, Month 3 in Zones 1–3, Month 4 in Zones 1–4, and Months 5–6 integrate all four. The overlaps are
            there to connect territory, not to fence it.
          </p>

          <h2 className="cg-h cg-h2" id="strands">Six learning strands</h2>
          <p>
            Every sprint touches all six strands at once, so that technique always serves music: {STRANDS.map(s => s.strand.toLowerCase()).join('; ')}.
            The <Link href={`${BASE}/journey#strands`}>journey page</Link> shows how each strand deepens from phase to phase.
          </p>

          <h2 className="cg-h cg-h2" id="piece">How a whole piece grows from the first sprint</h2>
          <p>
            You do not wait months to make music. In Sprint 01 a single low E pedal and a three-note melody already form a
            complete miniature: the bass anchors, the melody layers above it, its rhythm or ending transforms, a layer
            withdraws and returns. Lesson 7 completes a four-bar piece; Lesson 13 assembles the twelve-bar <em>Still Current</em>.
            Later sprints keep that same musical family and widen it — more zones, richer harmony, more independent
            layers, longer arcs — so that by Phase 03 the same habits support extended, partly improvised performances.
          </p>

          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={PHASE}>Phase 01 — Foundations →</Link>
            <Link className="cg-btn" href={`${SPRINT}/learn/lesson-01`}>Start Sprint 01 · Lesson 1</Link>
          </div>
          <PrevNext prev={{ label: 'The six-month journey', href: `${BASE}/journey` }} next={{ label: 'Phase 01 — Foundations', href: PHASE }} />
        </Content>
      </div>
    </>
  )
}
