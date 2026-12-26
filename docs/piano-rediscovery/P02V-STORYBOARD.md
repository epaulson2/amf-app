# PR-P02V — instructional film storyboard and timing sheet (preproduction)

**Spec:** AMF `56edb8100a03b57489216499597d739ec64421d8`, `video-quality-upgrade.md` (owner-approved). **Canonical source:** AMF `29a6a87` (lesson, score manifest, production contract), unchanged.
**Status:** preproduction only. The final film needs two inputs that are **blocked** (see the receipt): the purchased Ryan Collins skill package, and ElevenLabs access for this session. Nothing in this sheet claims the skill was used.

## Fixed (deterministic) layer — reused from the qualified candidate

- **Notes, timing and highlights.** Every note, highlight and key activation comes from abcjs's parse of the manifest ABC. The checks against the manifest oracle stay in force: 83/83 notes, timing within 1 ms.
- **Piano sound.** It is `lib/piano-rediscovery/synth.ts`, labelled "synthesized piano". There is no music bed, no recording and no generated performance.
- **Narration text.** It is the 11 contract lines, verbatim (`lib/piano-rediscovery/narration/script.json`).
- **Narration timing.** It comes only from the chosen ElevenLabs master's `with-timestamps` alignment, hashed per line. flite timings are never reused.

## Scenes (narration ids → music cues; music durations computed from the score at ♩ = 60)

| # | Spec beat | Narration | Music (exact) | Meaning-bearing motion (one musical event per shot) |
|---|---|---|---|---|
| 1 | Permission to explore | s1-n1 | — | A written phrase (E05 bar 1) settles on the page. A paper band separates **fixed** (left-hand staff) from **can change** (right-hand ending), and both are named. |
| 2 | A dependable pulse | s2-n1 → E01 bar 1 (4.0 s) → s2-n2 → E01 bar 2 (4.0 s) | E01 | Each left-hand beat lights on the grand staff and on the aligned keyboard key (C3). The 4-beat cell outline persists across the repetition. In bar 2 the cell morphs to C3–C4–G3–C4 while the pulse marker keeps the same spacing, so the pulse stays invariant. |
| 3 | Small choices | s3-n1 → E02 bars 1–2 (8.0 s) → s3-n2 | E02 | The C/E/G palette rises from the triad on the keyboard (C5, E5, G5). The left-hand layer is dimmed and locked; the right-hand whole note changes from C to E with a copper cue on the changed note only. "Example choice", not "required", is shown. |
| 4 | Phrase and independence | s4-n1 → E03 bars 1–2 (8.0 s) | E03 | Home C–E is drawn, then repeated. Only the second half note swaps E→G (the same notehead slides). The left hand keeps its pulse. The invitation to pause follows from narration s5 in the contract order. |
| 5 | Home → Explore → Return | s5-n1 → E05 bars 1–5 (20.0 s) → s5-n2 | E05 | A route line travels A → B1 → A → B2 → A as the loop plays. Home bars share one recognisable motif colour; each departure gets its own tint; the return cue (the downbeat C of A) is marked before each return. The simpler option (single-C left hand) is named, as the lesson permits. |
| 6 | Beethoven connection | s6-n1 → REF01 m. 1 (4.0 s) → s6-n2 | REF01 | Provenance plate: Cappi 1802, plate 879, public domain. The original stays visually distinct from the study (a different paper tone and frame). The sustained C♯ octave stays lit while each triplet group lights in turn. Optional listening only. |
| 7 | Your turn | s7-n1 | — | Recap path: listen → one choice → hear → return, pointing to **Workbook p. 2, E05** and the lesson's play controls. |

**Timing rules:**
- Speech and music never overlap; the build checks this.
- Listening space: at least 0.7 s before and 1.1 s after each example.
- Narration lines keep their natural pauses from the master.
- There is no target length; the earlier proof was 2:47.

## Inspection gates before the full render

1. **Representative sequence.** Scene 5 (the loop) with the chosen voice, inspected for:
   - notation legibility at 1280 and at tablet/phone scale;
   - sync at bar 1 beat 1, the B1 G entry, the B2 rest and the final A;
   - caption placement against the dialogue;
   - peaks.
2. **Full film.** Captions from the ElevenLabs alignment (dialogue) plus bracketed music descriptions; the transcript; the poster; hashes; playback, seek and caption tests in the browser suite.

## Open inputs (owner)

- **Skill package.** Cream Steps #25 / Whiteboard Scribe #20: the actual docs, workflow and licence, to direct composition and motion above the fixed layer.
- **Voice.** An audition of Eldrin (`6WwXjDDEMyNmFG95zycZ`, Infinity), The Encouraging British Instructor (`y7jXK18JWYxOg3VGWWms`) and The Encouraging Professor (`qoPBgWlgf9gsRT5IE7m7`), on the spec's comparison sentence, via `docs/piano-rediscovery/tools/narrate.py audition`.
