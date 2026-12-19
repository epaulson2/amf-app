// CGTS Sprint 01 figure registry: the 18 approved Month 01 assets, the 6 guide v2.2 workshop SVGs (CGX) and the 6
// daily-manual v3.1 rhythm-notation illustrations (CGN) — 30 approved asset IDs, each accounted for — plus four deterministic
// diagrams generated from lib/cgts/music.ts. Status is explicit so that a broader Month 01 illustration is never
// presented as the required Sprint 01 exercise.

export type FigureStatus = 'core' | 'overview' | 'optional' | 'reference' | 'supplemental' | 'example' | 'workshop' | 'notation'

export const STATUS_LABEL: Record<FigureStatus, string> = {
  core: 'Core figure',
  overview: 'Overview',
  optional: 'Optional — later extension',
  reference: 'Reference',
  supplemental: 'Supplemental context — beyond Sprint 01 core',
  example: 'Additional listening example (not the required seed)',
  workshop: 'Supplemental workshop figure (optional)',
  notation: 'Core notation illustration',
}

export type Figure = {
  id: string
  title: string
  status: FigureStatus
  /** Asset served from public/, or a deterministic diagram component key. */
  src?: string
  width?: number
  height?: number
  diagram?: 'contour' | 'seed' | 'rhythms' | 'axis'
  alt: string
  caption: string
  howToRead: string
  atGuitar?: string
  /** Chapter slugs where the figure is placed (reference page indexes all). */
  chapters: string[]
  /** For corrected or cropped assets: what changed relative to the approved archive file. */
  correction?: string
  /** Original archive file, when the page shows a corrected derivative. */
  original?: string
  /** Rendered inline from the source's own Markdown image (guide v2.2 workshops; daily manual v3.1 notation),
   * not by the placement map. `day` is the main lesson that shows it; `followUp` a later lesson that returns to it. */
  inline?: { workshop?: string; day?: number; followUp?: number }
}

const A = '/cgts/month-01/'

