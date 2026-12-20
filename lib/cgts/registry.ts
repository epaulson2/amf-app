// The single ordered registry for the CGTS channel: routes, the daily lessons (primary path), topic-reference
// chapter composition (guide text + placed figures + syllabus excerpts) and source-link mapping. Pages, navigation, the full manual and the tests all
// read from here.
import { FIGURE_BY_ID, PLACEMENTS, type Placement } from './figures'
import { parseBlocks, readSource, Slugger, splitDaily, splitGuide, vendoredLessons, type Block } from './source'

export const BASE = '/curriculum/classical-guitar-trance'
export const TRACK = `${BASE}/track-01`
export const PHASE = `${TRACK}/phase-01`
export const SPRINT = `${PHASE}/sprint-01`

export const CHANNEL_NAME = 'Classical Guitar Trance Studies'

// Independent Learning (textbook) and Practice (workbook) streams. Lesson N = the existing Day N session.
export const LEARN = `${SPRINT}/learn`
export const PRACTICE = `${SPRINT}/practice`
const two = (n: number) => String(n).padStart(2, '0')
export const learnHref = (n: number) => `${LEARN}/lesson-${two(n)}`
export const practiceHref = (n: number) => `${PRACTICE}/lesson-${two(n)}`
/** Learning lessons with an authored, published textbook page = those whose source is vendored. Any others are
 * shown honestly as not yet published (no empty pages). */
export const publishedLearning = () => vendoredLessons()
export const isLearningPublished = (n: number) => vendoredLessons().includes(n)
/** Plain-language publication status of the Learning stream, e.g. "Lessons 1–4 are published; Lessons 5–14 are not yet published." */
export function learningStatus(): { all: boolean; text: string } {
  const pub = vendoredLessons(), total = splitDaily().days.length
  const missing = Array.from({ length: total }, (_, i) => i + 1).filter(n => !pub.includes(n))
  const span = (xs: number[]) => (xs.length === 1 ? `Lesson ${xs[0]}` : `Lessons ${xs[0]}–${xs[xs.length - 1]}`)
  if (!missing.length) return { all: true, text: `All ${total} Learning lessons are published.` }
  return { all: false, text: `${span(pub)} ${pub.length === 1 ? 'is' : 'are'} published; ${missing.length === 1 ? `Lesson ${missing[0]} is` : `${missing.length} later lessons are`} not yet published.` }
}

// ---------------------------------------------------------------------------------------------------------------
// Chapters
// ---------------------------------------------------------------------------------------------------------------
export type ChapterMeta = { n: number; slug: string; title: string; heading: string; href: string }

export function chapters(): ChapterMeta[] {
  return splitGuide().chapters.map(c => ({ n: c.n, slug: c.slug, title: c.title, heading: c.heading, href: `${SPRINT}/${c.slug}` }))
}

export function chapterBySlug(slug: string): ChapterMeta | undefined {
  return chapters().find(c => c.slug === slug)
}

