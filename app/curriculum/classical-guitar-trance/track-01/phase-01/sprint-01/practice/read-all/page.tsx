import { Manual } from '@/components/cgts/Manual'
import { PRACTICE } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'

export const dynamic = 'force-static'
export const metadata = metaFor(`${PRACTICE}/read-all`)

export default function PracticeReadAll() {
  return <Manual mode="practice" />
}
