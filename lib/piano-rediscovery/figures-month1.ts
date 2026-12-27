// Month 1 teaching figures: registry (placement, captions, text alternatives) and the musical data each figure draws,
// derived from the vendored score manifests so that a figure can never silently differ from its score. The tests
// re-derive the same facts independently (onset grids, chord tones, seam bars).
import { score } from './month1-scores'

export type FigureDef = {
  id: string; file: string; after: string; title: string; caption: string; howToRead: string; alt: string
  /** Score(s) whose notes the figure is drawn from. */
  from: string[]
}

const F: FigureDef[] = [
  {
    id: 'PRF-01', file: 'PROGRAM-INTRODUCTION.md', after: '4. Our foundational creative method: Home → Explore → Return',
    title: 'Home → Explore → Return: a local loop and an onward route',
    caption: 'Two ways to return. In a local loop (practice) you go back to Home and choose again. On an onward route (performance) the written music continues after your departure.',
    howToRead: 'Read each row left to right. Solid boxes are written music, the dashed box is your choice; the arrow after Explore shows where the music resumes.',
    alt: 'Two rows. Local loop: Home, then Explore (your choice), then an arrow back to Home, then Explore again with a different choice. Onward route: Home, then Explore (your choice), then the next written passage, which continues forward.',
    from: [],
  },
  {
    id: 'PRF-02', file: 'PROGRAM-OVERVIEW.md', after: 'A spiral rather than a straight line',
    title: 'Three months, six chapters, one musical question each',
    caption: 'Month 1 establishes and responds, Month 2 colours and develops, Month 3 navigates and integrates. Chapters 1–2 are published; Chapters 3–6 are forthcoming.',
    howToRead: 'Each column is a month; each card is a two-week chapter with its weeks. The arrow beneath shows the abilities growing from one month to the next.',
    alt: 'Three columns. Month 1, Establish and respond: Chapter 1 Making an atmosphere (weeks 1–2), Chapter 2 Let the melody speak (weeks 3–4), both published. Month 2, Colour and develop: Chapter 3 Same melody, new harmony (weeks 5–6), Chapter 4 Tension, space and return (weeks 7–8), forthcoming. Month 3, Navigate and integrate: Chapter 5 Make the joins musical (weeks 9–10), Chapter 6 Play the whole musical journey (weeks 11–12), forthcoming.',
    from: [],
  },
  {
    id: 'PRF-03', file: 'sprint-01/CHAPTER.md', after: '1.1 Repetition creates expectation',
    title: 'Pulse and pattern: the same four attacks, two shapes',
    caption: 'Lesson 1, Score E01. Model A repeats low C on every quarter pulse; Model B (optional) moves C3–C4–G3–C4 at exactly the same rate. The pattern changes; the pulse does not.',
    howToRead: 'The top row marks the four quarter-note pulses of one 4/4 bar. Each lower row shows one model: a dot is an attack, placed at its pulse and at its pitch.',
    alt: 'A 4/4 bar with four pulses. Model A: C3 on pulses 1, 2, 3 and 4. Model B: C3 on pulse 1, C4 on pulse 2, G3 on pulse 3, C4 on pulse 4. Both have one attack on every pulse.',
    from: ['1:E01'],
  },
  {
    id: 'PRF-04', file: 'sprint-01/CHAPTER.md', after: '1.2 Pulse, meter, duration and the space between sounds',
    title: 'Attack, hold and rest in one bar',
    caption: 'Lesson 1, Scores E02 and E04 (bar 1 of each). The left hand attacks on every pulse; the right hand either attacks once and holds (E02) or rests, enters on pulse 2, holds, and rests again (E04).',
    howToRead: 'Four equal pulse columns. In each lane a filled square is an attack, a bar extending from it is a hold, and a hatched cell is a rest: silence with a duration.',
    alt: 'Three lanes over four pulses. Left hand: attacks C3, C4, G3, C4 on pulses 1 to 4. Right hand in E02: C5 attacked on pulse 1 and held through pulse 4. Right hand in E04: rest on pulse 1, E5 attacked on pulse 2 and held through pulse 3, rest on pulse 4.',
    from: ['1:E02', '1:E04'],
  },
  {
    id: 'PRF-05', file: 'sprint-01/CHAPTER.md', after: '1.3 Three chord tones: a surprisingly rich palette',
    title: 'The C-major palette and the broken bass',
    caption: 'Lesson 1. Left hand (squares): the broken bass of E01 Model B, C3–C4–G3–C4. Right hand (circles): the three chord tones C5, E5 and G5 used in E02–E05. Colour shows the interval above the reference C; the letters R, 3 and 5 say the same without colour.',
    howToRead: 'Keys are drawn at true piano layout (groups of two and three black keys). Squares are left-hand notes, circles right-hand notes. Inside each marker: R = root, 3 = third, 5 = fifth of C major. Note names with octave numbers are under the keyboard; middle C is C4.',
    alt: 'A keyboard from C3 to B5. Left-hand squares on C3 (root), G3 (fifth) and C4 (root). Right-hand circles on C5 (root), E5 (third) and G5 (fifth).',
    from: ['1:E01', '1:E03'],
  },
  {
    id: 'PRF-06', file: 'sprint-01/CHAPTER.md', after: '2.2 One pulse, different subdivisions',
    title: 'Two or three inside one pulse',
    caption: 'One quarter-note pulse divided into two equal eighths, or three equal triplet eighths (Lesson 2, E01). On a grid of 12 equal parts the eighths begin at 0 and 6, the triplets at 0, 4 and 8. The pulse itself has not changed speed.',
    howToRead: 'Each row is the same quarter-note span. The thin ticks are 12 equal parts; the dots are attacks. Count the pulse at the left edge of each row.',
    alt: 'Two rows across one quarter-note span divided into 12 parts. Eighths: attacks at 0 and 6. Triplet eighths: attacks at 0, 4 and 8, as in the G3–C4–E4 triplet of Lesson 2 E01.',
    from: ['2:E01'],
  },
  {
    id: 'PRF-07', file: 'sprint-01/CHAPTER.md', after: '2.3 From C major to C-sharp minor: a new pitch environment',
    title: 'C major and C-sharp minor: root, third and fifth',
    caption: 'The triplet cells of Lesson 2: G3–C4–E4 (E01, C major) and G♯3–C♯4–E4 (E02, C-sharp minor). The root and fifth move up a half step; E stays, but changes role from major third (of C) to minor third (of C♯). Colour = interval above each chord’s own root, labelled R, ♭3/3 and 5.',
    howToRead: 'Two keyboards, one per chord. Each circle is a note of that chord’s right-hand cell; inside it, its role in the chord. The shared note E is outlined in both.',
    alt: 'Top keyboard, C major: G3 (fifth), C4 (root), E4 (major third). Bottom keyboard, C-sharp minor: G-sharp 3 (fifth), C-sharp 4 (root), E4 (minor third). E4 is in both, marked as shared.',
    from: ['2:E01', '2:E02'],
  },
  {
    id: 'PRF-08', file: 'sprint-01/CHAPTER.md', after: '2.4 The first laboratory: departing from a written bar and continuing onward',
    title: 'Laboratory 1 seam map: m. 1 → your bar → m. 2',
    caption: 'Lesson 2, Scores E03, E04 and E06. Beethoven’s m. 1 is Home; your inserted bar (or, optionally, two) adds time over a held C♯; its last pulse is a rest while you prepare; m. 2 follows on its downbeat with the bass on B. The local loop goes back to m. 1 instead.',
    howToRead: 'Solid boxes are Beethoven’s bars (1802 edition), dashed boxes are AMF inserted bars. The lower arrow is the local loop; the upper path is the onward route.',
    alt: 'A row: m. 1 (Beethoven, bass C-sharp octave, triplets G-sharp C-sharp E), then insert bar A (your choice, optional), then the final inserted bar (pulses 1 to 3 yours, pulse 4 rest), then m. 2 (Beethoven, bass B octave, same triplets). A loop arrow from the inserted bar back to m. 1 is labelled local loop; the arrow into m. 2 is labelled onward return, downbeat.',
    from: ['2:E03', '2:E06'],
  },
  {
    id: 'PRF-09', file: 'sprint-02/CHAPTER.md', after: '3.1 Three musical roles, two hands',
    title: 'Three musical roles, two hands: measure 9',
    caption: 'Beethoven, m. 9 (1802 edition; Lesson 4, E06 bar 1). The melody’s E4 and the triplet figure G♯3–B3–E4 are both in the right hand; the bass E2–E3 is the left hand. Three roles, two hands, two staves.',
    howToRead: 'Three lanes, one per role, across the bar’s four quarter pulses. The label at the left says which hand plays the lane. Lane weight suggests balance: melody in front, figure in the middle, bass as the floor — a listening aim, not a loudness measurement.',
    alt: 'Melody lane (right hand): E4 on beat 1, a quarter note, then rest. Figure lane (right hand): triplets G-sharp 3, B3, E4 four times. Bass lane (left hand): E2 and E3 held for the whole bar.',
    from: ['4:E06'],
  },
  {
    id: 'PRF-10', file: 'sprint-02/CHAPTER.md', after: '3.3 A long sound and a late sound',
    title: 'Dotted pair against triplets: 0, 9 versus 0, 4, 8',
    caption: 'Lesson 3, Score E04, the last pulse of bar 1. On 12 equal parts of the quarter pulse, the triplet accompaniment attacks at 0, 4 and 8; the dotted-eighth/sixteenth melody attacks at 0 and 9. The late sixteenth comes after the third triplet note, not with it.',
    howToRead: 'One quarter-note span, 12 ticks. Upper row: the melody’s dotted eighth (a bar 9 parts long) and sixteenth (3 parts). Lower row: three triplet eighths, 4 parts each.',
    alt: 'Melody: G4 dotted eighth from 0 to 9, G4 sixteenth from 9 to 12. Accompaniment: C3 triplet eighths at 0, 4 and 8. The sixteenth at 9 falls one part after the last triplet attack at 8.',
    from: ['3:E04'],
  },
  {
    id: 'PRF-11', file: 'sprint-02/CHAPTER.md', after: '3.5 Musical question and answer',
    title: 'Question, answer and space',
    caption: 'Lesson 3, Score E05: the question returns three times with a home answer, an explore answer and the home answer again (the explore answer also changes the bass, F instead of G). Lesson 4, E03 bar 4: an answer can be one note and then silence.',
    howToRead: 'Each box is one bar with its melody notes. Questions are shaded, answers outlined; the hatched part is a rest. Read across, then down.',
    alt: 'Six bars from Lesson 3 E05: question (E4 held, then a dotted-eighth and sixteenth E4), home answer (D4, C4), question, explore answer (F4, E4), question, home answer (D4, C4). Below: Lesson 4 E03 bar 4, one E5 quarter note, then rests for the remaining three pulses.',
    from: ['3:E05', '4:E03'],
  },
  {
    id: 'PRF-12', file: 'sprint-02/CHAPTER.md', after: '4.3 One note can change the character of a harmony',
    title: 'E major and E minor: one note changes',
    caption: 'Lesson 4, Score E02. Over the same E3 bass, E4–G♯4 (major third) becomes E4–G4 (minor third). Root and fifth stay; only the third moves, by a half step. Colour = interval above E.',
    howToRead: 'Two keyboards. Square = left-hand bass, circles = right hand. R, 3, ♭3 and 5 name each note’s role above E; B4 is shown as the fifth that would complete either triad.',
    alt: 'Top, E major: bass E3; right hand E4 (root) and G-sharp 4 (major third); B4 (fifth) shown as optional. Bottom, E minor: bass E3; right hand E4 (root) and G4 (minor third); B4 optional.',
    from: ['4:E02'],
  },
  {
    id: 'PRF-13', file: 'sprint-02/CHAPTER.md', after: '4.4 Common tones and the continuity of changing harmony',
    title: 'Common tones: the same E and G♯ over two basses',
    caption: 'Lesson 4, Score E05. The right hand holds E4 and G♯4; the bass moves E3 → C♯3 → E3. Over E they are root and major third of E major; over C♯ they are minor third and fifth of C-sharp minor. Colour = interval above each bass.',
    howToRead: 'Two keyboards with the same right-hand circles (outlined as common tones) and a different left-hand square. The role letters change; the keys do not.',
    alt: 'Top, over bass E3: E4 is the root, G-sharp 4 the major third (E major). Bottom, over bass C-sharp 3: E4 is the minor third, G-sharp 4 the fifth (C-sharp minor). E4 and G-sharp 4 are common tones.',
    from: ['4:E05'],
  },
  {
    id: 'PRF-14', file: 'sprint-02/CHAPTER.md', after: '4.6 The second sonata laboratory: an answer between written events',
    title: 'Laboratory 2 seam map: m. 9 → your answer → m. 10',
    caption: 'Lesson 4, Scores E06–E08. Beethoven’s mm. 5–9 arrive in E major; your answer (one bar, or optionally two) adds time over the E octave and ends with a rest on pulse 4; m. 10 follows on its downbeat with the triplet G now natural (E minor). The local loop returns to m. 5, beat 1.',
    howToRead: 'Solid boxes are Beethoven’s bars (1802 edition), dashed boxes are AMF inserted bars. The upper path is the onward route; the lower arrow is the local loop.',
    alt: 'A row: mm. 5–8 (written), m. 9 (Beethoven, E major arrival: melody E4, triplets G-sharp 3 B3 E4, bass E octave), answer bar A (optional), final answer bar (pulses 1 to 3 yours, pulse 4 rest), m. 10 (Beethoven, G natural, E minor; melody G-natural pickup on beat 4). A loop arrow from the answer back to m. 5 beat 1 is labelled local loop; the arrow into m. 10 is labelled onward return, downbeat.',
    from: ['4:E06', '4:E08'],
  },
]

