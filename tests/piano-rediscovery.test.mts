// Piano Rediscovery PR-01-L01: source fidelity, an independent check of every engraved/played note against the
// manifest's own expected-event oracle, lesson structure, and the integrity of the rendered media.
//   node --experimental-strip-types --no-warnings --import ./tests/register.mjs --test tests/piano-rediscovery.test.mts
import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import abcjs from 'abcjs'
import provenance from '../lib/piano-rediscovery/PROVENANCE.json'
import media from '../lib/piano-rediscovery/media.json'
import { LESSON_ID, ROADMAP, SCORE_CAPTIONS, SCORE_PARTS, lesson, routes, scoreById, writeInAbc, mapLink } from '../lib/piano-rediscovery/lesson'
import { barRange, barWholes, notesOf, oracleTicks, timed, wholeToTicks, type ScoreSource } from '../lib/piano-rediscovery/score'

const SOURCE_COMMIT = '29a6a87f344c82a3b951debaeb48a59502d7beba'
const sha = (b: Buffer | string) => createHash('sha256').update(b).digest('hex')
type Tune = Parameters<typeof notesOf>[0] & { warnings?: string[] }
const parse = (abc: string) => (abcjs.parseOnly(abc) as unknown as Tune[])[0]

test('vendored lesson and manifest are byte-identical to the pinned AMF commit', () => {
  assert.equal(provenance.upstream_commit, SOURCE_COMMIT)
  assert.equal(provenance.files.length, 2)
  for (const f of provenance.files) {
    const data = readFileSync(f.app_path)
    assert.equal(sha(data), f.sha256, f.app_path)
    assert.equal(execFileSync('git', ['hash-object', f.app_path]).toString().trim(), f.git_blob, f.app_path)
  }
})

test('every ABC score parses cleanly and abcjs realises exactly the manifest oracle (pitch, onset, duration, hand)', () => {
  const scores = lesson().scores
  assert.deepEqual(scores.map(s => s.id), ['E01', 'E02', 'E03', 'E04', 'E05', 'REF01'])
  let pitched = 0
  for (const s of scores) {
    const tune = parse(s.abc)
    assert.ok(!tune.warnings || tune.warnings.length === 0, `${s.id}: ${tune.warnings}`)
    const got = notesOf(tune).map(n => [wholeToTicks(n.start), wholeToTicks(n.duration), n.pitch, n.hand])
    const want = oracleTicks(s)
    assert.deepEqual(got, want, s.id)
    // expected_midi_pitches_per_bar agrees with events_per_bar
    for (const h of ['rh', 'lh'] as const) assert.deepEqual(s.events_per_bar[h].map(b => b.map(e => e[2])), s.expected_midi_pitches_per_bar[h], `${s.id} ${h}`)
    // every bar is complete: written durations (including inferred rests) never exceed the bar
    const barTicks = wholeToTicks(barWholes(s.meter))
    for (const h of ['rh', 'lh'] as const) for (const b of s.events_per_bar[h]) for (const [st, d] of b) assert.ok(st + d <= barTicks, `${s.id} ${h} overflows bar`)
    pitched += want.length
  }
  assert.equal(pitched, 83)
})

