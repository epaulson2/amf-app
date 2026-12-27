import type { Metadata } from 'next'
import { LearnPage } from '@/components/piano-rediscovery/Month1Pages'
import { PROGRAM, lessonTitle } from '@/lib/piano-rediscovery/month1'

export function generateMetadata(): Metadata {
  return { title: `Learning 4 — ${lessonTitle(4)} — ${PROGRAM} — AMF`, description: `Learning 4: the chapter textbook for this week and the complete lesson with engraved, playable scores.` }
}

export default function Page() {
  return <LearnPage n={4} />
}
