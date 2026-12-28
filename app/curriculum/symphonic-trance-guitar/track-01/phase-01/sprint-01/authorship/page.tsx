import { DocPage, titled } from '@/components/stg/DocPage'
import { AUTHORING, metaFor, readSource, SCOREBOOK, SPRINT } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(AUTHORING)

/** The authored source reconciliation, authorship and verification record for Sprint 01. */
export default function Authorship() {
  const { title, body } = titled(readSource('authoring-and-verification.md'))
  return <DocPage current="authorship" crumb="Authorship and checks" kicker="Sprint 01 · Reference" title={title} body={body}
    prev={{ label: 'Original study scorebook', href: SCOREBOOK }} next={{ label: 'Sprint 01 overview', href: SPRINT }} />
}
