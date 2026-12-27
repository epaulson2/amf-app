// Piano Rediscovery Month 1 scores (Lessons 1–4, 27 scores). The canonical notation is each manifest's ABC; the
// manifest's independently written expected events (Lesson 1: events_per_bar; Lessons 2–4: compact-expected-v1)
// are the oracle the tests compare abcjs's own realisation against. Bar provenance (Beethoven 1802 vs AMF insert,
// variation or reduction) comes from the manifest's pd_bars / role fields and is shown on every score.
import { readSource, LESSONS, type LessonNo } from './month1'
import { barWholes, pitchName, TICKS_PER_QUARTER } from './score'

type Hand = 'rh' | 'lh'
export type MScore = {
  lesson: LessonNo; lessonId: string; key: string; id: string; title: string; role: string; source: string
  meter: string; keySig: string; qpm: number; labels: string[]; description: string; abc: string
  voices: string[]; hands: Hand[]; bars: number
  /** Expected events: [startTick, durTick, midi, hand], ties merged as playback merges them. */
  oracle: [number, number, number, Hand][]
  /** Per-voice, per-bar compact text (Lesson 1 converted from events_per_bar). */
  expected: Record<string, string[]>
  pdBars: Record<number, string>; pdMeasures: string[]
}

const TICK: Record<string, number> = { w: 1920, h: 960, q: 480, e: 240, s: 120, t: 160 }
const NOTE = /^([A-G])(#|b)?(-?\d)$/
const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
export function midiOf(n: string) {
  const m = NOTE.exec(n)
  if (!m) throw new Error(`Piano Rediscovery: bad pitch ${n}`)
  return 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0)
}
export function durOf(d: string) {
  const base = d.replace(/[.-]/g, '')
  if (!(base in TICK)) throw new Error(`Piano Rediscovery: bad duration ${d}`)
  return d.includes('.') ? (TICK[base] * 3) / 2 : TICK[base]
}

/** compact-expected-v1 → merged events. A token is PITCH[+PITCH]/DUR, z/DUR is a rest, a trailing '-' ties. */
export function compactOracle(expected: Record<string, string[]>, meter: string): [number, number, number, Hand][] {
  const barT = Math.round(barWholes(meter) * 4 * TICKS_PER_QUARTER)
  const raw: { h: Hand; st: number; du: number; p: number; tie: boolean }[] = []
  for (const [v, bars] of Object.entries(expected)) {
    const h: Hand = v.startsWith('rh') ? 'rh' : 'lh'
    bars.forEach((txt, i) => {
      let t = i * barT
      for (const tok of txt.split(/\s+/).filter(Boolean)) {
        const [p, d] = tok.split('/')
        const du = durOf(d)
        if (p !== 'z') for (const n of p.split('+')) raw.push({ h, st: t, du, p: midiOf(n), tie: d.endsWith('-') })
        t += du
      }
    })
  }
  raw.sort((a, b) => a.h.localeCompare(b.h) || a.p - b.p || a.st - b.st)
  const out: typeof raw = []
  for (const e of raw) {
    const last = out[out.length - 1]
    if (last && last.tie && last.h === e.h && last.p === e.p && last.st + last.du === e.st) { last.du += e.du; last.tie = e.tie }
    else out.push({ ...e })
  }
  return out.map(e => [e.st, e.du, e.p, e.h] as [number, number, number, Hand]).sort((a, b) => a[0] - b[0] || a[2] - b[2])
}

type L01Score = { id: string; title: string; source: string; meter: string; key: string; tempo_quarter_bpm: number; labels: string[] | null; description: string; abc: string; events_per_bar: { rh: number[][][]; lh: number[][][] } }
type CScore = { id: string; title: string; role: string; source: string; meter: string; key: string; tempo_quarter_bpm: number; labels?: string[]; description: string; abc: string; expected: Record<string, string[]>; pd_bars?: Record<string, string>; pd_measures?: string[] }

