// Build-time loader and parser for the vendored CGTS curriculum snapshots (lib/cgts/source/*.md).
// Every CGTS page is statically prerendered, so these files are read during `next build` only; the standalone
// server never needs them. Each read is checked against PROVENANCE.json and the build fails on any mismatch.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import provenance from './source/PROVENANCE.json'

const SOURCE_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), 'lib/cgts/source')

export type SourceFile =
  | 'sprint-01-teaching-guide.md' | 'sprint-01-establish.md'
  | 'phase-01-foundations.md' | 'phase-02-expansion.md' | 'phase-03-creative-freedom.md'
  | 'sprint-01-daily-lessons.md' | 'sprint-01-overviews.md'
  | `learning-${string}.md` | `learning-${string}.meta.json`

const cache = new Map<SourceFile, string>()

export function readSource(file: SourceFile): string {
  const hit = cache.get(file)
  if (hit !== undefined) return hit
  const rec = provenance.files.find(f => f.file === file)
  if (!rec) throw new Error(`CGTS source ${file} has no provenance record`)
  const raw = readFileSync(path.join(/*turbopackIgnore: true*/ SOURCE_DIR, file), 'utf8')
  const digest = createHash('sha256').update(raw, 'utf8').digest('hex')
  if (digest !== rec.sha256) throw new Error(`CGTS source ${file} sha256 ${digest} != recorded ${rec.sha256}`)
  cache.set(file, raw)
  return raw
}

// ---------------------------------------------------------------------------------------------------------------
// GitHub-compatible heading slugs, so upstream anchors such as #4-transform--rhythm-derived-from-the-same-pitches
// keep working on the site.
// ---------------------------------------------------------------------------------------------------------------
export function slug(text: string): string {
  return text.toLowerCase().trim().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-')
}

