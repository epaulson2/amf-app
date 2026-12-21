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
import { parseBlocks, readSource, Slugger, splitDaily, splitGuide, splitLesson, lessonFile, orientationBlocks, walk, section, type Block } from '../lib/cgts/source'
import { chapterBlocks, chapterDays, chapterReadingDays, chapters, dayBlocks, days, routes, syllabusExcerpt, mapHref, weekDays, learnHref, practiceHref, isLearningPublished, publishedLearning, learningStatus } from '../lib/cgts/registry'
import { lessonFigureSrc, lessonMeta } from '../lib/cgts/learning'
import { freqOf, positionLabel, timeline } from '../lib/cgts/synth'
import { FIGURES, ASSET_IDS, PLACEMENTS, DAILY_NOTES, FIGURE_BY_ID } from '../lib/cgts/figures'
import provenance from '../lib/cgts/source/PROVENANCE.json'
import { phase01Sprints, plannedSprints, sprintProgression } from '../lib/cgts/track'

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
  // Dec 18 revision (AMF 739ec7c): daily manual v3.1, syllabus v1.2, Phase 01 v1.9, Phase 02/03 v1.5; guide v2.2 unchanged.
  // CGTS-01F (AMF c639d0f): orientation v1.0 (654faa7, authored at 05ed5dc) and Learning · Lesson 1 (dab52dc).
  // Non-lesson snapshots are unchanged by CGTS-01G; Lesson 1 text stays at its locked, owner-approved blob.
  assert.deepEqual(provenance.files.filter(f => !f.file.startsWith('learning-')).map(f => f.upstream_blob).sort(), [
    'c68bacb8c31e93965f8ed34f0fff852ad98c940a', '89cd5fd2b11941f07b75e7fd2f7372b4de068875',
    'bbe6eded9dac84392eace6381fc28108cecab847', '6e0c4caf8f26b8a9b7e6ae6e96dab6fd5a40468d',
    '4a96cce0abe0c558c80a8ac09caa87f5317874b5', 'b6c676e443021e8d611d8394cd61c89e9e1b2e8c',
    '654faa70cc7f95c1a22c1ac20721468672cc519b',
  ].sort())
  // Lesson 1 stays locked; CGTS-01H applied only the owner-approved F04 provenance correction (dab52dc → 4df409c:
  // three citation passages; no instruction, figure, music, station, check or heading changed).
  assert.equal(provenance.files.find(f => f.file === 'learning-01.md')!.upstream_blob, '4df409cb512342fe2fb8ff03abe53386851cf72f', 'Lesson 1 locked (F04 provenance only)')
  assert.equal(provenance.files.find(f => f.file === 'learning-01.meta.json')!.upstream_blob, '93db49005c0af4dded2e7e6de55f4ce08d2b2720', 'Lesson 1 presentation data unchanged')
  // Every published Learning lesson is a text + presentation-data pair from AMF day-NN-textbook/.
  for (const n of publishedLearning()) {
    const nn = String(n).padStart(2, '0')
    assert.equal(provenance.files.find(f => f.file === `learning-${nn}.md`)!.upstream_path, `04-curriculum/classical-guitar-trance/curriculum/t01/phase-01/day-${nn}-textbook/lesson.md`)
    assert.equal(provenance.files.find(f => f.file === `learning-${nn}.meta.json`)!.upstream_path, `04-curriculum/classical-guitar-trance/curriculum/t01/phase-01/day-${nn}-textbook/meta.json`)
  }
  // Syllabus v1.2 changes prose only: every score table row and fenced grid is byte-identical to v1.1.
  const grid = (t: string) => { const out: string[] = []; let f = false; for (const l of t.split('\n')) { if (l.startsWith('```')) { f = !f; out.push(l); continue } if (f || l.startsWith('|')) out.push(l) } return out }
  const g = grid(readFileSync('lib/cgts/source/sprint-01-establish.md', 'utf8'))
  assert.equal(g.length, 64)
  assert.equal(createHash('sha256').update(g.join('\n')).digest('hex'), '415fe17380c2ada91fafe7921cb63230afb3f87137fc439d73f25a2b50ba1b45', 'syllabus v1.1 score tables unchanged')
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

const V20_READINGS = [
  "Why a repeated sound can become a musical world",
  "Three timescales: beat, loop and journey",
  "Energy, expectation and the art of taking things away",
  "Tonal home, reference triad and the actual sounding chord",
  "Why a pedal and a moving ostinato belong to the same family",
  "Navigating Zone 1 through landmarks rather than memorizing every fret",
  "The classical-guitar sound: preparation, attack and release",
  "What gives a motif identity? Pitch, contour and time",
  "Independent voices: simultaneous, separate and sustained events",
  "Presence, balance and complementary roles",
  "How to read the rhythmic grid as a musician, not a sequencer",
  "Additive grouping, maximal evenness and cyclic phase",
  "Pulse, metrical weight, syncopation and accents",
  "The role of clave in a musical ensemble",
  "Build the two-bar timeline one side at a time",
  "Bodzsar's stops: a precise way to analyze rhythmic placement",
  "Reading the original stop-placement map without turning it into a rulebook",
  "Anticipation, accents and hidden rhythmic layers",
  "From note names to musical roles: three perspectives",
  "How Bodzsar's stability axis works, especially in minor",
  "The four regions: how chord support changes the meaning of an axis",
  "Pillar notes, arrival and designing an emotional phrase",
  "From separate parts to a complete musical texture",
  "How ALTER generates a form without becoming a fixed recipe",
  "Listening back: evaluate musical intent, not a scorecard",
  "How to use a small musical vocabulary for two weeks",
  "Separate knowing, hearing and doing",
  "A personal creative notebook and meaningful readiness"
]

