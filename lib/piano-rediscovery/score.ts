// Piano Rediscovery scores: pure helpers shared by the browser player, the Node unit tests and the offline video
// renderer. The canonical notation is the ABC text in the vendored score manifest; every audible note, highlight
// and timing is derived from abcjs's own parse of that text (no separate hand-typed note list). The manifest's
// `events_per_bar` arrays are an independent oracle that the tests compare against.

export type ScoreSource = {
  id: string; title: string; source: string; meter: string; key: string; tempo_quarter_bpm: number
  tempo_note?: string; labels: string[] | null; description: string; abc: string
  events_per_bar: { rh: number[][][]; lh: number[][][] }
  expected_midi_pitches_per_bar: { rh: number[][]; lh: number[][] }
}

/** One sounding note: MIDI pitch, onset and duration in whole notes (abcjs units), plus hand. */
export type WholeNote = { pitch: number; start: number; duration: number; hand: 'rh' | 'lh' }
/** Same note in seconds at a given quarter-note tempo. */
export type TimedNote = { pitch: number; t: number; dur: number; hand: 'rh' | 'lh' }

type AudioCmd = { cmd: string; pitch?: number; start?: number; duration?: number }
type Tune = { setUpAudio: (o?: object) => { tracks: AudioCmd[][] }; warnings?: string[]; getBarLength?: () => number }

/** Sounding notes of a parsed abcjs tune. Voices are assigned to hands in declaration order: by default voice 1 =
 * right hand and voice 2 = left hand (Lesson 1); three-voice scores pass e.g. ['rh', 'rh', 'lh'] (upper voice and
 * triplet figure in the right hand). */
export function notesOf(tune: Tune, hands: ('rh' | 'lh')[] = ['rh', 'lh']): WholeNote[] {
  const tracks = tune.setUpAudio().tracks
  if (tracks.length !== hands.length) throw new Error(`Piano Rediscovery: expected ${hands.length} voices, got ${tracks.length}`)
  return tracks.flatMap((tr, i) => tr.filter(c => c.cmd === 'note').map(c => ({
    pitch: c.pitch!, start: c.start!, duration: c.duration!, hand: hands[i],
  }))).sort((a, b) => a.start - b.start || a.pitch - b.pitch)
}

export const TICKS_PER_QUARTER = 480
export const wholeToTicks = (w: number) => Math.round(w * 4 * TICKS_PER_QUARTER)
export const secondsPerWhole = (qpm: number) => (4 * 60) / qpm

export function timed(notes: WholeNote[], qpm: number): TimedNote[] {
  const k = secondsPerWhole(qpm)
  return notes.map(n => ({ pitch: n.pitch, t: n.start * k, dur: n.duration * k, hand: n.hand }))
}

/** Bar length in whole notes from an "N/D" meter (4/4 and 2/2 are both one whole note). */
export const barWholes = (meter: string) => { const [n, d] = meter.split('/').map(Number); return n / d }

/** Notes of bars [from, to) (0-based), shifted to start at 0. */
export function barRange(notes: WholeNote[], meter: string, from: number, to: number): WholeNote[] {
  const L = barWholes(meter), a = from * L, b = to * L, eps = 1e-6
  return notes.filter(n => n.start >= a - eps && n.start < b - eps).map(n => ({ ...n, start: n.start - a }))
}

/** Expand the manifest's per-bar oracle into absolute ticks: [startTick, durTicks, pitch, hand]. */
export function oracleTicks(s: ScoreSource): [number, number, number, 'rh' | 'lh'][] {
  const barTicks = Math.round(barWholes(s.meter) * 4 * TICKS_PER_QUARTER)
  const out: [number, number, number, 'rh' | 'lh'][] = []
  for (const hand of ['rh', 'lh'] as const) {
    s.events_per_bar[hand].forEach((bar, i) => bar.forEach(([st, d, p]) => out.push([i * barTicks + st, d, p, hand])))
  }
  return out.sort((x, y) => x[0] - y[0] || x[2] - y[2])
}

const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B']
const SHARP_KEY_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
/** Scientific pitch name (middle C = C4), sharps in sharp keys. */
export function pitchName(midi: number, sharps = false): string {
  return (sharps ? SHARP_KEY_NAMES : NAMES)[midi % 12] + String(Math.floor(midi / 12) - 1)
}

