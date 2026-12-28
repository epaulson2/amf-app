import { WeekPage } from '@/components/stg/WeekPage'
import { metaFor, weekHref } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(weekHref(2))

export default function Week2() {
  return <WeekPage week={2} />
}