const VAL: Record<number, string> = { 1920: 'w', 960: 'h', 1440: 'h.', 480: 'q', 720: 'q.', 240: 'e', 360: 'e.', 120: 's', 160: 't' }
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const asciiName = (m: number) => NAMES[m % 12] + String(Math.floor(m / 12) - 1)

/** Lesson 1's events_per_bar oracle written in the compact form (for one description and one view of all 27). */
function l01Compact(s: L01Score): Record<string, string[]> {
  const barT = Math.round(barWholes(s.meter) * 4 * TICKS_PER_QUARTER)
  const out: Record<string, string[]> = {}
  for (const h of ['rh', 'lh'] as const) {
    out[h] = s.events_per_bar[h].map(ev => {
      const toks: string[] = []
      let at = 0
      const starts = [...new Set(ev.map(e => e[0]))].sort((a, b) => a - b)
      for (const st of starts) {
        if (st > at) toks.push(`z/${VAL[st - at]}`)
        const same = ev.filter(e => e[0] === st)
        toks.push(`${same.map(e => asciiName(e[2])).join('+')}/${VAL[same[0][1]]}`)
        at = st + same[0][1]
      }
      if (at < barT) toks.push(`z/${VAL[barT - at]}`)
      return toks.join(' ')
    })
  }
  return out
}

let cache: MScore[] | null = null
export function allScores(): MScore[] {
  if (cache) return cache
  const out: MScore[] = []
  for (const l of LESSONS) {
    const m = JSON.parse(readSource(`${l.dir}/score-manifest.json`)) as { lesson_id: string; scores: (L01Score | CScore)[] }
    if (m.lesson_id !== l.id) throw new Error(`Piano Rediscovery: ${l.dir} lesson id ${m.lesson_id}`)
    for (const s of m.scores) {
      const isL01 = 'events_per_bar' in s
      const expected = isL01 ? l01Compact(s as L01Score) : (s as CScore).expected
      const voices = Object.keys(expected)
      const barT = Math.round(barWholes(s.meter) * 4 * TICKS_PER_QUARTER)
      const oracle = isL01
        ? (['rh', 'lh'] as const).flatMap(h => (s as L01Score).events_per_bar[h].flatMap((bar, i) => bar.map(([st, d, p]) => [i * barT + st, d, p, h] as [number, number, number, Hand]))).sort((a, b) => a[0] - b[0] || a[2] - b[2])
        : compactOracle(expected, s.meter)
      const c = s as CScore
      const role = isL01 ? (s.id === 'REF01' ? 'reference' : 'original-study') : c.role
      const pd: Record<number, string> = {}
      if (isL01 && s.id === 'REF01') pd[1] = 'm1'
      for (const [b, mid] of Object.entries(c.pd_bars ?? {})) pd[Number(b)] = mid
      out.push({
        lesson: l.n as LessonNo, lessonId: l.id, key: `${l.id}-${s.id}`, id: s.id, title: s.title, role, source: s.source,
        meter: s.meter, keySig: s.key, qpm: s.tempo_quarter_bpm, labels: s.labels ?? [], description: s.description, abc: s.abc,
        voices, hands: voices.map(v => (v.startsWith('rh') ? 'rh' : 'lh')), bars: Math.max(...voices.map(v => expected[v].length)),
        oracle, expected, pdBars: pd, pdMeasures: c.pd_measures ?? (isL01 && s.id === 'REF01' ? ['m1'] : []),
      })
    }
  }
  cache = out
  return out
}
export const scoresOf = (n: LessonNo) => allScores().filter(s => s.lesson === n)
export function score(n: LessonNo, id: string) {
  const s = allScores().find(x => x.lesson === n && x.id === id)
  if (!s) throw new Error(`Piano Rediscovery: no score ${id} in Lesson ${n}`)
  return s
}

