// Track 01 roadmap facts. Zone, month and strand tables are restated from the CGTS master plan v1.5 §8 (the plan
// itself is a research record and is not vendored); Phase 01 sprint rows are parsed from the vendored, approved
// Phase 01 outline. Only Sprint 01 is published; everything else is shown as planned.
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

/**
 * Approved integrated sprint progression, restated from master plan v1.6 §8 (2026-12-13). Teaching emphases, not
 * pattern quotas; only P01 S01 has authored lessons.
 */
export const SPRINT_PROGRESSION = [
  { phase: '01', sprint: '01', weeks: '1–2', zones: '1', emphasis: 'Establish pulse and motif; Ground/Air, structural notes, coordinated views and voice-isolation listening enrich the existing four-bar miniature and Still Current; exact syllabus unchanged.' },
  { phase: '01', sprint: '02', weeks: '3–4', zones: '1', emphasis: 'Local triad landmarks, neighbor gestures, common-tone support (Em/Cmaj7), harmonic rhythm; personal local journey.' },
  { phase: '01', sprint: '03', weeks: '5–6', zones: '1–2', emphasis: 'Connect familiar triad landmarks, alternate pitch locations, economical transitions and independent layers; two-zone miniature.' },
  { phase: '01', sprint: '04', weeks: '7–8', zones: '1–2', emphasis: 'Register/voicing variation, internal melody, texture and expression; two-zone synthesis plus alternate realization.' },
  { phase: '02', sprint: '01', weeks: '9–10', zones: '1–3', emphasis: 'New-zone anchors, selected suspended/parallel/related triads and one-note modal contrast; triplet listening if ready; stable pulse with new color.' },
  { phase: '02', sprint: '02', weeks: '11–12', zones: '1–3', emphasis: 'Two-chord seams, optional minor dominant, harmonic rhythm, approaches and deeper stop map; contrasting harmonic timing.' },
  { phase: '02', sprint: '03', weeks: '13–14', zones: '1–4', emphasis: 'Fourth-zone connections, octave displacement, selected open/closed voicings, complementary rhythms; wider-register miniature.' },
  { phase: '02', sprint: '04', weeks: '15–16', zones: '1–4', emphasis: 'Selected upper structures, characteristic notes, voice balance, independent energy/density; contrasting phase synthesis.' },
  { phase: '03', sprint: '01', weeks: '17–18', zones: '1–4', emphasis: 'Melody-first reharmonization, preserved note/triad anchors, small bridge-chord maps; two settings of a motif.' },
  { phase: '03', sprint: '02', weeks: '19–20', zones: '1–4', emphasis: 'Selected secondary dominants/pivots or nonfunctional common-tone routes; deliberate harmonic destination and seam.' },
  { phase: '03', sprint: '03', weeks: '21–22', zones: '1–4', emphasis: 'Reduce external guidance, prepared improvisation, selective microtiming and expressive independence; adapt a familiar piece.' },
  { phase: '03', sprint: '04', weeks: '23–24', zones: '1–4', emphasis: 'Motif-first variation, independent pulse, chosen harmony, synthesis; original performance and alternate route.' },
] as const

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
    summary: 'Pulse, a recognizable motif and bass, both son clave orientations, the first emotional and harmonic contrasts, and complete local miniatures — first in Zone 1, then connected to Zone 2.' },
  { n: '02', name: 'Expansion', weeks: '9–16', zones: 'Zones 1–3, then 1–4', status: 'planned' as const,
    summary: 'Expand harmonic colour and register while pulse, recognizable melody, comfortable technique and complete journeys stay primary: Zone 3 in month 3, Zone 4 in month 4, related triads and one-note modal contrasts, harmonic seams and timing, and the full Rhythm Code stop map.' },
  { n: '03', name: 'Creative Freedom', weeks: '17–24', zones: 'Zones 1–4 integrated', status: 'planned' as const,
    summary: 'Choose, adapt, listen and recover in real time across all four zones: melody-first settings, deliberate harmonic destinations, expressive independence and a complete original performance with an alternate route. No new fretboard territory.' },
]

export const STRANDS: { strand: string; p1: string; p2: string; p3: string }[] = [
  { strand: 'Guitar and fretboard', p1: 'Relaxed pulse, finger preparation, pinch/alternation, independent holds, accessible territory', p2: 'More coordination, sustained layers and Zones 3–4 added to established territory', p3: 'Integrated navigation of Zones 1–4, controlled resonance, articulation and dynamic independence' },
  { strand: 'Rhythm', p1: 'Pulse, simple cells, beat/offbeat, additive grouping and both clave orientations at accessible depth', p2: 'Full stop map, anticipations, complementary rhythms, subdivisions and displacement', p3: 'Longer cycles, independent accents, flexible rhythmic evolution' },
  { strand: 'Harmony and emotional language', p1: 'Simple tonal world, recurring anchors, relative solmization and chord support, basic grounded/floating contrasts', p2: 'Modal and cyclic alternatives, shared tones, color, four emotional combinations and arrival behaviors', p3: 'Contextual emotional trajectories, recontextualization and reharmonization' },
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
