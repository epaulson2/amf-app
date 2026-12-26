# Thirds-Chain Workshop

**AMF · Harmonic navigation companion · Illustrated learning reference and practice lab**

A way to understand the hidden relationships among chords, scales, modes and harmonic colors using two kinds of thirds. This mini textbook explains what the thirds-chain model is, why it works, what it makes easier, and how to turn that understanding into musical choices. The ten illustrated sections and exercises develop the ideas at your own pace.

> **The payoff:** Learn how related harmonic objects are generated from one interval chain, rather than memorizing a separate formula for every chord and scale. Then return to your ear: choose only the part the music needs.

This is an original AMF teaching adaptation of ideas researched in the Matheson Music Method instructional captions, not an official reproduction of its course, illustrations, musical performances or lesson sequence. It teaches generally applicable harmony with independently verified mathematical controls. See [provenance and boundaries](#provenance-and-boundaries).

## Overview — Understanding the Thirds-Chain Model

### The idea: a common language for harmony

Imagine you already know how to play a major chord, a minor chord and a minor pentatonic scale. You want to understand the connections between them, find a richer chord, borrow a color from another scale, or move what you know to a new key. Traditional music theory provides all the answers, but the answers are often encountered as separate lists: chord formulas, scale patterns, modes, extensions and keys. You may remember each one without seeing why they belong together.

The **thirds-chain model** gives those relationships a shared representation. It is a way of constructing and analyzing **tertian harmony** (harmony built by stacking thirds), using two fundamental interval operations. You learn to see an extended chord, a scale and the chords within that scale as different readings of the same ordered chain of notes.

This is not a new law of music, nor a replacement for familiar theory. It is a particularly economical mental model for a large, useful part of tonal and modal harmony. The mathematics is established; the teaching advantage is making several usually separate ideas accessible through the same logic. When we call it a "system" here, we mean its coherent representation and set of operations, not an additional compulsory AMF subsystem.

**What you should gain:** the ability to predict, construct, recognize, compare and transfer relationships rather than only recall named objects. Ultimately, the aim is to hear a useful possibility and find it on your instrument with less mental friction.

### The foundations: notes, distances and roles

Before looking at a chain, distinguish three things that musicians sometimes accidentally combine:

- **Pitch:** a particular sounding note in a register. A higher D and a lower D are different pitches but share the D pitch class (all octave-equivalent D pitches).
- **Interval:** the distance between two pitches. In twelve-tone equal temperament, a semitone is the smallest adjacent keyboard-key or standard guitar-fret step. An octave is 12 semitones.
- **Harmonic role:** what a note means relative to a reference. F♯ is the major third of D when D is the root, but it has a different role when another pitch is the root.

A third is first a *letter relationship*. D to F is a third because the intervening letter is E. D to F♯ is also a third: its distance changes, but its letter relationship does not. F and F♯ are one semitone apart. In the familiar tertian vocabulary, the two basic sizes are:

| Operation | Distance from the current note | Example from D |
|---|---|---|
| Minor third (m3), written **0** | 3 semitones | D → F |
| Major third (M3), written **1** | 4 semitones | D → F♯ |

These digits are a shorthand for operations, **not** root-relative scale degrees, fret numbers, rhythmic instructions or major/minor labels for an entire chord. A red 1 and a blue 0 in the workshop diagrams describe steps. They do not replace AMF's interval-color conventions for root-relative roles.

Most importantly, each step starts from the note you have just reached. The chain is an ordered path, not a bag of pitches, although the pitches it visits can also be considered as a collection.

### How the mechanism generates a chord

Start on D. Choose a major third (1): land on F♯. Choose a minor third (0) **from F♯**, not from D: land on A.

D — 1 → F♯ — 0 → A

You have constructed D major. The code is `10`. The cumulative distances from D are 0, 4 and 7 semitones. In conventional chord language the roles are root, major third and perfect fifth (1, 3, 5). These are three complementary descriptions of the same chord, not three different theories.

Now reverse the two operations: `01` starts D → F → A. You have D minor. Both chains total seven semitones, so the same perfect fifth remains stable, while the middle note changes. That is a concrete example of why the model is useful: **it shows what stays the same and what actually changes.**

With two choices and two steps, there are four possible strings. `00` gives D diminished (D F A♭); `11` gives D augmented (D F♯ A♯). This explains the four familiar TPS triad shapes without a separate construction procedure for each. The digits are optional as permanent mental vocabulary; knowing the underlying relationship is the important part.

The same rule continues. Starting with D major, add a minor third above A and obtain C (D7). Add a major third above A instead and obtain C♯ (Dmaj7). The difference between the two seventh chords is one note; the triad remains intact. Standard chord names and notation continue to matter, because not all strings yield a new distinct chord and not all valid chords fit these two operations.

One important distinction: changing an early step while keeping all later steps unchanged generally shifts downstream pitches. To preserve a particular outside note, another step may have to compensate. The major/minor comparison above changes both operations from 10 to 01; it does not merely flip the first digit and assume the fifth remains A.

### The conceptual breakthrough: chords and scales are different readings of one chain

A scale is normally learned in adjacent steps, from the tonic up to the octave. Take D major:

D – E – F♯ – G – A – B – C♯ – D.

A tertian chord selects alternating scale degrees from a reference root. Instead of going through the collection one scale step at a time, walk through it two scale degrees at a time:

D – F♯ – A – C♯ – E – G – B – D.

These are the **same seven pitch classes**, but ordered as a stack of thirds. In actual ascending register, the final D is two octaves above the starting D. The code for this particular route is `1010010`.

![One D-major thirds chain with labeled operations, a triad prefix, an extended prefix, a shifted dominant seventh window, and the same seven pitches rearranged in ordinary scale order.](figures/00-one-chain-many-readings.svg)

*Figure 0. One ordered chain supports several readings. The triad and major ninth are prefixes starting at D; A7 is a window starting at A. The full cycle contains the parent pitch collection, which can be re-sorted into scale order. Columns in this diagram are chain positions, not metrically spaced semitones.*

Consider what becomes available:

| If the musical question is… | Read the chain this way | D-major example |
|---|---|---|
| What is the triad? | Start at the root; use the first two links. | D F♯ A |
| What is the seventh or extension? | Continue the prefix by another link for each new third. | D F♯ A C♯ E = Dmaj9 |
| What chord lives on a different degree? | Locate that pitch and take a short window, wrapping if necessary. | A C♯ E G = A7 |
| What is the parent scale? | Take the full cycle's seven distinct pitch classes, then put them back in scale order. | D E F♯ G A B C♯ |

This is the important unification. Chords are not separate objects pasted onto scales; tertian chords are subsets in the same parent collection, and the chain explicitly organizes those subsets. The ordered chain can be used like an index: a prefix grows a harmony, a shifted window discovers a different degree's chord, and the whole cycle identifies one candidate parent collection.

A parent collection does **not** dictate the order in which you must play a melody, how to voice a chord, or which extension is appropriate. Dmaj9 names a harmonic vocabulary, not an instruction to fit five notes into your hands; you can use a comfortable subset, a broken voicing or one expressive target tone.

### Why it works mathematically — and why the scale families are related

There is a structural reason the model is compact. In a seven-letter scale, skipping one letter at a time makes you visit every letter before returning to the start. Seven such moves span 14 scale-degree steps: twice around a seven-degree octave. For a closed chain in ascending register, that distance must total 24 semitones.

If all seven links were minor thirds, the distance would be 21 semitones. Each time we replace a minor third with a major third, we add exactly one semitone. To reach 24, we need three major thirds and four minor thirds. Their **arrangement**, not just their count, determines the collection.

There is a second requirement: seven different pitch classes. Three consecutive major thirds can already reach an octave, so the chain would repeat a pitch class prematurely. A closed string alone is not proof of a distinct seven-note scale. When we remove that degenerate pattern and group cyclic rotations, the restricted model produces four genuine families: major (diatonic), ascending melodic minor, harmonic minor and harmonic major. Section 4 develops and verifies this result.

This gives a useful alternative to memorizing disconnected scale recipes. A scale family supplies a complete chain; moving the point of departure yields its modal readings and the corresponding local chords. Changing the pattern can supply a different but related family, often while retaining several common notes.

For a musician, the payoff is not the number of possible strings. It is the capacity to ask which note or interval must change to get the musical color you want, and what can stay stable. We will keep that question central.

### What the system makes easier

**1. Reconstruct rather than memorize.** One repeatable operation produces supported triads, sevenths and extensions; the same reasoning works in another key. For example, G with `10` is G–B–D, and G with `101` is G–B–D–F♯. The root changes; the relationship survives. You still need to spell the notes correctly and locate them on the instrument.

**2. See the relationships among names.** D major, D7 and Dmaj7 share D–F♯–A. D minor and Dm7 share D–F–A. An extended harmony is often an enrichment of familiar material rather than a new grip to memorize. The chain makes both common tones and changed tones explicit.

**3. Connect harmony and melody.** A scale can now be understood as a pool of possible chord tones and further colors. Instead of using an entire scale indiscriminately, locate which tones the current chord already contains, then explore one additional tone. This makes scale practice more purposeful.

**4. Navigate modal color.** D Dorian and D Aeolian both support Dm7 (D–F–A–C). They differ at the sixth degree, B versus B♭. A single listening comparison over the same D reference can reveal the difference. The chord alone doesn't identify a unique mode, but the parent collection supplies a palette of possible distinctions.

**5. Choose useful upper structures.** If you play F♯ minor above a D bass, the sounded collection is D–F♯–A–C♯. It gives a Dmaj7 sound from an existing triad shape. Choosing A major above D instead gives D–A–C♯–E: a major-seventh/ninth color without the third being stated. Knowing the chain helps locate these options; TPS determines how to deploy the shape.

**6. Expand something you already know.** A minor pentatonic can be retained as a five-note seed while particular missing notes are added. Within this closed-thirds model there are four valid parent completions, not an unlimited prescription to add notes. Comparing one extra note at a time supports a controlled move from a familiar melodic vocabulary to a broader one.

**7. Make your own theory checks.** The representation is reversible where its premises hold: if you can spell a chain, you can check its intervals; if you have a compatible collection, you can trace its ordered thirds. When a familiar sound falls outside the model, recognize the boundary instead of inventing a misleading code. This helps you use the correct conceptual tool.

These are instructional benefits and plausible musical advantages, not claims that every player will immediately learn faster. The practical evaluation section proposes ways to compare your previous approach with this one by timing retrieval, checking accuracy, and recording a genuine musical pass.

### A musician's example: from an idea to a musical decision

Suppose a simple D major chord already works, but a particular moment might benefit from more color. Do not begin by calculating all possible chords.

- **Identify:** D is the reference; D–F♯–A is home material. The triad's root-order code is 10.
- **Explore:** extending to 101 gives C♯ and Dmaj7. Continuing one step further supplies E, the ninth of D. Alternatively, choose F♯ minor over D as a compact TPS placement for the same four-note Dmaj7 collection.
- **Hear:** play the plain triad, then one richer alternative, in the same approximate register and pulse. Notice whether the extra note enhances or obscures the idea.
- **Choose:** keep only the color that serves the phrase; retain the plain triad when it is stronger. Try E as a single melodic event, as part of a sparse harmony, or leave it out altogether.

The note relationship is theoretical knowledge; selecting it for a musical purpose is a different competency. A beautifully derived chord does not automatically sound better in an arrangement. That separation is fundamental to AMF.

Here is another situation. You have a D minor pentatonic vocabulary and want a new color without abandoning familiar material. Keep the five pitches, try B as a candidate, then compare B♭ over an unchanged D reference. Later explore whether E or E♭ is appropriate. Section 8 explains why the two choices form a small coherent family of parent collections. This is a practical exploration of options, not a requirement to use all seven notes.

### How this fits into the broader AMF framework

The thirds chain answers a particular question: **what related harmonic material can I construct or discover from these intervals?** Other AMF systems answer different questions. The objective is to connect them, not collapse them into one.

| AMF system | Contribution of the thirds-chain model | What remains the system's job |
|---|---|---|
| TPS (Triad Placement System) | Derive the four triad types, locate compatible upper triads and understand the source of extension colors. | Shape, placement over a bass, register, voicing and harmonic purpose. |
| PCS (Pitch-Class Sets) | Clarify tonal spelling and identify the boundary of tertian constructions. | Work with general pitch-class structures, including sounds that are not stacks of these thirds. |
| SHAPE | Reveal optional chord-tone and extension targets from a parent collection. | Melodic intention, contour, development, phrasing and how the target actually sounds in context. |
| PDC | Present a small number of reasoned musical alternatives. | Decide what the music needs and whether an action—or silence—is worthwhile. |

For instance, an equivalent-sounding F♯ and G♭ on a standard equal-tempered keyboard can have distinct spelled tonal roles. PCS can reason about their shared pitch class; the chain helps reason about the spelled letter and the distance from the previous note. Both are useful depending on your question. Neither replaces the ability to hear what is happening.

There are intentional boundaries. Suspended chords and many non-tertian sounds do not follow the two-operation stack. Certain altered seventh chords contain a step outside the alphabet. Modes are not merely names for seventh chords; a felt tonic and surrounding music matter. Rhythm, groove, voice leading, physical fingering, dynamics and expressive intent are not encoded in the digits. If the music calls for a sound outside the model, use the other appropriate AMF tools rather than forcing a fit.

### How to learn this without turning it into a memorization course

Begin with understanding, then gradually turn it into availability. You do not need to learn the whole codebook to benefit from the model.

1. **Understand:** describe the difference between the minor and major third and explain why the next operation starts on the previous destination.
2. **Construct:** derive a familiar triad or seventh, compare with standard spelling and find the individual notes on guitar or keyboard.
3. **Connect:** trace a parent scale as a closed chain. See a chord, an extension and a shifted window within it.
4. **Hear and transfer:** compare one changed pitch over a stable reference. Rebuild a familiar relationship in another key. Avoid treating written accuracy as proof that you hear it.
5. **Use selectively:** in a real musical pass, choose one useful color or target. Record the comparison and ask whether the music improved.

The ten detailed sections develop these ideas in order, but they are also usable as a reference. Sections 1–3 establish the language; 4–6 explain scale closure, modal chords and extensions; 7–9 put those discoveries in dialogue with TPS, pentatonic material, spelling and PCS; 10 is an instrument and musical practice lab. Nine exercises include expected theory answers and separate listening checks. Try first, then reveal the answer.

A simple readiness question is: can you explain a relationship, find it without forcing a grip, hear the difference and choose whether to use it? If so, it is becoming part of your musical vocabulary. The digits are a bridge to understanding, not the destination.


## 1 · Meet the two operations

**Question:** Can a single interval language describe the shapes I already play?

A **third** is a relationship between two note letters with one letter between. Count letters inclusively: D–E–F is a third. Count semitone gaps to tell which kind.

- **0** = minor third, **3 semitones** (m3).
- **1** = major third, **4 semitones** (M3).
- Start on a spelled root and read the code left to right, adding the next interval to the **last** note.

![A numbered chromatic rail from D shows three semitone gaps to F and four to F♯; the next spelled letter skips E.](figures/01-two-operations.svg)

*Figure 1. The code describes operations. D to F is three semitones; D to F♯ is four. In twelve-tone equal temperament D to G♭ sounds as four semitones too, but it is spelled as a diminished fourth, not a major third.*

### Why this works

A succession of intervals determines every subsequent pitch relative to the start. The code is compact because the choices are restricted to minor and major thirds. This is not a binary encoding of all possible music. It is a useful generator for a particular harmonic vocabulary.

Two different reference systems are useful:

| Reference | What it tells you | D–F♯–A example |
|---|---|---|
| Adjacent interval chain | How to get from one note to the next | 4 + 3 → 10 |
| Distance from the root | What each note contributes | 0, 4, 7 semitones |
| Spelled role | Harmonic meaning | 1, 3, 5 |

The same pitch can be both the destination of one operation and the departure point of the next. Keep the reference explicit.

### Try it — E1 (hear, locate, spell)

1. Play D, then F; reset to D, then F♯. Match each sound by singing the destination if comfortable. Which is wider? Check the five chromatic positions by moving one key or fret at a time.
2. Before playing, predict the two possible thirds above A, then above G. Name the letter first, then choose the accidental.
3. In a simple steady D pulse, answer one short D note with F or F♯. Leave space following the answer. Listen for the changed color, not a universal emotion.

**Check:** Can you hear a difference, count and correctly spell the two relationships in two roots without looking? If not, change just one variable: slower pace, fewer roots, or vocalize the interval before playing.

## 2 · Four triads — two decisions

**Question:** How does one reusable building rule recover four familiar chord shapes?

Make two successive choices. You now have a root, a third and a fifth (the fifth may be altered). The pairs 10, 01, 00 and 11 generate the four common tertian triad qualities.

![Four D triads, each with a root-to-third and third-to-fifth labeled arrow, plus separate root-distance values.](figures/02-four-triads.svg)

*Figure 2. Adjacent thirds are encoded on arrows. Root-relative distances are the separate numbers on the right.*

| Code | Quality | D example | What changes from D major? |
|---|---|---|---|
| 10 | Major | D F♯ A | Reference |
| 01 | Minor | D F A | Lower the third |
| 00 | Diminished | D F A♭ | Lower third and fifth |
| 11 | Augmented | D F♯ A♯ | Raise the fifth |

### Why this matters for TPS

The pair is a short mnemonic for the existing TPS triad **shape**, not a replacement for its placement, range, voicing or purpose. Once the root and code are known, you can generate chord tones without memorizing a new formula per key.

The code assumes a reference root and ascending third-stack order. Move D–F♯–A into the voicing F♯–A–D and you have an inversion of D major, **not** a new triad shape. The adjacent intervals heard in a particular voicing need not match its root-order code. Reversing 10 to 01 changes the root-order chord quality; it does not mean putting the third in the bass.

### Try it — E2 (build, contrast, transfer)

- Build all four triads on D. First play the three notes in order, then play the notes together if comfortable. Listen for which pitch changes when comparing to major.
- Transfer the four to G. Predict the letters G–B–D first, then select the accidentals. Do not transpose by memorized grip alone.
- Choose just **major vs minor** over a quiet G bass or pulse. Play sparse chords, match the desired color by ear, and keep tempo and volume similar.

**Check:** State the code, produce two qualities in a new key, and hear the changed note. Later try the other two qualities; no need to master every inversion before using this reference.

## 3 · Seventh chords — add one decision

**Question:** Instead of learning seven more formulas, can I continue the same operation?

A three-digit chain normally produces four distinct notes. Use the standard chord symbol and the actual spelled notes, not the digit string alone. This is where a helpful compression needs a guardrail.

![A table of the eight three-bit chains on D showing chord names, spelled pitches, and distances from the root.](figures/03-sevenths.svg)

*Figure 3. Seven strings give distinct four-note pitch-class collections. 111 has three unique pitch classes; it doubles the root enharmonically an octave higher. The augmented dominant seventh needs a last step outside this alphabet.*

| Code | Standard label | D example |
|---|---|---|
| 000 | D°7 | D F A♭ C♭ |
| 001 | Dø7 (Dm7♭5) | D F A♭ C |
| 010 | Dm7 | D F A C |
| 011 | Dm(maj7) | D F A C♯ |
| 100 | D7 | D F♯ A C |
| 101 | Dmaj7 | D F♯ A C♯ |
| 110 | Dmaj7♯5 | D F♯ A♯ C♯ |
| 111 | Augmented triad with enharmonic octave return | D F♯ A♯ C𝄪 (sounds as D again) |

**Two essential limits.** D7♯5 is D–F♯–A♯–C, with adjacent intervals 4+4+2; it is not 110 or 111. D7♭5 similarly contains a two-semitone adjacent step when put in the conventional root-order stack. Both are valid chords outside this particular representation. Naming and spelling matter more than forcing every harmony into a code.

### Try it — E3 (third vs seventh)

Start with D–F♯–A. Add C, then C♯ on separate passes. Which seventh quality do you hear? Now keep D–F–A and compare C with C♯. Say the destination before you play it. If you play piano, use your other hand for the root; guitar: arpeggiate the notes or use familiar comfortable voicings, not a forced four-note grip.

- Predict the G-root notes for 100, 101 and 001 before checking.
- Within a steady pulse, make the added seventh your one color change, not an excuse to play more often.
- Explain why 111 is not a fourth distinct chord tone.

**Check:** Identify two seventh qualities by a changed third or seventh; construct at least one on a different root; identify an unsupported altered chord without renaming it.

## 4 · The scale is a closed chain

**Question:** How can the same construction generate both a chord and a scale?

A normal heptatonic scale contains seven distinct pitch classes in an octave. If you read it in thirds — degrees 1, 3, 5, 7, 2, 4, 6, then 1 again — its ascending register path returns to the tonic two octaves above. The last tonic is the 15th, **not** a new pitch class.

For a chain whose seven links are exclusively minor and major thirds, let a = the number of major thirds and b = the number of minor thirds. Then:

- a + b = 7 links
- 4a + 3b = 24 semitones
- Therefore a = 3 and b = 4.

![A semitone-scaled rail spans two octaves, stacking D4 F♯4 A4 C♯5 E5 G5 B5 D6 in thirds.](figures/04-two-octave-closure.svg)

*Figure 4. The positions are spaced by actual semitones. The successive D-major links are 1–0–1–0–0–1–0, closing at D6 after 24 semitones.*

In D major, read the ascending scale D–E–F♯–G–A–B–C♯. Now rearrange it into the tertian path in Figure 4. Same pitch classes, different order and register. The arpeggiated chain is **a navigation representation**, not a requirement to play it as a melodic sequence.

### Four nondegenerate families in this model

![Four parallel D scale families display ordinary scale-order note names and separate closed third-chain codes.](figures/05-scale-families.svg)

*Figure 5. Within the restricted model these families span the nondegenerate cyclic patterns. Ascending scale order and chain order are intentionally separate. Ordinary scale modes and transpositions do not create new underlying cyclic patterns.*

| Parent family | D-scale steps from D (semitones) | Third-chain code | Compare with D major |
|---|---|---|---|
| Major/diatonic | 0 2 4 5 7 9 11 | 1010010 | Reference |
| Melodic minor, ascending (jazz minor) | 0 2 3 5 7 9 11 | 0110010 | ♭3 |
| Harmonic minor | 0 2 3 5 7 8 11 | 0110001 | ♭3, ♭6 |
| Harmonic major | 0 2 4 5 7 8 11 | 1010001 | ♭6 |

A small mathematical curiosity: there are 35 ordered seven-link strings with three ones. Up to cyclic rotation there are five patterns. In one pattern the three major thirds sit consecutively around the cycle; they return to a pitch class after 12 semitones (equivalently the four other minor thirds form an octave). That pattern has only six distinct pitch classes before the two-octave closure. Exclude it when describing seven **distinct** pitch classes: four natural-thirds heptatonic families remain. Many useful scales — whole-tone, octatonic and others — are not included.

### Try it — E4 (build two views)

- On paper or keyboard, write D melodic minor and its chain. Mark the seventh note of the chain (13th) and the return. Verify the sum before playing.
- Compare D harmonic minor with D harmonic major while holding D as a felt home. Locate the one changed degree. Play only the change against a drone; then sing it as an arrival. If a minor-to-major shift changes the character, describe what you hear in your own terms.
- Try constructing a seven-link string 1110000 from D. See where a pitch class first repeats and explain why the closure is insufficient.

**Check:** Explain the 3-major/4-minor requirement, distinguish ordinary scale order from chain order, and build at least one family other than major. For a beginner, recognizing the pattern and singing the distinguishing tone is enough to move forward.

## 5 · Modal harmony through sliding windows

**Question:** Why do different degrees of one scale support different chords?

On the closed chain, each note is a possible departure. Two links from that degree form its triad; three links form its seventh chord. Wrap around the cycle if needed. Always choose the degree from the pitch label, not from its position on the ordinary ascending scale.

![A repeated D-major chain shows three-link windows for Dmaj7, A7 and Em7; each names its root and chord notes.](figures/06-sliding-window.svg)

*Figure 6. Start at D, A or E. The code shifts because the starting point changes, but every note still belongs to D major. The numbers shown are chain positions, not scale-degree labels.*

| Scale degree | Mode of D major on that degree | Triad / seventh (root order) | 3-link code |
|---|---|---|---|
| I D | Ionian | D / Dmaj7 | 101 |
| ii E | Dorian | Em / Em7 | 010 |
| iii F♯ | Phrygian | F♯m / F♯m7 | 010 |
| IV G | Lydian | G / Gmaj7 | 101 |
| V A | Mixolydian | A / A7 | 100 |
| vi B | Aeolian | Bm / Bm7 | 010 |
| vii C♯ | Locrian | C♯° / C♯ø7 | 001 |

**Why it works:** Diatonic chords are built from alternating notes of a given collection. The thirds chain walks exactly that alternating order, so a short window gives the same result as selecting the ordinary scale's 1st, 3rd, 5th and 7th from a degree. The modal *name* describes the collection relative to a felt tonic; the chord code alone does not determine a mode or establish a tonic to the ear.

### Try it — E5 (window detective)

1. Without looking at the table, locate F♯ on the D-major chain. Read the next three links, including wraparound. Spell its chord.
2. From the D melodic minor, harmonic minor, and harmonic major families in §4, construct **ii–V–I** chord qualities by window. Compare the changed ii or tonic, keeping the V the same where the collection allows.
3. Play or sing one chord tone at a time against a chosen bass, first in the order ii, V, I, then isolate a single near-resolution tone. These are basic harmony drills, not a required arrangement. Ask: which sound actually creates arrival?

**Check:** Derive the correct three-note or four-note subset in a new key, and distinguish “this note is a member of the parent scale” from “this note sounds like home.”

## 6 · Extend a chord without adding clutter

**Question:** How do extensions relate to the parent collection — and which ones should I actually use?

The first two links of a chain give a triad; the third link adds a seventh; the next adds a ninth, then an eleventh, then a thirteenth. A seventh-chord symbol and an extension name describe a harmonic idea; the actual voicing may deliberately omit tones.

![Parallel D-rooted extension palettes show the basic four chord tones and the optional 9, 11 and 13, including natural and lowered 13ths.](figures/07-extension-palette.svg)

*Figure 7. A parent collection gives you a candidate palette. It does not automatically make every added note consonant or appropriate in the current musical situation.*

- **D major:** D F♯ A C♯, extension candidates E, G, B. G (natural 11) may rub with F♯; it may be a suspension, passing tone, spaced color or a note to omit. D Lydian offers G♯ (♯11) instead when that context makes musical sense.
- **D Mixolydian:** D F♯ A C, plus E, G, B. One natural dominant extension palette, not the only one.
- **D Dorian:** D F A C, plus E, G, B; compare with D natural minor, whose 13 is B♭. The basic minor seventh chord stays the same.
- The 15th brings the root pitch class back; it is not a new extension quality.

### Try it — E6 (one-note color laboratory)

With a Dm7 reference (or a D bass and two defining notes F, C), listen to B♭ and B separately. Use a comfortable register and one added note at a time. Play each variant with the same pulse and approximate loudness. Describe the result before naming Aeolian or Dorian.

Do it again with Dmaj7: compare G against F♯ in a close register, then at a wider register or as a passing tone. If the sound doesn't serve the moment, leave the extension out. A correct answer can be silence.

**Check:** Can you predict and play the difference in one pitch, identify the extension and choose the lower-density response after listening? Avoid treating code completion as a demand for seven-note voicings.

## 7 · Translate the model into AMF TPS

**Question:** How can I get from a parent collection to a useful upper triad, not just another textbook chord?

A three-note window can be a candidate TPS upper shape. Then **place it over a bass** and listen. The reference bass, actual sounded pitches, and possible tonal function are distinct. Do not add missing notes just because a fuller symbol would usually contain them.

![Four examples show D as an explicit bass with F♯m, A, Am or C upper triads; labels identify the sounded degrees and missing chord tones.](figures/08-tps-placement.svg)

*Figure 8. F♯m/D contains all of Dmaj7. A/D gives 5–7–9 color above the root but does not itself state the third; Am/D similarly gives dominant ninth color without F♯; C/D gives 7–9–11-type suspended color with the third and fifth absent.*

| PDC hears… | Candidate TPS response | What is actually present over D? |
|---|---|---|
| The plain major chord needs a gentle richer color | F♯m/D | 1, 3, 5, 7 |
| Major environment, more open upper color | A/D | 1, 5, 7, 9 — no 3 in this subset |
| An established dominant context | Am/D | 1, 5, ♭7, 9 — no 3 in this subset |
| Space for a suspended response | C/D | 1, ♭7, 9, 11 — no 3 or 5 |

For these choices, the parent family provides plausible upper notes: e.g. F♯m and A from D major; Am and C from D Mixolydian. A placement can serve several contexts; it does not prove the parent scale or a complete chord function. TPS still owns **shape, placement and musical purpose**. Treat this as an explanatory aid for its existing vocabulary.

### Try it — E7 (same shape, different bass)

1. Hold a simple D bass. Play F♯–A–C♯ above it, then A–C♯–E. Compare the actual pitch classes and what feels more open.
2. Keep the A-major upper triad the same and move only the bass D→E. Name its roles above each bass, then describe the changed sound. The upper shape hasn't changed.
3. Return to D, and choose one upper triad for a four-bar groove response. Repeat the same groove, tempo and placement but use a simpler triad instead. Record both and choose the better contribution. No new app or instrument-specific grip is required; use a sequential broken voicing if simultaneous notes are uncomfortable.

**Check:** Can you predict an upper triad from a parent, explain which tones are absent, and play a sparse version with more space rather than automatically completing the stack?

## 8 · Open up the minor pentatonic with two choices

**Question:** What additional notes can turn a familiar pentatonic into several related scales?

D minor pentatonic is D F G A C. In thirds order start D–F–A–C, then you need to get to G and back to D. Each of the two remaining perfect fifths is seven semitones, so each can be split as 4+3 or 3+4.

![A branching completion chart keeps the five minor-pentatonic notes and varies two additional notes, E/E♭ and B/B♭, yielding four parent modes.](figures/09-pentatonic-completion.svg)

*Figure 9. C→G split gives E or E♭; G→D gives B or B♭. The four combinations preserve all five D minor-pentatonic pitch classes.*

| Add these two pitches | Parent solution |
|---|---|
| E and B | D Dorian |
| E and B♭ | D Aeolian (natural minor) |
| E♭ and B | D Dorian ♭2 (second mode of C melodic minor) |
| E♭ and B♭ | D Phrygian |

**Why the claim is bounded:** exactly four completions satisfy the closed natural-thirds model. There are 21 arbitrary seven-pitch-class supersets of a fixed five-note subset of twelve; those are not all natural-thirds chains. Don't conclude that these are the only scales that can contain minor-pentatonic material.

### Try it — E8 (SHAPE target lab)

Use a simple Dm7 or D minor groove. Establish a tiny original answer using only a note from the pentatonic; leave a breath, then choose just one of the added colors (E versus E♭ or B versus B♭). Treat the added pitch as a target or approach, not a mandatory scale run. Keep the motif's timing and contour similar for the A/B test, then permit a response with different pacing if the music asks for it.

Transpose the two-choice model to A minor pentatonic. Find the two Fifth-splitting intermediates in each gap before checking the answers. Try one chosen color at a comfortable tempo. Do not apply every option at once.

**Check:** Preserve the pentatonic skeleton, name the two possible additions in each gap, and use one consciously in an original response. PDC may decide the original pentatonic is already doing the job.

## 9 · Spelling, transposition and what the code cannot tell you

**Question:** How do I preserve the relationship when I change key, and when should I use something else?

The digits give interval sizes; note letters provide the spelling. If a third begins on D, its destination letter is F, whether natural or altered. If transposing 001 from D to A, first choose A–C–E–G by letters, then apply the intervals to obtain A–C–E♭–G (Aø7). Transposition preserves the adjacent interval code; it changes absolute pitches and may change accidentals.

![The spelling comparison, an augmented stack with an enharmonic octave return, and an example of PCS 027 outside the code.](figures/10-boundaries.svg)

*Figure 10. One pitch can have more than one spelling. Note spelling explains function; 12-tone pitch-class identity explains equal-tempered sound. Both views are useful, and neither replaces the other.*

A useful proof-of-limits comparison:

- **111:** D–F♯–A♯–C𝄪 has four letter names but only three sounding pitch classes. C double-sharp sounds as D at the octave in equal temperament.
- A closed seven-link string can have seven spelled letters but repeat a pitch class (e.g. 1110000); it is not a seven-distinct-pitch-class collection.
- **Locrian** over D is D–E♭–F–G–A♭–B♭–C. D–E–F–G–A♭–B–C is D Dorian ♭5, mode II of C harmonic major. The same half-diminished seventh can arise from different parents; do not infer the entire scale from one seventh.
- Whole-tone collections consist of whole-step scalar adjacency; they are not generated by this restricted seven-link closure. Quartal clusters, tritone substitutions and altered chords can be used without forcing their notes into the code.
- **PCS 027** is a pitch-class set (D, E, A if zero = D); root-relative coordinates 0, 2, 7, not successive intervals 0, 2, 7. The ascending gaps are 2 and 5. Retain PCS for relationships beyond tertian stacks.

Optional symmetry lens: D Mixolydian's pitch classes are mapped onto themselves by inversion about the axis A–E♭; in pitch-class coordinates relative to D, reflect x to (2 − x) modulo 12 (the fixed coordinates 1 and 7). This is set symmetry, **not** a claim about the best voicing, tonal function or melody. Use it only if it helps you recognize mirrored structures.

### Try it — E9 (spelling and choosing the right model)

- Transpose 001 from D to G♭. Pick the letter sequence G–B–D–F; then spell the notes by the respective distances. Compare what your instrument can sound with what the written chord is called.
- Is D–G♭ a major third as spelled? How many semitones does it span? Explain why the two answers are different.
- Try to create D–E–A by successively adding only 3 or 4 semitones in root-order stack. Then play the sound as PCS 027 over D, as a small chord or separate tones. Describe its open color and recognize that this workshop is not the appropriate generator for it.

**Check:** Transpose without losing interval identity, spell at least one nontrivial altered pitch, and choose **TPS/thirds-chain** or **PCS** based on the material instead of forcing one representation onto every sound.

## 10 · Locate, play, integrate — the flexible practice lab

### Keyboard laboratory

![Two keyboards in the same register show a D major triad and D minor triad, with D and A fixed and a changed third F♯/F.](figures/11-keyboard.svg)

*Figure 11. Start with the single-register D4–A4 comparison. Find these keys one at a time, then sound the triad. No fingering prescription; pick a comfortable hand.*

### Guitar laboratory

![Standard sounding-pitch guitar fretboard, string one at top, marks D3, F3/F♯3 and A3 as successive notes with optional open D major and minor grips.](figures/12-guitar.svg)

*Figure 12. The notes in the location map are available sequentially; some share a string. They are not a simultaneous shape. The separate conventional open-grip table provides one possible simultaneous comparison. Mute unused strings and choose comfort. Positions were checked mathematically, not physically player-tested.*

- On guitar in AMF Area 1 (frets 0–4), first arpeggiate D3–F♯3–A3 (string 4 open, string 4 fret 4, string 3 fret 2); minor changes F♯3 to F3 (string 4 fret 3). Release the first D before moving on that string.
- Optional open D major/minor chord grips in Figure 12 use a duplicated D. You are comparing quality rather than a literal root-order stack or identical register.
- On piano, sequential and simultaneous versions can be directly compared using the same contained pitches. Try a different octave or inversion only after the relationship is clear.
- For extensions, use a comfortable established TPS shape or play the reference bass, then sing/play one color note. Don't force a two-octave guitar reach. The conceptual stack is for navigation, not a fixed physical grip.

### Choose one musical objective

| Situation | Find with the model | One playable action | Listen for |
|---|---|---|---|
| Blues or groove context | Minor vs major-third color | Offer one spaced response over the pulse | Timing weight, room for the next call |
| Jazz harmonic environment | Parent window / seventh identity | Target one changed third or seventh over ii–V–I | Resolution and chord identity |
| Folk or accompaniment | Triad quality + optional upper note | Use a plain triad, then one deliberate color | Does color support the line? |
| Ambient or solo guitar | Common tones vs extension | Sustain one note, introduce or release a neighbor | Space, decay, voice-leading |
| Composition (SHAPE) | Pentatonic skeleton plus candidate target | Keep a seed phrase; test just one alternate target | Phrase intention and breath |

These are training environments, not fixed genre rules. The goal is neither more notes nor more theoretical terminology.

![An equal-beat four-bar diagram holds the D pulse constant; compare plain triad and selected TPS color as alternative sparse passes, not simultaneous tracks.](figures/13-musical-use.svg)

*Figure 13. A/B listening drill: the same four-bar pulse, same chord onset positions, one changed harmonic color. The circles are attacks; after an attack, let ring or release intentionally. Empty slots are no new attacks, not necessarily silence. No recorded music is supplied.*

### A repeatable practice loop

1. **Hear:** establish a simple pulse, drone, or felt home. Sing/recognize the relationship.
2. **See and locate:** use a figure only while you need it. Identify the reference root and adjacent intervals.
3. **Play:** isolate one new relationship (TPS shape/placement or SHAPE target), then repeat slowly.
4. **Transform:** change a single bit, window start, note or parent while holding other variables constant where practical.
5. **Integrate:** drop the diagram and make a sparse response over the pulse. Blues Root stays present: timing, weight, call-and-response, space.
6. **Reflect:** record a short pass and listen back. PDC asks what is missing or excessive; diagnose one concrete change, replay. A quieter, simpler answer may win.

### Suggested practice levels (not a course gate)

| AMF level | Evidence of availability for this model |
|---|---|
| Exposure | Explain what 0/1 mean and why a third is spelled as a third. |
| Guided execution | Rebuild a named triad or seventh and locate the notes. |
| Slow recall | Predict a shape/window in a different key without the diagram. |
| Musical use | Choose one color or target within a moving pulse; hear it in context. |
| Adaptive use | Choose this model only when useful; select a simpler answer or PCS when more suitable. |
| Integration | Return to ordinary playing without consciously naming codes during every note. |

Practice a short loop rather than all modules at once. If recall is accurate but the groove falls apart, reduce the active task. Keep theory knowledge subordinate to PDC, Blues Root, TPS, SHAPE and the existing AMF practice architecture.

---

## Exercise answer and listening key

These checks verify theory rather than dictate taste. Try before revealing the answer. For the ear portions, record your own instrument and compare. There are no supplied third-party pieces or backing tracks.

| Exercise | Expected theory check | Musical check |
|---|---|---|
| E1 | Above A: C (0), C♯ (1). Above G: B♭ (0), B (1). | Hear/locate the difference; sing before checking. |
| E2 | On G: 10 G B D; 01 G B♭ D; 00 G B♭ D♭; 11 G B D♯. | Determine which note changes. Don't chase every shape during the groove. |
| E3 | G 100: G B D F; 101: G B D F♯; 001: G B♭ D♭ F. D 111: D F♯ A♯ C𝄪 (D pitch class again). | Identify a seventh/third change; play the minimum useful color. |
| E4 | D melodic minor: D E F G A B C♯; chain D F A C♯ E G B D = 0110010. Harmonic minor vs harmonic major: F versus F♯, with B♭ and C♯ shared. 1110000 first repeats at the octave after 111. | Sing a changed degree and compare its effect over the same tonic. |
| E5 | F♯ in D major: 010 = F♯ A C♯ E. D major: Em7–A7–Dmaj7. D melodic minor: Em7–A7–Dm(maj7). D harmonic minor: Eø7–A7–Dm(maj7). D harmonic major: Eø7–A7–Dmaj7. | Identify chord identity and felt arrival; the actual arrangement may use less than full chords. |
| E6 | B♭ = ♭13 and B = 13 above D. G = 11, G♯ = ♯11. | Hear the contrast and decide whether to leave it out. |
| E7 | A/D: D plus A C♯ E = 1, 5, 7, 9; A/E: E plus A C♯ E = 1, 4, 6 (E duplicated), no third. | Listen to the change of context with the unchanged upper shape. |
| E8 | A minor pentatonic A C D E G. Its fifth gaps G→D and D→A add B/B♭ and F♯/F. B+F♯: Dorian; B+F: Aeolian; B♭+F♯: Dorian ♭2; B♭+F: Phrygian. | Keep the old seed, change one target, listen in pulse. |
| E9 | G♭ 001 = G♭ B𝄫 D𝄫 F♭. D→G♭ is a diminished fourth with 4 semitones. PCS 027 = D E A (root-relative 0,2,7); outside rooted 3/4 thirds stack. | Hear the sound before choosing a theoretical tool. |

**Spelling note for E9:** G♭→B𝄫 is three semitones; B𝄫→D𝄫 is three; D𝄫→F♭ is four. The root and letter sequence determine the spelling; the code determines the pitch distances, not the physical shape. In a real chart the enharmonic spelling may be chosen by musical context.

## Compact reference

- 0 = m3 (3); 1 = M3 (4).
- Triads 10 major; 01 minor; 00 diminished; 11 augmented.
- Seventh stacks 000 °7; 001 ø7; 010 m7; 011 m(maj7); 100 7; 101 maj7; 110 maj7♯5; 111 root pitch-class repeat.
- Complete 7-link natural-thirds cycle: three 1s + four 0s; 24 semitones; seven distinct pitch classes required.
- Read the full cycle for a scale, a prefix for an extended chord, a window for a chord on another degree. Root spelling, scale order and adjacent stack order are separate.
- A window provides a possible chord/upper shape, not its actual placement, voicing, tonal function, rhythm or intention.
- Use TPS for harmonic placement, PCS for non-tertian pitch objects, SHAPE for melodic intention; PDC chooses, Blues Root keeps groove and feel. When the music needs less, play less.

## Practical evaluation

Use these as a personal experiment, not evidence that the representation is better for everyone.

| Comparison | Simple test | Success criterion |
|---|---|---|
| Memory burden | Build four unfamiliar-key triad or seventh qualities with ordinary formulas vs bit chain; swap order in a second round. | Correct pitch/spelling and less time or fewer lookups without sacrificing feel. |
| Chord-scale navigation | Derive ii–V–I labels from an ordinary ascending scale vs a chain window. | Accurate qualities from both views; choose whichever is faster to recall. |
| Musical benefit | Record Figure 13's A/B with same pulse and onsets. | Listen for space, timing, and one useful changed color; don't reward density. |
| Transfer | Repeat one working exercise in a fresh key and on a different instrument/location, if available. | Relationship survives transposition; no diagram dependence for a simple response. |
| Boundary | Name one example the code cannot represent and play a useful PCS or altered chord sound. | Select the appropriate tool without forcing a misleading label. |

A brief log can be as simple as: **date / root / focus / successful recall / heard difference / one change next pass**. No new compulsory tracker, grading threshold, or formal practice schedule is needed.

## Provenance and boundaries

- [Matheson Music Method channel research synthesis](../../docs/research/matheson-music-method/synthesis.md) and [source notes](../../docs/research/matheson-music-method/source-notes.md), with [independent mathematical and extraction verification](../../docs/research/matheson-music-method/independent-verification.md). Research covers all 21 instructional Shorts at the time of the run using auto-captions only. No video diagrams or musical performances were acquired or reconstructed. Conventional chord naming, closed-chain limits and model-vs-pitch-class distinctions correct or qualify source-caption claims. The code and basic mathematical relationships are taught as a representation, not claimed as original music theory.
- [AMF design rules](../../00-foundation/design-rules.md), [mastery levels](../../01-pedagogy/mastery-levels.md), [TPS guitar reference](../../02-systems/tps/guitar/quick-reference.md), [TPS piano reference](../../02-systems/tps/piano/quick-reference.md), [PCS reference](../../02-systems/pcs/quick-reference.md) and [existing teaching visual standard](../classical-guitar-trance/visual-library/TEACHING-VISUAL-STANDARD.md) guide the original adaptation.
- Every illustration is newly constructed from interval arithmetic, spelled examples, and standard instrument coordinates. Red and blue are **operation** colors for 1/M3 and 0/m3; they do not change any existing AMF/Ajourné root-relative interval palette. Digits/labels also carry the meaning. Instrument note fill marks a selected location or changed note, not a root-relative interval classification.
- The exercises are original elementary theory and practical listening drills using isolated notes, basic chords, short self-created responses or generic groove contexts; no recognizable musical passage, tune, recording, source artwork or copied book illustration is included.
- Status: **learner-facing teaching draft**, ready for owner review and personal practice. Mathematical and diagram checks are not evidence of actual player-tested utility or physical comfort. It is a supplementary reference, not a revision of AMF's governing systems.
