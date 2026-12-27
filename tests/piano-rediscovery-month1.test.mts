// Piano Rediscovery Month 1: source fidelity (byte-identical vendoring at a pinned AMF commit), every one of the 27
// scores realised by abcjs exactly as its independently written oracle, Beethoven bars equal to the facsimile
// transcription, write-in seams, prose completeness, link mapping, figure facts and media freshness.
//   node --experimental-strip-types --no-warnings --import ./tests/register.mjs --test tests/piano-rediscovery-month1.test.mts
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import abcjs from 'abcjs'
import prov from '../lib/piano-rediscovery/PROVENANCE-month1.json'
import media from '../lib/piano-rediscovery/media-month1.json'
import * as M from '../lib/piano-rediscovery/month1'
import { allScores, compactOracle, describe, barSources, score } from '../lib/piano-rediscovery/month1-scores'
import * as F from '../lib/piano-rediscovery/figures-month1'
import { notesOf, wholeToTicks } from '../lib/piano-rediscovery/score'

const UPSTREAM = 'dd5e236e57358faf01b8e1a382e5e255d2542d7f'
const sha = (b: Buffer | string) => createHash('sha256').update(b).digest('hex')
type Tune = Parameters<typeof notesOf>[0] & { warnings?: string[] }
const parse = (abc: string) => (abcjs.parseOnly(abc) as unknown as Tune[])[0]

test('vendored Month 1 sources are byte-identical to the pinned AMF commit; Lesson 1 equals the pilot', () => {
  assert.equal(prov.upstream_commit, UPSTREAM)
  assert.equal(prov.files.length, 19)
  for (const f of prov.files) {
    const data = readFileSync(f.app_path)
    assert.equal(sha(data), f.sha256, f.app_path)
    assert.equal(execFileSync('git', ['hash-object', f.app_path]).toString().trim(), f.git_blob, f.app_path)
  }
  assert.deepEqual(readFileSync('lib/piano-rediscovery/source/lesson.md'), readFileSync('lib/piano-rediscovery/source/track-01/sprint-01/lesson-01/lesson.md'))
  assert.deepEqual(readFileSync('lib/piano-rediscovery/source/score-manifest.json'), readFileSync('lib/piano-rediscovery/source/track-01/sprint-01/lesson-01/score-manifest.json'))
})

test('27 scores, 603 notes: abcjs realises every score exactly as its oracle (pitch, onset, duration, hand, ties)', () => {
  const ss = allScores()
  assert.equal(ss.length, 27)
  assert.deepEqual(ss.map(s => s.lesson).reduce((a, n) => ({ ...a, [n]: (a[n] ?? 0) + 1 }), {} as Record<number, number>), { 1: 6, 2: 6, 3: 6, 4: 9 })
  let n = 0
  for (const s of ss) {
    const t = parse(s.abc)
    assert.ok(!t.warnings || t.warnings.length === 0, `${s.key}: ${t.warnings}`)
    const got = notesOf(t, s.hands).map(x => [wholeToTicks(x.start), wholeToTicks(x.duration), x.pitch, x.hand]).sort((a, b) => (a[0] as number) - (b[0] as number) || (a[2] as number) - (b[2] as number))
    assert.deepEqual(got, s.oracle, s.key)
    n += s.oracle.length
  }
  assert.equal(n, 603)
})

test('every printed Beethoven bar equals the independent 1802 facsimile transcription', () => {
  const tr = JSON.parse(M.readSource('sources/cappi-1802-transcription.json')) as { measures: Record<string, { voices: Record<string, string> }> }
  let bars = 0
  for (const s of allScores().filter(x => x.lesson > 1)) {
    for (const [b, mid] of Object.entries(s.pdBars)) {
      const src = tr.measures[mid].voices
      const mine = Object.fromEntries(Object.entries(s.expected).map(([v, arr]) => [v, arr[Number(b) - 1]]).filter(([, t]) => !(t as string).split(' ').every(x => x.startsWith('z/'))))
      assert.deepEqual(mine, src, `${s.key} bar ${b} vs ${mid}`)
      bars++
    }
  }
  assert.equal(bars, 14) // L02 E03–E06: mm. 1–2 in each (8 bars); L04 E06–E08: mm. 9–10 in each (6 bars)
})

