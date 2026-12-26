// AMF Thirds-Chain Workshop — a supplementary harmonic navigation companion (not a course or AMF subsystem).
// The canonical text is the vendored README.md (AMF 04-curriculum/thirds-chain-workshop, exact commit in
// PROVENANCE.json). It is parsed at build time into an introductory overview chapter, ten teaching sections and
// three reference pages;
// nothing is rewritten except link targets (mapped to site routes, or marked as unpublished private records) and
// the per-exercise answer panels, which repeat the matching row of the source's own answer key.
import fs from 'fs'
import path from 'path'

export const BASE = '/curriculum/thirds-chain-workshop'
export const NAME = 'Thirds-Chain Workshop'

const SRC_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), 'lib', 'thirds-chain', 'source')
const read = (f: string) => fs.readFileSync(path.join(/*turbopackIgnore: true*/ SRC_DIR, f), 'utf8')

/** Stable, short URL slugs for the ten sections (source numbering 1–10). */
const SECTION_SLUGS = ['two-operations', 'four-triads', 'seventh-chords', 'closed-chain', 'sliding-windows',
  'extensions', 'tps-placement', 'pentatonic', 'spelling-and-limits', 'practice-lab'] as const

export type Figure = { n: number; file: string; src: string; alt: string; title: string; caption: string; width: number; height: number }
export type Answer = { exercise: string; theory: string; musical: string; note?: string }
export type Block =
  | { kind: 'md'; text: string }
  | { kind: 'cards'; items: string[] }
  | { kind: 'heading'; id: string; text: string; exercise?: string }
  | { kind: 'figure'; figure: Figure }
  | { kind: 'answer'; answer: Answer }
export type Section = { n: number; slug: string; href: string; title: string; question: string; blocks: Block[]; exercise?: string }
export type Page = { slug: string; href: string; title: string; blocks: Block[] }
/** The unnumbered introductory chapter: what the model is, how it works, why it works, benefits, AMF fit, learning. */
export type Chapter = { title: string; blocks: Block[]; subsections: { id: string; title: string }[] }

const OVERVIEW_TITLE = 'Overview — Understanding the Thirds-Chain Model'
/** Short, stable anchors for the overview's nine subsections (deep links); the build fails if the source changes. */
const OVERVIEW_IDS: Record<string, string> = {
  'The idea: a common language for harmony': 'the-idea',
  'The foundations: notes, distances and roles': 'foundations',
  'How the mechanism generates a chord': 'mechanism',
  'The conceptual breakthrough: chords and scales are different readings of one chain': 'one-chain-many-readings',
  'Why it works mathematically — and why the scale families are related': 'why-it-works',
  'What the system makes easier': 'benefits',
  "A musician's example: from an idea to a musical decision": 'musical-example',
  'How this fits into the broader AMF framework': 'amf-framework',
  'How to learn this without turning it into a memorization course': 'how-to-learn',
}

type Manifest = { figures: { file: string; title: string; alt: string; width: number; height: number; sha256: string }[] }

export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Source link → site link. Unknown targets fail the build so no broken or private link can ship. */
export type LinkTarget = { kind: 'internal'; href: string } | { kind: 'private'; note: string }
const LINKS: Record<string, LinkTarget> = {
  '#provenance-and-boundaries': { kind: 'internal', href: `${BASE}/provenance` },
  '../../01-pedagogy/mastery-levels.md': { kind: 'internal', href: '/pedagogy/mastery-levels' },
  '../../02-systems/tps/guitar/quick-reference.md': { kind: 'internal', href: '/systems/tps-guitar/quick-reference' },
  '../../02-systems/tps/piano/quick-reference.md': { kind: 'internal', href: '/systems/tps-piano/quick-reference' },
  '../../02-systems/pcs/quick-reference.md': { kind: 'internal', href: '/systems/pcs' },
  '../../00-foundation/design-rules.md': { kind: 'private', note: 'AMF foundation document; not published on this site' },
  '../classical-guitar-trance/visual-library/TEACHING-VISUAL-STANDARD.md': { kind: 'private', note: 'AMF visual standard; not published on this site' },
  '../../docs/research/matheson-music-method/synthesis.md': { kind: 'private', note: 'AMF research record; not published on this site' },
  '../../docs/research/matheson-music-method/source-notes.md': { kind: 'private', note: 'AMF research record; not published on this site' },
  '../../docs/research/matheson-music-method/independent-verification.md': { kind: 'private', note: 'AMF research record; not published on this site' },
}
export function mapLink(href: string): LinkTarget {
  const t = LINKS[href]
  if (!t) throw new Error(`Thirds-Chain Workshop: unmapped source link ${href}`)
  return t
}

let cache: { intro: string; tagline: string; overview: Chapter; sections: Section[]; pages: Page[]; figures: Figure[]; answers: Answer[]; verification: string } | null = null