test('E05 is five uninterrupted bars with an identical bass and exactly two changed endings; REF01 is the 2/2 first bar', () => {
  const e = scoreById('E05')
  assert.equal(e.events_per_bar.rh.length, 5)
  const lh = e.events_per_bar.lh.map(b => JSON.stringify(b))
  assert.equal(new Set(lh).size, 1, 'identical left hand in every bar')
  assert.deepEqual(JSON.parse(lh[0]).map((x: number[]) => x[2]), [48, 60, 55, 60])
  const rh = e.events_per_bar.rh.map(b => JSON.stringify(b))
  assert.equal(rh[0], rh[2]); assert.equal(rh[0], rh[4])
  const home = e.events_per_bar.rh[0]
  assert.deepEqual(home.map(x => x[2]), [72, 76])
  assert.deepEqual(e.events_per_bar.rh[1].map(x => x[2]), [72, 79], 'B1 ends on G (E03 variation)')
  assert.deepEqual(e.events_per_bar.rh[3], [[0, 960, 72]], 'B2 = C then silence')
  assert.deepEqual(e.events_per_bar.rh[1][0], home[0]); assert.deepEqual(e.events_per_bar.rh[3][0], home[0])
  assert.deepEqual(scoreById('E03').events_per_bar.rh, [home, e.events_per_bar.rh[1]], 'E03 = Home + first variation')
  const r = scoreById('REF01')
  assert.equal(r.meter, '2/2'); assert.equal(r.key, 'C-sharp minor'); assert.match(r.source, /1802 plate 879/)
  assert.deepEqual(r.events_per_bar.rh[0].map(x => x[2]), [56, 61, 64, 56, 61, 64, 56, 61, 64, 56, 61, 64])
  assert.ok(r.events_per_bar.rh[0].every(x => x[1] === 160), 'triplet eighths')
  assert.deepEqual(r.events_per_bar.lh[0], [[0, 1920, 37], [0, 1920, 49]])
})

test('player parts select the right bars, and the write-in staff keeps E03’s left hand with an empty treble', () => {
  for (const [id, parts] of Object.entries(SCORE_PARTS)) {
    const s = scoreById(id), all = notesOf(parse(s.abc)), bars = s.events_per_bar.rh.length
    for (const [, a, z] of parts) {
      assert.ok(a >= 0 && z <= bars && a < z, `${id} part range`)
      const sub = barRange(all, s.meter, a, z)
      const want = oracleTicks(s).filter(([t]) => t >= a * 1920 && t < z * 1920).length
      assert.equal(sub.length, want, `${id} bars ${a}-${z}`)
    }
  }
  const w = notesOf(parse(writeInAbc()))
  assert.equal(w.filter(n => n.hand === 'rh').length, 0)
  assert.deepEqual(w.filter(n => n.hand === 'lh'), notesOf(parse(scoreById('E03').abc)).filter(n => n.hand === 'lh'))
})

test('lesson structure: every non-empty source line is represented, every score placed once', () => {
  const l = lesson()
  assert.equal(l.title, 'Making Music Without a Script')
  const src = readFileSync('lib/piano-rediscovery/source/lesson.md', 'utf8').split('\n').slice(2).map(s => s.trim()).filter(s => s && s !== '---')
  const rendered = l.blocks.flatMap(b => b.kind === 'heading' ? [] : b.kind === 'score' ? [`[Score ${b.id}:${b.placeholder ? ' ' + b.placeholder : ''}]`] : b.text.split('\n').map(x => x.trim()))
  const headings = l.blocks.filter(b => b.kind === 'heading').map(b => (b as { text: string }).text)
  for (const line of src) {
    const h = /^#{2,3} (.+)$/.exec(line)
    if (h) { assert.ok(headings.includes(h[1].replace(/^\d+\. /, '')), line); continue }
    assert.ok(rendered.includes(line), `not represented: ${line.slice(0, 70)}`)
  }
  const placed = l.blocks.filter(b => b.kind === 'score').map(b => (b as { id: string }).id)
  assert.deepEqual(placed, ['E01', 'E02', 'E03', 'E04', 'E05', 'REF01'])
  assert.deepEqual(l.blocks.filter(b => b.kind === 'exercise').map(b => (b as { id: string }).id), ['e01', 'e02', 'e03', 'e04', 'e05'])
  for (const id of placed) assert.ok(SCORE_CAPTIONS[id] && SCORE_PARTS[id])
  assert.equal(mapLink('../../../moonlight-sonata-passage-map.md').kind, 'private')
  assert.throws(() => mapLink('../../private.md'))
})

test('routes and roadmap are honest: one lesson, no links to unpublished lessons', () => {
  assert.deepEqual(routes().map(r => r.path), [
    '/curriculum/piano-rediscovery',
    '/curriculum/piano-rediscovery/track-01/sprint-01/learn/lesson-01',
    '/curriculum/piano-rediscovery/track-01/sprint-01/practice/lesson-01',
    '/curriculum/piano-rediscovery/track-01/sprint-01/practice/lesson-01/workbook',
  ])
  assert.equal(ROADMAP.length, 6)
  for (const r of ROADMAP) assert.ok(!('href' in r))
  assert.equal(LESSON_ID, 'PR-01-L01')
})

