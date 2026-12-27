import type { Metadata } from 'next'
import { ProgramDocPage } from '@/components/piano-rediscovery/Month1Pages'
import { PROGRAM } from '@/lib/piano-rediscovery/month1'

export function generateMetadata(): Metadata {
  return { title: `Program Overview — Your three-month journey — ${PROGRAM} — AMF`, description: 'Piano Rediscovery program overview: six two-week chapters in three months, four strands, how to use Learning and Practice, and the roadmap (Month 1 published).' }
}

export default function Page() {
  return <ProgramDocPage which="overview" />
}
