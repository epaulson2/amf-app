// Thirds-Chain Workshop: source fidelity, structure, link safety and an independent recomputation of the
// workshop's own answer key (the musical facts are checked against interval arithmetic, not retyped).
//   node --experimental-strip-types --no-warnings --import ./tests/register.mjs --test tests/thirds-chain.test.mts
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import provenance from '../lib/thirds-chain/PROVENANCE.json'
import { BASE, mapLink, pageBySlug, routes, sections, workshop } from '../lib/thirds-chain/workshop'

const SOURCE_COMMIT = '70f6b163087d94dc81f5968631318389a60bacfe'

test('vendored files are byte-identical to the pinned AMF commit (sha256 and git blob ids)', () => {
  assert.equal(provenance.upstream_commit, SOURCE_COMMIT)
  assert.equal(provenance.files.length, 16)
  assert.equal(provenance.files.filter(f => f.app_path.endsWith('.svg')).length, 13)
  for (const f of provenance.files) {
    const data = readFileSync(f.app_path)
    assert.equal(createHash('sha256').update(data).digest('hex'), f.sha256, f.app_path)
    const blob = execFileSync('git', ['hash-object', f.app_path]).toString().trim()
    assert.equal(blob, f.git_blob, f.app_path)
  }
})

test('figure manifest hashes match the served SVGs; SVGs carry accessible text and no scripts or remote refs', () => {
  const m = JSON.parse(readFileSync('lib/thirds-chain/source/visual-manifest.json', 'utf8'))
  assert.equal(m.figures.length, 13)
  for (const f of m.figures) {
    const p = `public/thirds-chain/${f.file}`
    const svg = readFileSync(p)
    assert.equal(createHash('sha256').update(svg).digest('hex'), f.sha256, p)
    const s = svg.toString()
    assert.match(s, /role="img"/); assert.match(s, /<title>[^<]+<\/title>/); assert.match(s, /<desc>[^<]+<\/desc>/)
    assert.doesNotMatch(s, /<script|<foreignObject|(xlink:)?href="(https?:)?\/\/|@import|url\(\s*['"]?https?:/i, p)
  }
})