test('guide v2.2: 8 chapters, 35 readings (4/5/4/4/5/5/4/4) = all 28 v2.0 readings + workshops A–G in mapped chapters', () => {
  const per = chapters().map(c => { const s: string[] = []; walk(chapterBlocks(c.slug), b => { if (b.kind === 'details') s.push(b.summary) }); return s })
  assert.deepEqual(per.map(s => s.length), [4, 5, 4, 4, 5, 5, 4, 4])
  const all = per.flat()
  assert.equal(all.length, 35)
  assert.equal(V20_READINGS.length, 28)
  for (const r of V20_READINGS) assert.ok(all.includes(r), `v2.0 reading lost: ${r}`)
  const where = (w: string) => per.findIndex(s => s.some(x => x.startsWith(`Workshop ${w} — `))) + 1
  assert.deepEqual(['A', 'C', 'D', 'B', 'E', 'F', 'G'].map(where), [1, 2, 3, 4, 6, 7, 8])
  assert.equal(all.filter(s => /^Workshop [A-G] — /.test(s)).length, 7)
  assert.ok(!per[4].some(s => s.startsWith('Workshop')), 'chapter 5 has no workshop')
  // Each workshop sits after the chapter's original readings (inside its deeper-study section).
  per.forEach(s => { const k = s.findIndex(x => x.startsWith('Workshop')); if (k >= 0) assert.equal(k, s.length - 1) })
})