/** Extract a syllabus section from `heading` (line prefix) to the next heading of the same or higher level. */
export function syllabusExcerpt(heading: string, until?: string): string {
  const lines = readSource('sprint-01-establish.md').split('\n')
  const start = lines.findIndex(l => l.startsWith(heading))
  if (start < 0) throw new Error(`CGTS syllabus excerpt "${heading}" not found`)
  const level = /^(#+)/.exec(heading)![1].length
  let end = lines.findIndex((l, i) => {
    if (i <= start) return false
    if (until && l.startsWith(until)) return true
    const m = /^(#+) /.exec(l)
    return !!m && m[1].length <= level
  })
  if (end < 0) end = lines.length
  return lines.slice(start, end).join('\n')
}

function placementBlock(p: Placement, slugger: Slugger, prefix: string): Block {
  if ('figure' in p) {
    if (!FIGURE_BY_ID.has(p.figure)) throw new Error(`CGTS: unknown figure ${p.figure}`)
    return { kind: 'figure', figure: p.figure }
  }
  if ('pointer' in p) return { kind: 'pointer', figure: p.pointer, text: p.text }
  const sub = new Slugger(`${prefix}syl-`)
  return { kind: 'excerpt', label: p.excerpt.label, id: slugger.make(`exercise ${p.excerpt.label}`), blocks: parseBlocks(syllabusExcerpt(p.excerpt.heading, p.excerpt.until), sub) }
}

/** Insert every placement after the paragraph containing its anchor (searching core text and readings). */
function insertPlacements(blocks: Block[], placements: Placement[], slugger: Slugger, prefix: string): Block[] {
  const groups = new Map<string, Placement[]>()
  for (const p of placements) groups.set(p.after, [...(groups.get(p.after) ?? []), p])
  let out = blocks
  for (const [anchor, ps] of groups) {
    let found = false
    const visit = (list: Block[]): Block[] => {
      const res: Block[] = []
      for (const b of list) {
        if (!found && b.kind === 'md' && b.text.includes(anchor)) {
          found = true
          const at = b.text.indexOf(anchor)
          const para = b.text.indexOf('\n\n', at)
          const before = para < 0 ? b.text : b.text.slice(0, para)
          const after = para < 0 ? '' : b.text.slice(para).trim()
          res.push({ kind: 'md', text: before }, ...ps.map(p => placementBlock(p, slugger, prefix)))
          if (after) res.push({ kind: 'md', text: after })
          continue
        }
        if (b.kind === 'details') { res.push({ ...b, blocks: visit(b.blocks) }); continue }
        res.push(b)
      }
      return res
    }
    out = visit(out)
    if (!found) throw new Error(`CGTS placement anchor not found: "${anchor.slice(0, 60)}"`)
  }
  return out
}

/** Chapter content as blocks. `prefix` namespaces ids when several chapters share one page (the full manual). */
export function chapterBlocks(slug: string, prefix = ''): Block[] {
  const ch = splitGuide().chapters.find(c => c.slug === slug)
  if (!ch) throw new Error(`CGTS: unknown chapter ${slug}`)
  const slugger = new Slugger(prefix)
  return insertPlacements(parseBlocks(ch.body, slugger), PLACEMENTS[slug] ?? [], slugger, prefix)
}

// ---------------------------------------------------------------------------------------------------------------
// Source-link mapping: upstream relative links → site routes; private research records → plain citation text.
// ---------------------------------------------------------------------------------------------------------------
export type MappedLink = { kind: 'internal' | 'external'; href: string } | { kind: 'private'; note: string }

export function mapHref(href: string): MappedLink {
  // Private records: the founder's Drive folders and the private AMF/amf-app repositories are cited, never linked.
  if (/^https:\/\/(drive\.google\.com|docs\.google\.com)\//.test(href)) return { kind: 'private', note: 'founder-supplied course material — not published on this site' }
  if (/^https:\/\/github\.com\/epaulson2\//.test(href)) return { kind: 'private', note: 'AMF project record — not published on this site' }
  if (/^https?:\/\//.test(href)) return { kind: 'external', href }
  if (href.startsWith('#')) return { kind: 'internal', href }
  const [file, hash] = href.split('#')
  const base = file.split('/').pop()
  if (base === 'sprint-01-establish.md') return { kind: 'internal', href: `${SPRINT}/reference#${hash ?? 'syllabus'}` }
  if (base === 'sprint-01-teaching-guide.md') return { kind: 'internal', href: SPRINT }
  if (base === 'sprint-01-learning-manual.html') return { kind: 'internal', href: `${SPRINT}/read-all` }
  if (base === 'phase-01-foundations.md') return { kind: 'internal', href: PHASE }
  // Another Learning lesson (canonical sibling directory day-NN-textbook/lesson.md).
  const lt = /(?:^|\/)day-(\d\d)-textbook\/lesson\.md$/.exec(file)
  if (lt) return { kind: 'internal', href: `${learnHref(Number(lt[1]))}${hash ? `#${hash}` : ''}` }
  if (base === 'sprint-01-overviews.md') return { kind: 'internal', href: SPRINT }
  if (base === 'sprint-01-daily-lessons.md') {
    const d = /^day-(\d\d)--/.exec(hash ?? '')
    return { kind: 'internal', href: d ? practiceHref(Number(d[1])) : SPRINT }
  }
  if (base === 'sprint-01-sequencing-audit.md') return { kind: 'private', note: 'CGTS sequencing audit — not published on this site' }
  // Supplemental Sprint 01 SVGs (CGX-01..06) are bundled locally; other visual-library records stay private.
  if (/visual-library\/sprint-01-enrichment\/CGX-[^/]+\.svg$/.test(file)) return { kind: 'internal', href: `/cgts/sprint-01-enrichment/${base}` }
  // Sprint 01 rhythm-notation illustrations (CGN-01..06) are core lesson images, bundled locally.
  if (/visual-library\/sprint-01-notation\/CGN-\d\d\.svg$/.test(file)) return { kind: 'internal', href: `/cgts/sprint-01-notation/${base}` }
  if (/visual-library\//.test(file)) return { kind: 'private', note: 'CGTS visual-library record — not published on this site' }
  if (/framework\//.test(file)) return { kind: 'private', note: 'CGTS framework record — not published on this site' }
  if (base === 'sprint-01-rhythm-companion.md' || base === 'sprint-01-creative-excursions.md') {
    return { kind: 'private', note: 'CGTS optional companion — not published on this site' }
  }
  if (/research\/|master-research-plan\.md/.test(file)) {
    return { kind: 'private', note: 'CGTS research record — not published on this site' }
  }
  throw new Error(`CGTS: unmapped source link ${href}`)
}

// ---------------------------------------------------------------------------------------------------------------
// Daily lessons (primary learning path): metadata, blocks and the chapter → day relation, all from the daily source.
// ---------------------------------------------------------------------------------------------------------------
export type DayMeta = { n: number; slug: string; title: string; week: 1 | 2; objective: string; recall: string; href: string; legacy: string; readings: number }

export function days(): DayMeta[] {
  return splitDaily().days.map(d => {
    let readings = 0
    walkBlocks(parseBlocks(d.body, new Slugger('')), b => { if (b.kind === 'details') readings++ })
    // href = the canonical Practice page; the former /day-NN address stays as a compatibility alias (`legacy`).
    return { n: d.n, slug: d.slug, title: d.title, week: d.week, objective: d.objective, recall: d.recall, href: practiceHref(d.n), legacy: `${SPRINT}/${d.slug}`, readings }
  })
}

export function dayBySlug(slug: string): DayMeta | undefined {
  return days().find(d => d.slug === slug)
}

/** A day's lesson blocks, without the objective/prerequisite lines (rendered in the lesson header). */
export function dayBlocks(slug: string, prefix = ''): Block[] {
  const d = splitDaily().days.find(x => x.slug === slug)
  if (!d) throw new Error(`CGTS: unknown day ${slug}`)
  const body = d.body.split('\n').filter(l => !/^\*\*(Week [12] · Objective|Recall \/ prerequisites):\*\* /.test(l)).join('\n')
  return parseBlocks(body, new Slugger(prefix))
}

function walkBlocks(blocks: Block[], fn: (b: Block) => void) {
  for (const b of blocks) { fn(b); if (b.kind === 'details' || b.kind === 'excerpt') walkBlocks(b.blocks, fn) }
}

/**
 * Days that teach each topic chapter's core material — restated from the private sequencing audit's "Coverage of
 * former core textbook sections" table (the audit itself is not published). Chapter 8 (how to study) runs through
 * every day; Days 8 and 14 deepen it. Tests check this includes every day that received one of the chapter's readings.
 */
const CHAPTER_COVERAGE: Record<string, number[]> = {
  'chapter-01': [1, 4, 7, 12], 'chapter-02': [1, 2, 3, 10, 11], 'chapter-03': [2, 3, 4, 8, 11, 12], 'chapter-04': [1, 2, 5, 8, 9],
  'chapter-05': [5, 6, 9], 'chapter-06': [2, 3, 4, 11], 'chapter-07': [3, 7, 8, 10, 11, 12, 13, 14], 'chapter-08': [8, 14],
}

export function chapterDays(): Record<string, DayMeta[]> {
  const ds = days()
  return Object.fromEntries(Object.entries(CHAPTER_COVERAGE).map(([k, ns]) => [k, ns.map(n => ds[n - 1])]))
}

/** Days on which each topic chapter's original deeper readings now appear (derived from the sources). */
export function chapterReadingDays(): Record<string, DayMeta[]> {
  const ds = days()
  const daySummaries = splitDaily().days.map(d => {
    const s: string[] = []
    walkBlocks(parseBlocks(d.body, new Slugger('')), b => { if (b.kind === 'details') s.push(b.summary) })
    return s
  })
  const out: Record<string, DayMeta[]> = {}
  for (const c of splitGuide().chapters) {
    const summaries: string[] = []
    walkBlocks(parseBlocks(c.body, new Slugger('')), b => { if (b.kind === 'details') summaries.push(b.summary) })
    const hit = ds.filter((_, k) => daySummaries[k].some(x => summaries.includes(x)))
    out[c.slug] = hit
  }
  return out
}

export function weekDays(week: 1 | 2): DayMeta[] {
  return days().filter(d => d.week === week)
}

// ---------------------------------------------------------------------------------------------------------------
// Route inventory (32 = 18 original + 14 daily lessons). Titles and descriptions double as page metadata.
// ---------------------------------------------------------------------------------------------------------------
export type RouteMeta = { path: string; title: string; description: string }

export function routes(): RouteMeta[] {
  return [
    { path: BASE, title: CHANNEL_NAME, description: 'Create music that can live inside a repeating pattern — and change without losing its identity. Illustrated daily lessons for the nylon-string guitar.' },
    { path: `${BASE}/how-to-study`, title: 'How to study', description: 'How to follow the CGTS daily lessons at a real guitar: hear, try, compare and create.' },
    { path: `${BASE}/journey`, title: 'The six-month journey', description: 'Track 01 roadmap: three phases, twelve sprints and four cumulative fretboard zones.' },
    { path: TRACK, title: 'Track 01 — Classical Guitar Trance', description: 'Six-month purpose, phases, zones and learning strands of Track 01.' },
    { path: PHASE, title: 'Phase 01 — Foundations', description: 'Eight weeks in Zones 1–2: depth before breadth, six learning strands and four sprints.' },
    { path: SPRINT, title: 'Sprint 01 — Establish the Musical World', description: 'Fourteen integrated daily lessons in Zone 1 and E natural minor: one bass family, one melodic seed, a four-bar piece and the 12-bar Still Current.' },
    { path: `${SPRINT}/week-1`, title: 'Week 1 — Establish and layer', description: 'Days 1–7 of Sprint 01: the anchor, the melody, two voices, an answering ending, Ground and Air, son clave and the first four-bar piece.' },
    { path: `${SPRINT}/week-2`, title: 'Week 2 — Transform and internalize', description: 'Days 8–14 of Sprint 01: transform the groove, the Rhythm Code, a moving bass, harmonic context and the 12-bar Still Current.' },
    ...days().map(d => ({ path: d.legacy, title: `Practice · Lesson ${d.n} — ${d.title} (former Day ${d.n} address)`, description: d.objective })),
    { path: LEARN, title: 'Learning — Sprint 01 textbook', description: 'The Learning stream of Sprint 01: textbook lessons that explain the ideas, sources, worked examples and listening behind each Practice session.' },
    ...publishedLearning().map(n => ({ path: learnHref(n), title: `Learning · Lesson ${n} — ${days()[n - 1].title}`, description: `Textbook lesson ${n}: the concepts, sources, worked examples and listening behind Practice ${n}.` })),
    { path: `${LEARN}/read-all`, title: 'Learning — all published textbook lessons on one page', description: 'Every published Sprint 01 Learning lesson in order, with every check and expansion open, for continuous reading or printing.' },
    { path: PRACTICE, title: 'Practice — Sprint 01 workbook', description: 'The Practice stream of Sprint 01: all fourteen practice sessions with exact music, exercises and creative reflection.' },
    { path: `${PRACTICE}/read-all`, title: 'Practice — all fourteen sessions on one page', description: 'Sprint and week orientation, the fourteen Sprint 01 practice sessions and both week reviews, every optional reading open.' },
    ...days().map(d => ({ path: practiceHref(d.n), title: `Practice · Lesson ${d.n} — ${d.title}`, description: d.objective })),
    ...chapters().map(c => ({ path: c.href, title: `Topic reference ${c.n} — ${c.title}`, description: `Sprint 01 topic reference, chapter ${c.n}: ${c.title}. Optional lookup; the course is taught in the daily lessons.` })),
    { path: `${SPRINT}/reference`, title: 'Sprint 01 reference and practice sheets', description: 'The exact Sprint 01 musical syllabus, practice sheets, glossary, figure index and source notes.' },
    { path: `${SPRINT}/read-all`, title: 'Sprint 01 — Complete learning manual', description: 'Sprint and week orientation, Learning · Lesson 1, all fourteen Practice sessions and both week reviews, every deeper reading open, for continuous reading or printing.' },
  ]
}
