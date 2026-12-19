// Track 01 roadmap facts. Zone, month and strand tables are restated from the CGTS master plan v2.2 §8 (the plan
// itself is a research record and is not vendored); every sprint row and its core harmony/rhythm teaching is parsed
// from the vendored, approved phase outlines. Only Sprint 01 is published; everything else is shown as planned.
import { readSource, section } from './source'
import { PHASE, SPRINT, TRACK } from './registry'

export const ZONES = [
  { zone: 1, frets: '0–4' },
  { zone: 2, frets: '3–7' },
  { zone: 3, frets: '5–9' },
  { zone: 4, frets: '8–12' },
] as const

export const MONTHS = [
  { phase: '01 — Foundations', month: 1, sprints: '01–02', weeks: '1–4', zones: '1', emphasis: 'Explore, internalize and create in Zone 1.' },
  { phase: '01 — Foundations', month: 2, sprints: '03–04', weeks: '5–8', zones: '1–2', emphasis: 'Introduce Zone 2 and consolidate connections between 1 and 2.' },
  { phase: '02 — Expansion', month: 3, sprints: '01–02', weeks: '9–12', zones: '1–3', emphasis: 'Introduce Zone 3 and connect with the established territory.' },
  { phase: '02 — Expansion', month: 4, sprints: '03–04', weeks: '13–16', zones: '1–4', emphasis: 'Introduce Zone 4 and consolidate navigation across all four.' },
  { phase: '03 — Creative Freedom', month: 5, sprints: '01–02', weeks: '17–20', zones: '1–4', emphasis: 'Deepen integrated playing, recall and flexible transformations.' },
  { phase: '03 — Creative Freedom', month: 6, sprints: '03–04', weeks: '21–24', zones: '1–4', emphasis: 'Deepen spontaneous navigation, expressive development and complete performances.' },
] as const

/** One sprint's approved core teaching, parsed from the vendored phase outlines (v1.9 / v1.5 / v1.5). */
export type SprintCore = { harmony: string; rhythm: string; evidence: string; optional: string }

function coreOf(body: string, where: string): SprintCore {
  const get = (label: string) => {
    const v = new RegExp(`^\\*\\*${label}:\\*\\* (.+)$`, 'm').exec(body)?.[1]?.trim()
    if (!v) throw new Error(`CGTS: ${where}: missing "${label}"`)
    return v
  }
  return {
    harmony: get('Approved core harmony teaching'), rhythm: get('Approved core rhythm teaching'),
    evidence: get('Musical learning evidence'), optional: get('Optional excursions or later depth'),
  }
}