test('static score SVGs match media.json, were engraved from the current ABC, and are inert', () => {
  for (const s of lesson().scores) {
    const m = (media.scores as Record<string, { sha256: string; abc_sha256: string }>)[s.id]
    const data = readFileSync(`public/piano-rediscovery/pr-01-l01/scores/${s.id}.svg`)
    assert.equal(sha(data), m.sha256, s.id)
    assert.equal(sha(s.abc), m.abc_sha256, `${s.id} engraved from a different ABC — rerun build_media.py scores`)
    const t = data.toString()
    assert.ok(!/<script|href="https?:|<foreignObject/i.test(t), s.id)
  }
  assert.deepEqual(readdirSync('public/piano-rediscovery/pr-01-l01/scores').sort(), lesson().scores.map(s => `${s.id}.svg`).sort())
})

test('workbook PDF: two US Letter pages, matching hash', () => {
  const pdf = readFileSync('public/piano-rediscovery/pr-01-l01/PR-01-L01-practice-workbook.pdf')
  assert.equal(sha(pdf), media.workbook.sha256)
  assert.equal(media.workbook.pages, 2)
  assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length, 2)
  assert.deepEqual(media.workbook.mediabox, ['0 0 612 792'])
})

test('video: real H.264/AAC MP4 with captions; narration never overlaps music; every heard onset comes from the score', () => {
  const v = media.video
  const mp4 = readFileSync('public/piano-rediscovery/pr-01-l01/PR-01-L01-video.mp4')
  assert.equal(sha(mp4), v.sha256)
  assert.equal(sha(readFileSync('public/piano-rediscovery/pr-01-l01/PR-01-L01-video.en.vtt')), v.vtt_sha256)
  assert.equal(sha(readFileSync('public/piano-rediscovery/pr-01-l01/PR-01-L01-video-poster.png')), v.poster_sha256)
  assert.ok(v.duration_s >= 150 && v.duration_s <= 210, `duration ${v.duration_s}`)
  assert.deepEqual(v.streams.map(s => s.codec), ['h264', 'aac', 'mov_text'])
  assert.ok(v.audio_peak < 0.98)
  const tl = v.timeline
  for (const a of tl) for (const b of tl) if (a !== b && a.kind !== b.kind) assert.ok(a.end <= b.start || b.end <= a.start, 'speech/music overlap')
  const music = tl.filter(x => x.kind === 'music')
  assert.deepEqual(music.map(m => `${m.score}:${m.bars}`), ['E01:1,1', 'E01:2,2', 'E02:1,2', 'E03:1,2', 'E05:1,5', 'REF01:1,1'])
  for (const m of music) {
    const s: ScoreSource = scoreById(m.score!)
    const ns = timed(barRange(notesOf(parse(s.abc)), s.meter, m.bars![0] - 1, m.bars![1]), s.tempo_quarter_bpm)
    // (timeline start is rounded to 1 ms in media.json; onsets to 0.1 ms)
    assert.equal(m.onsets!.length, ns.length, `${m.score} onset count`)
    ns.forEach((n, i) => assert.ok(Math.abs(m.onsets![i] - (m.start + n.t)) < 0.001, `${m.score} onset ${i}`))
  }
  assert.equal(v.transcript.filter(t => t.kind === 'speech').length, 11)
  assert.equal(v.transcript.filter(t => t.kind === 'music').length, 6)
})

test('no private learner information in any published file of this track', () => {
  const files = ['lib/piano-rediscovery/source/lesson.md', 'lib/piano-rediscovery/source/score-manifest.json', 'lib/piano-rediscovery/media.json',
    'lib/piano-rediscovery/lesson.ts', 'lib/piano-rediscovery/practice.ts', 'public/piano-rediscovery/pr-01-l01/PR-01-L01-video.en.vtt']
  for (const f of files) assert.ok(!/marilyn|seventies|\bage\s+\d|level (two|four)/i.test(readFileSync(f, 'utf8')), f)
})
