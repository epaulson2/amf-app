import type { Metadata } from 'next'
import { ChapterPage } from '@/components/piano-rediscovery/Month1Pages'
import { PROGRAM, chapterTitle } from '@/lib/piano-rediscovery/month1'

export function generateMetadata(): Metadata {
  return { title: `Chapter 2 — ${chapterTitle(2)} — ${PROGRAM} — AMF`, description: `Chapter 2 of Piano Rediscovery Track 01: the chapter’s question, its two weeks, reflection, and practice and review.` }
}

export default function Page() {
  return <ChapterPage s={2} />
}
