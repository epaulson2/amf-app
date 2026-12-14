import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from './Shell'
import { Md } from './Prose'
import { BASE, CHANNEL_NAME, PHASE, SPRINT, TRACK, weekDays } from '@/lib/cgts/registry'
import { readSource, section } from '@/lib/cgts/source'

/** The approved Phase 01 outline's paragraph for this week (one source, not rewritten). */
function weekIntro(week: 1 | 2): string {
  const md = section(readSource('phase-01-foundations.md'), '3. Phase map')
  const para = md.split('\n\n').find(p => p.startsWith(`**Week ${week} — `))
  if (!para) throw new Error(`CGTS: Phase 01 Week ${week} paragraph not found`)
  return para
}

/** A seven-day lesson index. The lessons themselves carry all teaching and practice. */
export function WeekPage({ week }: { week: 1 | 2 }) {
  const ds = weekDays(week)
  const title = week === 1 ? 'Week 1 — Establish and layer' : 'Week 2 — Transform and internalize'
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current={`week-${week}`}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: `Week ${week}` }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · Days {ds[0].n}–{ds[ds.length - 1].n}</p>
          <h1>{title}</h1>
          <Md text={weekIntro(week)} />
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={ds[0].href}>{`Start Day ${ds[0].n} →`}</Link>
          </div>
          <h2 className="cg-h cg-h2" id="days">The seven lessons</h2>
          <p>
            Each lesson teaches, lets you hear, gives the exact guitar work and ends with a small creative choice. Follow them in
            order; repeat or split any day, and rest when you need to. These are suggested sessions, not calendar deadlines.
          </p>
          <ol className="cg-daylist">
            {ds.map(d => (
              <li key={d.slug}>
                <Link href={d.href} className="cg-daylist__title">{`Day ${d.n} — ${d.title}`}</Link>
                <span className="cg-daylist__obj">{d.objective}</span>
              </li>
            ))}
          </ol>
          <PrevNext
            prev={week === 1 ? { label: 'Sprint 01 overview', href: SPRINT } : { label: 'Week 1 — Establish and layer', href: `${SPRINT}/week-1` }}
            next={{ label: `Day ${ds[0].n} — ${ds[0].title}`, href: ds[0].href }}
          />
        </Content>
      </SprintFrame>
    </>
  )
}
