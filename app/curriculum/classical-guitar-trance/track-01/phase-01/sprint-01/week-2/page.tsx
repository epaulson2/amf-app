import { WeekPage } from '@/components/cgts/Week'
import { SPRINT } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'

export const dynamic = 'force-static'
export const metadata = metaFor(`${SPRINT}/week-2`)

export default function Week2() {
  return <WeekPage week={2} />
}
