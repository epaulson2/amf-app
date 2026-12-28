import Link from 'next/link'
import { DocPage } from '@/components/stg/DocPage'
import { Md } from '@/components/stg/Prose'
import { slug } from '@/lib/cgts/source'
import { LEARN, learnHref, lessons, metaFor, overviewParts, PRACTICE, practiceHref, SCOREBOOK, SPRINT, TRACK, weekHref } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(SPRINT)

/**
 * Sprint 01 overview: the authored introduction and "how to use the two paths" in full; each week's orientation and
 * review is on its own week page (linked here with that week's lessons), then the authored source note.
 */
export default function SprintOverview() {
  const o = overviewParts()
  const intro = o.sections.filter(s => !/^Week [12] — /.test(s.heading))
  const before = intro.filter(s => o.sections.indexOf(s) < o.sections.indexOf(o.week1))
  const afterWeeks = intro.filter(s => o.sections.indexOf(s) > o.sections.indexOf(o.week2))
  const body = [o.lead, ...before.map(s => `## ${s.heading}\n\n${s.text.trim()}`)].join('\n\n')
  const ls = lessons()
  const weeks = (
    <>
      {([1, 2] as const).map(w => {
        const s = w === 1 ? o.week1 : o.week2
        const review = s.text.split('\n').find(l => /^### Week \d review/.test(l))!.slice(4)
        return (
          <section key={w} className="cg-week" aria-labelledby={slug(s.heading)}>
            <h2 className="cg-h cg-h2" id={slug(s.heading)}>{s.heading}</h2>
            <Md text={s.text.trim().split('\n\n')[0]} />
            <ol className="cg-daylist">
              {ls.filter(l => l.week === w).map(l => (
                <li key={l.n}>
                  <Link href={learnHref(l.n)} className="cg-daylist__title">{`Lesson ${l.n} — ${l.title}`}</Link>
                  <span className="cg-daylist__obj">{l.focus}</span>
                  <span className="cg-daylist__pair"><Link href={learnHref(l.n)}>{`Learning ${l.n}`}</Link> · <Link href={practiceHref(l.n)}>{`Practice ${l.n}`}</Link></span>
                </li>
              ))}
            </ol>
            <p className="cg-actions">
              <Link className="cg-btn cg-btn--primary" href={weekHref(w)}>{`Week ${w} orientation and review →`}</Link>
              <Link className="cg-btn" href={`${weekHref(w)}#${slug(review)}`}>{review}</Link>
            </p>
          </section>
        )
      })}
      {afterWeeks.map(s => (
        <section key={s.heading} aria-labelledby={slug(s.heading)}>
          <h2 className="cg-h cg-h2" id={slug(s.heading)}>{s.heading}</h2>
          <Md text={s.text.trim()} />
        </section>
      ))}
    </>
  )
  return (
    <DocPage current="overview" crumb="Sprint 01" kicker={o.meta} title={o.title} body={body} after={weeks}
      before={
        <div className="cg-actions">
          <Link className="cg-btn cg-btn--primary" href={learnHref(1)}>Start with Learning · Lesson 1 →</Link>
          <Link className="cg-btn" href={practiceHref(1)}>Practice 1</Link>
          <Link className="cg-btn" href={LEARN}>Learning index</Link>
          <Link className="cg-btn" href={PRACTICE}>Practice index</Link>
          <Link className="cg-btn" href={SCOREBOOK}>Scorebook</Link>
        </div>
      }
      prev={{ label: 'Track 01', href: TRACK }} next={{ label: 'Week 1 orientation and review', href: weekHref(1) }} />
  )
}
