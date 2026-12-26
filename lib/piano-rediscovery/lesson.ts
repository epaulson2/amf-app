// Piano Rediscovery — Track 01, Sprint 01, Lesson 1 (PR-01-L01) "Making Music Without a Script".
// The canonical lesson text and score manifest are vendored byte-for-byte from AMF (exact commit in
// PROVENANCE.json) and parsed at build time. Nothing in the teaching text is rewritten: link targets are mapped
// (private AMF records become plain text marked as unpublished) and each "[Score …]" authoring placeholder is
// replaced by the engraved, playable score it names. No learner-identifying information is published.
import fs from 'fs'
import path from 'path'
import type { ScoreSource } from './score'

export const BASE = '/curriculum/piano-rediscovery'
export const PROGRAM = 'Piano Rediscovery'
export const TRACK_TITLE = 'Making Music Without a Script'
export const TRACK = `${BASE}/track-01`
export const SPRINT = `${TRACK}/sprint-01`
export const LEARN = `${SPRINT}/learn/lesson-01`
export const PRACTICE = `${SPRINT}/practice/lesson-01`
export const WORKBOOK = `${PRACTICE}/workbook`
export const LESSON_ID = 'PR-01-L01'
/** Static media generated from the same score source (docs/piano-rediscovery/tools/build_media.py). */
export const MEDIA_DIR = '/piano-rediscovery/pr-01-l01'
export const MEDIA = {
  pdf: `${MEDIA_DIR}/PR-01-L01-practice-workbook.pdf`,
  mp4: `${MEDIA_DIR}/PR-01-L01-video.mp4`,
  vtt: `${MEDIA_DIR}/PR-01-L01-video.en.vtt`,
  poster: `${MEDIA_DIR}/PR-01-L01-video-poster.png`,
  score: (id: string) => `${MEDIA_DIR}/scores/${id}.svg`,
}

const SRC_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), 'lib', 'piano-rediscovery', 'source')
const read = (f: string) => fs.readFileSync(path.join(/*turbopackIgnore: true*/ SRC_DIR, f), 'utf8')

export type Block =
  | { kind: 'md'; text: string }
  | { kind: 'heading'; id: string; text: string }
  | { kind: 'exercise'; id: string; text: string }
  | { kind: 'score'; id: string; placeholder: string }
export type Lesson = { title: string; byline: string; blocks: Block[]; scores: ScoreSource[] }

/** Stable anchors for the lesson's headings (source order). The build fails on any unknown heading. */
export const SECTION_IDS: Record<string, string> = {
  'The invitation': 'invitation',
  '1. Reading, interpreting and creating': 'reading-and-creating',
  '2. A musical home: pulse and ostinato': 'pulse-and-ostinato',
  '3. Three notes — many choices': 'three-notes',
  '4. Independence: one layer stays while another moves': 'independence',
  '5. Home → Explore → Return': 'home-explore-return',
  '6. A bridge to Beethoven: opening a musical world': 'bridge-to-beethoven',
  '7. Practice 1 — a small successful beginning': 'practice-1',
  'Source and transfer notes': 'sources',
}

/** Captions for the engraved scores. Wording follows lesson.md and the manifest's labels. */
export const SCORE_CAPTIONS: Record<string, string> = {
  E01: 'Bar 1 — Model A: a single low C on each quarter-note pulse. Bar 2 — Model B (optional): low C, upper C, G between them, upper C. The right hand rests.',
  E02: 'The same left-hand pattern in both bars; the right hand holds C (bar 1), then E (bar 2), each a whole note. If coordination is demanding, use the repeated low C instead.',
  E03: 'Home: C–E (bar 1). Variation: C–G (bar 2). Each two half notes over the unchanged left hand.',
  E04: 'Optional. Right hand: quarter rest, half note, quarter rest — E in bar 1, then G in bar 2. The left hand is unchanged.',
  E05: 'Home A → Explore B1 (example) → Return A → Explore B2 (example) → Return A. The left hand repeats the same four quarter notes in every bar; B1 and B2 are sample choices, and A stays as written.',
  REF01: 'Beethoven, Sonata Op. 27 No. 2, first movement (Adagio sostenuto), measure 1, from the first edition (Vienna: Gio. Cappi e Comp., 1802, plate 879, p. 2, system 1). Public domain. Observe and listen only; the demonstration uses a slow pace, not the original tempo.',
}

