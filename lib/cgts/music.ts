// CGTS Sprint 01 musical facts as data. Every value here is copied from the vendored Sprint 01 syllabus
// (lib/cgts/source/sprint-01-establish.md) or teaching guide; tests/cgts.test.mts re-parses those source tables
// and fails if this module drifts from them. Diagrams and practice sheets render from this module only.

/** Canonical interval identity palette, 0..12 semitones (Month 01 handoff; Ajourné INTERVAL_IDENTITY_COLORS_V1). */
export const INTERVAL_COLORS = [
  '#76848C', '#C25562', '#C17D41', '#8964A4', '#AB812D', '#4F816B', '#5366A0',
  '#347B97', '#A95E86', '#B47752', '#367C79', '#7978B3', '#89845D',
] as const

const PC: Record<string, number> = { C: 0, 'C♯': 1, D: 2, 'D♯': 3, E: 4, F: 5, 'F♯': 6, G: 7, 'G♯': 8, A: 9, 'A♯': 10, B: 11 }

/** Sounding pitch like 'F♯4' → MIDI number. */
export function midi(pitch: string): number {
  const m = /^([A-G]♯?)(\d)$/.exec(pitch)
  if (!m) throw new Error(`bad pitch ${pitch}`)
  return (Number(m[2]) + 1) * 12 + PC[m[1]]
}

/** Pitch-class interval above E (0..11), the reference used by every CGTS Month 01 colour. */
export function intervalFromE(pitch: string): number {
  return (((midi(pitch) - midi('E2')) % 12) + 12) % 12
}

export function colorFor(pitch: string): string {
  return INTERVAL_COLORS[intervalFromE(pitch)]
}

/** Standard tuning, strings 6→1, sounding pitches. String 1 is the high E. */
export const TUNING = [
  { string: 6, open: 'E2' }, { string: 5, open: 'A2' }, { string: 4, open: 'D3' },
  { string: 3, open: 'G3' }, { string: 2, open: 'B3' }, { string: 1, open: 'E4' },
] as const

export type Note = { pitch: string; string: number; fret: number }

export function fretted(string: number, fret: number): string {
  const open = TUNING.find(t => t.string === string)!.open
  const n = midi(open) + fret
  const name = Object.entries(PC).find(([, v]) => v === n % 12)![0]
  return `${name}${Math.floor(n / 12) - 1}`
}

/** Bass family, syllabus §2: quarter-note attacks, one per beat, RH p. */
export const BASS: Record<'B0' | 'B1', Note[]> = {
  B0: [
    { pitch: 'E2', string: 6, fret: 0 }, { pitch: 'E2', string: 6, fret: 0 },
    { pitch: 'E2', string: 6, fret: 0 }, { pitch: 'E2', string: 6, fret: 0 },
  ],
  B1: [
    { pitch: 'E2', string: 6, fret: 0 }, { pitch: 'B2', string: 5, fret: 2 },
    { pitch: 'E3', string: 4, fret: 2 }, { pitch: 'E2', string: 6, fret: 0 },
  ],
}

/** Upper motif and answer, syllabus §3. All on string 1, RH m. */
export const MOTIF: Record<'M' | 'M-home', Note[]> = {
  M: [{ pitch: 'E4', string: 1, fret: 0 }, { pitch: 'G4', string: 1, fret: 3 }, { pitch: 'F♯4', string: 1, fret: 2 }],
  'M-home': [{ pitch: 'E4', string: 1, fret: 0 }, { pitch: 'G4', string: 1, fret: 3 }, { pitch: 'E4', string: 1, fret: 0 }],
}

/** Optional middle voice, syllabus §3: open B3 with i on & of 1 (slot 1), released at & of 4 (slot 7). */
export const MIDDLE = { pitch: 'B3', string: 2, fret: 0, rh: 'i', attackSlot: 1, releaseSlot: 7 } as const

export const SLOT_LABELS = ['1', '&', '2', '&', '3', '&', '4', '&'] as const
export const QUARTER_PULSE = [0, 2, 4, 6] as const

/** Zero-based onset slots of the eight-slot 4/4 grid, syllabus §4. */
export const RHYTHMS = {
  R0: { slots: [0, 2, 6], gaps: [2, 4, 2], name: 'even-beat placement', status: 'core' },
  R1: { slots: [0, 3, 6], gaps: [3, 3, 2], name: 'additive', status: 'core' },
  R2: { slots: [0, 3, 5], gaps: [3, 2, 3], name: 'rotate gap start', status: 'exploration' },
  R3: { slots: [0, 2, 5], gaps: [2, 3, 3], name: 'rotate gap start', status: 'exploration' },
} as const
export type RhythmId = keyof typeof RHYTHMS

