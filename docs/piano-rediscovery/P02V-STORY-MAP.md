# PR-P02V — story map for the purchased skill (Cream Steps #25, adapted to 16:9)

AMF-authored planning only. It contains no proprietary template code, fonts or assets; those stay in the private, untracked working copy at `~/amf-work/vendor-inbox/ryan-collins/` (see [RECEIPT-P02V.md](RECEIPT-P02V.md)).

**Why Cream Steps:**
- It is the pack's calm, premium look: warm cream paper, one caption block that carries every said word, and one big white card per idea that pictures those words.
- Its rules match the lesson: one focal point, colour carries meaning, motion is cause and effect on a said word, and nothing lands late.

Whiteboard Scribe #20 was reviewed but not chosen. Its marker pen, orange pills and tilted stickers read as punchy ad-style, and it writes words into the drawing.

**The skill's method, followed as written (LOOK.md §6–§8, BUILD.md):**
- **Caption band.** The caption band carries the ElevenLabs narration words, timed from the master's own alignment (no hand-typed seconds). The skill's lag gate requires every landing within 0.12 s, a hold of at least 0.5 s, and no action gap over 1.8 s.
- **Objects.** Objects carry no words; the notation is the picture. New objects are added only to STORY part 0, as the look's RULE allows; the engine is unchanged except for the 16:9 format adaptation.
- **Excluded parts.** No music bed and no sound-effect mix: the piano examples are the subject. This follows the AMF contract, and the skill treats music as optional.
- **Labels.** The end card's small grey tail states "Narration: AI voice (ElevenLabs) · Piano: synthesized from the lesson's scores".

**Audio layout:** `vo.wav` is one timeline that alternates narration lines and canonical piano examples, using the same listening gaps as the qualified proof: 0.7 s before each example and 1.1 s after.
- `words.js` holds only narration words, offset by each line's start.
- Piano segments have no words. The caption band is empty during them, which the look allows; the acts are the note events.

## Colour jobs (LOOK.md §3, mapped to the lesson)

| Colour | Job in this film |
|---|---|
| clay (accent) | the **choice**: the note or ending the learner may change (E02's E, E03's G, B1/B2), and the key word swipe |
| go green `#3B7650` | **home / return**: the recognisable home bar lights green as it returns |
| ink and neutrals | the **fixed foundation**: the left-hand pulse, the staff, the original Beethoven page |
| warning red | not used (nothing in this lesson is wrong or a cost) |

## New objects (STORY part 0, built from white cards in the look's tokens)

| Object | What it is | Acts (each on a said word or a canonical note event) |
|---|---|---|
| `staff` | white card holding the **canonical engraving** of a manifest score (abcjs SVG from the manifest ABC; no notes redrawn by hand) | `note` lights each sounding note for exactly its written length (from abcjs's parse); `fix` dims the left-hand staff as "fixed"; `choice` rings the changeable right-hand note in clay |
| `keys` | a compact keyboard strip under the staff, C3–C6, keys exactly aligned to the sounding MIDI pitches | `press` on each canonical note onset (no hands, no invented notes) |
| `palette` | three circles C, E, G rising out of a triad | `rise`, then `pick` on the said note name |
| `route` | the five E05 bars as five small cards on one line, A B1 A B2 A | a travelling marker moves bar to bar **as the loop plays**; home cards turn green on return; B1/B2 tint clay |
| `plate` | provenance card: a cooler paper tone, a thin rule and a 2/2 time-signature motif, distinct from the study cards | `in` on "Beethoven"; holds the REF01 `staff` |
| `page` | a workbook page card (two-page spread outline, E05 strip highlighted) | `point` on "workbook"/"loop" |

## Scenes (said order; narration ids from `lib/piano-rediscovery/narration/script.json`)

| # | Our words | Object | The idea it shows | Move and why |
|---|---|---|---|---|
| 1 | s1-n1 "You already know how to read music … find our way home." | `staff` (E05 bar 1 only) | the familiar written anchor; what is fixed and what can change | the card rises on "read music"; `fix` dims the left hand on "written phrase"; `choice` rings the right-hand ending on "one small musical choice"; the ring settles green on "home" |
| 2 | s2-n1, E01 bar 1, s2-n2, E01 bar 2 | `staff` E01 + `keys` | a pulse is invariant; an ostinato repeats | each left-hand beat lights on the staff and C3 on the keys as it sounds; for bar 2 the cell outline holds while C3–C4–G3–C4 light in turn |
| 3 | s3-n1, E02 bars 1–2, s3-n2 | `palette` → `staff` E02 + `keys` | three chord tones; only the right hand changes | the palette rises on "C, E and G"; it folds into the staff; the whole-note C then E light in clay over the unchanged, dimmed left hand |
| 4 | s4-n1, E03 bars 1–2 | `staff` E03 | one changed ending makes a variation | C–E plays, then the G of bar 2 lights clay while the shared C stays ink |
| 5 | s5-n1, E05 bars 1–5, s5-n2 | `route` + `staff` E05 | Home → Explore → Return as an actual route | the route draws on "Home is the part we know"; during the 20 s loop the marker moves bar to bar on each downbeat, home bars turning green on each return, B1/B2 clay; "replace one of those choices" pulses B1 |
| 6 | s6-n1, REF01 m. 1, s6-n2 | `plate` + `staff` REF01 + `keys` | the original's sustained foundation under a repeating figure | the plate slides in on "Beethoven"; the C♯ octave stays lit for the bar while each triplet group lights in turn; it is kept visually distinct from the studies |
| 7 | s7-n1 | `page` (end) | your turn: one small loop, then the workbook | the workbook page card points to E05 on "one small loop"; the end tail carries the AI-voice and synthesized-piano label |

**Gates before the full render (unchanged from the storyboard):**
- the skill's `lag check PASS`;
- `motion.py --calm` PASS, with no gap over 1.8 s;
- a representative scene 5 inspected;
- the AMF checks: 83/83 canonical notes, speech/music non-overlap, captions from the ElevenLabs alignment, legibility at 1280 and phone scale.
