import type { Metadata } from 'next'
import { LearnPage } from '@/components/piano-rediscovery/Month1Pages'
import { PROGRAM, lessonTitle } from '@/lib/piano-rediscovery/month1'

export function generateMetadata(): Metadata {
  return { title: `Learning 2 — ${lessonTitle(2)} — ${PROGRAM} — AMF`, description: `Learning 2: the chapter textbook for this week and the complete lesson with engraved, playable scores.` }
}

export default function Page() {
  return <LearnPage n={2} />
}