/** Cyclic gaps (in eighths) between successive onsets, including the seam back to the first onset. */
export function cyclicGaps(slots: readonly number[], length = 8): number[] {
  return slots.map((s, i) => (i + 1 < slots.length ? slots[i + 1] - s : length - s + slots[0]))
}

/**
 * Bodzsar stop, as defined in syllabus §5 / guide §5: an attack whose next eighth slot has no new attack in the
 * same part, inspected cyclically across the seam. Duration (hold vs rest) is irrelevant.
 */
export function stops(onsets: readonly number[], length = 8): number[] {
  const set = new Set(onsets)
  return [...onsets].sort((a, b) => a - b).filter(s => !set.has((s + 1) % length))
}

/** Duration-aware row for one voice: A attack, H hold, R rest. Each note holds to the next attack (syllabus §4). */
export function durationRow(onsets: readonly number[], length = 8): ('A' | 'H')[] {
  return Array.from({ length }, (_, i) => (onsets.includes(i) ? 'A' : 'H'))
}

/** Son clave, syllabus §5: two bars, zero-based slots per bar. */
export const CLAVE = {
  '3–2': [[0, 3, 6], [2, 4]],
  '2–3': [[2, 4], [0, 3, 6]],
} as const

/** Original Rhythm Code stop-preference map as restated in guide §5 (F frequent, O occasional, R rare/X). */
export const STOP_MAP = {
  twoSide: ['O', 'O', 'F', 'R', 'F', 'O', 'O', 'F'],
  threeSide: ['O', 'O', 'R', 'F', 'O', 'O', 'F', 'O'],
} as const

/** The combined core seed, syllabus §4 "B0 + M with R1, with optional B3". */
export const SEED_GRID = {
  upper: ['E4', 'H', 'H', 'G4', 'H', 'H', 'F♯4', 'H'],
  middle: ['R', 'B3', 'H', 'H', 'H', 'H', 'H', 'R'],
  bass: ['E2', 'H', 'E2', 'H', 'E2', 'H', 'E2', 'H'],
} as const

/** Week 1 four-bar miniature, syllabus §8. */
export const WEEK1_ROUTE = [
  { bars: '1', bass: 'B0', melody: 'M/R0' },
  { bars: '2', bass: 'B0', melody: 'M/R0' },
  { bars: '3', bass: 'B0', melody: 'M-home/R0' },
  { bars: '4', bass: 'B0', melody: 'M/R0 if looping, or M-home/R0 if closing' },
] as const

/** Week 2 "Still Current" (working title), syllabus §8 table, verbatim cells. Every row is two bars. */
export const STILL_CURRENT = [
  { bars: '1–2', bass: 'B0', melody: 'M/R0', middle: 'absent', purpose: 'Establish the familiar two-voice seed' },
  { bars: '3–4', bass: 'B0', melody: 'M/R1', middle: 'absent', purpose: 'Same pitches, new rhythmic grouping' },
  { bars: '5–6', bass: 'B1 or B0 if preferred', melody: 'M/R1', middle: 'absent', purpose: 'Introduce bass movement or keep familiar pedal' },
  { bars: '7–8', bass: 'B0', melody: 'M/R1', middle: 'optional B3', purpose: 'Let the texture blossom; alternatively change tone only' },
  { bars: '9–10', bass: 'absent (damp low E at prior &4)', melody: 'M/R1', middle: 'optional B3 or absent', purpose: 'Withdraw pulse marker; maintain pulse internally' },
  { bars: '11–12', bass: 'B0', melody: 'M/R0; M-home/R0 on bar 12 if closing', middle: 'absent', purpose: 'Restore familiar pulse and rhythm; choose continuation or home ending' },
] as const

/**
 * Bodzsar's relative-major stability order in the G-major / E-natural-minor collection (guide §6, syllabus §6):
 * DO–SO–MI–LA–RE–TI–FA with LA central. `eDegree` is the separate E-relative scale degree.
 */
export const SOLMIZATION_AXIS = [
  { syllable: 'DO', pitch: 'G', eDegree: '♭3' },
  { syllable: 'SO', pitch: 'D', eDegree: '♭7' },
  { syllable: 'MI', pitch: 'B', eDegree: '5' },
  { syllable: 'LA', pitch: 'E', eDegree: '1' },
  { syllable: 'RE', pitch: 'A', eDegree: '4' },
  { syllable: 'TI', pitch: 'F♯', eDegree: '2' },
  { syllable: 'FA', pitch: 'C', eDegree: '♭6' },
] as const

/** Optional listening demonstration, syllabus §6. */
export const EM_CMAJ7 = {
  em: { label: 'Em', notes: ['E2', 'E3', 'G3', 'B3'], frets: '6/0, 4/2, 3/0, 2/0' },
  cmaj7: { label: 'Cmaj7', notes: ['C3', 'E3', 'G3', 'B3'], frets: '5/3, 4/2, 3/0, 2/0' },
} as const
