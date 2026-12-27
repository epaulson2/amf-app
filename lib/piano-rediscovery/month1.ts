// Piano Rediscovery — Track 01, Month 1 (Program Introduction, Program Overview, Chapters 1–2, Lessons 1–4).
// The canonical texts and score manifests are vendored byte-for-byte from AMF (exact commit in
// PROVENANCE-month1.json) and parsed at build time. Nothing in the teaching text is summarised or rewritten: headings
// get stable anchors, "[Score …]" authoring placeholders become the engraved, playable score they name, and source
// links are mapped to site routes. A link to something that is not published (later sprints, the repertoire lane,
// private planning records, raw JSON) is shown as plain text with a note, never as a broken route. The build fails
// on any unknown link, placeholder or duplicate anchor.
import fs from 'fs'
import path from 'path'

export const BASE = '/curriculum/piano-rediscovery'
export const PROGRAM = 'Piano Rediscovery'
export const TRACK = `${BASE}/track-01`
export const TRACK_LONG = 'Piano Rediscovery · Track 01 — From reading music to making music'

export const LESSONS = [
  { n: 1, sprint: 1, id: 'PR-01-L01', dir: 'sprint-01/lesson-01' },
  { n: 2, sprint: 1, id: 'PR-01-L02', dir: 'sprint-01/lesson-02' },
  { n: 3, sprint: 2, id: 'PR-01-L03', dir: 'sprint-02/lesson-03' },
  { n: 4, sprint: 2, id: 'PR-01-L04', dir: 'sprint-02/lesson-04' },
] as const
export type LessonNo = 1 | 2 | 3 | 4

export const R = {
  hub: BASE,
  intro: `${TRACK}/introduction`,
  overview: `${TRACK}/overview`,
  chapter: (s: 1 | 2) => `${TRACK}/sprint-0${s}`,
  learn: (n: LessonNo) => `${TRACK}/sprint-0${LESSONS[n - 1].sprint}/learn/lesson-0${n}`,
  practice: (n: LessonNo) => `${TRACK}/sprint-0${LESSONS[n - 1].sprint}/practice/lesson-0${n}`,
  workbook1: `${TRACK}/sprint-01/practice/lesson-01/workbook`,
}

const SRC = path.join(/*turbopackIgnore: true*/ process.cwd(), 'lib', 'piano-rediscovery', 'source', 'track-01')
export const readSource = (f: string) => fs.readFileSync(path.join(/*turbopackIgnore: true*/ SRC, f), 'utf8').replace(/\r\n/g, '\n')

// ---------------------------------------------------------------------------------------------------------------
// Markdown documents → blocks
export type Block =
  | { kind: 'md'; text: string }
  | { kind: 'heading'; level: 2 | 3 | 4; id: string; text: string }
  | { kind: 'exercise'; id: string; text: string }
  | { kind: 'score'; lesson: LessonNo; id: string; placeholder: string }
  | { kind: 'footer'; text: string }
export type Doc = { file: string; title: string; subtitle?: string; blocks: Block[] }