test('guide splits into exactly 8 chapters, no text lost', () => {
  const g = splitGuide()
  assert.equal(g.chapters.length, 8)
  const counts = g.chapters.map(c => {
    let n = 0
    walk(chapterBlocks(c.slug), b => { if (b.kind === 'details') n++ })
    return n
  })
  assert.deepEqual(counts, [4, 5, 4, 4, 5, 5, 4, 4])
  assert.equal(counts.reduce((a, b) => a + b), 35)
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
  for (const f of FIGURES.filter(x => x.src && !x.inline)) assert.ok(pub.includes(f.src!.split('/').pop()!), f.id)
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

test('six CGX workshop SVGs: blobs match AMF README, one Markdown image each in its workshop, safe, mapped locally', () => {
  const prov = JSON.parse(readFileSync('lib/cgts/assets-provenance.json', 'utf8')).supplemental_sprint01
  const blobs: Record<string, string> = {
    'CGX-01': 'e8bf21f3a309d0abdd83034267f9dadd77f57f77', 'CGX-02': '200fbd4e8b2226eba1da7bf7478ade326fe56284',
    'CGX-03': '7ca027fa38fd864f61d80f00ce8d03840cb222f6', 'CGX-04': 'dedf152084becc56e6a5128bc957453cbae5acec',
    'CGX-05': 'f8afd63969b75c89e7f22a3f8c7114ead7da5b41', 'CGX-06': '338547b2e880cd8ee8c07102af7bc633c33dee63',
  }
  assert.equal(prov.assets.length, 6)
  for (const a of prov.assets) {
    const raw = readFileSync(`public/cgts/sprint-01-enrichment/${a.file}`)
    const blob = createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${raw.length}\0`), raw])).digest('hex')
    assert.equal(blob, blobs[a.id], a.id)
    assert.doesNotMatch(raw.toString(), /<script|javascript:|href="http|<foreignObject|onload=|<image/i, a.id)
  }
  const expected: Record<string, number> = { 'CGX-01': 2, 'CGX-02': 3, 'CGX-03': 4, 'CGX-04': 7, 'CGX-05': 6, 'CGX-06': 7 }
  for (const [id, n] of Object.entries(expected)) {
    const body = splitGuide().chapters[n - 1].body
    assert.equal(body.split(`/${id}-`).length - 1, 1, `${id} once in chapter ${n}`)
    const img = new RegExp(`!\\[${id}:[^\\]]+\\]\\(([^)]+)\\)`).exec(body)!
    assert.deepEqual(mapHref(img[1]), { kind: 'internal', href: `/cgts/sprint-01-enrichment/${img[1].split('/').pop()}` })
    assert.equal(FIGURES.find(f => f.id === id)!.status, 'workshop')
  }
  assert.equal(new Set([...ASSET_IDS, ...Object.keys(blobs)]).size, 24)
  assert.equal(mapHref('../../../visual-library/sprint-01-enrichment/README.md').kind, 'private')
})

test('12 revised sprint outlines parse with core harmony/rhythm, evidence and optional depth; only P01 S01 open', () => {
  const p2 = plannedSprints('phase-02-expansion.md'), p3 = plannedSprints('phase-03-creative-freedom.md')
  assert.deepEqual(p2.map(s => s.weeks), ['9–10', '11–12', '13–14', '15–16'])
  assert.deepEqual(p3.map(s => s.weeks), ['17–18', '19–20', '21–22', '23–24'])
  assert.deepEqual(p2.map(s => s.zones), ['1–3', '1–3', '1–4', '1–4'])
  const prog = sprintProgression()
  assert.deepEqual(prog.map(r => r.track), Array.from({ length: 12 }, (_, i) => `S${String(i + 1).padStart(2, '0')}`))
  assert.deepEqual(prog.map(r => r.zones), ['1', '1', '1–2', '1–2', '1–3', '1–3', '1–4', '1–4', '1–4', '1–4', '1–4', '1–4'])
  for (const r of prog) for (const k of ['harmony', 'rhythm', 'evidence', 'optional'] as const) assert.ok(r[k].length > 20, `${r.track} ${k}`)
  // Sprint 01 core = what the revised daily lessons teach; triplets (S05), 6/8 vs 3/4 (S07), inverse harmonization (S09).
  assert.match(prog[0].harmony, /Em→C \(m8M\) and C→Em \(M4m\)/); assert.match(prog[0].rhythm, /4\/4 Lap Map/)
  assert.match(prog[4].rhythm, /triplets/); assert.match(prog[6].rhythm, /6\/8/); assert.match(prog[8].harmony, /inverse harmonization/)
  assert.deepEqual(phase01Sprints().map(s => s.status), ['open', 'planned', 'planned', 'planned'])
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

// ---- CGTS-01D: integrated daily course --------------------------------------------------------------------------
const DAILY = readSource('sprint-01-daily-lessons.md')
const readingsOf = (md: string) => [...md.matchAll(/^<details>\n<summary>(.*)<\/summary>\n([\s\S]*?)\n<\/details>$/gm)].map(m => ({ summary: m[1], body: m[2] }))
const coreOf = (md: string) => md.replace(/^<details>\n[\s\S]*?\n<\/details>$/gm, '')
const dailyDays = splitDaily().days

test('daily manual: 14 ordered days with objective and prerequisites; split reassembles the source exactly', () => {
  const d = splitDaily()
  assert.deepEqual(d.days.map(x => x.n), Array.from({ length: 14 }, (_, i) => i + 1))
  assert.deepEqual(d.days.map(x => x.week), [1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2])
  assert.equal(new Set(d.days.map(x => x.title)).size, 14)
  const re = [d.title.replace(/^/, '# '), d.preamble, ...d.days.flatMap(x => [`## Day ${String(x.n).padStart(2, '0')} — ${x.title}`, x.body]), '## Source notes and scope', d.sourceNotes].join('\n')
  assert.equal(re, DAILY)
  for (const x of d.days) for (const h of ['Learn', 'Hear and explore', 'At the guitar']) assert.match(x.body, new RegExp(`^### ${h}`, 'm'), `Day ${x.n} ${h}`)
  for (const x of d.days.slice(0, 13)) assert.match(x.body, /^### Create and reflect$/m, `Day ${x.n} create`)
  assert.match(d.days[13].body, /^### Reflect/m)
  assert.deepEqual(weekDays(1).map(x => x.n), [1, 2, 3, 4, 5, 6, 7])
})

test('all 35 v2.2 readings appear exactly once across the days, original bodies intact (orientation additions allowed)', () => {
  const guide = readingsOf(GUIDE)
  const daily = readingsOf(DAILY)
  assert.equal(guide.length, 35); assert.equal(daily.length, 35)
  assert.deepEqual([...daily.map(r => r.summary)].sort(), [...guide.map(r => r.summary)].sort())
  for (const g of guide) {
    const d = daily.find(r => r.summary === g.summary)!
    const lines = new Set(d.body.split('\n'))
    for (const l of g.body.split('\n').filter(x => x.trim())) assert.ok(lines.has(l), `${g.summary}: lost line ${l.slice(0, 70)}`)
  }
  assert.deepEqual(days().map(x => x.readings), [0, 3, 2, 3, 1, 2, 2, 3, 5, 1, 6, 3, 1, 3])
  const ws = (w: string) => dailyDays.find(x => x.body.includes(`<summary>Workshop ${w} — `))!.n
  assert.deepEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(ws), [7, 5, 2, 4, 11, 12, 14])
  assert.equal(walkCount(dayBlocks('day-01')), 0, 'Day 1 has no optional readings')
})
function walkCount(b: Block[]) { let n = 0; walk(b, x => { if (x.kind === 'details') n++ }); return n }

test('figure markers resolve to known figures; 21 lesson-mapped asset IDs, 3 reference-only, 4 diagrams; daily notes for every marker', () => {
  const markers = [...DAILY.matchAll(/^\[\[figure:([A-Z0-9-]+)\]\]$/gm)].map(m => m[1])
  assert.equal(markers.length, 20)
  assert.equal((DAILY.match(/\[\[/g) ?? []).length, 20, 'no malformed markers')
  for (const id of markers) { assert.ok(FIGURE_BY_ID.has(id), id); assert.ok(DAILY_NOTES[id], `daily note ${id}`) }
  const images = [...DAILY.matchAll(/!\[(CGX-\d\d):/g)].map(m => m[1])
  assert.deepEqual(images.sort(), ['CGX-01', 'CGX-02', 'CGX-03', 'CGX-04', 'CGX-05', 'CGX-06'])
  const used = new Set([...markers, ...images])
  const assets = [...ASSET_IDS, 'CGX-01', 'CGX-02', 'CGX-03', 'CGX-04', 'CGX-05', 'CGX-06']
  assert.equal(assets.filter(id => used.has(id)).length, 21)
  assert.deepEqual(assets.filter(id => !used.has(id)).sort(), ['CG-09', 'CG-16', 'CG-18'])
  for (const id of ['S01-CONTOUR', 'S01-SEED', 'S01-RHYTHMS', 'S01-AXIS']) assert.ok(used.has(id), id)
  // Day 1 shows only the pulse diagram and overviews; no early two-string offbeat drill in its note.
  assert.match(DAILY_NOTES['CG-11'], /not part of today/)
  for (const id of ['CG-12', 'CG-13']) assert.match(DAILY_NOTES[id], /later/)
  // Figure placement by day (audit table).
  const at = (id: string) => dailyDays.filter(x => x.body.includes(`[[figure:${id}]]`) || x.body.includes(`![${id}:`)).map(x => x.n)
  assert.deepEqual(at('CG-11'), [1]); assert.deepEqual(at('CG-12'), [5]); assert.deepEqual(at('CG-13'), [6]); assert.deepEqual(at('CGX-04'), [8, 12])
  assert.deepEqual(at('CG-15'), [9]); assert.deepEqual(at('CG-04'), [11]); assert.deepEqual(at('CG-05'), [13]); assert.deepEqual(at('S01-SEED'), [11])
})

test('daily music equals the syllabus: R0/R1 grids, B0, M, Day 7 four-bar route, Day 13 Still Current table', () => {
  const d = (n: number) => dailyDays[n - 1].body
  const r0 = tableAfter(d(2), '| M/R0 |'.replace('| M/R0 |', '| Count | 1 | &1 |'))
  assert.deepEqual(r0[0].slice(1).map((c, i) => (c !== 'H' ? i : -1)).filter(i => i >= 0), [...RHYTHMS.R0.slots])
  assert.deepEqual(r0[0].slice(1), ['E4', 'H', 'G4', 'H', 'H', 'H', 'F♯4', 'H'])
  const b0 = tableAfter(d(1), '| Count | 1 | &1 |')
  assert.deepEqual(b0[0].slice(1), [...SEED_GRID.bass])
  assert.match(d(2), /M is the original upper melody, E4–G4–F♯4/); assert.match(d(4), /E4–G4–E4/)
  assert.match(d(2), /R0 uses slots 0, 2, 6/)
  const r1row = DAILY.split('\n').find(l => /^\| (M\/R1|R1)[^|]*\| E4 \|/.test(l))!
  const r1 = r1row.split('|').slice(2, 10).map(c => c.trim())
  assert.deepEqual(r1.map((c, i) => (c !== 'H' && c !== '·' && c !== '—' ? i : -1)).filter(i => i >= 0), [...RHYTHMS.R1.slots])
  // Day 7: exact syllabus §8 Week 1 route
  const w1 = syllabusExcerpt('### Week 1: four-bar miniature', '### Week 2')
  const day7 = d(7)
  for (const phrase of ['B0 throughout', 'M/R0', 'M-home/R0']) { assert.ok(w1.includes(phrase)); assert.ok(day7.includes(phrase), phrase) }
  assert.match(day7, /bar 4/i)
  // Day 13: exact Still Current table
  assert.deepEqual(tableAfter(d(13), '| Bars | Bass | Melody | Middle |'), STILL_CURRENT.map(r => [r.bars, r.bass, r.melody, r.middle, r.purpose]))
  // Stops and axis definitions carried unchanged.
  assert.match(DAILY, /DO–SO–MI–LA–RE–TI–FA/)
  assert.match(coreOf(d(9)), /Slot 2 is followed by empty slot 3, and slot 6 by empty slot 7; both are stops/)
})

test('teach before use: course identifiers first appear in the main lessons no earlier than the audit allows', () => {
  const core = dailyDays.map(x => coreOf(x.body))
  const guitar = core.map(c => /^### At the guitar\n([\s\S]*?)(?=^### )/m.exec(c)?.[1] ?? '')
  const first = (arr: string[], rx: RegExp) => arr.findIndex(c => rx.test(c)) + 1
  const rules: [string, RegExp, number, number][] = [
    // id, pattern, first taught (core), first guitar application (0 = no application in core)
    ['B0', /\bB0\b/, 1, 1], ['M/R0', /M\/R0/, 2, 2], ['R0', /\bR0\b/, 2, 2], ['M-home', /M-home/, 4, 4],
    ['R1', /\bR1\b/, 5, 5], ['R2', /\bR2\b/, 9, 9], ['R3', /\bR3\b/, 9, 9], ['B1', /\bB1\b/, 10, 10],
    ['M-middle', /M-middle/, 11, 0], ['Cmaj7', /Cmaj7/, 11, 11], ['Emotional Map', /Emotional Map/, 11, 0],
  ]
  for (const [id, rx, taught, applied] of rules) {
    assert.equal(first(core, rx), taught, `${id} first core use`)
    if (applied) assert.ok(first(guitar, rx) >= taught, `${id} applied before taught`)
  }
  assert.ok(first(core, /clave/) >= 5 && first(guitar, /clave/) >= 6, 'clave named Day 5, practised Day 6')
  assert.ok(first(guitar, /B0 \+ M\/R1/) === 0 || first(guitar, /B0 \+ M\/R1/) >= 5)
  // The combined B0 + M/R1 is executed first on Day 8 (Day 5 only defers it).
  assert.match(guitar[4], /The full B0 \+ M\/R1 combination is Day 8/)
  assert.ok(first(guitar, /Still Current/) >= 13, 'Still Current not assigned before Day 13')
  assert.ok(core.slice(0, 6).every(c => !/^\| Bars \| Bass \| Melody/m.test(c)), 'no route table before Day 7')
  // The old Chapter 1 preview of the Week 1 piece is gone from the topic reference.
  const ch1: string[] = []; walk(chapterBlocks('chapter-01'), b => { if (b.kind === 'excerpt') ch1.push(b.label) })
  assert.deepEqual(ch1, [])
})

test('topic chapters remain complete and link to the days that now teach them', () => {
  const m = chapterDays()
  assert.deepEqual(Object.keys(m), chapters().map(c => c.slug))
  for (const c of chapters()) assert.ok(m[c.slug].length > 0, c.slug)
  assert.deepEqual(m['chapter-05'].map(d => d.n), [5, 6, 9])
  const r = chapterReadingDays()
  for (const c of chapters()) for (const d of r[c.slug]) assert.ok(m[c.slug].some(x => x.n === d.n), `${c.slug}: reading on Day ${d.n} not in coverage`)
})

test('routes: 18 original + 14 former day aliases + Practice 14 + indexes/views + one per published Learning lesson; source links map to site routes, private records are never linked', () => {
  const expected = 50 + publishedLearning().length
  assert.equal(routes().length, expected)
  assert.equal(new Set(routes().map(r => r.path)).size, expected)
  assert.equal(routes().filter(r => /\/day-\d\d$/.test(r.path)).length, 14, 'former Day 1–14 addresses kept')
  assert.equal(routes().filter(r => /\/practice\/lesson-\d\d$/.test(r.path)).length, 14)
  assert.deepEqual(routes().filter(r => /\/learn\/lesson-\d\d$/.test(r.path)).map(r => r.path), publishedLearning().map(learnHref), 'only published Learning lessons are routes')
  assert.equal(chapters().length, 8)
  const links = [...GUIDE.matchAll(/\]\(([^)]+)\)/g), ...SYL.matchAll(/\]\(([^)]+)\)/g), ...readSource('phase-01-foundations.md').matchAll(/\]\(([^)]+)\)/g),
    ...readSource('phase-02-expansion.md').matchAll(/\]\(([^)]+)\)/g), ...readSource('phase-03-creative-freedom.md').matchAll(/\]\(([^)]+)\)/g),
    ...readSource('sprint-01-daily-lessons.md').matchAll(/\]\(([^)]+)\)/g), ...publishedLearning().flatMap(n => [...readSource(lessonFile(n)).matchAll(/\]\(([^)#][^)]*)\)/g)]),
    ...readSource('sprint-01-overviews.md').matchAll(/\]\(([^)]+)\)/g)].map(m => m[1]).filter(l => !/^figures\//.test(l))
  for (const l of links) {
    const m = mapHref(l)
    if (/research|master-research-plan|visual-library\/.*\.md$|sequencing-audit|framework\/|rhythm-companion|creative-excursions|drive\.google\.com|github\.com\/epaulson2\//.test(l)) assert.equal(m.kind, 'private', l)
    else if (/^figures\//.test(l)) continue
    else assert.notEqual(m.kind, 'private', l)
  }
  assert.ok(section(SYL, '4. Transform').includes('R0 — even-beat placement'))
})

// ---- Dec 18 revision: core rhythm-notation illustrations CGN-01..06 ---------------------------------------------
test('six CGN notation SVGs: blobs match AMF, core, one image each in the authored main lesson before practice, mapped locally', () => {
  const prov = JSON.parse(readFileSync('lib/cgts/assets-provenance.json', 'utf8')).notation_sprint01
  const blobs: Record<string, string> = {
    'CGN-01': '099980d119de29ed95e6461ed499471430df961d', 'CGN-02': '0494ec3063e5f699f893123b5153378547e893c3',
    'CGN-03': 'ad7c751979be6193b571f345ff061f4519e236fc', 'CGN-04': 'be85756361d721e610e3d18a9fb1d7719de6efa6',
    'CGN-05': '609bce4210d6398556da2a5075c1d126129447bd', 'CGN-06': '5fe849b9af6b26ea2f90f968bd9dcb20454948ca',
  }
  assert.equal(prov.assets.length, 6)
  for (const a of prov.assets) {
    const raw = readFileSync(`public/cgts/sprint-01-notation/${a.file}`)
    const blob = createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${raw.length}\0`), raw])).digest('hex')
    assert.equal(blob, blobs[a.id], a.id); assert.equal(a.git_blob, blob, a.id)
    assert.equal(createHash('sha256').update(raw).digest('hex'), a.sha256, a.id)
    assert.doesNotMatch(raw.toString(), /<script|javascript:|href="http|<foreignObject|onload=|<image/i, a.id)
  }
  const day: Record<string, number> = { 'CGN-01': 1, 'CGN-02': 2, 'CGN-03': 5, 'CGN-04': 6, 'CGN-05': 9, 'CGN-06': 12 }
  for (const [id, n] of Object.entries(day)) {
    assert.equal(DAILY.split(`/${id}.svg`).length - 1, 1, `${id} exactly once in the manual`)
    const host = dailyDays.filter(x => x.body.includes(`/${id}.svg`)).map(x => x.n)
    assert.deepEqual(host, [n], id)
    const body = dailyDays[n - 1].body
    assert.ok(coreOf(body).includes(`/${id}.svg`), `${id} outside optional readings`)
    const at = body.indexOf(`/${id}.svg`), learn = body.search(/^### Learn/m), guitar = body.search(/^### At the guitar/m)
    assert.ok(learn < at && at < guitar, `${id} shown in the Learn section, before the guitar application`)
    const img = new RegExp(`!\\[([^\\]]+)\\]\\(([^)]*\\/${id}\\.svg)\\)`).exec(body)!
    assert.ok(img[1].length > 30, `${id} alt text`)
    assert.deepEqual(mapHref(img[2]), { kind: 'internal', href: `/cgts/sprint-01-notation/${id}.svg` })
    const f = FIGURE_BY_ID.get(id)!
    assert.equal(f.status, 'notation'); assert.equal(f.inline?.day, n); assert.equal(f.src, `/cgts/sprint-01-notation/${id}.svg`)
  }
  assert.equal(FIGURE_BY_ID.get('CGN-02')!.inline?.followUp, 3)
  assert.match(coreOf(dailyDays[2].body), /Return to the third row of the Day 2 rhythm staff/)
  // 30 approved asset IDs (18 CG + 6 CGX + 6 CGN) + 4 generated diagrams; 33 served files incl. 3 corrected derivatives.
  const ids = FIGURES.filter(f => /^CG[XN]?-\d\d$/.test(f.id)).map(f => f.id)
  assert.equal(new Set(ids).size, 30)
  assert.equal(FIGURES.filter(f => f.diagram).length, 4)
  const served = ['month-01', 'sprint-01-enrichment', 'sprint-01-notation'].flatMap(d => readdirSync(`public/cgts/${d}`))
  assert.equal(served.length, 33)
  assert.equal(mapHref('../../../visual-library/sprint-01-notation/README.md').kind, 'private')
})

// ---- CGTS-01F: orientation, Learning · Lesson 1 and independent Learning / Practice streams ----------------------
test('orientation: sprint overview, both week overviews and both week reviews parse in full', () => {
  const raw = readSource('sprint-01-overviews.md')
  for (const t of ['Sprint overview', 'Week 1 overview', 'Week 1 review', 'Week 2 overview', 'Week 2 review'] as const) {
    const blocks = orientationBlocks(t, 'x-')
    const text = blocks.map(b => (b.kind === 'md' ? b.text : b.kind === 'heading' ? b.text : '')).join('\n')
    // every non-empty source line of the section is rendered (no abridgement)
    for (const l of section(raw, t).split('\n').filter(x => x.trim() && !x.startsWith('#'))) assert.ok(text.includes(l), `${t}: ${l.slice(0, 60)}`)
  }
  assert.match(section(raw, 'Sprint overview'), /Six connected learning strands/)
})

const LESSON = splitLesson(1)
const LB = parseBlocks(LESSON.body, new Slugger(''))
const lessonText = (bs: Block[]): string => bs.map(b => (b.kind === 'md' || b.kind === 'recall' ? b.text : b.kind === 'heading' ? b.text : b.kind === 'details' ? b.summary + '\n' + lessonText(b.blocks) : '')).join('\n')
const idsOf = (bs: Block[]) => { const out: string[] = []; walk(bs, b => { if (b.kind === 'heading' || b.kind === 'details' || b.kind === 'lfig' || b.kind === 'recall') out.push(b.id) }); return out }
const PITCH = /^[A-G](#|♯)?[1-6]$/
// First lesson in which each identifier may be named (sequencing audit v3.1 + CGTS-01G contract §3).
const FIRST_USE: [RegExp, number][] = [
  [/half notes?\b/i, 2], [/\bM\/R0\b/, 2], [/\bR0\b/, 2], [/ta ki ta/i, 2], [/ta ka di mi/i, 2], [/\bM-home\b/, 4], [/\bm8M\b|\bM4m\b/, 4],
  [/\bR1\b/, 5], [/\bdotted\b/i, 5], [/\bties?\b|\btied\b/i, 5], [/\bclave\b/i, 5], [/\btresillo\b/i, 5], [/\btriplets?\b/i, 5],
  [/\bR2\b|\bR3\b/, 9], [/stop(-placement)? map/i, 9], [/\bB1\b/, 10], [/\bM-middle\b/, 11], [/\bCmaj7\b/, 11],
]

test('Learning · Lesson 1 (locked): sections, figures, stations, checks exactly as approved', () => {
  assert.equal(LESSON.title, 'The sound of a musical anchor'); assert.equal(LESSON.title, days()[0].title)
  assert.match(LESSON.kicker, /Learning · Lesson 1/)
  const h2 = LB.filter(b => b.kind === 'heading' && b.level === 2).map(b => (b as { id: string }).id)
  assert.deepEqual(h2, ['anchor', 'time', 'lap-map', 'spoken', 'notation', 'guitar', 'alter', 'practice', 'sources'])
  const figs = LB.filter(b => b.kind === 'lfig') as { key: string; src: string }[]
  assert.equal(figs.length, 11)
  assert.equal(lessonFigureSrc(1, figs.find(f => f.key === 'fig-reading')!.src), '/cgts/sprint-01-notation/CGN-01.svg')
  assert.deepEqual(LB.filter(b => b.kind === 'listen').map(b => (b as { example: string }).example), ['anchor', 'reading', 'b0'])
  let checks = 0; walk(LB, b => { if (b.kind === 'details') checks++ })
  assert.equal(checks, 8, '1 reading check + 1 deeper study + 6 understanding checks')
  // The stations re-expressed as data sound exactly as the approved build: E2 pluck at 60/min; reading tone G3, 0.33 beat.
  const st = lessonMeta(1).stations
  assert.deepEqual(st.anchor.patterns[1].events.map(e => e[3]), Array.from({ length: 16 }, (_, i) => (i >= 8 && i < 12 ? 0.28 : 0.62)))
  assert.deepEqual(st.reading.patterns[2].events.map(e => e[0]), [0, 1, 1.5, 2, 3, 3.5])
  assert.ok(st.reading.patterns.every(p => p.timbre === 'tone' && p.click && p.events.every(e => e[1] === 0.33 && e[2] === 'G3')))
  assert.deepEqual(st.b0.patterns[0].events, [[0, 1, 'E2', 0.62], [1, 1, 'E2', 0.62], [2, 1, 'E2', 0.62], [3, 1, 'E2', 0.62]])
})

test('Lesson 1 teaches the contract concepts before Practice 1 uses them, with no early assignments', () => {
  const text = lessonText(LB)
  for (const rx of [/\*\*pulse\*\*/, /\*\*Meter\*\*/, /\*\*Subdivision\*\*/, /\*\*attack\*\*/, /\*\*hold\*\*/, /\*\*rest\*\*/, /\*\*quarter note\*\*/, /\*\*eighth note\*\*/,
    /Marianne Ploger/, /William Foster Walker III/, /Starer/, /left leg and weak beats on the right|Strong beats are tapped on the left leg/, /solkattu/, /[Kk]onnakol/, /Takadimi/, /\*\*ta ka\*\*/,
    /\*\*6\/0\*\*/, /E2/, /thumb free stroke/, /\*\*B0\*\*/, /\| Anchor \|/, /\| Layer \|/, /\| Transform \|/, /\| Evolve \|/, /\| Return \|/]) assert.match(text, rx)
  const t = tableAfter(LESSON.body, '| Count | 1 | & | 2 | & | 3 | & | 4 | & |')
  assert.deepEqual(t[0].slice(1), ['E2', 'hold', 'E2', 'hold', 'E2', 'hold', 'E2', 'hold'])
  assert.deepEqual(t[1].slice(1), ['p', '—', 'p', '—', 'p', '—', 'p', '—'])
  assert.deepEqual(SEED_GRID.bass.filter((x: string) => x !== 'H'), ['E2', 'E2', 'E2', 'E2'])
  for (const rx of [/\bR[0-3]\b/, /M-home/, /M\/R/, /\bB1\b/, /half note/i, /\btie[sd]?\b/i, /triplet/i, /dotted/i, /clave/i, /ta ki ta/, /ta ka di mi/, /Cmaj7/]) assert.doesNotMatch(text, rx, String(rx))
  assert.deepEqual(mapHref('../sprint-01-daily-lessons.md#day-01--the-sound-of-a-musical-anchor'), { kind: 'internal', href: practiceHref(1) })
  assert.equal(mapHref('https://drive.google.com/drive/u/0/folders/x').kind, 'private')
  assert.equal(mapHref('https://github.com/epaulson2/amf-app/blob/main/app/plogger/page.tsx#L502-L642').kind, 'private')
  assert.deepEqual(mapHref('../day-01-textbook/lesson.md#lap-map'), { kind: 'internal', href: `${learnHref(1)}#lap-map` })
})

for (const n of publishedLearning()) {
  test(`Learning · Lesson ${n}: complete, renderable, exact links and anchors, no identifier before its lesson`, () => {
    const L = splitLesson(n), meta = lessonMeta(n)
    const B = parseBlocks(L.body, new Slugger(''))
    const d = days()[n - 1]
    assert.equal(L.title, d.title)
    assert.equal(L.kicker, `Classical Guitar Trance Studies · Volume 01 · Foundations · Sprint 01 · Week 0${d.week} · Learning · Lesson ${n}`)
    const h2 = B.filter(b => b.kind === 'heading' && b.level === 2) as { id: string }[]
    assert.equal(h2[h2.length - 1].id, 'sources')
    const ids = idsOf(B)
    assert.equal(new Set(ids).size, ids.length, 'unique ids')
    // headings and reading/check summaries render as plain text: no Markdown or HTML inside them
    walk(B, b => {
      if (b.kind === 'heading') assert.doesNotMatch(b.text, /[*`<]|\]\(/, `heading markup: ${b.text}`)
      if (b.kind === 'details') assert.doesNotMatch(b.summary, /[*`<]|\]\(/, `summary markup: ${b.summary}`)
    })
    // every non-empty source line survives parsing (no abridgement, nothing left unparsed)
    const text = lessonText(B)
    assert.doesNotMatch(text, /<\/?(p|em|details|summary)>|:::|\{#|&amp;|\[\[/, 'no raw Pandoc/HTML left')
    const norm = (t: string) => t.replace(/<\/?p>/g, '').replace(/<\/?em>/g, '*').replace(/&amp;/g, '&').replace(/\s*\{#[a-z0-9-]+\}$/, '').trim()
    for (const l of L.body.split('\n').map(norm).filter(x => x && !/^(#|!\[|:::|<\/?details>|<summary>)/.test(x))) assert.ok(text.includes(l), `lost: ${l.slice(0, 70)}`)
    // figures: declared, served, safe
    const figs = B.flatMap(b => (b.kind === 'lfig' ? [b] : [])) as { key: string; src: string; alt: string }[]
    let nested: { key: string; src: string; alt: string }[] = []; walk(B, b => { if (b.kind === 'lfig') nested.push(b as never) })
    assert.deepEqual(Object.keys(meta.figures).sort(), nested.map(f => f.key).sort(), 'every meta figure placed once')
    for (const f of nested) {
      const m = meta.figures[f.key]
      assert.ok(m && m.title && m.caption && f.alt.length >= 40, f.key)
      const raw = readFileSync(`public${lessonFigureSrc(n, f.src)}`, 'utf8')
      assert.doesNotMatch(raw, /<script|javascript:|href="http|<foreignObject|onload=|<image/i, f.key)
      const vb = /viewBox="0 0 (\d+) (\d+)"/.exec(raw)!
      assert.deepEqual([Number(vb[1]), Number(vb[2])], [m.width, m.height], `${f.key} size`)
    }
    // listening stations: placed once each, valid events
    const placed: string[] = []; walk(B, b => { if (b.kind === 'listen') placed.push(b.example) })
    assert.deepEqual(placed.slice().sort(), Object.keys(meta.stations).sort())
    for (const [k, st] of Object.entries(meta.stations)) for (const p of st.patterns) {
      assert.ok(p.events.length > 0, `${k}/${p.key}`)
      for (const [b, du, pitch, lv] of p.events) {
        assert.ok(PITCH.test(pitch), `${k}/${p.key} pitch ${pitch}`)
        assert.ok(b >= 0 && du > 0 && b + du <= p.bars * 4 + 1e-9 && lv > 0 && lv <= 1, `${k}/${p.key} event ${b},${du}`)
      }
      // CGTS-01H F05 flags: analytical sustain, seam return (shorter than the pattern), unmetered ring (≤ 4 beats).
      assert.ok(p.sustain === undefined || p.sustain === true, `${k}/${p.key} sustain`)
      assert.ok((p.returnBars ?? 0) >= 0 && (p.returnBars ?? 0) < p.bars && (p.tail ?? 0) >= 0 && (p.tail ?? 0) <= 4, `${k}/${p.key} return/tail`)
    }
    // CGTS-01H F09: a reading path (optional excursions are real sections, never the first, Practice can start
    // from a core section); F10 recall cards are short Markdown cues.
    const h2ids = h2.map(h => h.id)
    if (n > 1) {
      assert.ok(meta.path, 'reading path')
      assert.ok(h2ids.includes(meta.path!.practiceFrom) && !(meta.path!.optional ?? []).includes(meta.path!.practiceFrom))
      for (const o of meta.path!.optional ?? []) assert.ok(h2ids.includes(o) && o !== h2ids[0] && o !== 'sources', `optional ${o}`)
    }
    walk(B, b => {
      if (b.kind !== 'recall') return
      const w = b.text.split(/\s+/).length
      assert.ok(w >= 30 && w <= 140 && !/^#|<|!\[/m.test(b.text), `recall ${b.id}: ${w} words`)
    })
    // deep links resolve; relative links go to Practice ≤ n or earlier Learning lessons with real anchors
    const practiceIds = idsOf(dayBlocks(d.slug))
    for (const l of meta.links.toPractice) assert.ok(practiceIds.includes(l.anchor), `Practice ${n} anchor ${l.anchor}`)
    for (const l of meta.links.toLearning) assert.ok(ids.includes(l.anchor), `Learning ${n} anchor ${l.anchor}`)
    for (const [, href] of L.body.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)) {
      if (href.startsWith('#')) { assert.ok(ids.includes(href.slice(1)), `in-lesson ${href}`); continue }
      const pm = /day-(\d\d)--/.exec(href)
      if (/sprint-01-daily-lessons\.md/.test(href)) { assert.ok(pm && Number(pm[1]) <= n, `Practice link ${href}`); assert.equal(mapHref(href).kind, 'internal') }
      const lm = /day-(\d\d)-textbook\/lesson\.md(?:#(.+))?$/.exec(href)
      if (lm) {
        const k = Number(lm[1])
        assert.ok(k < n && isLearningPublished(k), `Learning link ${href}`)
        if (lm[2]) assert.ok(idsOf(parseBlocks(splitLesson(k).body, new Slugger(''))).includes(lm[2]), `anchor ${href}`)
      }
    }
    // sequencing: nothing named before the lesson that teaches it (text, captions, alt text, station labels)
    const corpus = L.body + '\n' + JSON.stringify(meta)
    for (const [rx, first] of FIRST_USE) if (n < first) assert.doesNotMatch(corpus, rx, `${rx} before Lesson ${first}`)
    // own figures recorded with hashes
    const own = Object.values(meta.figures).filter(f => f.file)
    if (own.length) {
      const prov = JSON.parse(readFileSync('lib/cgts/assets-provenance.json', 'utf8'))[`learning_lesson_${String(n).padStart(2, '0')}`]
      for (const f of own) {
        const a = prov.assets.find((x: { file: string }) => x.file === f.file)
        assert.ok(a, `${f.file} provenance`)
        assert.equal(createHash('sha256').update(readFileSync(`public/cgts/learning-${String(n).padStart(2, '0')}/${f.file}`)).digest('hex'), a.sha256, f.file)
      }
    }
  })
}

test('independent streams: Practice 1–14 real and ordered, Learning published honestly, legacy addresses kept', () => {
  assert.deepEqual(days().map(d => d.href), days().map(d => practiceHref(d.n)))
  assert.deepEqual(days().map(d => d.legacy), days().map(d => `/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01/day-${String(d.n).padStart(2, '0')}`))
  assert.deepEqual(days().map(d => d.n).filter(isLearningPublished), publishedLearning())
  assert.equal(publishedLearning()[0], 1)
  const st = learningStatus()
  assert.equal(st.all, publishedLearning().length === 14)
})

// ---- CGTS-01H F05: listening-station timeline (seam return, unmetered closing ring) and the preserved Lesson 1 sound --
test('station synth: Lesson 1 keeps the default envelope; seam return and closing ring sit outside the written bars', () => {
  for (const st of Object.values(lessonMeta(1).stations)) for (const p of st.patterns) {
    assert.equal(p.sustain ?? p.tail ?? p.returnBars, undefined, `Lesson 1 ${p.key} unchanged`)
  }
  assert.ok(Math.abs(freqOf('A4') - 440) < 1e-9 && Math.abs(freqOf('E2') - 82.4069) < 1e-3 && Math.abs(freqOf('F#4') - freqOf('F♯4')) < 1e-12)
  const loop = lessonMeta(13).stations.journey.patterns.find(p => p.key === 'core-loop')!
  const close = lessonMeta(13).stations.journey.patterns.find(p => p.key === 'core-close')!
  assert.deepEqual(timeline(loop), { metered: 48, returnBeats: 4, tailBeats: 0, total: 52 })
  assert.deepEqual(timeline(close), { metered: 48, returnBeats: 0, tailBeats: 3, total: 51 })
  assert.equal(positionLabel(loop, 47.5), 'Bar 12 · beat 4')
  assert.equal(positionLabel(loop, 48.2), 'Return to bar 1 · beat 1 (loop seam)')
  assert.equal(positionLabel(close, 49), 'Closing ring · outside the meter')
  // the written score is untouched: the closing version still ends on beat 4 of bar 12
  assert.ok(close.events.every(([b, d]) => b + d <= 48 + 1e-9) && close.events.some(([b, d, p]) => b === 47 && d === 1 && p === 'E4'))
})
