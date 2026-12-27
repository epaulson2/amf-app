import type { Metadata } from 'next'
import { PracticePage } from '@/components/piano-rediscovery/Month1Pages'
import { PROGRAM, practiceTitle } from '@/lib/piano-rediscovery/month1'

export function generateMetadata(): Metadata {
  return { title: `${practiceTitle(3)} — ${PROGRAM} — AMF`, description: `Practice 3: the workbook pages at the piano, with every score engraved and printable.` }
}

export default function Page() {
  return <PracticePage n={3} />
}