/** Phase 01 sprint bodies (### Sprint 0N — title) from the approved Phase 01 outline §3. */
function phase01Bodies(): string[] {
  const md = section(readSource('phase-01-foundations.md'), '3. Phase map')
  const parts = md.split(/^### Sprint 0\d — .+$/m).slice(1)
  if (parts.length !== 4) throw new Error('CGTS: Phase 01 sprint sections not found')
  return parts
}

/**
 * The approved twelve-sprint progression (revised 2026-12-18), derived from the three vendored phase outlines so the
 * track, journey and phase pages cannot drift from them. Global S01–S12 = phase sprints in order. Planning emphases,
 * not pattern quotas; only P01 S01 has authored daily lessons.
 */
export function sprintProgression() {
  const p1 = phase01Sprints()
  const bodies = phase01Bodies()
  const rows = [
    ...p1.map((s, i) => ({ phase: '01', sprint: String(s.n).padStart(2, '0'), title: s.title, weeks: s.weeks, zones: s.zones.replace(/^Zones? /, '').replace(/ \(.*\)$/, '').replace(/; new .*/, ''), outcome: s.outcome, ...coreOf(bodies[i], `P01 S0${s.n}`) })),
    ...(['phase-02-expansion.md', 'phase-03-creative-freedom.md'] as const).flatMap((file, k) => {
      const raw = readSource(file)
      return plannedSprints(file).map(s => {
        const body = raw.split(new RegExp(`^## Sprint ${String(s.n).padStart(2, '0')} — .+$`, 'm'))[1].split(/^## /m)[0]
        return { phase: k === 0 ? '02' : '03', sprint: String(s.n).padStart(2, '0'), title: s.title, weeks: s.weeks, zones: s.zones, outcome: s.outcome, ...coreOf(body, `${file} S0${s.n}`) }
      })
    }),
  ]
  if (rows.length !== 12) throw new Error('CGTS: expected 12 sprints')
  return rows.map((r, i) => ({ ...r, track: `S${String(i + 1).padStart(2, '0')}` }))
}

export type PlannedSprint = { n: number; title: string; weeks: string; zones: string; outcome: string }

/** Sprint titles, zones and outcomes parsed from the approved Phase 02 / Phase 03 outlines (planned, not authored). */
export function plannedSprints(file: 'phase-02-expansion.md' | 'phase-03-creative-freedom.md'): PlannedSprint[] {
  const raw = readSource(file)
  const parts = raw.split(/^## Sprint (\d\d) — (.+?) \(weeks ([\d–]+)\)$/m)
  const out: PlannedSprint[] = []
  for (let i = 1; i < parts.length; i += 4) {
    const body = parts[i + 3]
    const zones = /\*\*Zones:\*\* ([^;,.\n]+)/.exec(body)?.[1]?.trim() ?? '1–4'
    const outcome = /\*\*Outcome:\*\* (.+?)(?= \*\*Readiness|$)/m.exec(body)?.[1]?.trim()
    if (!outcome) throw new Error(`CGTS: ${file} sprint ${parts[i]} has no outcome`)
    out.push({ n: Number(parts[i]), title: parts[i + 1], weeks: parts[i + 2], zones, outcome })
  }
  if (out.length !== 4) throw new Error(`CGTS: ${file}: expected 4 sprints, got ${out.length}`)
  return out
}

export const PHASES = [
  { n: '01', name: 'Foundations', weeks: '1–8', zones: 'Zone 1, then Zones 1–2', href: PHASE, status: 'open' as const,
    summary: 'An E Aeolian home with pulse, a recognizable motif and bass: rhythm literacy and fresh reading/echo, the 4/4 Lap Map and spoken groups, R0/R1 and both son clave orientations, chord roles and the Em↔C common-tone comparison, growing A/B rhythm families and all seven Aeolian triads by Sprint 04 — with complete local miniatures, first in Zone 1, then connected to Zone 2.' },
  { n: '02', name: 'Expansion', weeks: '9–16', zones: 'Zones 1–3, then 1–4', status: 'planned' as const,
    summary: 'Expand colour and register while pulse, recognizable melody, comfortable technique and complete journeys stay primary: Zone 3 in month 3, Zone 4 in month 4; deepen E Aeolian, then establish an independent G Ionian home when ready; triplet reading and speech, 6/8 versus 3/4 body/voice work, harmonic rhythm, a deeper stop map and vocal phrasing.' },
  { n: '03', name: 'Creative Freedom', weeks: '17–24', zones: 'Zones 1–4 integrated', status: 'planned' as const,
    summary: 'Choose, adapt, listen and recover in real time across all four zones: melody-first (inverse) harmonization, different routes to a familiar destination with an ear-only minor/major dominant comparison, expressive independence and a complete original performance with an alternate route. No new fretboard territory.' },
]

export const STRANDS: { strand: string; p1: string; p2: string; p3: string }[] = [
  { strand: 'Guitar and fretboard', p1: 'Relaxed pulse, finger preparation, pinch/alternation, independent holds, accessible territory', p2: 'More coordination, sustained layers and Zones 3–4 added to established territory', p3: 'Integrated navigation of Zones 1–4, controlled resonance, articulation and dynamic independence' },
  { strand: 'Rhythm', p1: 'Pulse, simple cells, beat/offbeat, additive grouping and both clave orientations at accessible depth', p2: 'Full stop map, anticipations, complementary rhythms, subdivisions and displacement', p3: 'Longer cycles, independent accents, flexible rhythmic evolution' },
  { strand: 'Harmony and emotional language', p1: 'Simple tonal world, recurring anchors, relative solmization and chord support, basic grounded/floating contrasts', p2: 'Deepen Aeolian and independently establish Ionian when ready; shared tones, four emotional combinations, cyclic motion and selected optional color', p3: 'Contextual emotional trajectories, fluent tonal navigation, recontextualization and reharmonization; optional expanded routes' },
  { strand: 'Motifs and layering', p1: 'Small catalog of recognizable and compatible patterns', p2: 'Multiple variant families, different cycle lengths and layer roles', p3: 'Flexible assignment, transformation and improvisational interchange' },
  { strand: 'Presence and development', p1: 'One small change at a time, balance, add/subtract', p2: 'Accents, timbre, duration, varied changes and alternative architectures', p3: 'Staggered coordinated evolution, delayed expectations, multiple arcs' },
  { strand: 'Complete composition', p1: 'Create and perform a simple repeatable trance journey; vary it', p2: 'Create contrasting complete pieces using expanded choices', p3: 'Extended adaptive performance with spontaneous arrangement' },
]

export type SprintRow = { code: string; n: number; title: string; weeks: string; zones: string; emphasis: string; outcome: string; href?: string; status: 'open' | 'planned' }

const SPRINT_TITLES = ['Establish the musical world', 'Internalize and vary Zone 1', 'Introduce Zone 2 and connect', 'Consolidate both zones and synthesize']

/** Phase 01 sprint map, parsed from the approved Phase 01 outline §3 table. */
export function phase01Sprints(): SprintRow[] {
  const md = section(readSource('phase-01-foundations.md'), '3. Phase map')
  const rows = md.split('\n').filter(l => /^\| T01/.test(l)).map(l => l.split('|').slice(1, -1).map(c => c.trim()))
  if (rows.length !== 4) throw new Error('CGTS: Phase 01 sprint table not found')
  return rows.map((r, i) => ({
    code: r[0], n: i + 1, title: SPRINT_TITLES[i], weeks: r[1], zones: r[2], emphasis: r[3], outcome: r[4],
    href: i === 0 ? SPRINT : undefined, status: i === 0 ? 'open' : 'planned',
  }))
}

export { TRACK }
