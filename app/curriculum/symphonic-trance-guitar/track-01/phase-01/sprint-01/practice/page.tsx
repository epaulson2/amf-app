import { DocPage, titled } from '@/components/stg/DocPage'
import { lessons, metaFor, PRACTICE, practiceHref, readSource, SPRINT } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(PRACTICE)

/** Practice index: the authored Sprint 01 workbook index. */
export default function PracticeIndex() {
  const { title, body } = titled(readSource('practice-index.md'))
  return <DocPage current="practice" crumb="Practice" kicker="Sprint 01 · Practice stream" title={title} body={body}
    prev={{ label: 'Sprint 01 overview', href: SPRINT }} next={{ label: `Practice · Lesson 1 — ${lessons()[0].title}`, href: practiceHref(1) }} />
}
