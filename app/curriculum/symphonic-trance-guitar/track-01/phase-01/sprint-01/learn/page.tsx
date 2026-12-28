import { DocPage, titled } from '@/components/stg/DocPage'
import { LEARN, learnHref, lessons, metaFor, readSource, SPRINT } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(LEARN)

/** Learning index: the authored Sprint 01 textbook index. */
export default function LearningIndex() {
  const { title, body } = titled(readSource('learning-index.md'))
  return <DocPage current="learn" crumb="Learning" kicker="Sprint 01 · Learning stream" title={title} body={body}
    prev={{ label: 'Sprint 01 overview', href: SPRINT }} next={{ label: `Learning · Lesson 1 — ${lessons()[0].title}`, href: learnHref(1) }} />
}