test('write-in choices end with a printed quarter rest that prepares the seam (L02 E04/E06, L04 E07/E08)', () => {
  const finalBar = (k: string, bar: number) => {
    const s = allScores().find(x => x.key === k)!
    const rh = s.abc.split('\n').find(l => l.startsWith('[V:RH] '))!.slice(7).split('|').map(x => x.trim())
    return rh[bar - 1]
  }
  assert.equal(finalBar('PR-01-L02-E04', 2), 'x6 z2')
  assert.equal(finalBar('PR-01-L02-E06', 3), 'x6 z2')
  assert.equal(finalBar('PR-01-L04-E07', 2), 'x6 z2')
  assert.equal(finalBar('PR-01-L04-E08', 3), 'x6 z2')
  const e03 = score(2, 'E03')
  assert.match(e03.description, /C#5 half note, E5 quarter note, then a quarter rest/)
  assert.equal(e03.expected.rh[1], 'C#5/h E5/q z/q')
})

test('bar provenance keeps Beethoven bars, AMF inserts and reductions distinct', () => {
  assert.deepEqual(barSources(score(4, 'E06')).map(b => b.kind), ['beethoven', 'amf', 'beethoven'])
  assert.deepEqual(barSources(score(4, 'E09')).map(b => b.kind), ['reduced', 'amf', 'reduced'])
  assert.deepEqual(barSources(score(2, 'E05')).map(b => b.kind), ['beethoven', 'amf', 'beethoven'])
  assert.deepEqual(barSources(score(1, 'REF01')).map(b => b.kind), ['beethoven'])
  assert.ok(barSources(score(3, 'E01')).every(b => b.kind === 'study'))
  assert.match(describe(score(4, 'E06')), /Bar 3 \(Return onward: m\. 10 as printed \(G natural\); Beethoven m\. 10 · 1802 edition\)/)
})

test('every source paragraph is rendered exactly once across the Month 1 pages (no summaries, no duplicates)', () => {
  const textOf = (bs: M.Block[]) => bs.flatMap(b => (b.kind === 'md' || b.kind === 'exercise' || b.kind === 'footer' ? [b.text] : b.kind === 'heading' ? [b.text] : b.kind === 'score' ? [`[Score ${b.id}]`] : []))
  for (const s of [1, 2] as const) {
    const d = M.chapterDoc(s)
    const f = M.chapterFrame(s)
    const lessons = M.ROADMAP[s - 1].lessons as unknown as M.LessonNo[]
    const used = [...textOf(f.pre), ...lessons.flatMap(n => [M.chapterLearning(n).head.text, ...textOf(M.chapterLearning(n).blocks)]),
      ...f.rest.flatMap(r => [r.head!.text, ...textOf(r.blocks)])]
    assert.deepEqual(used.slice().sort(), textOf(d.blocks).slice().sort(), `Chapter ${s}`)
  }
  // Lessons, practice pages and program documents are rendered whole: every score placeholder is a known score.
  for (const n of [2, 3, 4] as M.LessonNo[]) {
    for (const d of [M.lessonDoc(n), M.practiceDoc(n)]) for (const b of d.blocks) if (b.kind === 'score') score(b.lesson, b.id)
    const placed = new Set(M.lessonDoc(n).blocks.flatMap(b => (b.kind === 'score' ? [b.id] : [])))
    assert.deepEqual([...placed].sort(), allScores().filter(s => s.lesson === n).map(s => s.id).sort(), `Learning ${n} places every score`)
  }
})

test('links: published targets become routes; unpublished targets are text; nothing links raw JSON or private records', () => {
  const files = ['PROGRAM-INTRODUCTION.md', 'PROGRAM-OVERVIEW.md', 'sprint-01/CHAPTER.md', 'sprint-01/overview.md', 'sprint-02/CHAPTER.md', 'sprint-02/overview.md',
    ...M.LESSONS.flatMap(l => [`${l.dir}/lesson.md`, `${l.dir}/practice.md`])]
  const routes = new Set(M.month1Routes().map(r => r.path))
  let n = 0
  for (const f of files) for (const m of M.readSource(f).matchAll(/\[([^\]]*)\]\(((?:[^()]|\([^)]*\))+)\)/g)) {
    const t = M.mapLink(m[2], f, m[1])
    n++
    if (t.kind === 'route') {
      const [p, h] = t.href.split('#')
      assert.ok(routes.has(p), `${f}: ${m[2]} → ${t.href}`)
      if (h?.startsWith('score-')) {
        const l = M.LESSONS.find(x => M.R.learn(x.n as M.LessonNo) === p)!
        score(l.n as M.LessonNo, h.slice(6).toUpperCase())
      }
    }
    if (/\.json|master-learning|passage-map/.test(m[2])) assert.notEqual(t.kind, 'external')
  }
  assert.ok(n > 60)
  assert.equal(M.mapLink('sprint-03/lesson-05/lesson.md', 'PROGRAM-OVERVIEW.md').kind, 'text')
  assert.equal(M.mapLink('../../../moonlight-sonata-passage-map.md', 'sprint-01/lesson-01/lesson.md').kind, 'text')
})

test('no private learner identity or planning links in any vendored learner-facing text', () => {
  for (const f of prov.files.filter(x => x.app_path.endsWith('.md'))) {
    const t = readFileSync(f.app_path, 'utf8')
    assert.doesNotMatch(t, /marilyn|seventies|\bage\s*\d/i, f.app_path)
    assert.doesNotMatch(t, /master-learning-track-plan/, f.app_path)
  }
})