/** Buttons offered by each score's listening player: [label, first bar, end bar (exclusive)]. */
export const SCORE_PARTS: Record<string, [string, number, number][]> = {
  E01: [['Model A', 0, 1], ['Model B', 1, 2], ['both bars', 0, 2]],
  E02: [['Bar 1 · C', 0, 1], ['Bar 2 · E', 1, 2], ['both bars', 0, 2]],
  E03: [['Home C–E', 0, 1], ['Variation C–G', 1, 2], ['both bars', 0, 2]],
  E04: [['Entrance on E', 0, 1], ['Entrance on G', 1, 2], ['both bars', 0, 2]],
  E05: [['the whole loop', 0, 5]],
  REF01: [['measure 1', 0, 1]],
}

/** E05's bar roles as the learner reads them (Home → Explore → Return). */
export const E05_ROLES = ['Home A', 'Explore B1', 'Return A', 'Explore B2', 'Return A'] as const

/** Map source links to site-safe targets. Private AMF records are named but not linked. */
export function mapLink(href: string): { kind: 'external' | 'private'; href: string; note?: string } {
  if (/^https:\/\//.test(href)) return { kind: 'external', href }
  if (href.endsWith('moonlight-sonata-passage-map.md')) return { kind: 'private', href, note: 'an AMF planning record, not published on this site' }
  throw new Error(`Piano Rediscovery: unmapped link ${href}`)
}

let cache: Lesson | null = null
export function lesson(): Lesson {
  if (cache) return cache
  const manifest = JSON.parse(read('score-manifest.json')) as { lesson_id: string; scores: ScoreSource[] }
  if (manifest.lesson_id !== LESSON_ID) throw new Error('Piano Rediscovery: manifest lesson id mismatch')
  const ids = new Set(manifest.scores.map(s => s.id))
  for (const id of Object.keys(SCORE_CAPTIONS)) if (!ids.has(id)) throw new Error(`Piano Rediscovery: no score ${id}`)
  if (ids.size !== Object.keys(SCORE_CAPTIONS).length) throw new Error('Piano Rediscovery: uncaptioned score')

  const lines = read('lesson.md').replace(/\r\n/g, '\n').split('\n')
  const t = /^# (.+)$/.exec(lines[0])
  if (!t) throw new Error('Piano Rediscovery: lesson must start with its title')
  const byline = lines[1].trim()
  const blocks: Block[] = []
  let para: string[] = []
  const flush = () => {
    const text = para.join('\n').trim()
    if (text && text !== '---') blocks.push({ kind: 'md', text })
    para = []
  }
  const seen = new Set<string>()
  for (const raw of lines.slice(2)) {
    const line = raw.replace(/\s+$/, '')
    const h = /^#{2,3} (.+)$/.exec(line)
    const sc = /^\[Score (E0\d|REF01):(.*)\]$/.exec(line.trim())
    const ex = /^\*\*(E0\d) · /.exec(line)
    if (h) {
      flush()
      const id = SECTION_IDS[h[1]]
      if (!id) throw new Error(`Piano Rediscovery: unexpected heading "${h[1]}"`)
      seen.add(h[1]); blocks.push({ kind: 'heading', id, text: h[1].replace(/^\d+\. /, '') })
    } else if (sc) {
      flush()
      if (!ids.has(sc[1])) throw new Error(`Piano Rediscovery: placeholder for unknown score ${sc[1]}`)
      blocks.push({ kind: 'score', id: sc[1], placeholder: sc[2].trim() })
    } else if (ex) {
      // Each exercise statement is a one-line paragraph in the source; it gets its own anchor (#e01 …).
      flush(); blocks.push({ kind: 'exercise', id: ex[1].toLowerCase(), text: line })
    } else if (line.trim() === '' || line.trim() === '---') flush()
    else para.push(line)
  }
  flush()
  for (const k of Object.keys(SECTION_IDS)) if (!seen.has(k)) throw new Error(`Piano Rediscovery: missing section "${k}"`)
  const placed = blocks.filter(b => b.kind === 'score').map(b => (b as { id: string }).id)
  if ([...placed].sort().join() !== [...ids].sort().join()) throw new Error(`Piano Rediscovery: scores placed ${placed}`)
  cache = { title: t[1], byline, blocks, scores: manifest.scores }
  return cache
}

export const scoreById = (id: string) => lesson().scores.find(s => s.id === id)!

/** Workbook write-in staff for the learner's own ending: E03's left hand exactly, the right-hand staff left empty
 * (invisible spacer rests). Derived from the manifest; the unit tests check the left hand is unchanged. */
export function writeInAbc(): string {
  return scoreById('E03').abc.replace(/^\[V:RH\].*$/m, '[V:RH] x4 | x4 |]').replace(/^T:.*$/m, 'T:Write-in').replace(/^Q:.*\n/m, '')
}

/** Headings shown in the page's local contents. */
export const onPage = (blocks: Block[]) =>
  blocks.flatMap(b => (b.kind === 'heading' ? [{ id: b.id, label: b.text }] : []))

/** Blocks of one section (by heading id), without the heading. */
export function sectionBlocks(id: string): Block[] {
  const bs = lesson().blocks
  const i = bs.findIndex(b => b.kind === 'heading' && b.id === id)
  if (i < 0) throw new Error(`Piano Rediscovery: no section ${id}`)
  const j = bs.findIndex((b, k) => k > i && b.kind === 'heading')
  return bs.slice(i + 1, j < 0 ? undefined : j)
}

/** The honest 12-week Track 01 roadmap (AMF master plan v1.6 §6.1). Only Lesson 1 is published. */
export const ROADMAP = [
  { sprint: 'S01', weeks: 'Weeks 1–2', title: 'Making an atmosphere', focus: 'A steady accompaniment, a small choice above it, and the opening of the Moonlight Sonata as a place of return.' },
  { sprint: 'S02', weeks: 'Weeks 3–4', title: 'Let the melody speak', focus: 'A recognizable phrase becomes an answer, a variation or a new idea.' },
  { sprint: 'S03', weeks: 'Weeks 5–6', title: 'Same melody, new harmony', focus: 'What changes when the melody stays and the harmonic support moves.' },
  { sprint: 'S04', weeks: 'Weeks 7–8', title: 'Tension, space and return', focus: 'A stable anchor supports a creative departure and an intentional arrival.' },
  { sprint: 'S05', weeks: 'Weeks 9–10', title: 'Make the joins musical', focus: 'Depart and return while the music feels continuous.' },
  { sprint: 'S06', weeks: 'Weeks 11–12', title: 'Play the whole musical journey', focus: 'The complete agreed movement with choices that feel like your own.' },
] as const

export function routes(): { path: string; title: string; description: string }[] {
  return [
    { path: BASE, title: `${PROGRAM} · Track 01`, description: 'A self-paced piano track for musicians who read music and want to make musical choices: a steady pulse, one small choice, and a way back home. Lesson 1 is available; later lessons are planned.' },
    { path: LEARN, title: `Lesson 1 · ${TRACK_TITLE}`, description: 'Lesson 1 textbook: reading and creating, pulse and ostinato, three chord tones, independence, Home → Explore → Return, and a bridge to Beethoven, with playable scores and a short video.' },
    { path: PRACTICE, title: 'Practice 1 · a small successful beginning', description: 'Practice 1 for Lesson 1: the five exercises with playable scores, choice prompts and the printable two-page workbook.' },
    { path: WORKBOOK, title: 'Practice 1 workbook (print view)', description: 'Print view of the two-page Practice 1 workbook for Lesson 1, US Letter, spiral-ready margins.' },
  ]
}
