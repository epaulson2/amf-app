import type { Metadata } from 'next'
import { ProgramDocPage } from '@/components/piano-rediscovery/Month1Pages'
import { PROGRAM } from '@/lib/piano-rediscovery/month1'

export function generateMetadata(): Metadata {
  return { title: `Introduction — From reading music to making music — ${PROGRAM} — AMF`, description: 'Piano Rediscovery program introduction: reading, interpretation, improvisation and arrangement; guided freedom; Home → Explore → Return; Beethoven’s Moonlight Sonata as a laboratory.' }
}

export default function Page() {
  return <ProgramDocPage which="intro" />
}
