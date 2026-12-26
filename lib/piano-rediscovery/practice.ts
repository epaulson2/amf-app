// Practice 1 / workbook wording. Every instruction below is condensed from the canonical lesson.md (sections noted)
// for the piano stand; no musical fact, constraint or exercise order is changed. The scores themselves come only
// from the score manifest.
export const PRACTICE_TITLE = 'Practice 1 — a small successful beginning'

/** Short reminders for the printed Discover page (lesson §2–§3). */
export const DISCOVER_INTRO = [
  'A **pulse** is a steady felt beat; an **ostinato** is a short repeated pattern. The left hand keeps a calm, familiar sound so the right hand is free to make one choice.',
  'A C-major triad contains **C, E and G**. These three chord tones are easy starting choices above the C foundation. Other notes are not forbidden; these just let you begin with fewer decisions.',
]

export const STEPS: Record<string, { title: string; text: string }> = {
  E01: { title: 'E01 · The steady foundation', text: 'Left hand only. Model A: one low C on each of four pulses. Model B (optional): low C, upper C, G, upper C. Release notes as needed; if the pattern takes too much attention, the single C is a complete foundation.' },
  E02: { title: 'E02 · One choice at a time', text: 'Same left hand. Hold one right-hand C for four pulses, then one E. Only the right-hand pitch changes. Then choose C, E or G yourself — hold it, or let the quiet be part of the phrase.' },
  E03: { title: 'E03 · A tiny phrase', text: 'Two half notes, C then E; repeat the beginning and change the ending to G. Same rhythm, same bass: one change makes a variation.' },
  E04: { title: 'E04 · Optional: a different entrance', text: 'Only if the choices above feel comfortable: wait for pulse 2, play E for two pulses, rest on pulse 4; then the same with G. If the left hand is disrupted, return to E02.' },
  E05: { title: 'E05 · Your first whole musical loop', text: 'Home A (C–E) → Explore B1 (C–G) → Return A → Explore B2 (C, then silence) → Return A. The left hand repeats the same four quarter notes in every bar; use just C once per quarter for a simpler version. B1 is E03’s variation; B1 and B2 are sample choices.' },
}

/** The two choice invitations for E05 (lesson §5). */
export const CHOICES = [
  { id: 'choice-1', label: 'Your choice 1 — replace B1', text: 'Keep Home A as written. Start B1 on C and choose its ending: C, E, G, or a rest.' },
  { id: 'choice-2', label: 'Your choice 2 — replace B2', text: 'Return to A, then make a different B2 ending. Pause and find the start of Home again if you need to.' },
]

/** Reflection questions (lesson §7, step 5). */
export const REFLECT = ['What did I choose?', 'What did I hear?', 'What might I like to try next?']