export const FIGURES = F
export const figureById = (id: string) => {
  const f = F.find(x => x.id === id)
  if (!f) throw new Error(`Piano Rediscovery: unknown figure ${id}`)
  return f
}
/** Figures placed after the first paragraph of a given heading in a given source file. */
export const figuresAfter = (file: string, heading: string) => F.filter(f => f.file === file && f.after === heading).map(f => f.id)

// ---------------------------------------------------------------------------------------------------------------
// Data derived from the scores.
type Ev = [number, number, number, 'rh' | 'lh']
const inBar = (o: Ev[], bar: number, barT = 1920) => o.filter(e => e[0] >= bar * barT && e[0] < (bar + 1) * barT).map(e => [e[0] - bar * barT, e[1], e[2], e[3]] as Ev)

export function pulsePatterns() {
  const o = score(1, 'E01').oracle
  return [inBar(o, 0).filter(e => e[3] === 'lh'), inBar(o, 1).filter(e => e[3] === 'lh')]
}
export function attackHoldRest() {
  const e02 = inBar(score(1, 'E02').oracle, 0), e04 = inBar(score(1, 'E04').oracle, 0)
  return { lh: e02.filter(e => e[3] === 'lh'), e02: e02.filter(e => e[3] === 'rh'), e04: e04.filter(e => e[3] === 'rh') }
}
export function cMajorPalette() {
  const lh = [...new Set(inBar(score(1, 'E01').oracle, 1).filter(e => e[3] === 'lh').map(e => e[2]))].sort((a, b) => a - b)
  const rh = [...new Set(score(1, 'E03').oracle.filter(e => e[3] === 'rh').map(e => e[2]))].sort((a, b) => a - b)
  return { lh, rh }
}
/** One pulse of the triplet cell (first three right-hand attacks), as 12-grid onsets and pitches. */
export function tripletCell(n: 1 | 2 | 3 | 4, id: string) {
  const o = score(n as 1, id).oracle.filter(e => e[3] === 'rh' && e[0] < 480)
  return o.map(e => ({ grid: (e[0] * 12) / 480, pitch: e[2] }))
}
export function dottedVsTriplet() {
  const o = inBar(score(3, 'E04').oracle, 0).filter(e => e[0] >= 1440)
  const mel = o.filter(e => e[3] === 'rh').map(e => ({ grid: ((e[0] - 1440) * 12) / 480, len: (e[1] * 12) / 480, pitch: e[2] }))
  const acc = o.filter(e => e[3] === 'lh').map(e => ({ grid: ((e[0] - 1440) * 12) / 480, len: (e[1] * 12) / 480, pitch: e[2] }))
  return { mel, acc }
}
export function measure9Roles() {
  const s = score(4, 'E06')
  return { upper: s.expected.rh[0], figure: s.expected.rh2[0], bass: s.expected.lh[0], o: inBar(s.oracle, 0) }
}
export function questionAnswer() {
  const s = score(3, 'E05')
  const e03 = score(4, 'E03')
  return { bars: s.labels.map((l, i) => ({ label: l, rh: s.expected.rh[i], lh: s.expected.lh[i] })), space: { label: e03.labels[3], rh: e03.expected.rh[3] } }
}
export function eMajorMinor() {
  const s = score(4, 'E02')
  return [0, 1].map(b => ({ label: s.labels[b], o: inBar(s.oracle, b) }))
}
export function commonTones() {
  const s = score(4, 'E05')
  return [0, 1].map(b => ({ label: s.labels[b], o: inBar(s.oracle, b) }))
}
export function seam(n: 2 | 4) {
  const one = score(n, n === 2 ? 'E03' : 'E06'), two = score(n, n === 2 ? 'E06' : 'E08')
  return { one: { labels: one.labels, pd: one.pdBars }, two: { labels: two.labels, pd: two.pdBars } }
}

/** Piano keyboard geometry from `lo` to `hi` (MIDI, white keys at both ends): white-key order, the x-centre of
 * any key (a black key sits on the boundary after its lower white neighbour), and total width. */
export function keyboardLayout(lo: number, hi: number, W = 26) {
  const BLACK = new Set([1, 3, 6, 8, 10])
  const whites: number[] = []
  for (let m = lo; m <= hi; m++) if (!BLACK.has(m % 12)) whites.push(m)
  const xOf = (m: number) => (BLACK.has(m % 12) ? whites.indexOf(m - 1) * W + W : whites.indexOf(m) * W + W / 2)
  return { whites, xOf, width: whites.length * W, W }
}
