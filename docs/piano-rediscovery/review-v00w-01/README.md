# PR-01-V00W-01 "Welcome to Piano Rediscovery": production prep (waiting for narration budget)

**Request:** slk-C0CEW04C30V-1798397394.563939.
**Commission:** AMF `68147827ff2aa394eed12db43a2364fe1e39d377`, `PR-01-V00W-01-WELCOME-SCRIPT-AND-ART-DIRECTION.md`.
**Standard:** v1.0 (AMF `a753f6a`), with the approved reference proof at app `117dfab`.

**Status:** everything that needs no new spend is prepared and preflighted. **No narration has been synthesized:** the authorized cap is 2,000 credits, 1,925 are used, and a raised cap is not yet recorded.

**Unchanged:**
- the V00A-01 film prep (`a87d90e`);
- the approved proof (`117dfab`);
- all earlier files.

**Not done:** no site change and no deployment.

## Budget (checked with `narrate.py quota`, no synthesis)

| | Credits |
|---|---|
| Provider counter, used | 1,925 |
| Owner project cap | 2,000 |
| **Remaining under the cap** | **75** |
| Welcome narration: 8 passages, 401 words, **2,330 characters** (verbatim) at the measured 0.44025/char | **≈ 1,026** |
| Exact cached clips that match | none (0 reused) |
| V00A-01 full film (prepared at `a87d90e`) | ≈ 683 |
| **Cap needed:** welcome only / welcome + V00A-01 | **≈ 2,951 / ≈ 3,634** (plus about 5 % retake margin: 3,100 / 3,800) |

**Minimal owner action:** record a raised cap of at least **3,100 credits** for the welcome film alone, or **3,800** for both films. The account plan itself has room (361,075 characters remaining), so nothing needs buying, upgrading or changing voice. No partial narration was generated.

## Sources (verified)

| Scene | Source | Verified |
|---|---|---|
| S02 | PR-01-L02-E03, bars 1 and 3 (Beethoven mm. 1–2 as written; `pick`) | App vendored = AMF `dd5e236`; Cappi 1802 transcription |
| S04 | PR-01-L02-E03, all 3 bars (m. 1 → AMF bar → m. 2) | Same |
| S07 | PR-01-L01-E02, 2 bars ×2 | L01 manifest (byte-identical to the live app) |
| S09 | **PR-01-L05-E05**, 3 bars | Manifest present at AMF `dd5e236` and **byte-identical** at `68147827`. Vendored verbatim to `lib/piano-rediscovery/source/track-01/sprint-03/lesson-05/score-manifest.json` (SHA-256 `546d61ed…a408a274`). Source "original" (AMF). Engraved notes match `expected` exactly: RH F4–A4 halves ×3; LH C3-F3-A3 / D3-F3-A3 / C3-F3-A3 (harmony F/C, Dm, F/C); ♩=60, 12 s. |
| S08 (display only) | PR-01-L01-E05 bars 1–2 (phrase A / answer B1); PR-01-L01-E04 bar 1 (rests: "a little silence") | L01 manifest |
| S01, S05, S12 (display only) | E03 m. 1 (Beethoven) and E03 bar 2 (the AMF bar) | Same as S02 |

No protected edition or recording is used, and no notes are invented or re-typed.

## Imagery (H01–H03): not available under an authorized workflow

- No rights-cleared piano, room or person photograph exists in the AMF repositories. One unrelated test image of unknown provenance (`public/nano_banana_test.png`) was **not** used.
- No image-generation route is authorized, and no purchase was made.

As the brief directs, this review edition is **engraving-led**: the same scenes, with the score, keyboard and typography carrying S01, S05, S10 and S12.

**Owner action if imagery is wanted:**
- provide rights-cleared images (for example your own photographs, with no identifiable learner); or
- authorize a specific image-generation route and budget.

Image slots can then be added to S01, S05 and S12 without changing the score scenes.

## Preflight (dry run: silent narration timed at Eldrin's measured 14.2 characters/s; never a deliverable)

- **Assembly:** [welcome-plan.json](welcome-plan.json), following the commission's 12 scenes.
  - Four piano-only windows: S02 8 s, S04 12 s, S07 16 s (E02 ×2), S09 12 s, each with a 1.7 s decay. Total music 48 s, as briefed.
  - Speech and music never overlap.
  - **Projected runtime 4:08** (the brief's target is 3:40–4:15). Real audio will govern.
- **Composition:** the private `welcome.tpl` uses the approved v1.0 grammar and the pack engine. It has 80 word-anchored reveals, one per cue in the commission's register: title on "Welcome", subtitle on "create", work on "Beethoven's", and so on. Camera pushes are ≤ 2–3 % and only during narration; the build fails if one overlaps music.
- **`cues.js` gate on the dry timeline:** PASS. Max lateness 0.05 s; shortest CC hold 0.54 s ([dry-gate-plan.txt](preflight/dry-gate-plan.txt)).
- **Geometry sweep** (new [film_geometry_sweep.py](../tools/film_geometry_sweep.py), every 0.5 s across the film), **0 problem samples of 500** ([dry-geometry-sweep.json](preflight/dry-geometry-sweep.json)):
  - no visible-text collisions;
  - text inside the safe perimeter at rest, and at least 48 px from the frame edge during a push;
  - nothing in the CC band.
  - The sweep found and drove fixes for: the "as written" label colliding with the kicker; rail labels past the left margin; two top-row labels 6–10 px above the perimeter; E05 bands hidden under the score card; and four CC-band intrusions (S08a card, S08b keyboard rise, S10 page caption, S12 next-film pill).
- **Frames:** [contact-sheet-1](preflight/contact-sheet-1.jpg), [contact-sheet-2](preflight/contact-sheet-2.jpg). These are a layout check only; final timing comes from the real narration.

## When the cap is raised: the remaining steps (one run)

1. Synthesize the 8 passages with Eldrin (`narrate.py lesson --script lib/piano-rediscovery/narration/v00w-01-script.json`), then confirm the charge with `narrate.py quota`.
2. Rebuild with `"dry": false`: the `cues.js` gate, then the HyperFrames render, then CC mux.
3. Run v1.0 POST:
   - audio QA (plus the treble-band check for E03);
   - picture QA;
   - geometry sweep;
   - real-player CC at 390 px and 844 px;
   - moments sheet.
4. Make the Drive copy (≤ 6 MB or intelligible), read it back, and stop for owner review.
