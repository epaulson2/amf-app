// Learning (textbook) stream registry. Lesson numbers equal the existing daily session numbers (Day N = Lesson N),
// so Learning · Lesson N and Practice · Lesson N always describe the same musical session. Only Lesson 1 has an
// authored textbook (AMF day-01-textbook/lesson.md); later Learning lessons are reported as not yet published.
//
// Figure captions and listening-station wording are the author's own presentation data from the canonical review
// export (AMF day-01-textbook/render.py at c639d0f); the full descriptive alt text comes from lesson.md itself.
import { mapHref } from './registry'
export { LEARN, PRACTICE, learnHref, practiceHref, PUBLISHED_LEARNING, isLearningPublished } from './registry'

export type LessonFigure = { title: string; caption: string; file?: string; width: number; height: number }

/** Lesson 1 figures by Pandoc id. `file` = bundled original under /cgts/learning-01/; CGN-01 is the existing asset. */
export const LESSON1_FIGURES: Record<string, LessonFigure> = {
  'fig-anchor': { title: 'Repetition and change', file: 'anchor.svg', width: 720, height: 246, caption: 'Four bars. The third becomes quieter, but the pitch and attack positions remain the same.' },
  'fig-hierarchy': { title: 'Metric hierarchy in four-four', file: 'hierarchy.svg', width: 720, height: 312, caption: 'Metric hierarchy: one bar, two groups, four beats, eight subdivisions.' },
  'fig-attack': { title: 'Attack, hold and rest', file: 'attack-hold-rest.svg', width: 720, height: 300, caption: 'The same grid can carry a hold, a reattack, or silence.' },
  'fig-lap': { title: 'The CGTS simplified Lap Map', file: 'lap.svg', width: 720, height: 362, caption: 'Learner’s perspective. Our simplified 4/4 map, not the original source diagram.' },
  'fig-spoken': { title: 'Speak the grid; play the beats', file: 'spoken.svg', width: 720, height: 267, caption: 'Eight spoken units; four guitar attacks. Keep both in the same meter.' },
  'fig-values': { title: 'Quarter and eighth notes', file: 'note-values.svg', width: 720, height: 244, caption: 'A quarter and two eighths occupy the same total duration.' },
  'fig-reading': { title: 'Read the pulse and the subdivision (CGN-01)', width: 720, height: 470, caption: 'The existing workbook’s rhythm-only staff. Attempt the fresh bar before checking its answer.' },
  'fig-cells': { title: 'Four original A/B families', file: 'cells.svg', width: 720, height: 384, caption: 'An original generated family: the length is constant, the action within each beat varies.' },
  'fig-fretboard': { title: 'Open low E fretboard locator', file: 'fretboard.svg', width: 720, height: 373, caption: 'Open low E is today’s sole required guitar location. Green marks the bass location, not a chord-interval label.' },
  'fig-b0': { title: 'B0 rhythm and sound', file: 'b0.svg', width: 720, height: 296, caption: 'One B0 bar: exact rhythm, sounding pitch and right-hand finger.' },
  'fig-journey': { title: 'Anchor, transform, return', file: 'journey.svg', width: 720, height: 294, caption: 'A possible four-bar musical arc. No new notes or attack locations.' },
}

/** Resolve a lesson figure's Markdown source path to a served URL (fails the build for anything unexpected). */
export function lessonFigureSrc(src: string): string {
  const own = /^figures\/([a-z0-9-]+\.svg)$/.exec(src)
  if (own) return `/cgts/learning-01/${own[1]}`
  const m = mapHref(src)
  if (m.kind !== 'internal' || !m.href.startsWith('/cgts/')) throw new Error(`CGTS: lesson figure source not publishable: ${src}`)
  return m.href
}

/** Listening stations (synthesized demonstrations at 60 quarter beats per minute). Events: [beat, level]. */
export type Station = { title: string; desc: string; patterns: { key: string; label: string }[] }
export const STATIONS: Record<string, Station> = {
  anchor: { title: 'Hear the relationship', desc: 'Compare two 4-bar versions at the same pitch, tempo and attack locations.', patterns: [{ key: 'anchor-steady', label: 'Unchanged: 4 bars' }, { key: 'anchor-change', label: 'Quieter third bar' }] },
  reading: { title: 'Hear the notation', desc: 'Read first, then compare. A high click marks the steady quarter pulse; a lower tone makes the written attacks audible.', patterns: [{ key: 'reading-q', label: 'Four quarters' }, { key: 'reading-e', label: 'Eight eighths' }, { key: 'reading-m', label: 'Fresh mixed bar' }] },
  b0: { title: 'Hear B0', desc: 'One four-beat bar of E2 attacks. Let each sound decay to the next attack.', patterns: [{ key: 'b0', label: 'B0: E2 × 4' }] },
}

/**
 * Same-lesson deep links. Learning → Practice: the practice sections where each part of the textbook is applied.
 * Practice → Learning: the textbook sections that explain what the practice uses. Ids are checked by the tests.
 */
export const LESSON1_LINKS = {
  toPractice: [
    { label: 'Practice 1 · Learn (the session’s own short explanation)', anchor: 'learn--repetition-gives-change-a-meaning' },
    { label: 'Practice 1 · Hear and explore', anchor: 'hear-and-explore' },
    { label: 'Practice 1 · At the guitar (B0)', anchor: 'at-the-guitar' },
    { label: 'Practice 1 · Create and reflect', anchor: 'create-and-reflect' },
  ],
  toLearning: [
    { label: 'Repetition and the anchor', anchor: 'anchor' },
    { label: 'Pulse, meter and subdivision', anchor: 'time' },
    { label: 'Ploger’s Lap Map', anchor: 'lap-map' },
    { label: 'Spoken rhythm: ta, ta ka', anchor: 'spoken' },
    { label: 'Reading quarters and eighths (CGN-01)', anchor: 'notation' },
    { label: 'Open E2, the thumb and B0', anchor: 'guitar' },
    { label: 'ALTER: anchor, transform, return', anchor: 'alter' },
  ],
}
