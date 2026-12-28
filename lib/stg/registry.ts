// Symphonic Trance Guitar (STG) — the single registry for the published Track 01 · Phase 01 · Sprint 01 source.
// Every page is statically prerendered from byte-identical snapshots of AMF commit 19a95c1 (lib/stg/source, checked
// against PROVENANCE.json at build time); the 60 original assets are served unchanged from public/stg/t01-p01-s01.
// Routes, lesson order, navigation and source-link mapping all come from here, following the CGTS conventions.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import provenance from './source/PROVENANCE.json'
import { slug } from '@/lib/cgts/source'
import { SYSTEM_FILE_MAP } from '@/lib/content'

export const CHANNEL_NAME = 'Symphonic Trance Guitar'
export const BASE = '/curriculum/symphonic-trance-guitar'
export const TRACK = `${BASE}/track-01`
export const SPRINT = `${TRACK}/phase-01/sprint-01`
export const LEARN = `${SPRINT}/learn`
export const PRACTICE = `${SPRINT}/practice`
export const SCOREBOOK = `${SPRINT}/scorebook`
export const AUTHORING = `${SPRINT}/authorship`
export const ASSETS = '/stg/t01-p01-s01'
export const SOURCE_COMMIT = provenance.commit
const two = (n: number) => String(n).padStart(2, '0')
export const weekHref = (w: 1 | 2) => `${SPRINT}/week-${w}`
export const learnHref = (n: number) => `${LEARN}/lesson-${two(n)}`
export const practiceHref = (n: number) => `${PRACTICE}/lesson-${two(n)}`
export const assetHref = (file: string) => `${ASSETS}/${file}`

// ---------------------------------------------------------------------------------------------------------------
// Source reading (hash-checked)
// ---------------------------------------------------------------------------------------------------------------
const SOURCE_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), 'lib/stg/source')
const cache = new Map<string, string>()

export function readSource(file: string): string {
  const hit = cache.get(file)
  if (hit !== undefined) return hit
  const rec = provenance.pages.find(f => f.file === file)
  if (!rec) throw new Error(`STG source ${file} has no provenance record`)
  const raw = readFileSync(path.join(/*turbopackIgnore: true*/ SOURCE_DIR, file), 'utf8')
  const digest = createHash('sha256').update(raw, 'utf8').digest('hex')
  if (digest !== rec.sha256) throw new Error(`STG source ${file} sha256 ${digest} != recorded ${rec.sha256}`)
  cache.set(file, raw)
  return raw
}

export type Asset = { file: string; bytes: number; sha256: string; width?: number; height?: number }
export const assets = (): Asset[] => provenance.assets
export function asset(file: string): Asset {
  const a = provenance.assets.find(x => x.file === file)
  if (!a) throw new Error(`STG: unknown asset ${file}`)
  return a
}

// ---------------------------------------------------------------------------------------------------------------
// Lessons: order, titles and focus from the authored Learning index; the page title from each lesson's own heading.
// ---------------------------------------------------------------------------------------------------------------
export type Lesson = { n: number; week: 1 | 2; title: string; focus: string; id: string }

let lessonCache: Lesson[] | null = null
export function lessons(): Lesson[] {
  if (lessonCache) return lessonCache
  const idx = readSource('learning-index.md')
  const out: Lesson[] = []
  let week: 1 | 2 = 1
  for (const line of idx.split('\n')) {
    const w = /^## Week ([12]) /.exec(line)
    if (w) week = Number(w[1]) as 1 | 2
    const m = /^\| (\d+) \| \[(.+?)\]\(lesson-(\d\d)-learning\.md\) \| (.+?) \| \[Practice\]\(lesson-(\d\d)-practice\.md\) \|$/.exec(line)
    if (!m) continue
    const n = Number(m[1])
    if (Number(m[3]) !== n || Number(m[5]) !== n) throw new Error(`STG: learning index row ${n} links the wrong lesson`)
    const head = lessonPage(n, 'learning').heading
    const practice = lessonPage(n, 'practice').heading
    if (head.title !== m[2] || practice.title !== m[2]) throw new Error(`STG: lesson ${n} titles disagree: "${m[2]}" / "${head.title}" / "${practice.title}"`)
    if (head.id !== practice.id) throw new Error(`STG: lesson ${n} Learning/Practice ids differ`)
    out.push({ n, week, title: m[2], focus: m[4], id: head.id })
  }
  if (out.length !== 14 || out.some((l, i) => l.n !== i + 1)) throw new Error('STG: expected Lessons 1–14 in the Learning index')
  lessonCache = out
  return out
}