export const FIGURES: Figure[] = [
  {
    id: 'CG-01', title: 'Classical Guitar Trance — musical ingredients', status: 'overview',
    src: A + 'CG-01-classical-guitar-trance-framework.png', width: 1448, height: 1086,
    alt: 'Overview diagram with four linked boxes around a small fretboard: Anchor (recurring bass and tonal home), Layer (bass, middle, melody), Pulse (steady pulse, subdivision and groove) and Return (evolve, then come back with recognition).',
    caption: 'An overview of the musical ingredients this channel works with: an anchor, layers, a steady pulse, and development that returns with recognition.',
    howToRead: 'Read the four boxes as ingredients you will hear in every piece, not as a separate four-step method. The working process is ALTER (Anchor, Layer, Transform, Evolve, Return), explained next; pulse runs underneath all of it.',
    chapters: ['chapter-01'],
  },
  {
    id: 'CG-02', title: 'ALTER — five flexible compositional functions', status: 'core',
    src: A + 'CG-02-alter-five-step-guitar-cycle.png', width: 1448, height: 1086,
    alt: 'Circular diagram of five numbered boxes around a classical guitar: 1 Anchor (establish tonal home), 2 Layer (bass, middle, melody), 3 Transform (change one element), 4 Evolve (travel through contrast), 5 Return (come home with recognition), joined by arrows.',
    caption: 'ALTER: Anchor, Layer, Transform, Evolve, Return.',
    howToRead: 'The circle and numbers are a memory aid. The five functions are flexible: they can occur in any useful order, a piece can begin with a melody rather than a bass, and an effective groove can stay unchanged. An anchor may be a pulse, home pitch, ostinato or repeated motif; a return may be recognition, recovery, resolution, closure or joining the next cycle.',
    atGuitar: 'Play the low open E four times for four bars and change only the attack strength in the last two bars. Which ALTER function did you just use?',
    chapters: ['chapter-01'],
  },
  {
    id: 'CG-03', title: 'The musical anchor', status: 'core',
    src: A + 'CG-03-the-musical-anchor.svg', width: 1000, height: 650,
    alt: 'Relationship map of E natural minor with E at the centre as tonal home and G, B, F sharp, A, C and D around it; panels for home, departure and return; and a guitar line E (string 1 open), G (1/3), F sharp (1/2), E (1/0) over a repeated open low E.',
    caption: 'E as home: a recurring bass beneath moving notes. The map shows relationships, not distances.',
    howToRead: 'The centre is the intended tonal home, not a chord that sounds at every instant. The lower strip is an illustrative one-note-per-beat line (E–G–F♯–E) that leaves and returns to E; it is not the Sprint 01 rhythm, which is given exactly in Chapters 3 and 4.',
    atGuitar: 'Keep the open low E (string 6) on every beat and play E4, G4 and F♯4 on string 1 (open, fret 3, fret 2). Then end on E4 instead. Listen for which ending sounds like arriving home.',
    chapters: ['chapter-02'],
  },
  {
    id: 'CG-04', title: 'Three independent voices (other material)', status: 'example',
    src: A + 'CG-04-three-independent-voices.svg', width: 1000, height: 615,
    alt: 'Three lanes on one eight-slot timeline: an upper melody B3, C4, B3, E4; a middle voice G3, A3, G3; and a bass E2, B2, E3, B2, each note with string and fret. This is different material from the Sprint 01 seed.',
    caption: 'Three voices sharing one timeline: upper, middle and bass lanes with their own attacks.',
    howToRead: 'Use this figure for the idea of independent lanes: each voice has its own attacks, and the slots between them are not silences. Its pitches and bass order are a different Month 01 example. The required Sprint 01 seed is the exact grid above (bass E2 on every beat, upper E4–G4–F♯4 on 1, &2 and 4, optional B3 on &1).',
    chapters: ['chapter-03'],
  },
  {
    id: 'CG-05', title: 'Evolve and return (other material)', status: 'example',
    src: A + 'CG-05-evolve-and-return.svg', width: 1000, height: 705,
    alt: 'Five one-bar stages over an unchanged bass: Establish, Expand (add one attack), Transform (change the ending), Contrast (thin the texture) and Return (recover the original), using a B3–C4–D4–E4 melody. Different material from the Sprint 01 seed.',
    caption: 'One way a short pattern can establish, expand, transform, thin out and return.',
    howToRead: 'Follow the gold rings: each stage makes one deliberate edit and the last stage restores the opening. The melody and bass here are a different Month 01 example; the Sprint 01 route is the exact Still Current table, built only from B0/B1, M/M-home, R0/R1 and the optional B3.',
    chapters: ['chapter-07'],
  },
  {
    id: 'CG-06', title: 'Zone 1 — E natural minor, open strings to fret 4', status: 'core',
    src: A + 'CG-06-zone-1-corrected.svg', width: 1000, height: 505,
    alt: 'Fretboard, string 1 at the top, open strings to fret 4, with every E-natural-minor note marked: string 1 E, F sharp (2), G (3); string 2 B, C (1), D (3); string 3 G, A (2), B (4); string 4 D, E (2), F sharp (4); string 5 A, B (2), C (3); string 6 E, F sharp (2), G (3). Key: E root, F sharp M2, G m3, A P4, B P5, C m6, D m7.',
    caption: 'Zone 1: every E-natural-minor note from the open strings through fret 4. Colours give the interval above E.',
    howToRead: 'String 1 (high E4) is at the top; open notes sit left of the nut and fret numbers are above the board. Use it to recognise territory, not to memorise. The core piece uses only E, B, G and F♯.',
    atGuitar: 'Find E2 (6/0), E3 (4/2) and E4 (1/0); then B2 (5/2) and B3 (2/0). Say each relationship to E aloud as you play it.',
    chapters: ['chapter-02'],
  },
  {
    id: 'CG-07', title: 'E natural minor — the tonal environment', status: 'core',
    src: A + 'CG-07-e-minor-environment-s01.svg', width: 1000, height: 265,
    original: A + 'CG-07-e-minor-environment.svg',
    alt: 'The E natural minor scale as eight coloured circles: E 1, F sharp 2, G flat-3, A 4, B 5, C flat-6, D flat-7, E 8.',
    caption: 'The E natural minor collection, E–F♯–G–A–B–C–D, numbered from E.',
    howToRead: 'Numbers are scale degrees from E; colours are intervals above E and carry no fixed emotion. The same seven pitch classes form G major — whether E sounds like home depends on the music, not on the collection.',
    correction: 'Cropped to the natural-minor portion for Sprint 01. The archive figure continues with D♯ (harmonic minor) and B major, which are beyond Sprint 01 core; the uncropped original is indexed on the reference page as supplemental context.',
    chapters: ['chapter-02'],
  },
  {
    id: 'CG-08', title: 'Root, fifth and octave', status: 'core',
    src: A + 'CG-08-root-fifth-octave-s01.svg', width: 1000, height: 470,
    original: A + 'CG-08-root-fifth-octave.svg',
    alt: 'Fretboard showing the three bass notes of the Sprint 01 bass family: E2 root on string 6 open, B2 perfect fifth on string 5 fret 2, E3 octave on string 4 fret 2.',
    caption: 'The three bass pitches of the Sprint 01 bass family: root E2, fifth B2, octave E3.',
    howToRead: 'These are relationships to E, located on the fretboard. B0 uses only the open E2; B1 visits all three in the order E2–B2–E3–E2, shown exactly in the table above.',
    atGuitar: 'Play B0 for one bar and B1 for the next. Let E2 ring under beats 2–3 of B1, release B2 before E3 (lift, don’t pull off) and release E3 at beat 4.',
    correction: 'Cropped: the archive figure’s lower “repeating thumb pattern” (E2–E3–B2–E3) is a different order from syllabus B1 (E2–B2–E3–E2) and is not shown.',
    chapters: ['chapter-02'],
  },
  {
    id: 'CG-09', title: 'The guitar Interval Palette', status: 'reference',
    src: A + 'CG-09-guitar-interval-palette.svg', width: 1000, height: 825,
    alt: 'Table of thirteen intervals ascending from E3 (string 4, fret 2): unison E3 4/2, minor second F3 4/3, major second F sharp 3 4/4, minor third G3 3/0, major third G sharp 3 3/1, perfect fourth A3 3/2, tritone A sharp 3 3/3, perfect fifth B3 2/0, minor sixth C4 2/1, major sixth C sharp 4 2/2, minor seventh D4 2/3, major seventh D sharp 4 2/4, octave E4 1/0, each with its colour.',
    caption: 'All thirteen interval identities, ascending from sounding E3, with the canonical colours used in every CGTS figure.',
    howToRead: 'Each row is a melodic example from E3 to the target note; not every pair is a practical simultaneous voicing. Sprint 01 needs only a few of these (root, minor third, major second, fifth, octave).',
    chapters: [],
  },
  {
    id: 'CG-10', title: 'One pitch, two places', status: 'optional',
    src: A + 'CG-10-same-pitch-different-places.svg', width: 1000, height: 600,
    alt: 'Fretboard showing B3 at string 2 open and string 3 fret 4 (the same pitch), and E2, E3, E4 at string 6 open, string 4 fret 2 and string 1 open, each an octave apart.',
    caption: 'The same sounding pitch in two places (B3), and the same note name in three registers (E2, E3, E4).',
    howToRead: 'Same pitch is a unison with different tone and fingering cost; same note name an octave apart is a different pitch height.',
    atGuitar: 'Play B3 on the open second string, then on string 3 fret 4. Compare tone and how each one stops.',
    chapters: ['chapter-02'],
  },
  {
    id: 'CG-11', title: 'Pulse and subdivision', status: 'core',
    src: A + 'CG-11-pulse-subdivision.svg', width: 1000, height: 450,
    alt: 'One bar of 4/4: four quarter-note beats above eight eighth-note subdivisions counted 1 & 2 & 3 & 4 &.',
    caption: 'Four quarter-note beats, each divided into two eighths: the eight slots every grid in this sprint uses.',
    howToRead: 'The upper row is the pulse you keep; the lower row is the grid on which attacks can begin. A slot is a place in time, not a note.',
    atGuitar: 'Play open low E with p on 1, 2, 3, 4. Then add open G with i on each “&”, keeping the thumb steady.',
    chapters: ['chapter-04'],
  },
  {
    id: 'CG-12', title: 'Pulse and tresillo', status: 'core',
    src: A + 'CG-12-pulse-tresillo-corrected.svg', width: 1000, height: 438,
    alt: 'One bar of eight slots: quarter pulse attacks on 1, 2, 3, 4 above tresillo attacks on 1, the & of 2 and 4, bracketed as 3, 3 and 2 eighths.',
    caption: 'Tresillo (our R1) against the quarter pulse: attacks on 1, &2 and 4, grouped 3+3+2.',
    howToRead: 'Filled dots are attacks; small rings are slots without a new attack. The brackets count elapsed eighths between attacks, including the gap of two back to the next bar’s beat 1.',
    atGuitar: 'Thumb on open E for the pulse; a finger on open B for the tresillo. Clap it first if the coordination is new.',
    chapters: ['chapter-04'],
  },
  {
    id: 'CG-13', title: 'The two sides of clave', status: 'core',
    src: A + 'CG-13-two-sides-of-clave.svg', width: 1000, height: 540,
    alt: 'Two-bar son clave on sixteen eighth slots. 3–2: bar 1 attacks on 1, & of 2 and 4; bar 2 on 2 and 3. 2–3: bar 1 on 2 and 3; bar 2 on 1, & of 2 and 4.',
    caption: 'Son clave across two bars, in both orientations.',
    howToRead: 'Each row is two four-beat bars; the copper line is the barline. 3–2 begins with the three-side; 2–3 begins with the two-side. The five attacks are the same timeline; what changes is which side the phrase starts on.',
    atGuitar: 'Keep quarter-note E2 with p and play open B3 with m on the five marked positions. Clap or vocalise first; full guitar independence is not required in Sprint 01.',
    chapters: ['chapter-05'],
  },
  {
    id: 'CG-14', title: 'Understanding stops', status: 'core',
    src: A + 'CG-14-understanding-stops-s01.svg', width: 1000, height: 550,
    original: A + 'CG-14-understanding-stops.svg',
    alt: 'One bar: G3 attack on 1, A3 on & of 1, B3 on 2 and E4 on 4. B on beat 2 and E on beat 4 are marked STOP because the next slot has no new attack. Below, the sound lane shows B sustaining, a damp on beat 3, a rest, then E sustaining.',
    caption: 'A stop is an attack with no new attack in the next eighth slot — whether the note rings or is damped.',
    howToRead: 'Read the melody lane for stops: G and A are each followed immediately by another attack, so they are not stops; B (next slot &2 empty) and E (next slot &4 empty) are. The sound lane is a separate question: damping B on beat 3 creates a rest, but B was already a stop because of what follows its onset.',
    atGuitar: 'Play the line once letting B ring to beat 4, and once damping it on beat 3. The stops are in the same places both times; only the sound has changed.',
    correction: 'Caption and labels corrected to the Sprint 01 definition (an attack followed by an empty attack slot, across the seam); the archive version described a stop as “the last note before a rest”. The E on beat 4 is now marked as the second stop.',
    chapters: ['chapter-05'],
  },
  {
    id: 'CG-15', title: 'Rhythmic independence — a three-eighth cycle', status: 'optional',
    src: A + 'CG-15-rhythmic-independence.svg', width: 1000, height: 690,
    alt: 'Three bars: thumb E2 on every beat; a finger G3 attack every three eighths, so bar 1 has G3 on 1, & of 2, 4; bar 2 on & of 1, 3, & of 4; bar 3 on 2 and & of 3. The two meet on beat 1 again after 24 eighths.',
    caption: 'A continuous three-eighth cell against the quarter pulse realigns only after three bars (24 eighths).',
    howToRead: 'Unlike tresillo, the finger cell does not restart at each barline. This is enrichment for later study, not a Sprint 01 requirement.',
    chapters: ['chapter-04'],
  },
  {
    id: 'CG-16', title: 'A minor-key teaching adaptation of two relationships', status: 'supplemental',
    src: A + 'CG-16-emotional-map.svg', width: 1000, height: 640,
    alt: 'Two-by-two grid crossing tonal home versus tonal colour with chord tone versus non-chord tone: E over Em (tonic and chord tone), F sharp over B (degree 2 and chord tone), E over B (tonic, non-chord tone), F sharp over Em (degree 2, non-chord tone).',
    caption: 'Same melody note, changing chord support: E and F♯ over Em and B major.',
    howToRead: 'This is a minor-key teaching adaptation, not Bodzsar’s original relative-major axis (shown above, with LA central). Its B-major support goes beyond Sprint 01, whose optional comparison is Em against Cmaj7. The quadrant words are listening prompts, not fixed emotions.',
    chapters: ['chapter-06'],
  },
  {
    id: 'CG-17', title: 'One motif, two endings (other material)', status: 'example',
    src: A + 'CG-17-one-motif-two-endings.svg', width: 1000, height: 650,
    alt: 'Two semitone-scaled contour plots of a four-note motif B3, C4, D4 then either E4 (labelled return, tonic and Em chord tone) or F sharp 4 (labelled leave open, degree 2 outside the Em triad).',
    caption: 'Keep a motif and change only its last pitch: an E ending and an F♯ ending.',
    howToRead: 'Height is pitch in semitones. The principle — same opening, different final note, different sense of arrival — is exactly the Sprint 01 comparison of M and M-home, but this motif (B3–C4–D4) is a different example. The required seed is E4–G4–F♯4 / E4–G4–E4, drawn above.',
    chapters: ['chapter-03'],
  },
  {
    id: 'CG-18', title: 'Same notes, different harmony', status: 'supplemental',
    src: A + 'CG-18-same-notes-different-harmony.svg', width: 1000, height: 660,
    alt: 'A fixed melody B3, E4, F sharp 4 shown over E minor (B and E chord tones, F sharp not) and over B major (B and F sharp chord tones, E not), with suggested dyads E2+G3 and B2+D sharp 3.',
    caption: 'Keep the melody fixed and change the chord: chord membership changes while key-relative identity stays.',
    howToRead: 'Colours stay fixed because they mark the interval above E; the labels below each note show membership in the chord. The B-major context is supplemental — Sprint 01’s optional demonstration is the Em/Cmaj7 comparison in the text.',
    chapters: ['chapter-06'],
  },
  // ---- Guide v2.2 supplemental workshop figures (AMF visual-library/sprint-01-enrichment), rendered inline ------
  {
    id: 'CGX-01', title: 'Zone 1 triad landmarks', status: 'workshop', src: '/cgts/sprint-01-enrichment/CGX-01-zone-1-triad-landmarks.svg', width: 800,
    alt: 'CGX-01: Zone 1 E natural minor map emphasizing E, G and B with sounding octave labels',
    caption: 'Reference triad and scale map for Zone 1; pitch classes are distinguished from octaves and actual positions.',
    howToRead: 'Read with the “How to read the figure” paragraph that follows it in Workshop C.',
    chapters: ['chapter-02'], inline: { workshop: 'C' },
  },
  {
    id: 'CGX-02', title: 'Neighbor gestures', status: 'workshop', src: '/cgts/sprint-01-enrichment/CGX-02-neighbor-gestures.svg', width: 800,
    alt: 'CGX-02: Passing and neighboring gestures and the approved motif and answer, with string/fret labels',
    caption: 'Three optional listening sequences beside the exact M and M-home; a note sequence, not a metric contour.',
    howToRead: 'Read with the “How to read the figure” paragraph that follows it in Workshop D.',
    chapters: ['chapter-03'], inline: { workshop: 'D' },
  },
  {
    id: 'CGX-03', title: 'Ground and Air', status: 'workshop', src: '/cgts/sprint-01-enrichment/CGX-03-ground-air.svg', width: 800,
    alt: 'CGX-03: Ground and Air onset grid, individual placements, combined patterns and exact R0/R1',
    caption: 'Beat (Ground) and offbeat (Air) onset locations, with the exact R0/R1 onset coordinates.',
    howToRead: 'Read with the “How to read the figure” paragraph that follows it in Workshop B.',
    chapters: ['chapter-04'], inline: { workshop: 'B' },
  },
  {
    id: 'CGX-04', title: 'The coordinated seed', status: 'workshop', src: '/cgts/sprint-01-enrichment/CGX-04-coordinated-seed.svg', width: 800,
    alt: 'CGX-04: Metric contour, exact string/fret positions and duration-aware timeline of B0 plus M/R1',
    caption: 'The same B0 + M/R1 seed shown as contour, fretboard positions and an attack/duration timeline; no middle voice.',
    howToRead: 'Read with the “How to read the figure” paragraph that follows it in Workshop F.',
    chapters: ['chapter-07'], inline: { workshop: 'F' },
  },
  {
    id: 'CGX-05', title: 'Same upper structure, different support', status: 'workshop', src: '/cgts/sprint-01-enrichment/CGX-05-same-upper-structure.svg', width: 800,
    alt: 'CGX-05: E2 or C3 beneath unchanged E3 G3 B3, with exact fret locations and changed chord identity',
    caption: 'The existing optional Em/Cmaj7 comparison: unchanged E3–G3–B3 over E2 or C3.',
    howToRead: 'Read with the “How to read the figure” paragraph that follows it in Workshop E.',
    chapters: ['chapter-06'], inline: { workshop: 'E' },
  },
  {
    id: 'CGX-06', title: 'Controlled transformations', status: 'workshop', src: '/cgts/sprint-01-enrichment/CGX-06-controlled-transformations.svg', width: 800,
    alt: 'CGX-06: Controlled variations of B0 plus M/R0 showing pitch order, onset slots and bass support',
    caption: 'Reference version with one-change comparisons (onset, ending, balance, withdrawal); not a replacement Still Current route.',
    howToRead: 'Read with the “How to read the figure” paragraph that follows it in Workshop F.',
    chapters: ['chapter-07'], inline: { workshop: 'F' },
  },
  // ---- Daily manual v3.1 core rhythm-notation illustrations (AMF visual-library/sprint-01-notation v1.0), inline ----
  {
    id: 'CGN-01', title: 'Read the pulse and the subdivision', status: 'notation', src: '/cgts/sprint-01-notation/CGN-01.svg', width: 720, height: 470,
    alt: '', // the daily manual's own Markdown alt text is used where the image is shown
    caption: 'Four quarters and eight beamed eighths in 4/4 with the count row, then a fresh bar (quarter, two eighths, quarter, two eighths) without counts.',
    howToRead: 'Single-line rhythm staff: no pitch or dynamic is assigned. Read with the explanation that precedes it in the Day 1 lesson.',
    chapters: [], inline: { day: 1 },
  },
  {
    id: 'CGN-02', title: 'Count duration through the beat', status: 'notation', src: '/cgts/sprint-01-notation/CGN-02.svg', width: 720, height: 470,
    alt: '', // the daily manual's own Markdown alt text is used where the image is shown
    caption: 'R0 as quarter–half–quarter, a fresh half–quarter–quarter bar, and a rest bar that Day 3 uses after rests are explained.',
    howToRead: 'Single-line rhythm staff: no pitch or dynamic is assigned. Read with the explanation that precedes it in the Day 2 lesson.',
    chapters: [], inline: { day: 2, followUp: 3 },
  },
  {
    id: 'CGN-03', title: 'The same three attacks, different durations', status: 'notation', src: '/cgts/sprint-01-notation/CGN-03.svg', width: 720, height: 470,
    alt: '', // the daily manual's own Markdown alt text is used where the image is shown
    caption: 'R0 and R1 compared: dotted quarter, eighth tied to quarter and quarter give attacks on 1, &2 and 4; an untied comparison row.',
    howToRead: 'Single-line rhythm staff: no pitch or dynamic is assigned. Read with the explanation that precedes it in the Day 5 lesson.',
    chapters: [], inline: { day: 5 },
  },
  {
    id: 'CGN-04', title: 'Son clave in two orientations', status: 'notation', src: '/cgts/sprint-01-notation/CGN-04.svg', width: 720, height: 348,
    alt: '', // the daily manual's own Markdown alt text is used where the image is shown
    caption: '3–2 and 2–3 son clave written as short eighth-note strikes with rests, for the clapping/single-note drill.',
    howToRead: 'Single-line rhythm staff: no pitch or dynamic is assigned. Read with the explanation that precedes it in the Day 6 lesson.',
    chapters: [], inline: { day: 6 },
  },
  {
    id: 'CGN-05', title: 'New bars with familiar durations', status: 'notation', src: '/cgts/sprint-01-notation/CGN-05.svg', width: 720, height: 470,
    alt: '', // the daily manual's own Markdown alt text is used where the image is shown
    caption: 'Three fresh reading bars (A, B, C) using quarters, halves, eighths and quarter/eighth rests; no count row, so the learner reads.',
    howToRead: 'Single-line rhythm staff: no pitch or dynamic is assigned. Read with the explanation that precedes it in the Day 9 lesson.',
    chapters: [], inline: { day: 9 },
  },
  {
    id: 'CGN-06', title: 'One timing grid, two kinds of space', status: 'notation', src: '/cgts/sprint-01-notation/CGN-06.svg', width: 720, height: 348,
    alt: '', // the daily manual's own Markdown alt text is used where the image is shown
    caption: 'The same R1 attacks written sustained (A) and with real silences (B).',
    howToRead: 'Single-line rhythm staff: no pitch or dynamic is assigned. Read with the explanation that precedes it in the Day 12 lesson.',
    chapters: [], inline: { day: 12 },
  },
  // ---- Deterministic Sprint 01 diagrams, drawn from lib/cgts/music.ts -------------------------------------------
  {
    id: 'S01-CONTOUR', title: 'M and M-home: the seed and its answer', status: 'core', diagram: 'contour',
    alt: 'Two semitone-scaled contours. M: E4, up three semitones to G4, down one semitone to F sharp 4. M-home: E4, up to G4, down three semitones to E4.',
    caption: 'The Sprint 01 melodic seed (M) and its answer (M-home), all on string 1.',
    howToRead: 'Vertical distance is exact in semitones; the horizontal axis is note order, not duration. Both share the opening E–G; only the final pitch changes, from F♯ (a whole step above E) to E.',
    atGuitar: 'String 1: open (E4), fret 3 with LH3 (G4), fret 2 with LH2 (F♯4); right hand m. Then play E4–G4–E4.',
    chapters: ['chapter-03'],
  },
  {
    id: 'S01-SEED', title: 'The combined seed: B0 + M/R1, optional B3', status: 'core', diagram: 'seed',
    alt: 'Three lanes over eight slots. Upper: E4 attack on 1, held, G4 attack on & of 2, held, F sharp 4 attack on 4, held. Middle (optional): rest on 1, B3 attack on & of 1, held to beat 4, rest on & of 4. Bass: E2 attacks on 1, 2, 3, 4, each held.',
    caption: 'The smallest combined pattern: bass E2 on every beat, upper motif on 1, &2 and 4, and the optional open B3 on &1.',
    howToRead: 'Circles are attacks; bars are nominal holds to the next attack; gaps are intended rests. Lanes are labelled by voice and line style — colour marks each pitch’s interval above E, not the voice.',
    atGuitar: 'p+m together on beats 1 and 4, p alone on 2 and 3, m alone on &2. Add i on &1 for B3 only when the two-voice version is comfortable.',
    chapters: ['chapter-03', 'chapter-07'],
  },
  {
    id: 'S01-RHYTHMS', title: 'R0–R3 against the quarter pulse', status: 'core', diagram: 'rhythms',
    alt: 'Five rows over eight slots: quarter pulse on 1, 2, 3, 4; R0 attacks on 1, 2, 4 (gaps 2+4+2); R1 on 1, & of 2, 4 (3+3+2); R2 on 1, & of 2, & of 3 (3+2+3); R3 on 1, 2, & of 3 (2+3+3). Stops are marked.',
    caption: 'One pulse, four placements of the same three pitches. R0 and R1 are core; R2 and R3 are exploration.',
    howToRead: 'Filled circles are attacks, numbers are the cyclic gaps in eighths (the last gap runs across the seam to the next beat 1). Small “s” marks show stops — every attack here is followed by an empty slot.',
    atGuitar: 'Clap each row over a tapped pulse before playing it as E4–G4–F♯4. Practise R0 and R1; clap R2 and R3 for exploration.',
    chapters: ['chapter-04'],
  },
  {
    id: 'S01-AXIS', title: 'The original Emotional Map stability axis, in this collection', status: 'core', diagram: 'axis',
    alt: 'Horizontal axis from more stable to less stable in the author’s model: DO (G, E-degree flat 3), SO (D, flat 7), MI (B, 5), LA (E, 1) at the centre, RE (A, 4), TI (F sharp, 2), FA (C, flat 6).',
    caption: 'Bodzsar’s relative-major order DO–SO–MI–LA–RE–TI–FA in the G-major / E-natural-minor collection, LA central.',
    howToRead: 'The upper label is the author’s relative-major syllable (G = DO); the lower number is the separate E-relative scale degree. LA (E) sits at the centre of his axis; hearing E as tonic is a second, separate question. This restates the source order — it is not a measured emotional scale.',
    atGuitar: 'Over the E pedal, compare G4 (DO, ♭3), B3 (MI, 5) and F♯4 (TI, 2). Describe what changes; do not assign a fixed emotion.',
    chapters: ['chapter-06'],
  },
]

