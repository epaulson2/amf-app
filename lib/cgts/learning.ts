// Learning (textbook) stream data. Lesson numbers equal the existing Practice session numbers (Day N = Lesson N),
// so Learning · Lesson N and Practice · Lesson N always describe the same musical session. Each published lesson is
// two vendored, hash-checked snapshots from AMF `day-NN-textbook/`: the lesson text (`learning-NN.md`) and its
// presentation data (`learning-NN.meta.json`: figure titles/captions, synthesized listening stations, deep links).
import { mapHref } from './registry'
import { lessonMetaFile, readSource } from './source'
export { LEARN, PRACTICE, learnHref, practiceHref, publishedLearning, isLearningPublished } from './registry'

export type LessonFigure = { title: string; caption: string; file?: string; width: number; height: number }
/** One synthesized event: [beat from 0 in quarter notes, duration in beats, sounding pitch e.g. "F#4", level 0–1]. */
export type StationEvent = [number, number, string, number]
/**
 * `sustain`: analytical sustain — each note keeps a stable audible level until a short release at its written end
 * (used where held-vs-silent or tied-vs-reattacked must be heard). `tail`: an unmetered closing ring in beats after the
 * last bar (outside the meter, not a score bar). `returnBars`: after the full pattern, replay its first 1–2 bars so the
 * listener hears the loop seam (the return to bar 1). All optional; absent = the Lesson 1 sound.
 */
export type StationPattern = {
  key: string; label: string; bars: number; timbre?: 'pluck' | 'tone'; click?: boolean; events: StationEvent[]
  sustain?: boolean; tail?: number; returnBars?: number
}
export type Station = { title: string; desc: string; tempo?: number; patterns: StationPattern[] }
export type DeepLink = { label: string; anchor: string }
export type LessonMeta = {
  lesson: number
  figures: Record<string, LessonFigure>
  stations: Record<string, Station>
  links: { toPractice: DeepLink[]; toLearning: DeepLink[] }
  /** Reading path (CGTS-01H F09): `##` section ids that are optional excursions, and where Practice can begin. */
  path?: { optional?: string[]; practiceFrom: string }
}

const cache = new Map<number, LessonMeta>()
export function lessonMeta(n: number): LessonMeta {
  const hit = cache.get(n)
  if (hit) return hit
  const m = JSON.parse(readSource(lessonMetaFile(n))) as LessonMeta
  if (m.lesson !== n) throw new Error(`CGTS: ${lessonMetaFile(n)} declares lesson ${m.lesson}`)
  cache.set(n, m)
  return m
}

/** Resolve a lesson figure's Markdown source path to a served URL (fails the build for anything unexpected). */
export function lessonFigureSrc(n: number, src: string): string {
  const own = /^figures\/([a-z0-9-]+\.svg)$/.exec(src)
  if (own) return `/cgts/learning-${String(n).padStart(2, '0')}/${own[1]}`
  const m = mapHref(src)
  if (m.kind !== 'internal' || !m.href.startsWith('/cgts/')) throw new Error(`CGTS: lesson figure source not publishable: ${src}`)
  return m.href
}
