import { WeekPage } from '@/components/cgts/Week'
import { SPRINT } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'

export const dynamic = 'force-static'
export const metadata = metaFor(`${SPRINT}/week-1`)

export default function Week1() {
  return <WeekPage week={1} />
}