export const FIGURE_BY_ID = new Map(FIGURES.map(f => [f.id, f]))
export const ASSET_IDS = FIGURES.filter(f => f.id.startsWith('CG-')).map(f => f.id)
export const WORKSHOP_FIGURE_IDS = FIGURES.filter(f => f.inline?.workshop).map(f => f.id)
export const NOTATION_FIGURE_IDS = FIGURES.filter(f => f.status === 'notation').map(f => f.id)
/** Figure id for a bundled inline image path (CGX/CGN), e.g. /cgts/sprint-01-notation/CGN-01.svg → CGN-01. */
export function inlineFigureId(src: string): string | undefined {
  return src.match(/\/(CG[XN]-\d\d)[^/]*\.svg$/)?.[1]
}

// -----------------------------------------------------------------------------------------------------------------
// Placement map. `after` is a verbatim substring of a guide paragraph; the figure (or syllabus excerpt, or reference
// pointer) is inserted after that paragraph. Missing anchors fail the build.
// -----------------------------------------------------------------------------------------------------------------
export type Placement =
  | { after: string; figure: string }
  | { after: string; excerpt: { heading: string; until?: string; label: string } }
  | { after: string; pointer: string; text: string }

export const PLACEMENTS: Record<string, Placement[]> = {
  'chapter-01': [
    { after: 'This is why the material can be simple without making the experiment shallow.', figure: 'CG-01' },
    { after: 'The larger musical arc can be made from the same small material.', figure: 'CG-02' },
    // CGTS-01D: the premature Week 1 miniature preview was removed; the piece is taught on Day 7.
  ],
  'chapter-02': [
    { after: 'Establishing the sense of E as home is a musical task', figure: 'CG-07' },
    { after: 'The G in the melody, the repeated return to E and the other context help establish that quality.', figure: 'CG-03' },
    { after: 'B1 is first studied alone; the combined version is optional until the thumb and left hand are ready.', figure: 'CG-08' },
    { after: 'You only need four pitch classes for the core piece.', figure: 'CG-06' },
    { after: 'You only need four pitch classes for the core piece.', pointer: 'CG-09', text: 'All thirteen interval identities from E3, with their colours, are on the reference page — you do not need them for Sprint 01.' },
    { after: 'You only need four pitch classes for the core piece.', excerpt: { heading: '## 1. Fretboard territory', label: 'At the guitar — Zone 1 map (syllabus §1)' } },
    { after: 'Stop and simplify any uncomfortable movement.', excerpt: { heading: '## 2. Anchor', label: 'At the guitar — the bass family, exactly (syllabus §2)' } },
    { after: 'You are learning to choose a realization appropriate to the music rather than treating pitch identification as the end of fretboard knowledge.', figure: 'CG-10' },
  ],
  'chapter-03': [
    { after: 'The purpose is to notice how a single pitch changes the character of a recognizable phrase.', figure: 'S01-CONTOUR' },
    { after: 'The purpose is to notice how a single pitch changes the character of a recognizable phrase.', figure: 'CG-17' },
    { after: 'When the middle voice becomes technically distracting or musically redundant, omit it.', figure: 'S01-SEED' },
    { after: 'When the middle voice becomes technically distracting or musically redundant, omit it.', figure: 'CG-04' },
    { after: 'This is a first taste of musical presence.', excerpt: { heading: '## 3. Layer', label: 'At the guitar — the upper motif and its answer, exactly (syllabus §3)' } },
  ],
  'chapter-04': [
    { after: 'Do not read an empty attack slot as a silent rest.', figure: 'CG-11' },
    { after: 'or that a mathematically even pattern always sounds best.', figure: 'CG-12' },
    { after: 'Begin with R0 and R1 in actual playing; clap the other rotations for exploration. This is depth before breadth.', figure: 'S01-RHYTHMS' },
    { after: 'Begin with R0 and R1 in actual playing; clap the other rotations for exploration. This is depth before breadth.', excerpt: { heading: '## 4. Transform', until: '### Combined anchor', label: 'At the guitar — R0–R3 exactly (syllabus §4)' } },
    { after: 'State what is preserved rather than treating every timing change as identical.', figure: 'CG-15' },
  ],
  'chapter-05': [
    { after: 'when practicing a two-bar clave loop, keep its chosen orientation coherent.', figure: 'CG-13' },
    { after: 'Analyze each voice explicitly; the composite layer rhythm is a separate object.', figure: 'CG-14' },
    { after: 'Treat it as an optional listening comparison, not more material to memorize.', excerpt: { heading: '## 5. Rhythm Code', label: 'At the guitar — clave and stops in practice (syllabus §5)' } },
  ],
  'chapter-06': [
    { after: 'The same key collection can support different heard centers.', figure: 'S01-AXIS' },
    { after: 'deeper quadrant and chord-change behavior study comes later.', figure: 'CG-16' },
    { after: 'There is no required answer; the goal is to understand the changed relationship and use it.', pointer: 'CG-17', text: 'Revisit “One motif, two endings” in Chapter 3: the same arrival-versus-continuation question with a different motif.' },
    { after: 'You don\'t need to perform this chord change in the first miniature; Sprint 02 deepens it.', excerpt: { heading: '## 6. Emotional Map', label: 'At the guitar — hear the relationships (syllabus §6)' } },
    { after: 'The map shows why a note can have two different kinds of relationship at once.', figure: 'CG-18' },
  ],
  'chapter-07': [
    { after: 'The three voices have different musical rhythms, not three competing tempos.', figure: 'S01-SEED' },
    { after: 'provides string/fret, picking and release specifications.', excerpt: { heading: '### Combined anchor + melody', label: 'At the guitar — combined anchor and melody, with TAB (syllabus §4)' } },
    { after: 'provides string/fret, picking and release specifications.', pointer: 'CG-04', text: 'For a general picture of independent lanes, see “Three independent voices” in Chapter 3 (different material from the seed).' },
    { after: 'Recovery is a musical skill, not a failure to memorize a score.', figure: 'CG-05' },
    { after: 'Recovery is a musical skill, not a failure to memorize a score.', excerpt: { heading: '## 8. Evolve and Return', label: 'At the guitar — both complete routes, exactly (syllabus §8)' } },
  ],
  'chapter-08': [
    { after: 'Use the concepts immediately; retention grows through revisiting them.', excerpt: { heading: '## 9. Two-week syllabus', label: 'The two-week practice path (syllabus §9)' } },
    { after: 'Use the concepts immediately; retention grows through revisiting them.', excerpt: { heading: '## 10. Readiness', label: 'Readiness for Sprint 02 (syllabus §10)' } },
  ],
}