function load() {
  if (cache) return cache
  const raw = read('README.md').replace(/\r\n/g, '\n')
  const manifest = JSON.parse(read('visual-manifest.json')) as Manifest
  const meta = new Map(manifest.figures.map(f => [path.basename(f.file), f]))

  // Split on level-2 headings. The first chunk is the title block and introduction.
  const parts = raw.split(/^## /m)
  const head = parts[0]
  const chunks = parts.slice(1).map(p => {
    const nl = p.indexOf('\n')
    return { title: p.slice(0, nl).trim(), body: p.slice(nl + 1).replace(/\n---\s*$/, '').trim() }
  })
  if (!head.startsWith('# Thirds-Chain Workshop\n')) throw new Error('Thirds-Chain Workshop: unexpected title')
  const headLines = head.split('\n').slice(1).join('\n').trim()
  const taglineMatch = /^\*\*(.+)\*\*$/m.exec(headLines)
  if (!taglineMatch) throw new Error('Thirds-Chain Workshop: missing tagline')
  const tagline = taglineMatch[1]
  const intro = headLines.replace(taglineMatch[0], '').trim()

  // Answer key: a table with rows | E1 | theory | musical |, plus the E9 spelling note.
  const keyChunk = chunks.find(c => c.title === 'Exercise answer and listening key')
  if (!keyChunk) throw new Error('Thirds-Chain Workshop: missing answer key')
  const answers: Answer[] = []
  for (const line of keyChunk.body.split('\n')) {
    const m = /^\| (E\d) \| (.+?) \| (.+?) \|$/.exec(line)
    if (m) answers.push({ exercise: m[1], theory: m[2], musical: m[3] })
  }
  const e9note = /^\*\*Spelling note for E9:\*\*.*$/m.exec(keyChunk.body)
  if (answers.length !== 9 || !e9note) throw new Error(`Thirds-Chain Workshop: expected 9 answers and the E9 note, got ${answers.length}`)
  answers[8].note = e9note[0]

  const figures: Figure[] = []
  const toBlocks = (body: string, idPrefix: string, withAnswers: boolean, ids: Record<string, string> = {}): { blocks: Block[]; exercise?: string } => {
    const blocks: Block[] = []
    const used = new Set<string>()
    let exercise: string | undefined
    let pendingAnswer: Answer | undefined
    // Paragraph-level scan: headings, figure + caption pairs, and markdown runs.
    const paras = body.split(/\n{2,}/)
    let run: string[] = []
    const flush = () => { if (run.length) { blocks.push({ kind: 'md', text: run.join('\n\n') }); run = [] } }
    for (let i = 0; i < paras.length; i++) {
      const p = paras[i]
      const h = /^### (.+)$/.exec(p)
      if (h) {
        flush()
        let id = idPrefix + (ids[h[1]] ?? slugify(h[1])); while (used.has(id)) id += '-x'; used.add(id)
        const ex = /Try it — (E\d)/.exec(h[1])?.[1]
        if (ex) { exercise = ex; pendingAnswer = withAnswers ? answers.find(a => a.exercise === ex) : undefined }
        blocks.push({ kind: 'heading', id, text: h[1], exercise: ex })
        continue
      }
      const img = /^!\[([^\]]*)\]\((figures\/[^)]+\.svg)\)$/.exec(p)
      if (img) {
        flush()
        const cap = /^\*(Figure (\d+)\. [\s\S]+)\*$/.exec(paras[i + 1] ?? '')
        const file = path.basename(img[2])
        const m = meta.get(file)
        if (!cap || !m) throw new Error(`Thirds-Chain Workshop: figure ${file} lacks a caption or manifest entry`)
        const fig: Figure = { n: Number(cap[2]), file, src: `/thirds-chain/figures/${file}`, alt: img[1], title: m.title, caption: cap[1], width: m.width, height: m.height }
        figures.push(fig)
        blocks.push({ kind: 'figure', figure: fig })
        i++
        continue
      }
      // A run of numbered bold-lead paragraphs ("**1. Title.** text") is a list of distinct points: render as cards.
      if (/^\*\*\d+\. /.test(p)) {
        flush()
        const last = blocks[blocks.length - 1]
        if (last?.kind === 'cards') last.items.push(p); else blocks.push({ kind: 'cards', items: [p] })
        continue
      }
      run.push(p)
      // The exercise's own "Check" paragraph closes its prerequisites; the answer panel follows it, never before.
      if (pendingAnswer && /^\*\*Check:\*\*/.test(p)) { flush(); blocks.push({ kind: 'answer', answer: pendingAnswer }); pendingAnswer = undefined }
    }
    flush()
    if (pendingAnswer) throw new Error(`Thirds-Chain Workshop: ${pendingAnswer.exercise} has no Check paragraph`)
    return { blocks, exercise }
  }

  // The introductory chapter comes first in reading order, so Figure 0 is parsed before the numbered sections.
  const ovChunk = chunks.find(c => c.title === OVERVIEW_TITLE)
  if (!ovChunk) throw new Error('Thirds-Chain Workshop: missing overview chapter')
  const ovBlocks = toBlocks(ovChunk.body, '', false, OVERVIEW_IDS).blocks
  const subsections = ovBlocks.flatMap(b => (b.kind === 'heading' ? [{ id: b.id, title: b.text }] : []))
  if (subsections.length !== 9 || subsections.some(x => !Object.values(OVERVIEW_IDS).includes(x.id))) throw new Error('Thirds-Chain Workshop: overview must have its nine known subsections')
  if (ovBlocks[0]?.kind !== 'heading') throw new Error('Thirds-Chain Workshop: overview text before its first subsection')
  const overview: Chapter = { title: OVERVIEW_TITLE, blocks: ovBlocks, subsections }

  const sections: Section[] = []
  for (const c of chunks) {
    const m = /^(\d+) · (.+)$/.exec(c.title)
    if (!m) continue
    const n = Number(m[1])
    const slug = SECTION_SLUGS[n - 1]
    const question = /^\*\*Question:\*\* (.+)$/m.exec(c.body)?.[1] ?? ''
    const { blocks, exercise } = toBlocks(c.body, '', true)
    sections.push({ n, slug, href: `${BASE}/${slug}`, title: m[2], question, blocks, exercise })
  }
  if (sections.length !== 10 || sections.some((s, i) => s.n !== i + 1)) throw new Error('Thirds-Chain Workshop: expected sections 1–10')
  if (sections[9].question) throw new Error('Thirds-Chain Workshop: section 10 unexpectedly has a question line')

  const backPage = (slug: string, title: string, chunkTitles: string[]): Page => {
    const blocks: Block[] = []
    for (const t of chunkTitles) {
      const c = chunks.find(x => x.title === t)
      if (!c) throw new Error(`Thirds-Chain Workshop: missing back-matter section ${t}`)
      blocks.push({ kind: 'heading', id: slugify(t), text: t })
      blocks.push(...toBlocks(c.body, '', false).blocks)
    }
    return { slug, href: `${BASE}/${slug}`, title, blocks }
  }
  const pages = [
    backPage('answer-key', 'Exercise answer and listening key', ['Exercise answer and listening key']),
    backPage('reference', 'Compact reference and practical evaluation', ['Compact reference', 'Practical evaluation']),
    backPage('provenance', 'Provenance and boundaries', ['Provenance and boundaries']),
  ]
  const known = new Set([OVERVIEW_TITLE, 'Exercise answer and listening key', 'Compact reference', 'Practical evaluation', 'Provenance and boundaries'])
  const stray = chunks.filter(c => !/^\d+ · /.test(c.title) && !known.has(c.title))
  if (stray.length) throw new Error(`Thirds-Chain Workshop: unplaced source sections ${stray.map(s => s.title).join(', ')}`)
  if (figures.length !== manifest.figures.length || new Set(figures.map(f => f.file)).size !== figures.length || figures.some((f, i) => f.n !== i))
    throw new Error(`Thirds-Chain Workshop: expected figures 0–${manifest.figures.length - 1} in order, each once, got ${figures.map(f => f.n)}`)

  // Verification record: render its body (the H1 is replaced by the page heading).
  const verification = read('VERIFICATION.md').replace(/^# .+\n+/, '').trim()
  cache = { intro, tagline, overview, sections, pages, figures, answers, verification }
  return cache
}

export const workshop = () => load()
export const sections = () => load().sections
export const sectionBySlug = (slug: string) => load().sections.find(s => s.slug === slug)
export const pageBySlug = (slug: string) => load().pages.find(p => p.slug === slug)

/** Every route the workshop publishes, with titles and descriptions (route discovery, metadata, tests). */
export function routes(): { path: string; title: string; description: string }[] {
  const w = load()
  return [
    { path: BASE, title: NAME, description: 'A supplementary AMF harmonic navigation companion and mini textbook: what the thirds-chain model is, how and why it works, what it makes easier, and ten illustrated sections with exercises and a practice lab.' },
    ...w.sections.map(s => ({ path: s.href, title: `${s.n} · ${s.title}`, description: s.question || 'Locate, play and integrate the model: keyboard and guitar laboratories and a flexible practice loop.' })),
    ...w.pages.map(p => ({ path: p.href, title: p.title, description: `${p.title} for the AMF Thirds-Chain Workshop.` })),
    { path: `${BASE}/read-all`, title: 'Complete workshop on one page', description: 'The overview chapter and all ten sections of the AMF Thirds-Chain Workshop with every answer panel open, for reading straight through or printing.' },
  ]
}
