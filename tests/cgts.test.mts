// CGTS Sprint 01: source fidelity, musical correctness and inventory checks. Musical facts in lib/cgts/music.ts
// are compared with tables parsed from the vendored syllabus/guide — never with retyped expectations alone.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import {
  BASS, CLAVE, cyclicGaps, EM_CMAJ7, fretted, MIDDLE, MOTIF, RHYTHMS, SEED_GRID, SOLMIZATION_AXIS, STILL_CURRENT, STOP_MAP,
  stops, TUNING, WEEK1_ROUTE, INTERVAL_COLORS, intervalFromE,
} from '../lib/cgts/music'
import { readSource, splitGuide, walk, section, type Block } from '../lib/cgts/source'
import { chapterBlocks, chapters, routes, weekBlocks, syllabusExcerpt, mapHref } from '../lib/cgts/registry'
import { FIGURES, ASSET_IDS, PLACEMENTS } from '../lib/cgts/figures'
import provenance from '../lib/cgts/source/PROVENANCE.json'

const SYL = readSource('sprint-01-establish.md')
const GUIDE = readSource('sprint-01-teaching-guide.md')
const rows = (md: string) => md.split('\n').filter(l => /^\|/.test(l)).slice(2).map(l => l.split('|').slice(1, -1).map(c => c.trim()))
const tableAfter = (md: string, marker: string) => {
  const at = md.indexOf(marker)
  assert.ok(at >= 0, `marker ${marker}`)
  const lines = md.slice(at).split('\n')
  const s = lines.findIndex(l => l.startsWith('|'))
  const e = lines.findIndex((l, i) => i > s && !l.startsWith('|'))
  return rows(lines.slice(s, e).join('\n'))
}
const SLOTS = ['1', '&', '2', '&', '3', '&', '4', '&']

