import { WeekPage } from '@/components/stg/WeekPage'
import { metaFor, weekHref } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(weekHref(1))

export default function Week1() {
  return <WeekPage week={1} />
}
