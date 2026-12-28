import { DocPage, titled } from '@/components/stg/DocPage'
import { AUTHORING, metaFor, readSource, SCOREBOOK, SPRINT } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(SCOREBOOK)

/** The authored original study scorebook and listening library. */
export default function Scorebook() {
  const { title, body } = titled(readSource('scorebook.md'))
  return <DocPage current="scorebook" crumb="Scorebook" kicker="Sprint 01 · Reference" title={title} body={body}
    prev={{ label: 'Sprint 01 overview', href: SPRINT }} next={{ label: 'Authorship and checks', href: AUTHORING }} />
}
