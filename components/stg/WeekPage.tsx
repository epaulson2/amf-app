// A Sprint 01 week page: the authored week section of the sprint overview (orientation, lessons and review). Its
// `###` sub-headings are shown one level up, since the week heading is the page title.
import { learnHref, lessons, overviewParts, SPRINT, weekHref } from '@/lib/stg/registry'
import { DocPage } from './DocPage'

export function WeekPage({ week }: { week: 1 | 2 }) {
  const { week1, week2 } = overviewParts()
  const s = week === 1 ? week1 : week2
  const ls = lessons().filter(l => l.week === week)
  const body = s.text.replace(/^### /gm, '## ').trim()
  return (
    <DocPage current={`week-${week}`} crumb={`Week ${week}`} kicker={`Sprint 01 · Week ${week} · Lessons ${ls[0].n}–${ls[ls.length - 1].n}`} title={s.heading} body={body}
      prev={week === 1 ? { label: 'Sprint 01 overview', href: SPRINT } : { label: 'Week 1 orientation and review', href: weekHref(1) }}
      next={{ label: `Learning · Lesson ${ls[0].n} — ${ls[0].title}`, href: learnHref(ls[0].n) }} />
  )
}
