import { notFound } from 'next/navigation'
import { PracticeView } from '@/components/cgts/PracticeView'
import { days, practiceHref } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'

// Practice · Lesson 1–14: the fourteen existing workbook sessions, independently navigable.
export const dynamicParams = false
export function generateStaticParams() {
  return days().map(d => ({ lesson: `lesson-${String(d.n).padStart(2, '0')}` }))
}

type Params = { params: Promise<{ lesson: string }> }
const num = (s: string) => { const m = /^lesson-(\d\d)$/.exec(s); return m ? Number(m[1]) : 0 }

export async function generateMetadata({ params }: Params) {
  const n = num((await params).lesson)
  return n ? metaFor(practiceHref(n)) : {}
}

export default async function PracticeLesson({ params }: Params) {
  const n = num((await params).lesson)
  if (!n || n > days().length) notFound()
  return <PracticeView n={n} />
}