// ---------------------------------------------------------------------------------------------------------------
/** Per-bar provenance for the bar ribbon: Beethoven's measures (1802) vs AMF additions. */
export function barSources(s: MScore): { kind: 'beethoven' | 'amf' | 'reduced' | 'study'; text: string }[] {
  const reduced = s.role === 'reduction'
  return Array.from({ length: s.bars }, (_, i) => {
    const m = s.pdBars[i + 1]
    if (m) return { kind: 'beethoven' as const, text: `Beethoven m. ${m.replace('m', '').replace('p1', ', first pulse')} · 1802 edition` }
    const lab = (s.labels[i] ?? '').toLowerCase()
    if (reduced) return /reduced/.test(lab) ? { kind: 'reduced' as const, text: 'AMF reduction (not Beethoven’s bass)' } : { kind: 'amf' as const, text: 'AMF inserted bar' }
    if (s.pdMeasures.length) {
      if (/comparison/.test(lab)) return { kind: 'amf' as const, text: 'AMF comparison bar' }
      return { kind: 'amf' as const, text: /your|write/.test(lab) ? 'AMF insert · your choice' : 'AMF inserted bar' }
    }
    return { kind: 'study' as const, text: 'Original AMF study' }
  })
}

const VNAME: Record<string, string> = { rh: 'upper voice', rh2: 'triplet figure (right hand)', lh: 'left hand' }
const DNAME: Record<string, string> = { w: 'whole note', h: 'half note', 'h.': 'dotted half note', q: 'quarter note', e: 'eighth note', 'e.': 'dotted eighth note', s: 'sixteenth note', t: 'triplet eighth note' }
const pretty = (n: string) => n.replace('#', '♯')

/** A plain-language, bar-by-bar reading of a score (alt text, screen readers, and the no-image fallback). */
export function describe(s: MScore): string {
  const voiceText = (v: string, txt: string) => {
    const toks = txt.split(/\s+/).filter(Boolean)
    if (toks.every(t => t.startsWith('z/'))) return null
    // Collapse repeated triplet groups.
    const parts: string[] = []
    for (let i = 0; i < toks.length;) {
      if (toks[i].endsWith('/t') && i + 2 < toks.length) {
        const g = toks.slice(i, i + 3).join(' ')
        let n = 0
        while (toks.slice(i + 3 * n, i + 3 * n + 3).join(' ') === g) n++
        if (n >= 1 && g.split(' ').every(t => t.endsWith('/t'))) {
          parts.push(`triplet ${g.split(' ').map(t => pretty(t.split('/')[0])).join('–')}${n > 1 ? ` ×${n}` : ''}`); i += 3 * n; continue
        }
      }
      const [p, d] = toks[i].split('/')
      const dd = d.replace('-', '')
      parts.push(p === 'z' ? `${DNAME[dd].replace(' note', '')} rest` : `${p.split('+').map(pretty).join(' + ')} ${DNAME[dd]}${d.endsWith('-') ? ' (tied on)' : ''}`)
      i++
    }
    return `${VNAME[v] ?? v}: ${parts.join(', ')}`
  }
  const prov = barSources(s)
  const lines = Array.from({ length: s.bars }, (_, i) => {
    const vs = s.voices.map(v => voiceText(v, s.expected[v][i] ?? '')).filter(Boolean)
    const lab = s.labels[i] ? ` (${s.labels[i]}; ${prov[i].text})` : ` (${prov[i].text})`
    return `Bar ${i + 1}${lab}: ${vs.length ? vs.join('; ') : 'empty write-in bar'}.`
  })
  return `Grand staff, ${s.keySig}, ${s.meter} time, ${s.bars} bar${s.bars > 1 ? 's' : ''}. ${lines.join(' ')}`
}

/** Listening buttons: the whole example and, for up to six bars, each bar. */
export function parts(s: MScore): [string, number, number][] {
  const all: [string, number, number] = [s.bars > 1 ? 'all bars' : 'the bar', 0, s.bars]
  return s.bars > 1 && s.bars <= 6 ? [all, ...Array.from({ length: s.bars }, (_, i) => [`bar ${i + 1}`, i, i + 1] as [string, number, number])] : [all]
}

export const pitchLabel = (m: number) => pitchName(m, true)