export type Stream = 'learning' | 'practice'

/**
 * One authored lesson page. The authored header/footer navigation lines (kicker with index links, previous/next) are
 * replaced on the site by the equivalent native navigation (kicker, Learning/Practice switch, contents, previous/next);
 * each must occur exactly twice so nothing else is ever removed. Everything else is rendered as written.
 */
export function lessonPage(n: number, stream: Stream) {
  const file = `lesson-${two(n)}-${stream}.md`
  const raw = readSource(file)
  const lines = raw.split('\n')
  const h = /^# (STG T01-P01-S01-L(\d\d)) — (.+) \((Learning|Practice)\)$/.exec(lines[0])
  if (!h || Number(h[2]) !== n || h[4].toLowerCase() !== stream) throw new Error(`STG: ${file} has an unexpected title line`)
  const kickerRe = /^\*\*(Sprint 01 · Week [12] · Lesson \d+\/14 · Source edition)\*\* — \[Sprint overview\]\(overview\.md\) · \[Learning index\]\(learning-index\.md\) · \[Practice index\]\(practice-index\.md\) · \[(Learning|Practice) Lesson \d+\]\(lesson-\d\d-(learning|practice)\.md\)$/
  const navRe = /^(\[Previous (learning|practice)\]\(lesson-\d\d-(learning|practice)\.md\)( · )?)?(\[Next (learning|practice)\]\(lesson-\d\d-(learning|practice)\.md\)|\[Sprint review\]\(overview\.md#week-2-review-and-sprint-review\))?$/
  const kick = lines.filter(l => kickerRe.test(l))
  const nav = lines.filter(l => l.startsWith('[') && navRe.test(l) && l.length > 0)
  if (kick.length !== 2 || nav.length !== 2) throw new Error(`STG: ${file}: expected the authored header/footer navigation twice`)
  const kicker = kickerRe.exec(kick[0])![1]
  const body = lines.slice(1).filter(l => !kickerRe.test(l) && !(l.startsWith('[') && navRe.test(l))).join('\n').trim()
  return { heading: { id: h[1], title: h[3] }, kicker, body, file }
}

// ---------------------------------------------------------------------------------------------------------------
// Overview: the sprint introduction and its two week sections (orientation + review), split at the authored ## headings.
// ---------------------------------------------------------------------------------------------------------------
export function overviewParts() {
  const raw = readSource('overview.md')
  const lines = raw.split('\n')
  const title = /^# (.+)$/.exec(lines[0])?.[1]
  if (!title) throw new Error('STG: overview title missing')
  const sections: { heading: string; text: string }[] = []
  let lead: string[] = []
  for (const l of lines.slice(1)) {
    if (/^## /.test(l)) sections.push({ heading: l.slice(3).trim(), text: '' })
    else if (sections.length) sections[sections.length - 1].text += l + '\n'
    else lead.push(l)
  }
  const find = (re: RegExp) => {
    const s = sections.find(x => re.test(x.heading))
    if (!s) throw new Error(`STG: overview section ${re} missing`)
    return s
  }
  const week1 = find(/^Week 1 — /), week2 = find(/^Week 2 — /)
  const meta = lead.find(l => /^\*\*STG T01-P01-S01 · /.test(l))
  if (!meta) throw new Error('STG: overview identifier line missing')
  lead = lead.filter(l => l !== meta)
  return { title, meta: meta.replace(/^\*\*|\*\*$/g, ''), lead: lead.join('\n').trim(), sections, week1, week2 }
}

/** Which site page holds an overview heading anchor (the week sections live on their own pages). */
function overviewAnchor(hash?: string): string {
  if (!hash) return SPRINT
  const { sections } = overviewParts()
  for (const s of sections) {
    const ids = [slug(s.heading), ...s.text.split('\n').filter(l => /^#{3,4} /.test(l)).map(l => slug(l.replace(/^#+ /, '')))]
    if (!ids.includes(hash)) continue
    const w = /^Week ([12]) — /.exec(s.heading)
    return `${w ? weekHref(Number(w[1]) as 1 | 2) : SPRINT}#${hash}`
  }
  throw new Error(`STG: overview anchor #${hash} not found`)
}

// ---------------------------------------------------------------------------------------------------------------
// Source-link mapping: authored relative links → site routes or served assets; unpublished records → citation text.
// ---------------------------------------------------------------------------------------------------------------
export type MappedLink = { kind: 'internal' | 'external' | 'asset'; href: string } | { kind: 'private'; note: string }

const SPRINT_DIR = '04-curriculum/symphonic-trance-guitar/curriculum/t01/phase-01/sprint-01'
const T01_DIR = '04-curriculum/symphonic-trance-guitar/curriculum/t01'

/** Map an authored link written in source file `from` (sprint pages, or the track master). */
export function mapHref(href: string, from: 'sprint' | 'master' = 'sprint'): MappedLink {
  if (/^https?:\/\//.test(href)) return { kind: 'external', href }
  if (href.startsWith('#')) return { kind: 'internal', href }
  const [file, hash] = href.split('#')
  const repo = path.posix.normalize(path.posix.join(from === 'sprint' ? SPRINT_DIR : T01_DIR, file))
  if (repo.startsWith(`${SPRINT_DIR}/`)) {
    const rel = repo.slice(SPRINT_DIR.length + 1)
    const h = hash ? `#${hash}` : ''
    if (rel.startsWith('assets/')) {
      asset(rel.slice(7))
      return { kind: 'asset', href: assetHref(rel.slice(7)) }
    }
    if (rel === 'overview.md') return { kind: 'internal', href: overviewAnchor(hash) }
    if (rel === 'learning-index.md') return { kind: 'internal', href: LEARN + h }
    if (rel === 'practice-index.md') return { kind: 'internal', href: PRACTICE + h }
    if (rel === 'scorebook.md') return { kind: 'internal', href: SCOREBOOK + h }
    if (rel === 'authoring-and-verification.md') return { kind: 'internal', href: AUTHORING + h }
    const l = /^lesson-(\d\d)-(learning|practice)\.md$/.exec(rel)
    if (l) return { kind: 'internal', href: (l[2] === 'learning' ? learnHref : practiceHref)(Number(l[1])) + h }
    throw new Error(`STG: unmapped sprint link ${href}`)
  }
  if (repo === `${T01_DIR}/master-curriculum.md`) return { kind: 'internal', href: TRACK + (hash ? `#${hash}` : '') }
  if (/^04-curriculum\/symphonic-trance-guitar\/curriculum\/t01\/phase-0\d-[^/]+\.md$/.test(repo)) {
    return { kind: 'private', note: 'STG phase plan of lesson briefs — not yet published as lessons' }
  }
  if (/^04-curriculum\/symphonic-trance-guitar\/research\//.test(repo)) return { kind: 'private', note: 'STG research record — not published on this site' }
  if (/^04-curriculum\/symphonic-trance-guitar\//.test(repo)) return { kind: 'private', note: 'STG design record — not published on this site' }
  if (/^04-curriculum\/classical-guitar-trance\/framework\//.test(repo)) return { kind: 'private', note: 'CGTS framework record — not published on this site' }
  // AMF systems and pedagogy that the site already publishes link to their existing pages.
  const sys = Object.entries(SYSTEM_FILE_MAP).find(([, f]) => f === repo)
  if (sys) return { kind: 'internal', href: `/systems/${sys[0]}` }
  if (repo === '01-pedagogy/pedagogy-architecture.md') return { kind: 'internal', href: '/pedagogy/pedagogy-architecture' }
  if (/^0[0-2]-[a-z]+\//.test(repo)) return { kind: 'private', note: 'AMF system record — not published on this site' }
  throw new Error(`STG: unmapped source link ${href} (from ${from})`)
}

// ---------------------------------------------------------------------------------------------------------------
// Listening: the authored audio manifest (14 combined studies + 8 isolated parts), served as native MP3 audio.
// ---------------------------------------------------------------------------------------------------------------
type ManifestFile = { file: string; study: string; parts: string[]; duration_seconds_ideal_grid: number }
export type StudyAudio = { study: string; combined: ManifestFile; isolated: ManifestFile[] }

export function audioManifest(): { description: string; files: ManifestFile[] } {
  return JSON.parse(readFileSync(path.join(/*turbopackIgnore: true*/ process.cwd(), 'public', ASSETS, 'audio-manifest.json'), 'utf8'))
}

export function studyAudio(study: string): StudyAudio {
  const files = audioManifest().files.filter(f => f.study === study)
  const combined = files.find(f => f.file === `${study}.mp3`)
  if (!combined) throw new Error(`STG: no combined audio for ${study}`)
  for (const f of files) asset(f.file)
  return { study, combined, isolated: files.filter(f => f !== combined) }
}

// ---------------------------------------------------------------------------------------------------------------
// Route inventory: titles and descriptions double as page metadata.
// ---------------------------------------------------------------------------------------------------------------
export type RouteMeta = { path: string; title: string; description: string }

export function routes(): RouteMeta[] {
  const ls = lessons()
  return [
    { path: BASE, title: CHANNEL_NAME, description: 'Original guitar-led music at 60 BPM: a recognizable idea, a stable reference, a second voice and a deliberate journey. Track 01, Sprint 01 is published.' },
    { path: TRACK, title: 'Track 01 — Foundations of Symphonic Guitar and Loop Composition', description: 'The 24-week Track 01 design: phases, strands and the twelve-sprint progression. Sprint 01 is published; later sprints are planned.' },
    { path: SPRINT, title: 'Sprint 01 — A musical identity worth repeating', description: 'Weeks 1–2 at 60 BPM in Zone 1, E Aeolian: fourteen paired Learning and Practice lessons ending with the First Light miniature.' },
    { path: weekHref(1), title: 'Week 1 — Establish a musical identity', description: 'Sprint 01 Week 1 orientation, Lessons 1–7 and the Week 1 review.' },
    { path: weekHref(2), title: 'Week 2 — Make the identity develop', description: 'Sprint 01 Week 2 orientation, Lessons 8–14, the sprint review, First Light and the M01 module record.' },
    { path: LEARN, title: 'Learning — Sprint 01 textbook', description: 'The fourteen Sprint 01 Learning lessons: understand, listen and make predictions.' },
    ...ls.map(l => ({ path: learnHref(l.n), title: `Learning · Lesson ${l.n} — ${l.title}`, description: l.focus })),
    { path: PRACTICE, title: 'Practice — Sprint 01 workbook', description: 'The fourteen Sprint 01 Practice sessions: play, count, listen, compare and create.' },
    ...ls.map(l => ({ path: practiceHref(l.n), title: `Practice · Lesson ${l.n} — ${l.title}`, description: l.focus })),
    { path: SCOREBOOK, title: 'Sprint 01 — Original study scorebook and listening library', description: 'Fourteen original studies: TAB and duration grids, MusicXML and synthesized listening examples with isolated parts.' },
    { path: AUTHORING, title: 'Sprint 01 — Source reconciliation, authorship and verification', description: 'How each Sprint 01 pair adapts its sources, what was checked at source, and what remains unverified.' },
  ]
}

export function metaFor(p: string) {
  const r = routes().find(x => x.path === p)
  if (!r) throw new Error(`STG: no route metadata for ${p}`)
  return { title: r.title === CHANNEL_NAME ? `${CHANNEL_NAME} — AMF` : `${r.title} · ${CHANNEL_NAME} — AMF`, description: r.description }
}
