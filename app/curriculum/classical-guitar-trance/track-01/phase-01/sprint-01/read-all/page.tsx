import { Manual } from '@/components/cgts/Manual'
import { SPRINT } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'

export const dynamic = 'force-static'
export const metadata = metaFor(`${SPRINT}/read-all`)

export default function ReadAll() {
  return <Manual mode="combined" />
}
