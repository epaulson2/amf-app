import { Manual } from '@/components/cgts/Manual'
import { LEARN } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'

export const dynamic = 'force-static'
export const metadata = metaFor(`${LEARN}/read-all`)

export default function LearningReadAll() {
  return <Manual mode="learning" />
}