export const slug = (t: string) =>
  t.toLowerCase().replace(/[→—–·:,.'’"“”?!()&/]/g, ' ').replace(/♯/g, 'sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Parse one vendored document. `lesson` is the lesson whose scores a "[Score Exx …]" placeholder names (Learn and
 * Practice pages); chapters and the program documents have none. `demote` lowers heading levels (a sprint overview
 * shown inside its chapter page). */
export function parseDoc(file: string, opts: { lesson?: LessonNo; demote?: number; idPrefix?: string } = {}): Doc {
  const lines = readSource(file).split('\n')
  const t = /^# (.+)$/.exec(lines[0])
  if (!t) throw new Error(`Piano Rediscovery: ${file} must start with a title`)
  const blocks: Block[] = []
  let para: string[] = []
  const flush = () => {
    const text = para.join('\n').trim()
    if (text && text !== '---') blocks.push({ kind: 'md', text })
    para = []
  }
  const ids = new Set<string>()
  const anchor = (raw: string) => {
    const id = (opts.idPrefix ?? '') + slug(raw)
    if (!id || ids.has(id)) throw new Error(`Piano Rediscovery: duplicate or empty anchor "${id}" in ${file}`)
    ids.add(id); return id
  }
  let subtitle: string | undefined
  for (const [i, raw] of lines.slice(1).entries()) {
    const line = raw.replace(/\s+$/, '')
    const h = /^(#{2,3}) (.+)$/.exec(line)
    const sc = /^\[Score (E\d\d|REF\d\d)(?: again)?:(.*)\]$/.exec(line.trim())
    const ex = /^\*\*(E\d\d|REF\d\d) · /.exec(line)
    const foot = /^\*Footer:\* (.+)$/.exec(line.trim())
    if (h && i === 0 && h[1] === '##') { subtitle = h[2]; continue } // a chapter's subtitle line
    if (h) {
      flush()
      const level = Math.min(4, h[1].length + (opts.demote ?? 0)) as 2 | 3 | 4
      blocks.push({ kind: 'heading', level, id: anchor(h[2]), text: h[2] })
    } else if (sc) {
      flush()
      if (!opts.lesson) throw new Error(`Piano Rediscovery: score placeholder in ${file}, which has no lesson`)
      blocks.push({ kind: 'score', lesson: opts.lesson, id: sc[1], placeholder: sc[2].trim() })
    } else if (ex && opts.lesson) {
      flush(); blocks.push({ kind: 'exercise', id: anchor(ex[1]), text: line })
    } else if (foot) {
      flush(); blocks.push({ kind: 'footer', text: foot[1] })
    } else if (line.trim() === '' || line.trim() === '---') flush()
    else para.push(line)
  }
  flush()
  return { file, title: t[1], subtitle, blocks }
}

/** Split blocks at each level-2 heading: [preamble, ...sections]. */
export function sections(blocks: Block[]): { head?: Extract<Block, { kind: 'heading' }>; blocks: Block[] }[] {
  const out: { head?: Extract<Block, { kind: 'heading' }>; blocks: Block[] }[] = [{ blocks: [] }]
  for (const b of blocks) {
    if (b.kind === 'heading' && b.level === 2) out.push({ head: b, blocks: [] })
    else out[out.length - 1].blocks.push(b)
  }
  return out
}

// ---------------------------------------------------------------------------------------------------------------
// Link mapping. `from` is the source file the link appears in (relative to track-01/).
export type Target = { kind: 'route'; href: string } | { kind: 'external'; href: string } | { kind: 'text'; note: string }

export function mapLink(href: string, from: string, linkText = ''): Target {
  if (/^https:\/\//.test(href)) return { kind: 'external', href }
  const dir = path.posix.dirname(from)
  const [rel, hash] = href.split('#')
  const p = path.posix.normalize(path.posix.join(dir, rel))
  const lessonOf = (d: string) => LESSONS.find(l => l.dir === d)
  // Scores: never link raw JSON. "Lesson 3 E01" → that score on its Learn page; a bare "score-manifest.json"
  // (a print-layout note on a Practice page) → the canonical scores of that lesson, as text.
  const sm = /^(sprint-0[1-2]\/lesson-0[1-4])\/score-manifest\.json$/.exec(p)
  if (sm) {
    const l = lessonOf(sm[1])!
    const e = /\b(E\d\d|REF\d\d)\b/.exec(linkText)
    if (!e) return { kind: 'text', note: '' }
    return { kind: 'route', href: `${R.learn(l.n as LessonNo)}#score-${e[1].toLowerCase()}` }
  }
  const lm = /^(sprint-0[1-6]\/lesson-\d\d)\/(lesson|practice)\.md$/.exec(p)
  if (lm) {
    const l = lessonOf(lm[1])
    if (!l) return { kind: 'text', note: 'forthcoming: not yet published' }
    return { kind: 'route', href: lm[2] === 'lesson' ? R.learn(l.n as LessonNo) : R.practice(l.n as LessonNo) }
  }
  const om = /^sprint-0([1-6])\/(overview|CHAPTER)\.md$/.exec(p)
  if (om) {
    const s = Number(om[1])
    if (s > 2) return { kind: 'text', note: 'forthcoming: not yet published' }
    return { kind: 'route', href: R.chapter(s as 1 | 2) + (om[2] === 'overview' ? '#review' : '') }
  }
  if (p === 'PROGRAM-INTRODUCTION.md') return { kind: 'route', href: R.intro }
  if (p === 'PROGRAM-OVERVIEW.md') return { kind: 'route', href: R.overview }
  if (p === 'REPERTOIRE-LANE.md') return { kind: 'text', note: 'the repertoire lane is forthcoming; use your own edition meanwhile' }
  if (p === 'README.md' && hash === 'print-and-accessibility-contract') return { kind: 'text', note: '' }
  if (p === 'sources/cappi-1802-transcription.json') return { kind: 'text', note: 'an AMF source record, not published on this site' }
  if (p === '../moonlight-sonata-passage-map.md') return { kind: 'text', note: 'an AMF planning record, not published on this site' }
  throw new Error(`Piano Rediscovery: unmapped link ${href} in ${from}`)
}

// ---------------------------------------------------------------------------------------------------------------
// Documents
export const intro = () => parseDoc('PROGRAM-INTRODUCTION.md')
export const overviewDoc = () => parseDoc('PROGRAM-OVERVIEW.md')
export const chapterDoc = (s: 1 | 2) => parseDoc(`sprint-0${s}/CHAPTER.md`)
export const sprintReview = (s: 1 | 2) => parseDoc(`sprint-0${s}/overview.md`, { demote: 1, idPrefix: 'review-' })
export const lessonDoc = (n: LessonNo) => parseDoc(`${LESSONS[n - 1].dir}/lesson.md`, { lesson: n, idPrefix: 'l-' })
export const practiceDoc = (n: LessonNo) => parseDoc(`${LESSONS[n - 1].dir}/practice.md`, { lesson: n })

/** The chapter's "Learning N" section (its ### subsections included), for the Learning N page. */
export function chapterLearning(n: LessonNo) {
  const s = LESSONS[n - 1].sprint as 1 | 2
  const d = chapterDoc(s)
  const sec = sections(d.blocks).find(x => x.head && x.head.text.startsWith(`Learning ${n} — `))
  if (!sec) throw new Error(`Piano Rediscovery: Chapter ${s} has no Learning ${n}`)
  return { chapter: d, file: d.file, head: sec.head!, blocks: sec.blocks }
}

/** Chapter page: the chapter's opening (before Learning N), and its reflection section(s). */
export function chapterFrame(s: 1 | 2) {
  const d = chapterDoc(s)
  const secs = sections(d.blocks)
  const pre = secs[0].blocks
  const rest = secs.slice(1).filter(x => !x.head!.text.startsWith('Learning '))
  return { doc: d, pre, rest }
}

export const lessonTitle = (n: LessonNo) => lessonDoc(n).title
export const practiceTitle = (n: LessonNo) => practiceDoc(n).title
export const chapterTitle = (s: 1 | 2) => chapterDoc(s).title.replace(/^Chapter \d — /, '')

/** Program roadmap (Program Overview §2–4): six chapters; only Chapters 1–2 are published. */
export const ROADMAP = [
  { s: 1, weeks: 'Weeks 1–2', month: 1, title: 'Making an atmosphere', lessons: [1, 2] },
  { s: 2, weeks: 'Weeks 3–4', month: 1, title: 'Let the melody speak', lessons: [3, 4] },
  { s: 3, weeks: 'Weeks 5–6', month: 2, title: 'Same melody, new harmony', lessons: [5, 6] },
  { s: 4, weeks: 'Weeks 7–8', month: 2, title: 'Tension, space and return', lessons: [7, 8] },
  { s: 5, weeks: 'Weeks 9–10', month: 3, title: 'Make the joins musical', lessons: [9, 10] },
  { s: 6, weeks: 'Weeks 11–12', month: 3, title: 'Play the whole musical journey', lessons: [11, 12] },
] as const

/** Every published Month 1 route (the hub, two program pages, two chapters, four Learning and four Practice pages,
 * and the pilot's Practice 1 print view). */
export function month1Routes(): { path: string; title: string }[] {
  return [
    { path: R.hub, title: `${PROGRAM} · Track 01` },
    { path: R.intro, title: 'Introduction — From reading music to making music' },
    { path: R.overview, title: 'Program Overview — Your three-month journey' },
    { path: R.chapter(1), title: `Chapter 1 — ${chapterTitle(1)}` },
    { path: R.chapter(2), title: `Chapter 2 — ${chapterTitle(2)}` },
    ...([1, 2, 3, 4] as LessonNo[]).flatMap(n => [
      { path: R.learn(n), title: `Learning ${n} — ${lessonTitle(n)}` },
      { path: R.practice(n), title: n === 1 ? 'Practice 1 — a small successful beginning' : practiceTitle(n) },
    ]),
    { path: R.workbook1, title: 'Practice 1 workbook (print view)' },
  ]
}
