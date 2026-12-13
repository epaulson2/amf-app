import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext } from '@/components/cgts/Shell'
import { BASE, CHANNEL_NAME, PHASE, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { MONTHS, SPRINT_PROGRESSION, STRANDS, ZONES } from '@/lib/cgts/track'

export const dynamic = 'force-static'
export const metadata = metaFor(`${BASE}/journey`)

export default function Journey() {
  return (
    <>
      <Masthead current="journey" />
      <div className="cg-page">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'The six-month journey' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Roadmap</p>
          <h1>The six-month journey</h1>
          <p className="cg-lead">
            Track 01 spans about six months — 24 planned weeks in three phases of eight weeks, each made of four two-week
            sprints. The fretboard grows one zone per month while the music stays whole from the first week.
          </p>
          <hr className="cg-rule" />
          <p className="cg-note">
            <strong>What is published now:</strong> <Link href={SPRINT}>Phase 01 · Sprint 01 — Establish the Musical World</Link>{' '}
            is complete. Everything else on this page is the approved plan, marked <em>Planned</em>. Sprint numbering
            restarts in every phase (Sprint 01–04), and weeks are planning targets — extend any sprint you need to.
          </p>

          <h2 className="cg-h cg-h2" id="months">Month by month</h2>
          <div className="cg-table" role="region" aria-label="Track 01 month by month" tabIndex={0}>
            <table>
              <thead>
                <tr><th scope="col">Phase</th><th scope="col">Month</th><th scope="col">Sprints</th><th scope="col">Track weeks</th><th scope="col">Active zones</th><th scope="col">Emphasis</th><th scope="col">Status</th></tr>
              </thead>
              <tbody>
                {MONTHS.map(m => (
                  <tr key={m.month}>
                    <td>{m.phase}</td><td>{m.month}</td><td>{m.sprints}</td><td>{m.weeks}</td><td>{m.zones}</td><td>{m.emphasis}</td>
                    <td>{m.month === 1 ? <><Link href={SPRINT}>Sprint 01 available</Link>; Sprint 02 planned</> : 'Planned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Within each month that introduces a new zone, the first sprint explores and the second internalizes,
            connects and makes original variations. Every sprint includes the whole ALTER process and ends in a small
            complete musical journey. Phase 03 adds no new territory: all four of its sprints are given to integrated
            fluency, synthesis and creative freedom.
          </p>

          <h2 className="cg-h cg-h2" id="sprints">Sprint by sprint</h2>
          <p>
            The approved progression for all twelve sprints. Each entry is a teaching emphasis that ends in a small complete
            musical journey — not a quota of patterns. Only Phase 01 · Sprint 01 has written lessons.
          </p>
          <div className="cg-table" role="region" aria-label="Track 01 sprint progression" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Phase · sprint</th><th scope="col">Weeks</th><th scope="col">Zones</th><th scope="col">Integrated emphasis and outcome</th><th scope="col">Status</th></tr></thead>
              <tbody>
                {SPRINT_PROGRESSION.map(s => {
                  const open = s.phase === '01' && s.sprint === '01'
                  return (
                    <tr key={s.phase + s.sprint}>
                      <th scope="row">{`P${s.phase} · S${s.sprint}`}</th><td>{s.weeks}</td><td>{s.zones}</td><td>{s.emphasis}</td>
                      <td>{open ? <Link href={SPRINT}>Available</Link> : 'Planned'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <h2 className="cg-h cg-h2" id="zones">Four overlapping zones</h2>
          <div className="cg-table" role="region" aria-label="Fretboard zones" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Zone</th><th scope="col">Frets (inclusive)</th><th scope="col">First introduced</th></tr></thead>
              <tbody>
                {ZONES.map(z => <tr key={z.zone}><td>Zone {z.zone}</td><td>{z.frets}</td><td>Month {z.zone}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p>
            Open strings are available in every zone. Neighbouring zones overlap (frets 3–4, 5–7, 8–9), so the shared
            frets connect territory instead of drawing rigid borders. Previously introduced zones stay available, and an
            active zone is a choice, not a compulsory stop in every exercise.
          </p>

          <h2 className="cg-h cg-h2" id="strands">Six strands that grow together</h2>
          <p>Every phase develops the same six strands; what changes is their depth.</p>
          <div className="cg-table" role="region" aria-label="Six learning strands by phase" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Strand</th><th scope="col">Phase 01 — Foundations</th><th scope="col">Phase 02 — Expansion (planned)</th><th scope="col">Phase 03 — Creative freedom (planned)</th></tr></thead>
              <tbody>{STRANDS.map(s => <tr key={s.strand}><th scope="row">{s.strand}</th><td>{s.p1}</td><td>{s.p2}</td><td>{s.p3}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="cg-note">
            Classical Guitar Trance Studies is an independent AMF curriculum. It does not require — and is not part of —
            Harmonic Loop Studies or the keyboard courses.
          </p>
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={TRACK}>Track 01 →</Link>
            <Link className="cg-btn" href={PHASE}>Phase 01 — Foundations</Link>
          </div>
          <PrevNext prev={{ label: 'How to study', href: `${BASE}/how-to-study` }} next={{ label: 'Track 01', href: TRACK }} />
        </Content>
      </div>
    </>
  )
}
