// The single ordered registry for the CGTS channel: routes, chapter composition (guide text + placed figures +
// syllabus excerpts), week paths and source-link mapping. Pages, navigation, the full manual and the tests all
// read from here.
import { FIGURE_BY_ID, PLACEMENTS, type Placement } from './figures'
import { parseBlocks, readSource, Slugger, splitGuide, type Block } from './source'

export const BASE = '/curriculum/classical-guitar-trance'
export const TRACK = `${BASE}/track-01`
export const PHASE = `${TRACK}/phase-01`
export const SPRINT = `${PHASE}/sprint-01`

export const CHANNEL_NAME = 'Classical Guitar Trance Studies'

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
  if (/^https?:\/\//.test(href)) return { kind: 'external', href }
  if (href.startsWith('#')) return { kind: 'internal', href }
  const [file, hash] = href.split('#')
  const base = file.split('/').pop()
  if (base === 'sprint-01-establish.md') return { kind: 'internal', href: `${SPRINT}/reference#${hash ?? 'syllabus'}` }
  if (base === 'sprint-01-teaching-guide.md') return { kind: 'internal', href: SPRINT }
  if (base === 'sprint-01-learning-manual.html') return { kind: 'internal', href: `${SPRINT}/read-all` }
  if (base === 'phase-01-foundations.md') return { kind: 'internal', href: PHASE }
  // Supplemental Sprint 01 SVGs (CGX-01..06) are bundled locally; other visual-library records stay private.
  if (/visual-library\/sprint-01-enrichment\/CGX-[^/]+\.svg$/.test(file)) return { kind: 'internal', href: `/cgts/sprint-01-enrichment/${base}` }
  if (/visual-library\//.test(file)) return { kind: 'private', note: 'CGTS visual-library record — not published on this site' }
  if (/research\/|master-research-plan\.md/.test(file)) {
    return { kind: 'private', note: 'CGTS research record — not published on this site' }
  }
  throw new Error(`CGTS: unmapped source link ${href}`)
}

// ---------------------------------------------------------------------------------------------------------------
// Week paths: rows come from the syllabus §9 and guide §8 tables (parsed, not retyped); links are curated here.
// ---------------------------------------------------------------------------------------------------------------
function tableRows(md: string): string[][] {
  return md.split('\n').filter(l => /^\|/.test(l)).slice(2).map(l => l.split('|').slice(1, -1).map(c => c.trim()))
}

export type WeekLink = { label: string; href: string }
export type WeekBlock = {
  when: 'early' | 'middle' | 'late'
  practice: string
  music: string
  reading: string
  result: string
  read: WeekLink[]
  play: WeekLink[]
}

const ch = (n: number, hash?: string) => `${SPRINT}/chapter-0${n}${hash ? `#${hash}` : ''}`
const ref = (hash: string) => `${SPRINT}/reference#${hash}`

const WEEK_LINKS: Record<string, { read: WeekLink[]; play: WeekLink[] }> = {
  '1 early': {
    read: [
      { label: 'Ch. 1 — Repetition is not a lack of musical development', href: ch(1, 'repetition-is-not-a-lack-of-musical-development') },
      { label: 'Ch. 2 — A key is not a chord', href: ch(2, 'a-key-is-not-a-chord') },
      { label: 'Ch. 2 — Bass notes are different relationships', href: ch(2, 'bass-notes-are-different-relationships-not-just-a-list') },
      { label: 'Ch. 4 — Pulse, subdivision and onset (attack, hold, rest)', href: ch(4, 'pulse-subdivision-and-onset') },
    ],
    play: [
      { label: 'Zone 1 map (syllabus §1)', href: ref('1-fretboard-territory-and-useful-relationships') },
      { label: 'B0 and B1 (syllabus §2)', href: ref('2-anchor--bass-family') },
      { label: 'M alone (syllabus §3)', href: ref('3-layer--the-upper-motif-and-its-answer') },
    ],
  },
  '1 middle': {
    read: [
      { label: 'Ch. 3 — What makes voices independent?', href: ch(3, 'what-makes-voices-independent') },
      { label: 'Ch. 4 — Additive grouping: why 3+3+2?', href: ch(4, 'additive-grouping--why-332') },
      { label: 'Ch. 5 — The two sides of clave', href: ch(5, 'the-two-sides') },
    ],
    play: [
      { label: 'Coordination steps (syllabus §7)', href: ref('7-guitar-technique--attached-to-the-music') },
      { label: 'Combined anchor + melody grid and TAB', href: ref('combined-anchor--melody-paper-checked-core') },
      { label: 'Clave orientations (syllabus §5)', href: ref('5-rhythm-code--source-and-practical-application') },
    ],
  },
  '1 late': {
    read: [
      { label: 'Ch. 3 — Why a motif is more useful than a scale exercise', href: ch(3, 'why-a-motif-is-more-useful-than-a-scale-exercise') },
      { label: 'Ch. 6 — Important notes rather than every note', href: ch(6, 'important-notes-rather-than-every-note') },
      { label: 'Ch. 2 — B0 and B1 (listen and try)', href: ch(2, 'bass-notes-are-different-relationships-not-just-a-list') },
    ],
    play: [
      { label: 'M and M-home (syllabus §3)', href: ref('3-layer--the-upper-motif-and-its-answer') },
      { label: 'Week 1 four-bar miniature (syllabus §8)', href: ref('week-1-four-bar-miniature') },
    ],
  },
  '2 early': {
    read: [
      { label: 'Ch. 4 — Additive grouping and rotations', href: ch(4, 'additive-grouping--why-332') },
      { label: 'Ch. 5 — The Rhythm Code is not the clave', href: ch(5, 'the-rhythm-code-is-not-the-clave') },
    ],
    play: [
      { label: 'R0–R3 (syllabus §4)', href: ref('4-transform--rhythm-derived-from-the-same-pitches') },
      { label: 'Stops and the accent experiment (syllabus §5)', href: ref('5-rhythm-code--source-and-practical-application') },
    ],
  },
  '2 middle': {
    read: [
      { label: 'Ch. 3 — Presence and the optional middle voice', href: ch(3, 'what-makes-voices-independent') },
      { label: 'Ch. 6 — Two simultaneous relationships', href: ch(6, 'two-simultaneous-relationships') },
      { label: 'Ch. 7 — How a journey differs from a repeating exercise', href: ch(7, 'how-a-journey-differs-from-a-repeating-exercise') },
    ],
    play: [
      { label: 'Optional B1 + M/R1 and the middle voice', href: ref('combined-anchor--melody-paper-checked-core') },
      { label: 'Emotional Map comparison (syllabus §6)', href: ref('6-emotional-map--hear-the-relationships') },
    ],
  },
  '2 late': {
    read: [
      { label: 'Ch. 7 — Bring the ideas together in music', href: ch(7) },
      { label: 'Ch. 8 — How to study the material over two weeks', href: ch(8) },
    ],
    play: [
      { label: 'Still Current — the 12-bar route (syllabus §8)', href: ref('week-2-12-bar-miniature--still-current-working-title') },
      { label: 'Readiness for Sprint 02 (syllabus §10)', href: ref('10-readiness-for-sprint-02') },
    ],
  },
}

export function weekBlocks(week: 1 | 2): WeekBlock[] {
  const syl = tableRows(syllabusExcerpt('## 9. Two-week syllabus'))
  const guide = tableRows(splitGuide().chapters[7].body)
  const whens = ['early', 'middle', 'late'] as const
  return whens.map((when, k) => {
    const s = syl.find(r => r[0] === `${week}, ${when}`)
    const g = guide.find(r => r[0] === `Week ${week} ${when}`)
    if (!s || !g) throw new Error(`CGTS week ${week} ${when}: source rows not found`)
    const links = WEEK_LINKS[`${week} ${when}`]
    return { when: whens[k], practice: s[1], music: s[2], reading: g[1], result: g[2], ...links }
  })
}

// ---------------------------------------------------------------------------------------------------------------
// Route inventory (18). Titles and descriptions double as page metadata.
// ---------------------------------------------------------------------------------------------------------------
export type RouteMeta = { path: string; title: string; description: string }

export function routes(): RouteMeta[] {
  return [
    { path: BASE, title: CHANNEL_NAME, description: 'Create music that can live inside a repeating pattern — and change without losing its identity. A textbook channel for the nylon-string guitar.' },
    { path: `${BASE}/how-to-study`, title: 'How to study', description: 'How to read, hear, try, compare and create with the CGTS textbook at a real guitar.' },
    { path: `${BASE}/journey`, title: 'The six-month journey', description: 'Track 01 roadmap: three phases, twelve sprints and four cumulative fretboard zones.' },
    { path: TRACK, title: 'Track 01 — Classical Guitar Trance', description: 'Six-month purpose, phases, zones and learning strands of Track 01.' },
    { path: PHASE, title: 'Phase 01 — Foundations', description: 'Eight weeks in Zones 1–2: depth before breadth, six learning strands and four sprints.' },
    { path: SPRINT, title: 'Sprint 01 — Establish the Musical World', description: 'Two weeks in Zone 1 and E natural minor: one bass family, one melodic seed, a four-bar miniature and the 12-bar Still Current.' },
    { path: `${SPRINT}/week-1`, title: 'Week 1 — Establish and layer', description: 'Suggested early, middle and late practice for Week 1, linked to the chapters and exact exercises.' },
    { path: `${SPRINT}/week-2`, title: 'Week 2 — Transform and internalize', description: 'Suggested early, middle and late practice for Week 2, leading to the 12-bar Still Current and a personal variation.' },
    ...chapters().map(c => ({ path: c.href, title: `Chapter ${c.n} — ${c.title}`, description: `Sprint 01 textbook chapter ${c.n}: ${c.title}` })),
    { path: `${SPRINT}/reference`, title: 'Sprint 01 reference and practice sheets', description: 'The exact Sprint 01 musical syllabus, practice sheets, glossary, figure index and source notes.' },
    { path: `${SPRINT}/read-all`, title: 'Sprint 01 — Complete learning manual', description: 'All eight Sprint 01 chapters with every deeper reading open, for continuous reading or printing.' },
  ]
}