test('ten sections, nine exercises with answer panels after their checks, thirteen distinct figures', () => {
  const w = workshop()
  assert.deepEqual(w.sections.map(s => s.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  assert.deepEqual(w.sections.map(s => s.exercise ?? null), ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', null])
  for (const s of w.sections.slice(0, 9)) {
    const kinds = s.blocks.map(b => b.kind)
    const answerAt = kinds.indexOf('answer')
    assert.ok(answerAt > 0, `section ${s.n} has an answer panel`)
    const before = s.blocks[answerAt - 1]
    assert.ok(before.kind === 'md' && /\*\*Check:\*\*/.test(before.text.split('\n\n').pop()!), `section ${s.n}: answer follows its Check paragraph`)
    assert.equal(kinds.filter(k => k === 'answer').length, 1)
  }
  const figs = w.sections.flatMap(s => s.blocks.flatMap(b => (b.kind === 'figure' ? [b.figure] : [])))
  assert.deepEqual(figs.map(f => f.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13])
  assert.ok(figs.every(f => f.alt.length > 40 && f.caption.startsWith(`Figure ${f.n}. `)))
  assert.equal(w.answers.length, 9)
  assert.match(w.answers[8].note ?? '', /^\*\*Spelling note for E9:\*\*/)
})

test('no source text is dropped: every non-empty README line is represented in the parsed workshop', () => {
  const raw = readFileSync('lib/thirds-chain/source/README.md', 'utf8')
  const w = workshop()
  const md: string[] = [w.tagline, w.intro]
  const add = (bs: typeof w.sections[number]['blocks']) => bs.forEach(b => {
    if (b.kind === 'md') md.push(b.text)
    if (b.kind === 'heading') md.push(b.text)
    if (b.kind === 'figure') md.push(b.figure.alt, b.figure.caption)
  })
  w.sections.forEach(s => { md.push(`${s.n} · ${s.title}`); add(s.blocks) })
  w.pages.forEach(p => add(p.blocks))
  const all = md.join('\n')
  const missing = raw.split('\n').map(l => l.replace(/^#+ /, '').replace(/^!\[(.*)\]\(.*\)$/, '$1').replace(/^\*(Figure .*)\*$/, '$1').replace(/^\*\*(.*)\*\*$/, '$1').trim())
    .filter(l => l && l !== '---' && l !== 'Thirds-Chain Workshop' && !all.includes(l))
  assert.deepEqual(missing, [])
})

test('every source link is mapped to a site route or marked private; no link to the private AMF repo', () => {
  const raw = readFileSync('lib/thirds-chain/source/README.md', 'utf8')
  const hrefs = [...raw.matchAll(/\]\(([^)]+)\)/g)].map(m => m[1]).filter(h => !h.startsWith('figures/'))
  assert.ok(hrefs.length >= 10)
  for (const h of hrefs) {
    const t = mapLink(h)
    if (t.kind === 'internal') assert.match(t.href, /^\/(curriculum|systems|pedagogy)\//)
  }
  assert.throws(() => mapLink('../../unknown.md'))
})

test('route registry: 15 workshop routes under one base, unique, with titles and descriptions', () => {
  const r = routes()
  assert.equal(r.length, 15)
  assert.equal(new Set(r.map(x => x.path)).size, 15)
  assert.ok(r.every(x => x.path.startsWith(BASE) && x.title && x.description))
  assert.ok(pageBySlug('answer-key') && pageBySlug('reference') && pageBySlug('provenance'))
})

// ---- Independent recomputation of the answer key -------------------------------------------------------------
const LET = 'CDEFGAB', NAT: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
const ACC: Record<string, number> = { '': 0, '♯': 1, '♭': -1, '𝄪': 2, '𝄫': -2 }
const parse = (n: string) => ({ l: n[0], pc: (NAT[n[0]] + ACC[n.slice(1)] + 12) % 12 })
const name = (l: string, pc: number) => { let d = (pc - NAT[l] + 12) % 12; if (d > 6) d -= 12; return l + ({ 0: '', 1: '♯', [-1]: '♭', 2: '𝄪', [-2]: '𝄫' } as Record<number, string>)[d] }
/** Spell a root-order stack: each digit = minor (0) or major (1) third; letters advance by two. */
function stack(root: string, code: string): string[] {
  const r = parse(root); let pc = r.pc, li = LET.indexOf(r.l); const out = [root]
  for (const c of code) { pc = (pc + (c === '1' ? 4 : 3)) % 12; li = (li + 2) % 7; out.push(name(LET[li], pc)) }
  return out
}
const key = (e: string) => workshop().answers.find(a => a.exercise === e)!.theory

test('answer key E1–E3 and E9 match independently spelled stacks', () => {
  assert.match(key('E1'), /Above A: C \(0\), C♯ \(1\)\. Above G: B♭ \(0\), B \(1\)\./)
  assert.deepEqual([stack('A', '0')[1], stack('A', '1')[1], stack('G', '0')[1], stack('G', '1')[1]], ['C', 'C♯', 'B♭', 'B'])
  for (const [code, notes] of [['10', 'G B D'], ['01', 'G B♭ D'], ['00', 'G B♭ D♭'], ['11', 'G B D♯']]) {
    assert.equal(stack('G', code).join(' '), notes); assert.ok(key('E2').includes(`${code} ${notes}`))
  }
  for (const [code, notes] of [['100', 'G B D F'], ['101', 'G B D F♯'], ['001', 'G B♭ D♭ F']]) {
    assert.equal(stack('G', code).join(' '), notes); assert.ok(key('E3').includes(`${code}: ${notes}`) || key('E3').includes(`${code} ${notes}`))
  }
  assert.equal(stack('D', '111').join(' '), 'D F♯ A♯ C𝄪'); assert.ok(key('E3').includes('D F♯ A♯ C𝄪'))
  assert.equal(stack('G♭', '001').join(' '), 'G♭ B𝄫 D𝄫 F♭'); assert.ok(key('E9').includes('G♭ B𝄫 D𝄫 F♭'))
})

test('answer key E4–E5: chain codes and ii–V–I qualities by window, all four families', () => {
  const chainCode = (scale: number[]) => { const ch = [0, 2, 4, 6, 1, 3, 5].map(i => scale[i]); return ch.map((p, i) => ((ch[(i + 1) % 7] - p + 12) % 12 === 4 ? '1' : '0')).join('') }
  const fam = { major: [0, 2, 4, 5, 7, 9, 11], mel: [0, 2, 3, 5, 7, 9, 11], hmin: [0, 2, 3, 5, 7, 8, 11], hmaj: [0, 2, 4, 5, 7, 8, 11] }
  assert.equal(chainCode(fam.mel), '0110010'); assert.ok(key('E4').includes('0110010'))
  const Q: Record<string, string> = { '101': 'maj7', '100': '7', '010': 'm7', '001': 'ø7', '011': 'm(maj7)' }
  const sev = (scale: number[], deg: number) => { const c = chainCode([...scale.slice(deg), ...scale.slice(0, deg)].map(x => (x - scale[deg] + 12) % 12)); return Q[c.slice(0, 3)] }
  const iiVI = (s: number[]) => [sev(s, 1), sev(s, 4), sev(s, 0)]
  assert.deepEqual(iiVI(fam.major), ['m7', '7', 'maj7'])
  assert.deepEqual(iiVI(fam.mel), ['m7', '7', 'm(maj7)'])
  assert.deepEqual(iiVI(fam.hmin), ['ø7', '7', 'm(maj7)'])
  assert.deepEqual(iiVI(fam.hmaj), ['ø7', '7', 'maj7'])
  for (const s of ['Em7–A7–Dmaj7', 'Em7–A7–Dm(maj7)', 'Eø7–A7–Dm(maj7)', 'Eø7–A7–Dmaj7']) assert.ok(key('E5').includes(s), s)
})

test('answer key E8: the four natural-thirds completions of A minor pentatonic', () => {
  // Chain A C E G, then G→?→D and D→?→A each split 4+3 or 3+4.
  const sols = [['B', 'F♯', 'Dorian'], ['B', 'F', 'Aeolian'], ['B♭', 'F♯', 'Dorian ♭2'], ['B♭', 'F', 'Phrygian']]
  for (const [x, y, mode] of sols) {
    const gx = (parse(x).pc - 7 + 12) % 12, dy = (parse(y).pc - 2 + 12) % 12
    assert.ok([3, 4].includes(gx) && [3, 4].includes(dy), `${x}/${y} splits the fifths`)
    assert.ok(key('E8').includes(`${x}+${y}: ${mode}`), mode)
  }
})

test('sections list is stable and slugs are short', () => {
  assert.deepEqual(sections().map(s => s.slug), ['two-operations', 'four-triads', 'seventh-chords', 'closed-chain', 'sliding-windows', 'extensions', 'tps-placement', 'pentatonic', 'spelling-and-limits', 'practice-lab'])
})