/**
 * Daily-lesson context for each figure marker in the v3.0 daily manual. In a daily view these replace the
 * chapter-era "How to read" / "At the guitar" prompts, which can reference later material. The adjacent authored
 * lesson text carries the instruction; these notes only describe what the figure is for on that day.
 */
export const DAILY_NOTES: Record<string, string> = {
  'CG-11': 'Use the upper row (the four beats) and the eighth-note count. The figure also prints an index-finger offbeat line; that is not part of today — play only the beats with p.',
  'CG-01': 'An overview of the musical ingredients you will meet. The working method is ALTER, shown next.',
  'CG-02': 'A memory aid for the five functions. The order is flexible, as the lesson explains.',
  'CG-07': 'The E natural minor collection, numbered from E.',
  'CG-06': 'Every Zone 1 note, string 1 (E4) at the top — a recognition map to use with the table, not a memorization task.',
  'CG-10': 'B3 in two places (same pitch) and E in three octaves (same pitch class).',
  'S01-CONTOUR': 'The exact M and M-home: vertical steps are semitones; only the last note differs.',
  'CG-03': 'Illustrative line (one note per beat) for the idea of home, departure and return — not today’s M or M-home.',
  'CG-17': 'The same ending principle with a different motif. Practise M and M-home, not these notes.',
  'CG-12': 'Tap the quarter pulse and clap or say the tresillo row. The figure’s thumb-plus-finger guitar line is a later combination; today stay with body, voice or one note.',
  'CG-13': 'Clap or vocalize both orientations over a tapped pulse. The printed guitar exercise is for later; there is no combined guitar task today.',
  'CGX-04': 'The exact two-voice B0 + M/R1 seed. The optional middle voice is not part of it; that is introduced on Day 11.',
  'S01-RHYTHMS': 'R0 and R1 are core; R2 and R3 are for clapping or one-note exploration. Every attack here is a stop.',
  'CG-14': 'An analysis example with its own pitches — you do not need to play it. Both B and E are stops; damping changes the sound, not the classification.',
  'CG-15': 'Optional later enrichment: a continuous three-eighth cell. Not a pattern to learn now.',
  'CG-08': 'The three pitch locations used by B1. The playing order E2–B2–E3–E2 is in the table.',
  'S01-AXIS': 'The source relative-major order with LA central. The E-relative degree is a separate question.',
  'S01-SEED': 'The exact grid including the optional middle B3 on &1. Add it only once the two voices are comfortable; it is not combined with B1.',
  'CG-04': 'Other musical material showing independent lanes in general. Play from the exact grid above.',
  'CG-05': 'A different melody illustrating the same principle. Play the exact Still Current route below.',
}