test('vendored sources match provenance hashes and the upstream blobs named in the spec', () => {
  for (const f of provenance.files) {
    const raw = readFileSync(`lib/cgts/source/${f.file}`)
    assert.equal(createHash('sha256').update(raw).digest('hex'), f.sha256, f.file)
    // git blob id = sha1("blob <len>\0" + bytes)
    const blob = createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${raw.length}\0`), raw])).digest('hex')
    assert.equal(blob, f.upstream_blob, `${f.file} git blob`)
  }
  assert.deepEqual(provenance.files.map(f => f.upstream_blob).sort(), [
    '951c3f7e315ff5f5016428ae00abe1e064bdc45a', 'b3bdeafadce684e1bad62281a97e3f8b8e1664d8', 'd55b4eb2078b7724470765517e0a7d623d84e4a1',
  ].sort())
})

test('tuning and every core string/fret position resolve to the stated sounding pitch', () => {
  assert.deepEqual(TUNING.map(t => t.open), ['E2', 'A2', 'D3', 'G3', 'B3', 'E4'])
  for (const n of [...BASS.B0, ...BASS.B1, ...MOTIF.M, ...MOTIF['M-home']]) assert.equal(fretted(n.string, n.fret), n.pitch)
  assert.equal(fretted(MIDDLE.string, MIDDLE.fret), MIDDLE.pitch)
  assert.equal(fretted(3, 4), 'B3') // same pitch as open string 2
})

test('bass family B0/B1 equals syllabus §2 table', () => {
  const t = tableAfter(SYL, '| ID | 1 | 2 | 3 | 4 |')
  const fmt = (ns: typeof BASS.B0) => ns.map(n => `${n.pitch} (${n.string}/${n.fret})`)
  assert.deepEqual(t[0].slice(1, 5), fmt(BASS.B0))
  assert.deepEqual(t[1].slice(1, 5), fmt(BASS.B1))
  assert.deepEqual(BASS.B1.map(n => n.pitch), ['E2', 'B2', 'E3', 'E2'])
})

test('motif M / M-home and optional middle equal syllabus §3', () => {
  const t = tableAfter(SYL, '| Pitch | String/fret |')
  assert.deepEqual(t.map(r => [r[0], r[1]]), MOTIF.M.map(n => [n.pitch, `${n.string}/${n.fret}`]))
  assert.match(SYL, /\*\*M-home \(answer\): E4 → G4 → E4\.\*\*/)
  assert.deepEqual(MOTIF['M-home'].map(n => n.pitch), ['E4', 'G4', 'E4'])
  assert.match(SYL, /open B3 \(2\/0, RH i\), attacked on & of beat 1; allow it to ring until & of beat 4/)
  assert.equal(MIDDLE.attackSlot, 1); assert.equal(MIDDLE.releaseSlot, 7)
})

test('R0–R3 onset slots, gaps and A/H grids equal syllabus §4', () => {
  const t = tableAfter(SYL, '| Rhythm ID | Slots |')
  for (const r of t) {
    const id = r[0].split(' ')[0] as keyof typeof RHYTHMS
    assert.deepEqual(r[1].split(',').map(Number), [...RHYTHMS[id].slots], id)
    assert.deepEqual(r[2].split('+').map(Number), [...RHYTHMS[id].gaps], id)
    assert.deepEqual(cyclicGaps(RHYTHMS[id].slots), [...RHYTHMS[id].gaps], `${id} cyclic gaps`)
    const grid = r.slice(3, 11)
    assert.deepEqual(grid.map((c, i) => (c === 'A' ? i : -1)).filter(i => i >= 0), [...RHYTHMS[id].slots], `${id} grid`)
  }
  assert.equal(t.length, 4)
})

test('combined seed grid equals syllabus §4 and guide §7 grids', () => {
  for (const md of [SYL, GUIDE]) {
    const t = tableAfter(md, md === SYL ? '| Voice / slot |' : '| Count | 1 | & | 2 | & | 3 | & | 4 | & |\n|---|---|---|---|---|---|---|---|---|\n| Upper')
    assert.deepEqual(t[0].slice(1), [...SEED_GRID.upper])
    assert.deepEqual(t[1].slice(1), [...SEED_GRID.middle])
    assert.deepEqual(t[2].slice(1), [...SEED_GRID.bass])
  }
})

test('son clave and quarter pulse equal syllabus §5; stops follow the Rhythm Code definition', () => {
  const t = tableAfter(SYL, '| Orientation |')
  assert.deepEqual(t.map(r => [r[0], r[1].split(' ')[0].split(',').map(Number), r[2].split(' ')[0].split(',').map(Number)]),
    Object.entries(CLAVE).map(([k, [a, b]]) => [k, [...a], [...b]]))
  // Stops: attack whose next slot (cyclic) has no attack — independent of duration.
  assert.deepEqual(stops([0, 3, 6]), [0, 3, 6]) // R1: every attack a stop
  assert.deepEqual(stops([0, 2, 6]), [0, 2, 6]) // R0
  assert.deepEqual(stops([0, 2, 5]), [0, 2, 5]) // R3 stops at beat 2 (slot 2)
  assert.deepEqual(stops([0, 1, 2, 6]), [2, 6]) // guide example: attacks 1, &1, 2, 4 → stops 2 and 4
  assert.deepEqual(stops([0, 1, 2, 4, 6]), [2, 4, 6]) // guide Rhythm B
  assert.deepEqual(stops([0, 1, 2, 3, 4, 5, 6, 7]), []) // accent-only continuous eighths: no stops
  assert.deepEqual(stops([7, 0]), [0]) // &4 followed across the seam by beat 1 is not a stop
  // Corrected CG-14 example: G 1, A &1, B 2, E 4 → stops B (slot 2) and E (slot 6).
  assert.deepEqual(stops([0, 1, 2, 6]), [2, 6])
  // Guide worked example: modified 2–3 cycle on 16 slots.
  assert.deepEqual(stops([2, 4, 7, 11, 14], 16), [2, 4, 7, 11, 14])
})

test('original stop-placement map equals guide §5 table and syllabus §5 prose', () => {
  const t = tableAfter(GUIDE, '| Side / count |')
  assert.deepEqual(t[0].slice(1), [...STOP_MAP.twoSide])
  assert.deepEqual(t[1].slice(1), [...STOP_MAP.threeSide])
  // syllabus: three-side &2 and 4 emphasized, 2 rare; two-side 2, 3, &4 emphasized, &2 rare.
  const idx = (a: readonly string[], v: string) => a.map((x, i) => (x === v ? i : -1)).filter(i => i >= 0)
  assert.deepEqual(idx(STOP_MAP.threeSide, 'F'), [3, 6]); assert.deepEqual(idx(STOP_MAP.threeSide, 'R'), [2])
  assert.deepEqual(idx(STOP_MAP.twoSide, 'F'), [2, 4, 7]); assert.deepEqual(idx(STOP_MAP.twoSide, 'R'), [3])
})

test('Emotional Map axis keeps DO–SO–MI–LA–RE–TI–FA with LA central and G = DO', () => {
  assert.deepEqual(SOLMIZATION_AXIS.map(s => s.syllable), ['DO', 'SO', 'MI', 'LA', 'RE', 'TI', 'FA'])
  assert.equal(SOLMIZATION_AXIS[3].syllable, 'LA'); assert.equal(SOLMIZATION_AXIS[3].pitch, 'E')
  const t = tableAfter(GUIDE, '| G | A | B | C | D | E | F♯ |')
  const header = ['G', 'A', 'B', 'C', 'D', 'E', 'F♯']
  for (const s of SOLMIZATION_AXIS) assert.equal(t[0][header.indexOf(s.pitch)], s.syllable)
  assert.match(GUIDE, /DO–SO–MI–LA–RE–TI–FA \(LA central\)/)
  const deg: Record<string, string> = { E: '1', 'F♯': '2', G: '♭3', A: '4', B: '5', C: '♭6', D: '♭7' }
  for (const s of SOLMIZATION_AXIS) assert.equal(s.eDegree, deg[s.pitch])
  assert.deepEqual(EM_CMAJ7.em.notes, ['E2', 'E3', 'G3', 'B3']); assert.deepEqual(EM_CMAJ7.cmaj7.notes, ['C3', 'E3', 'G3', 'B3'])
  assert.match(SYL, /E2–E3–G3–B3; 6\/0,4\/2,3\/0,2\/0\) then Cmaj7 \(C3–E3–G3–B3; 5\/3,4\/2,3\/0,2\/0\)/)
})

test('Week 1 and Still Current routes equal syllabus §8', () => {
  assert.match(SYL, /Bars 1–2 play M\/R0; bar 3 play M-home\/R0; bar 4 choose M\/R0 if looping, or M-home\/R0 if closing/)
  assert.deepEqual(WEEK1_ROUTE.map(r => r.melody), ['M/R0', 'M/R0', 'M-home/R0', 'M/R0 if looping, or M-home/R0 if closing'])
  const t = tableAfter(SYL, '| Bars | Bass | Melody | Middle |')
  assert.deepEqual(t, STILL_CURRENT.map(r => [r.bars, r.bass, r.melody, r.middle, r.purpose]))
})

test('interval palette and colour mapping', () => {
  assert.equal(INTERVAL_COLORS.length, 13)
  assert.equal(INTERVAL_COLORS[0], '#76848C'); assert.equal(INTERVAL_COLORS[7], '#347B97'); assert.equal(INTERVAL_COLORS[12], '#89845D')
  assert.deepEqual(['E4', 'F♯4', 'G4', 'B3'].map(intervalFromE), [0, 2, 3, 7])
})

test('guide splits into exactly 8 chapters with 28 deeper readings (3/4/3/3/5/4/3/3), no text lost', () => {
  const g = splitGuide()
  assert.equal(g.chapters.length, 8)
  const counts = g.chapters.map(c => {
    let n = 0
    walk(chapterBlocks(c.slug), b => { if (b.kind === 'details') n++ })
    return n
  })
  assert.deepEqual(counts, [3, 4, 3, 3, 5, 4, 3, 3])
  assert.equal(counts.reduce((a, b) => a + b), 28)
  // Reassembling the pieces reproduces the source exactly.
  const re = ['# ' + g.title, '## ' + g.subtitle, g.preamble, ...g.chapters.flatMap(c => [`## ${c.heading}`, c.body]), '## Source notes and scope', g.sourceNotes].join('\n')
  assert.equal(re, GUIDE)
})

test('every guide paragraph, table row and heading survives block parsing and placement', () => {
  const g = splitGuide()
  for (const c of g.chapters) {
    const text: string[] = []
    walk(chapterBlocks(c.slug), (b: Block) => {
      if (b.kind === 'md') text.push(b.text)
      if (b.kind === 'heading') text.push(b.text)
      if (b.kind === 'details') text.push(b.summary)
    })
    const joined = text.join('\n')
    for (const line of c.body.split('\n').map(l => l.trim()).filter(Boolean)) {
      if (/^<\/?(details|summary)>/.test(line)) continue
      const plain = line.replace(/^#+ /, '').replace(/^<summary>(.*)<\/summary>$/, '$1')
      assert.ok(joined.includes(plain), `chapter ${c.n} lost: ${plain.slice(0, 80)}`)
    }
  }
})

test('18 unique asset IDs accounted for, files and hashes match the manifest, corrections recorded', () => {
  assert.equal(new Set(ASSET_IDS).size, 18)
  assert.deepEqual(ASSET_IDS, Array.from({ length: 18 }, (_, i) => `CG-${String(i + 1).padStart(2, '0')}`))
  const pub = readdirSync('public/cgts/month-01')
  const prov = JSON.parse(readFileSync('lib/cgts/assets-provenance.json', 'utf8'))
  for (const a of prov.assets) {
    const file = a.served_file
    assert.ok(pub.includes(file), file)
    assert.equal(createHash('sha256').update(readFileSync(`public/cgts/month-01/${file}`)).digest('hex'), a.served_sha256, file)
  }
  for (const c of prov.corrections) {
    assert.equal(createHash('sha256').update(readFileSync(`public/cgts/month-01/${c.corrected_file}`)).digest('hex'), c.corrected_sha256)
  }
  for (const f of FIGURES.filter(x => x.src)) assert.ok(pub.includes(f.src!.split('/').pop()!), f.id)
  // Figures that differ from the seed must never be presented as core.
  for (const id of ['CG-04', 'CG-05', 'CG-17']) assert.equal(FIGURES.find(f => f.id === id)!.status, 'example')
  for (const id of ['CG-16', 'CG-18']) assert.equal(FIGURES.find(f => f.id === id)!.status, 'supplemental')
  assert.equal(FIGURES.find(f => f.id === 'CG-15')!.status, 'optional')
  // Corrected derivatives are what the chapters use.
  for (const id of ['CG-07', 'CG-08', 'CG-14']) assert.match(FIGURES.find(f => f.id === id)!.src!, /-s01\.svg$/)
  const cg14 = readFileSync('public/cgts/month-01/CG-14-understanding-stops-s01.svg', 'utf8')
  assert.doesNotMatch(cg14, /last note before a rest/)
  assert.equal((cg14.match(/>STOP</g) ?? []).length, 2)
  assert.doesNotMatch(readFileSync('public/cgts/month-01/CG-08-root-fifth-octave-s01.svg', 'utf8'), /repeating thumb pattern/)
  assert.doesNotMatch(readFileSync('public/cgts/month-01/CG-07-e-minor-environment-s01.svg', 'utf8'), /D♯/)
  // Every served SVG is free of scripts and external references.
  for (const f of pub.filter(p => p.endsWith('.svg'))) {
    assert.doesNotMatch(readFileSync(`public/cgts/month-01/${f}`, 'utf8'), /<script|javascript:|href="http|<foreignObject|onload=/i, f)
  }
})

test('placement map resolves and every chapter has its required figures', () => {
  const placed = (slug: string) => { const ids: string[] = []; walk(chapterBlocks(slug), b => { if (b.kind === 'figure') ids.push(b.figure) }); return ids }
  assert.deepEqual(placed('chapter-01'), ['CG-01', 'CG-02'])
  for (const id of ['CG-03', 'CG-07', 'CG-06', 'CG-08']) assert.ok(placed('chapter-02').includes(id), id)
  for (const id of ['S01-CONTOUR', 'S01-SEED', 'CG-04', 'CG-17']) assert.ok(placed('chapter-03').includes(id), id)
  for (const id of ['CG-11', 'CG-12', 'S01-RHYTHMS']) assert.ok(placed('chapter-04').includes(id), id)
  for (const id of ['CG-13', 'CG-14']) assert.ok(placed('chapter-05').includes(id), id)
  assert.ok(placed('chapter-06').includes('S01-AXIS'))
  for (const id of ['S01-SEED', 'CG-05']) assert.ok(placed('chapter-07').includes(id), id)
  // Every asset appears in a chapter or the reference index (CG-09 is reference-only by design).
  const used = new Set(Object.keys(PLACEMENTS).flatMap(placed))
  for (const id of ASSET_IDS) assert.ok(used.has(id) || id === 'CG-09', id)
})

test('week paths come from syllabus §9 / guide §8 rows', () => {
  const syl = rows(syllabusExcerpt('## 9. Two-week syllabus'))
  for (const w of [1, 2] as const) {
    const b = weekBlocks(w)
    assert.equal(b.length, 3)
    b.forEach((x, i) => { assert.equal(x.practice, syl[(w - 1) * 3 + i][1]); assert.equal(x.music, syl[(w - 1) * 3 + i][2]) })
  }
})

test('18 routes; source links map to site routes, private research records are never linked', () => {
  assert.equal(routes().length, 18)
  assert.equal(new Set(routes().map(r => r.path)).size, 18)
  assert.equal(chapters().length, 8)
  const links = [...GUIDE.matchAll(/\]\(([^)]+)\)/g), ...SYL.matchAll(/\]\(([^)]+)\)/g), ...readSource('phase-01-foundations.md').matchAll(/\]\(([^)]+)\)/g)].map(m => m[1])
  for (const l of links) {
    const m = mapHref(l)
    if (/research|master-research-plan/.test(l)) assert.equal(m.kind, 'private', l)
    else assert.notEqual(m.kind, 'private', l)
  }
  assert.ok(section(SYL, '4. Transform').includes('R0 — even-beat placement'))
})