test('figures are placed at existing teaching points and draw the same facts as the scores', () => {
  for (const f of F.FIGURES) {
    const heads = M.parseDoc(f.file).blocks.flatMap(b => (b.kind === 'heading' ? [b.text] : []))
    assert.ok(heads.includes(f.after), `${f.id} after "${f.after}" in ${f.file}`)
    assert.ok(f.alt.length > 60 && f.caption.length > 40, f.id)
  }
  assert.deepEqual(F.figuresAfter('sprint-02/CHAPTER.md', '3.3 A long sound and a late sound'), ['PRF-10'])
  // Dotted pair 0, 9 against triplets 0, 4, 8 (Lesson 3 E04, last pulse of bar 1).
  const dt = F.dottedVsTriplet()
  assert.deepEqual(dt.mel.map(x => x.grid), [0, 9]); assert.deepEqual(dt.mel.map(x => x.len), [9, 3])
  assert.deepEqual(dt.acc.map(x => x.grid), [0, 4, 8])
  // Triplet cells: C major G3 C4 E4 and C-sharp minor G#3 C#4 E4 at 0, 4, 8.
  assert.deepEqual(F.tripletCell(2, 'E01'), [{ grid: 0, pitch: 55 }, { grid: 4, pitch: 60 }, { grid: 8, pitch: 64 }])
  assert.deepEqual(F.tripletCell(2, 'E02').map(x => x.pitch), [56, 61, 64])
  assert.deepEqual(F.cMajorPalette(), { lh: [48, 55, 60], rh: [72, 76, 79] })
  assert.deepEqual(F.pulsePatterns().map(r => r.map(e => e[2])), [[48, 48, 48, 48], [48, 60, 55, 60]])
  const ahr = F.attackHoldRest()
  assert.deepEqual(ahr.e02.map(e => [e[0], e[1], e[2]]), [[0, 1920, 72]]); assert.deepEqual(ahr.e04.map(e => [e[0], e[1], e[2]]), [[480, 960, 76]])
  assert.deepEqual(F.eMajorMinor().map(b => b.o.filter(e => e[3] === 'rh').map(e => e[2])), [[64, 68], [64, 67]])
  assert.deepEqual(F.commonTones().map(b => b.o.filter(e => e[3] === 'lh').map(e => e[2])), [[52], [49]])
  assert.deepEqual(F.seam(2).two.pd, { 1: 'm1', 4: 'm2' }); assert.deepEqual(F.seam(4).two.pd, { 1: 'm9', 4: 'm10' })
  const m9 = F.measure9Roles()
  assert.equal(m9.upper, 'E4/q z/q z/h'); assert.equal(m9.bass, 'E2+E3/w')
})

test('keyboard geometry: black keys in alternating groups of two and three, each between its two white neighbours', () => {
  const k = F.keyboardLayout(48, 83)
  assert.equal(k.whites.length, 21)
  const blacks = [] as number[]
  for (let m = 48; m <= 83; m++) if ([1, 3, 6, 8, 10].includes(m % 12)) blacks.push(m)
  // Gaps between consecutive black keys: within a group one white width apart, across groups two.
  const gaps = blacks.slice(1).map((m, i) => (k.xOf(m) - k.xOf(blacks[i])) / k.W)
  assert.deepEqual(gaps.slice(0, 5), [1, 2, 1, 1, 2])
  for (const b of blacks) assert.ok(k.xOf(b) > k.xOf(b - 1) && k.xOf(b) < k.xOf(b + 1), String(b))
})

test('static engravings exist for all 27 scores and match the current ABC', () => {
  const ms = media.scores as Record<string, { file: string; sha256: string; abc_sha256: string }>
  assert.equal(Object.keys(ms).length, 27)
  for (const s of allScores()) {
    const m = ms[s.key]
    assert.ok(m, s.key)
    assert.equal(m.abc_sha256, sha(s.abc), `${s.key} engraving is stale`)
    const p = `public${m.file}`
    assert.ok(existsSync(p), p)
    const svg = readFileSync(p)
    assert.equal(sha(svg), m.sha256, p)
    assert.doesNotMatch(svg.toString(), /<script|href="http/)
  }
})

test('compact oracle merges ties as playback does', () => {
  assert.deepEqual(compactOracle({ lh: ['B1+B2/w-', 'B1+B2/q z/h.'] }, '2/2'), [[0, 2400, 35, 'lh'], [0, 2400, 47, 'lh']])
})

test('route inventory: 14 Month 1 routes, each with a page file', () => {
  const rs = M.month1Routes()
  assert.equal(rs.length, 14)
  for (const r of rs) assert.ok(existsSync(`app${r.path}/page.tsx`), r.path)
})
