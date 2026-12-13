// Sprint 01 glossary. Definitions are condensed from the teaching guide's own wording; each links to the section
// where the term is taught. Chapter anchors are checked by the route/link verification.
export type Term = { term: string; def: string; chapter: number; anchor: string }

export const GLOSSARY: Term[] = [
  { term: 'Accent', def: 'An emphasis, such as a louder attack or distinctive register. Accents can articulate 3+3+2 even when every eighth slot has an attack.', chapter: 5, anchor: 'anticipation-and-accent-two-related-ideas-not-new-requirements' },
  { term: 'ALTER', def: 'Anchor, Layer, Transform, Evolve, Return: five flexible compositional functions, not five steps to execute in order.', chapter: 1, anchor: 'alter-as-a-way-to-make-music' },
  { term: 'Anticipation (Bodzsar)', def: 'An offbeat onset that seems to arrive early relative to an expected following beat, with no new onset on that beat in the same part. Narrower than syncopation.', chapter: 5, anchor: 'anticipation-and-accent-two-related-ideas-not-new-requirements' },
  { term: 'Attack (onset)', def: 'A new beginning of a note — not the whole duration of the note.', chapter: 4, anchor: 'pulse-subdivision-and-onset' },
  { term: 'Additive grouping', def: 'Three attacks spread across eight eighths as gaps of 3+3+2 (or a rotation). Not a triplet and not a change of time signature; the quarter pulse remains.', chapter: 4, anchor: 'additive-grouping--why-332' },
  { term: 'Chord-relative role', def: 'A melody note’s relationship to the current chord, e.g. B is the fifth of Em but the major seventh of Cmaj7. State the reference triad and the sounding voicing.', chapter: 6, anchor: 'two-simultaneous-relationships' },
  { term: 'Clave (son clave)', def: 'A five-attack, two-bar timeline: the three-side (1, &2, 4) and the two-side (2, 3). 3–2 and 2–3 say which side the phrase begins with.', chapter: 5, anchor: 'what-is-clave' },
  { term: 'Contour', def: 'The path of pitch direction and distance, independent of rhythm.', chapter: 3, anchor: 'why-a-motif-is-more-useful-than-a-scale-exercise' },
  { term: 'Free stroke', def: 'A stroke in which the finger or thumb moves through the string without coming to rest on the next one, so adjacent strings can keep ringing.', chapter: 2, anchor: 'technique-that-serves-this-sound' },
  { term: 'Hold (H)', def: 'The previous note is still ringing. A hold is not an additional attack.', chapter: 4, anchor: 'pulse-subdivision-and-onset' },
  { term: 'Key-relative role', def: 'A note’s relationship to the intended tonal home, e.g. F♯ is scale degree 2 of E minor. It persists when the harmony underneath changes within the collection.', chapter: 6, anchor: 'two-simultaneous-relationships' },
  { term: 'Layer', def: 'A recognizable musical strand: an actual independent voice, or a pattern the ear perceives through register and accent.', chapter: 1, anchor: 'repetition-is-not-a-lack-of-musical-development' },
  { term: 'Loop', def: 'Material designed to repeat.', chapter: 1, anchor: 'repetition-is-not-a-lack-of-musical-development' },
  { term: 'Motif', def: 'A short identifiable gesture. The Sprint 01 seed is E4 → G4 → F♯4.', chapter: 3, anchor: 'why-a-motif-is-more-useful-than-a-scale-exercise' },
  { term: 'Ostinato', def: 'A recurring musical pattern, often but not necessarily in the bass.', chapter: 1, anchor: 'repetition-is-not-a-lack-of-musical-development' },
  { term: 'p, i, m, a', def: 'Right-hand thumb, index, middle and ring. Left-hand fingers are 1–4; 0 in TAB is an open string.', chapter: 2, anchor: 'technique-that-serves-this-sound' },
  { term: 'Pedal', def: 'A sustained or recurring pitch that provides a reference while other material changes; here the low E2.', chapter: 2, anchor: 'a-key-is-not-a-chord' },
  { term: 'Pillar note', def: 'A note with greater perceptual significance because it begins or ends a phrase, recurs, lasts longer or coincides with a harmonic change.', chapter: 6, anchor: 'important-notes-rather-than-every-note' },
  { term: 'Pulse', def: 'The continuing quarter-note reference.', chapter: 4, anchor: 'pulse-subdivision-and-onset' },
  { term: 'Rest (R)', def: 'Intended silence in that voice. An empty slot in an onset-only grid is not necessarily a rest.', chapter: 4, anchor: 'pulse-subdivision-and-onset' },
  { term: 'Seam', def: 'The point where a cycle joins its next repetition. Good continuity means the seam makes musical sense.', chapter: 1, anchor: 'repetition-is-not-a-lack-of-musical-development' },
  { term: 'Stop (Rhythm Code)', def: 'An attack with no new attack in the next eighth slot of the same part — checked across the seam — whether the note rings or not. Not a rest, and not the act of damping.', chapter: 5, anchor: 'the-rhythm-code-is-not-the-clave' },
  { term: 'Subdivision', def: 'The division of each beat; here two eighths per beat, eight slots per bar.', chapter: 4, anchor: 'pulse-subdivision-and-onset' },
  { term: 'Tresillo', def: 'The one-bar 3+3+2 pattern (our R1). The three-side of son clave, but not the whole two-bar clave.', chapter: 4, anchor: 'additive-grouping--why-332' },
  { term: 'Zone', def: 'An overlapping fretboard neighbourhood: Zone 1 is frets 0–4 (open strings always available).', chapter: 2, anchor: 'deeper-navigating-zone-1-through-landmarks-rather-than-memorizing-every-fret' },
]