const VALUE: Record<number, string> = { 1920: 'whole note', 960: 'half note', 480: 'quarter note', 160: 'triplet eighth note' }
/** A plain-language, bar-by-bar reading of a score for screen readers and the no-image fallback. */
export function describeScore(s: ScoreSource): string {
  const sharps = s.key.includes('sharp')
  const bars = s.events_per_bar.rh.length
  const barTicks = Math.round(barWholes(s.meter) * 4 * TICKS_PER_QUARTER)
  const hand = (h: 'rh' | 'lh', i: number) => {
    const ev = s.events_per_bar[h][i]
    if (!ev.length) return 'rests'
    const parts: string[] = []
    let at = 0, k = 0
    while (k < ev.length) {
      const same = ev.filter(e => e[0] === ev[k][0])
      if (same[0][0] > at) parts.push('rest')
      parts.push(`${same.map(e => pitchName(e[2], sharps)).join(' + ')} (${VALUE[same[0][1]] ?? `${same[0][1]} ticks`})`)
      at = same[0][0] + same[0][1]
      k += same.length
    }
    if (at < barTicks) parts.push('rest')
    // Collapse identical consecutive entries ("C3 (quarter note)" ×4) for readability.
    const out: string[] = []
    for (let j = 0; j < parts.length;) {
      let n = 1
      while (parts[j + n] === parts[j]) n++
      out.push(n > 1 ? `${parts[j]} ×${n}` : parts[j]); j += n
    }
    return out.join(', ')
  }
  const lines = Array.from({ length: bars }, (_, i) =>
    `Bar ${i + 1}${s.labels && s.labels.length === bars ? ` (${s.labels[i]})` : ''}: right hand ${hand('rh', i)}; left hand ${hand('lh', i)}.`)
  return `Grand staff, ${s.key}, ${s.meter} time, ${bars} bar${bars > 1 ? 's' : ''}. ${lines.join(' ')}`
}

/** abcjs visual tune (the subset used here). */
export type Visual = {
  setUpAudio: () => { tracks: { cmd: string; pitch?: number; start?: number; duration?: number }[][] }
  setTiming: (bpm: number) => TimingEvent[]
  lines: { staff?: { voices: { el_type: string; startChar: number; rest?: unknown }[][] }[] }[]
}
type TimingEvent = { type: string; milliseconds: number; millisecondsPerMeasure: number; startCharArray: number[]; elements: Element[][] }
/** One engraved note or rest with its written start and end in whole notes. */
export type TimedItem = { start: number; end: number; els: Element[]; rest: boolean }

/** Timed SVG items: each note or rest with its written start and end (whole notes), taken from abcjs's own
 * timing of the engraving. End = the next item's start in the same voice (so triplets and ties are exact). */
export function timedItems(v: Visual, meter: string, bars: number): TimedItem[] {
  const L = barWholes(meter)
  const ev = v.setTiming(60).filter(e => e.type === 'event')
  const at = new Map<number, { start: number; els: Element[] }>()
  for (const e of ev) {
    const start = (e.milliseconds / e.millisecondsPerMeasure) * L
    e.startCharArray.forEach((sc, i) => at.set(sc, { start, els: (e.elements[i] ?? []) as Element[] }))
  }
  // One sequence per (staff, voice) pair: two voices may share a staff (upper voice + triplet figure).
  const voices = new Map<string, { startChar: number; rest: boolean }[]>()
  for (const line of v.lines) (line.staff ?? []).forEach((st, si) => st.voices.forEach((vv, vi) => {
    const k = `${si}:${vi}`
    voices.set(k, (voices.get(k) ?? []).concat(vv.filter(x => x.el_type === 'note').map(x => ({ startChar: x.startChar, rest: !!x.rest }))))
  }))
  const out: TimedItem[] = []
  for (const voice of voices.values()) {
    const seq = (voice ?? []).filter(x => at.has(x.startChar)).map(x => ({ ...at.get(x.startChar)!, rest: x.rest }))
    seq.sort((a, b) => a.start - b.start)
    seq.forEach((x, i) => out.push({ start: x.start, end: i + 1 < seq.length ? seq[i + 1].start : bars * L, els: x.els, rest: x.rest }))
  }
  return out
}

/** abcjs's own `scale` option enlarges with a CSS transform, which leaves the layout box at the unscaled size.
 * Engrave at scale 1 and call this instead: it gives the SVG a viewBox and real scaled dimensions, so it lays out,
 * centres, wraps and prints at its true size. */
export function scaleSvg(svg: SVGSVGElement, k: number) {
  const w = parseFloat(svg.getAttribute('width') || '0'), h = parseFloat(svg.getAttribute('height') || '0')
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
  svg.setAttribute('width', String(Math.round(w * k)))
  svg.setAttribute('height', String(Math.round(h * k)))
  svg.style.removeProperty('transform'); svg.style.removeProperty('transform-origin')
  // abcjs also fixes its container's height (and hides overflow) at the unscaled size.
  const host = svg.parentElement
  if (host) { host.style.removeProperty('height'); host.style.removeProperty('overflow') }
}