export class Slugger {
  private seen = new Map<string, number>()
  private prefix: string
  constructor(prefix = '') {
    this.prefix = prefix
  }
  /** An author-fixed id (Pandoc `{#id}`), namespaced like generated ids; duplicates fail the build. */
  fixed(id: string): string {
    const v = this.prefix + id
    if (this.seen.has(v)) throw new Error(`CGTS: duplicate fixed id ${v}`)
    this.seen.set(v, 1)
    return v
  }
  make(text: string): string {
    const base = this.prefix + slug(text)
    const n = this.seen.get(base) ?? 0
    this.seen.set(base, n + 1)
    return n === 0 ? base : `${base}-${n}`
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Blocks
// ---------------------------------------------------------------------------------------------------------------
export type Block =
  | { kind: 'heading'; level: number; text: string; id: string }
  | { kind: 'md'; text: string }
  | { kind: 'details'; summary: string; id: string; blocks: Block[] }
  | { kind: 'figure'; figure: string }
  | { kind: 'excerpt'; label: string; id: string; blocks: Block[] }
  | { kind: 'pointer'; figure: string; text: string }
  /** Learning-lesson listening station (Pandoc `::: {.listen data-example="…"}` div). */
  | { kind: 'listen'; example: string }
  /** Learning-lesson standalone figure (`![alt](src){#fig-…}`). */
  | { kind: 'lfig'; id: string; key: string; alt: string; src: string }
  /** Learning-lesson recall card (`::: {.recall #recall-… title="…"}` … `:::`): a compact reusable operation cue. */
  | { kind: 'recall'; id: string; title: string; text: string }

const ENTITIES: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }
const decode = (t: string) => t.replace(/&(amp|lt|gt|quot|#39);/g, m => ENTITIES[m])
/** A reading body line written as one HTML paragraph (`<p>…</p>`) becomes the equivalent Markdown paragraph. */
function htmlParagraph(line: string): string | null {
  const m = /^<p>(.*)<\/p>$/.exec(line.trim())
  if (!m) return null
  if (/<(?!\/?em>)[a-z/]/i.test(m[1])) throw new Error(`CGTS: unsupported HTML in reading: ${line.slice(0, 80)}`)
  return decode(m[1].replace(/<\/?em>/g, '*')) + '\n'
}

/** Split markdown into headings, plain markdown runs and native <details> readings (recursively). */
export function parseBlocks(md: string, slugger: Slugger): Block[] {
  const lines = md.split('\n')
  const out: Block[] = []
  let buf: string[] = []
  let fence = false
  const flush = () => {
    const text = buf.join('\n').trim()
    if (text) out.push({ kind: 'md', text })
    buf = []
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (/^```/.test(line)) fence = !fence
    if (!fence && line.trim() === '<details>') {
      flush()
      const body: string[] = []
      let summary = ''
      let depth = 1
      for (i++; i < lines.length; i++) {
        const l = lines[i]
        if (l.trim() === '<details>') depth++
        if (l.trim() === '</details>' && --depth === 0) break
        const m = /^<summary>(.*)<\/summary>$/.exec(l.trim())
        if (m && !summary && depth === 1) { summary = decode(m[1]); continue }
        body.push(htmlParagraph(l) ?? l)
      }
      if (!summary) throw new Error('CGTS <details> without <summary>')
      const id = slugger.make(`deeper ${summary}`)
      out.push({ kind: 'details', summary, id, blocks: parseBlocks(body.join('\n'), slugger) })
      continue
    }
    // Daily-manual figure markers: a standalone [[figure:ID]] line becomes a figure block; anything else with
    // [[ is malformed and fails the build rather than leaking as literal text.
    if (!fence && line.includes('[[')) {
      const fm = /^\[\[figure:([A-Z0-9-]+)\]\]$/.exec(line.trim())
      if (!fm) throw new Error(`CGTS: malformed figure marker: ${line.trim().slice(0, 80)}`)
      flush()
      out.push({ kind: 'figure', figure: fm[1] })
      continue
    }
    // Pandoc fenced divs: listening stations and recall cards are supported; anything else fails the build.
    const rc = fence ? null : /^::: \{\.recall #(recall-[a-z0-9-]+) title="([^"]+)"\}$/.exec(line.trim())
    if (rc) {
      flush()
      const body: string[] = []
      for (i++; i < lines.length && lines[i].trim() !== ':::'; i++) body.push(lines[i])
      if (i >= lines.length) throw new Error(`CGTS: unclosed recall card ${rc[1]}`)
      out.push({ kind: 'recall', id: slugger.fixed(rc[1]), title: decode(rc[2]), text: body.join('\n').trim() })
      continue
    }
    if (!fence && line.startsWith(':::')) {
      const lm = /^::: \{\.listen data-example="([a-z0-9-]+)"\}$/.exec(line.trim())
      if (!lm || lines[i + 1]?.trim() !== ':::') throw new Error(`CGTS: unsupported fenced div: ${line.slice(0, 80)}`)
      flush()
      out.push({ kind: 'listen', example: lm[1] })
      i++
      continue
    }
    // Standalone image with a Pandoc id attribute: a numbered lesson figure.
    const im = fence ? null : /^!\[([^\]]+)\]\(([^)\s]+)\)\{#(fig-[a-z0-9-]+)\}$/.exec(line.trim())
    if (im) {
      flush()
      out.push({ kind: 'lfig', id: slugger.fixed(im[3]), key: im[3], alt: im[1], src: im[2] })
      continue
    }
    const h = fence ? null : /^(#{1,6}) (.+?)\s*$/.exec(line)
    if (h) {
      flush()
      const attr = /^(.*?)\s*\{#([a-z0-9-]+)\}$/.exec(h[2])
      out.push(attr
        ? { kind: 'heading', level: h[1].length, text: attr[1], id: slugger.fixed(attr[2]) }
        : { kind: 'heading', level: h[1].length, text: h[2], id: slugger.make(h[2]) })
      continue
    }
    if (!fence && /\{#[a-z]/.test(line)) throw new Error(`CGTS: unsupported attribute syntax: ${line.slice(0, 80)}`)
    buf.push(line)
  }
  flush()
  return out
}

/** Count helpers used by pages, the inventory test and the reconciliation report. */
export function walk(blocks: Block[], fn: (b: Block, inDetails: boolean) => void, inDetails = false) {
  for (const b of blocks) {
    fn(b, inDetails)
    if (b.kind === 'details') walk(b.blocks, fn, true)
    if (b.kind === 'excerpt') walk(b.blocks, fn, inDetails)
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Teaching guide → preamble, eight chapters, source notes
// ---------------------------------------------------------------------------------------------------------------
export type GuideChapter = { n: number; title: string; heading: string; slug: string; body: string }

export function splitGuide(raw = readSource('sprint-01-teaching-guide.md')) {
  const lines = raw.split('\n')
  const starts: { i: number; n: number; title: string; heading: string }[] = []
  let notesAt = -1
  lines.forEach((l, i) => {
    const m = /^## (\d)\. (.+)$/.exec(l)
    if (m) starts.push({ i, n: Number(m[1]), title: m[2], heading: `${m[1]}. ${m[2]}` })
    if (l === '## Source notes and scope') notesAt = i
  })
  if (starts.length !== 8 || notesAt < 0) throw new Error(`CGTS guide: expected 8 chapters + source notes, got ${starts.length}`)
  starts.forEach((s, k) => { if (s.n !== k + 1) throw new Error('CGTS guide chapters out of order') })
  const chapters: GuideChapter[] = starts.map((s, k) => ({
    n: s.n,
    title: s.title,
    heading: s.heading,
    slug: `chapter-0${s.n}`,
    body: lines.slice(s.i + 1, k + 1 < starts.length ? starts[k + 1].i : notesAt).join('\n'),
  }))
  // Preamble without the document's own H1/H2 title lines (rendered by the page) — everything else verbatim.
  const pre = lines.slice(0, starts[0].i)
  const title = pre[0].replace(/^# /, '')
  const subtitle = pre[1].replace(/^## /, '')
  return {
    title,
    subtitle,
    preamble: pre.slice(2).join('\n'),
    chapters,
    sourceNotes: lines.slice(notesAt + 1).join('\n'),
  }
}

/** A single `## ...` section of a markdown document (heading line excluded), by exact heading prefix. */
export function section(raw: string, headingPrefix: string): string {
  const lines = raw.split('\n')
  const start = lines.findIndex(l => l.startsWith(`## ${headingPrefix}`))
  if (start < 0) throw new Error(`CGTS: section "${headingPrefix}" not found`)
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l))
  if (end < 0) end = lines.length
  return lines.slice(start + 1, end).join('\n')
}

/** Lines from the first heading starting with `fromPrefix` (inclusive) to the end. */
export function fromHeading(raw: string, fromPrefix: string): string {
  const lines = raw.split('\n')
  const start = lines.findIndex(l => l.startsWith(fromPrefix))
  if (start < 0) throw new Error(`CGTS: heading "${fromPrefix}" not found`)
  return lines.slice(start).join('\n')
}

// ---------------------------------------------------------------------------------------------------------------
// Daily manual v3.0 → preamble, fourteen ordered days, source notes
// ---------------------------------------------------------------------------------------------------------------
export type DailyDay = { n: number; slug: string; title: string; week: 1 | 2; objective: string; recall: string; body: string }

export function splitDaily(raw = readSource('sprint-01-daily-lessons.md')) {
  const lines = raw.split('\n')
  const starts: { i: number; n: number; title: string }[] = []
  let notesAt = -1
  lines.forEach((l, i) => {
    const m = /^## Day (\d\d) — (.+)$/.exec(l)
    if (m) starts.push({ i, n: Number(m[1]), title: m[2] })
    if (l === '## Source notes and scope') notesAt = i
  })
  if (starts.length !== 14 || notesAt < 0) throw new Error(`CGTS daily manual: expected 14 days + source notes, got ${starts.length}`)
  starts.forEach((s, k) => { if (s.n !== k + 1) throw new Error('CGTS daily manual: days out of order') })
  const days: DailyDay[] = starts.map((s, k) => {
    const body = lines.slice(s.i + 1, k + 1 < starts.length ? starts[k + 1].i : notesAt).join('\n')
    const obj = /^\*\*Week ([12]) · Objective:\*\* (.+)$/m.exec(body)
    const rec = /^\*\*Recall \/ prerequisites:\*\* (.+)$/m.exec(body)
    if (!obj || !rec) throw new Error(`CGTS daily manual: Day ${s.n} lacks objective or prerequisites`)
    return { n: s.n, slug: `day-${String(s.n).padStart(2, '0')}`, title: s.title, week: Number(obj[1]) as 1 | 2, objective: obj[2], recall: rec[1], body }
  })
  return {
    title: lines[0].replace(/^# /, ''),
    preamble: lines.slice(1, starts[0].i).join('\n'),
    days,
    sourceNotes: lines.slice(notesAt + 1).join('\n'),
  }
}

/** Shared learner-facing orientation, used by the individual overview pages and continuous manual. */
export type OrientationSection = 'Sprint overview' | 'Week 1 overview' | 'Week 1 review' | 'Week 2 overview' | 'Week 2 review'

export function orientationBlocks(title: OrientationSection, prefix: string): Block[] {
  return parseBlocks(section(readSource('sprint-01-overviews.md'), title), new Slugger(prefix))
}

// ---------------------------------------------------------------------------------------------------------------
// Learning lessons (textbook). Lesson 1 is the authored exemplar; the title is its H1, the italic second line is
// the volume/sprint kicker; the rest is the lesson body.
// ---------------------------------------------------------------------------------------------------------------
export const lessonFile = (n: number) => `learning-${String(n).padStart(2, '0')}.md` as const
export const lessonMetaFile = (n: number) => `learning-${String(n).padStart(2, '0')}.meta.json` as const

/** Learning lessons whose source is vendored (and therefore published): from the provenance record. */
export function vendoredLessons(): number[] {
  return provenance.files.map(f => /^learning-(\d\d)\.md$/.exec(f.file)?.[1]).filter((x): x is string => !!x).map(Number).sort((a, b) => a - b)
}

export function splitLesson(n = 1, raw = readSource(lessonFile(n))) {
  const lines = raw.split('\n')
  if (!lines[0].startsWith('# ')) throw new Error('CGTS: learning lesson has no H1')
  const kicker = /^\*(.+)\*$/.exec(lines[2] ?? '')?.[1]
  if (!kicker) throw new Error('CGTS: learning lesson has no kicker line')
  return { title: lines[0].slice(2).trim(), kicker, body: lines.slice(3).join('\n') }
}
