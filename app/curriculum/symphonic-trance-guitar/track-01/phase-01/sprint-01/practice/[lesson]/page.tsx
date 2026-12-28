import { notFound } from 'next/navigation'
import { LessonPage } from '@/components/stg/LessonPage'
import { lessons, metaFor, practiceHref } from '@/lib/stg/registry'

// Practice · Lesson 1–14: one page per authored source page; any other address is a 404.
export const dynamicParams = false
export function generateStaticParams() {
  return lessons().map(l => ({ lesson: `lesson-${String(l.n).padStart(2, '0')}` }))
}

type Params = { params: Promise<{ lesson: string }> }
const num = (s: string) => { const m = /^lesson-(\d\d)$/.exec(s); return m ? Number(m[1]) : 0 }

export async function generateMetadata({ params }: Params) {
  const n = num((await params).lesson)
  return n >= 1 && n <= lessons().length ? metaFor(practiceHref(n)) : {}
}

export default async function Page({ params }: Params) {
  const n = num((await params).lesson)
  if (n < 1 || n > lessons().length) notFound()
  return <LessonPage n={n} stream="practice" />
}
