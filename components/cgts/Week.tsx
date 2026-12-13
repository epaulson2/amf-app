import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from './Shell'
import { Md } from './Prose'
import { BASE, CHANNEL_NAME, chapters, PHASE, SPRINT, TRACK, weekBlocks } from '@/lib/cgts/registry'
import { readSource, section } from '@/lib/cgts/source'
import { STILL_CURRENT, WEEK1_ROUTE } from '@/lib/cgts/music'

const WHEN = { early: 'Early in the week', middle: 'Middle of the week', late: 'Late in the week' } as const

/** The approved Phase 01 outline's paragraph for this week (one source, not rewritten). */
function weekIntro(week: 1 | 2): string {
  const md = section(readSource('phase-01-foundations.md'), '3. Phase map')
  const para = md.split('\n\n').find(p => p.startsWith(`**Week ${week} — `))
  if (!para) throw new Error(`CGTS: Phase 01 Week ${week} paragraph not found`)
  return para
}

export function WeekPage({ week }: { week: 1 | 2 }) {
  const blocks = weekBlocks(week)
  const title = week === 1 ? 'Week 1 — Establish and layer' : 'Week 2 — Transform and internalize'
  const slug = `week-${week}`
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={slug} sections={[...blocks.map(b => ({ id: b.when, label: WHEN[b.when] })), { id: 'piece', label: week === 1 ? 'The four-bar miniature' : 'Still Current' }]}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: `Week ${week}` }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · suggested practice path</p>
          <h1>{title}</h1>
          <Md text={weekIntro(week)} />
          <p className="cg-note">
            These are suggested practice blocks, not calendar days. A comfortable 15–25 minute session is an example;
            shorter sessions are fine. Begin with hearing or recall, isolate one relationship or movement, integrate it into
            a small passage, and finish with a whole miniature. Choose only one unfamiliar movement at a time.
          </p>
          {blocks.map(b => (
            <section key={b.when} className="cg-week" aria-labelledby={b.when}>
              <h2 className="cg-h cg-h2" id={b.when}>{WHEN[b.when]}</h2>
              <p><strong>Practice emphasis:</strong> {b.practice}</p>
              <p><strong>Reading focus:</strong> {b.reading}</p>
              <div className="cg-week__links">
                <div>
                  <h3 className="cg-h">Read</h3>
                  <ul>{b.read.map(l => <li key={l.href + l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
                </div>
                <div>
                  <h3 className="cg-h">Play — exact exercises</h3>
                  <ul>{b.play.map(l => <li key={l.href + l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
                </div>
              </div>
              <p><strong>Music to produce:</strong> {b.music} <span className="cg-meta">· {b.result}</span></p>
            </section>
          ))}

          {week === 1 ? (
            <>
              <h2 className="cg-h cg-h2" id="piece">The four-bar miniature</h2>
              <p>At a relaxed tempo, with B0 throughout. Play the bass alone first, then add the melody, and make one presence change between repetitions.</p>
              <div className="cg-table" role="region" aria-label="Week 1 four-bar route" tabIndex={0}>
                <table>
                  <thead><tr><th scope="col">Bar</th><th scope="col">Bass</th><th scope="col">Melody / rhythm</th></tr></thead>
                  <tbody>{WEEK1_ROUTE.map(r => <tr key={r.bars}><td>{r.bars}</td><td>{r.bass}</td><td>{r.melody}</td></tr>)}</tbody>
                </table>
              </div>
              <p>
                This is already a complete tiny ALTER journey. Full instructions are in the{' '}
                <Link href={`${SPRINT}/reference#week-1-four-bar-miniature`}>syllabus, §8</Link>; the reasons behind it are in{' '}
                <Link href={chapters()[0].href}>Chapter 1</Link> and <Link href={`${chapters()[6].href}#how-a-journey-differs-from-a-repeating-exercise`}>Chapter 7</Link>.
              </p>
            </>
          ) : (
            <>
              <h2 className="cg-h cg-h2" id="piece">Still Current — the 12-bar route</h2>
              <p>No new seed and no new zone. Every row is two bars; around 48 seconds at quarter = 60. A suggested route, not a mandatory arrangement.</p>
              <div className="cg-table" role="region" aria-label="Still Current route" tabIndex={0}>
                <table>
                  <thead><tr><th scope="col">Bars</th><th scope="col">Bass</th><th scope="col">Melody</th><th scope="col">Middle</th><th scope="col">Musical purpose</th></tr></thead>
                  <tbody>{STILL_CURRENT.map(r => <tr key={r.bars}><td>{r.bars}</td><td>{r.bass}</td><td>{r.melody}</td><td>{r.middle}</td><td>{r.purpose}</td></tr>)}</tbody>
                </table>
              </div>
              <p>
                <strong>Personal variation:</strong> keep the material and change exactly one choice at first — where the rhythm
                changes, how long you stay in the seed, which layer withdraws, which ending you use, or one accent or dynamic
                trajectory. Compare two versions and keep the one that sounds convincing. Withdrawal, fallback and ending
                instructions are in the <Link href={`${SPRINT}/reference#week-2-12-bar-miniature--still-current-working-title`}>syllabus, §8</Link>.
              </p>
              <p>
                When you can play a complete short journey and recover to a simple E anchor, check the{' '}
                <Link href={`${SPRINT}/reference#10-readiness-for-sprint-02`}>readiness notes</Link>. Sprint 02 is planned and not yet published.
              </p>
            </>
          )}
          <PrevNext
            prev={week === 1 ? { label: 'Sprint 01 overview', href: SPRINT } : { label: 'Week 1 — Establish and layer', href: `${SPRINT}/week-1` }}
            next={week === 1 ? { label: 'Week 2 — Transform and internalize', href: `${SPRINT}/week-2` } : { label: 'Chapter 1 — begin reading', href: chapters()[0].href }}
          />
        </Content>
      </SprintFrame>
    </>
  )
}
