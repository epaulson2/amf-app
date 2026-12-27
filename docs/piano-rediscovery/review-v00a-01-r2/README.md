# PR-01-V00A-01 revision 02: storyboard and style frames (for owner visual approval)

**Request:** slk-C0CEW04C30V-1798393508.708959. It replaces the undelivered slk-…1798392500.780219.
**Commission:** AMF `cc06cbb596c66b95021bb9ae223f06c599f2cf0c`, `04-curriculum/piano-rediscovery/track-01/video/PR-01-V00A-01-REVISION-02-SCRIPT-AND-VISUAL-LOCK.md`.

**Status:** still frames only. This branch makes:
- no narration, voice call or paid media;
- no animation and no full render;
- no deployment and no other film.

The original candidate is unchanged: app `dd6cab6c4067ab332732a537b24d6f38c915cb17` (master MP4 SHA-256 `c48c370f…5384584`). The prior scripts are unchanged too. **Waiting for owner visual approval** before step 2 of the visual lock (a pacing sample, if needed).

## Storyboard (11 scenes, 17 states)

![storyboard](storyboard.png)

## The six proof frames (1920×1080, actual composition output)

| # | Frame | What it proves |
|---|---|---|
| 1 | [Welcome](frames/00-s01-proof-1-welcome.png) | Programme identity, "From reading music to making music", and the named work. Beethoven m. 1 is engraved from the verified 1802 Cappi transcription. No curves and no paper stack. |
| 2a | [Before and after the insert](frames/02-s02-proof-2a-before-and-after-the-insert.png) | "As written" (mm. 1–2) and "with one inserted bar" (PR-01-L02-E03) at **one scale**. m. 1 shares its x position in both rows; a dashed guide shows m. 2 moved on by one bar, unchanged. The labels Home · m. 1, Explore and Return · m. 2 are centred on the measured bars. |
| 2b | [Listening, inserted bar](frames/03-s03-proof-2b-listening-inserted-bar-beat-1-cs5-cs3.png) | The active-bar frame, with exactly the sounding glyphs lit (C♯5 half note and C♯3 whole note). |
| 3a/3b | [Foundation, inactive](frames/06-s05-proof-3a-foundation-before-listening.png) · [active, pulse 2](frames/07-s05-proof-3b-foundation-listening-at-pulse-2.png) | E01 Model A score. The rail slots are computed from the engraved barlines and the keyboard is a true C3–C6 layout. Pulse 2 lights the note, rail slot and C3 key together. |
| 4 | [A/B, shared clock](frames/08-s06-proof-4-a-b-at-one-scale-shared-clock.png) | Model A and Model B at identical scale, with headings, staves and rails on shared lines. Pulse 3 is lit in both. Model B's order (1, 2·4, 3) is shown on the real keys. |
| 5a/5b | [E02 attack](frames/11-s09-proof-5a-e02-bar-1-pulse-1-c5-c3-attack.png) · [E02 held over attack](frames/12-s09-proof-5b-e02-bar-1-pulse-3-c5-held-g3-attack.png) | Upper and lower voice lanes. At 5b the upper C5 shows "held" (copper outline, soft fill) while G3 attacks (solid fill). These are non-colour cues; the grand staff and keys match. |
| 6 | [Conclusion](frames/15-s11-proof-6-conclusion.png) | The same excerpt returns (Home, one idea, Return), with the line "The music you know can become your starting point." The next film is named by its real title (PR-01-V00A-02 "Make a choice, then find your way home") and is not claimed to be published. |

Also inspected:
- [all 17 states](frames/);
- the longest-cue CC-on frame: [CC on](frames/16-cc-on-longest-planned-cue-83-characters-2-lines-over-s08.png) against [CC off](frames/10-s08-e02-the-upper-voice-joins-the-foundation.png);
- the transition first and last frames for scene 4 ([first](frames/04-s04-the-insert-annotated-transition-first-frame.png), [last](frames/05-s04-our-c-major-study-transition-last-frame.png));
- phone scale: [390 px inline and 844 px full screen](phone/), covering every proof and the CC frame.

## Sources and assets

- **Music:**
  - Engraved from the source-owned manifests at AMF `dd5e236` (= live app `a6876893`), vendored at `lib/piano-rediscovery/source/…`.
  - Beethoven mm. 1–2 are bars 1 and 3 of PR-01-L02-E03, chosen with `bar_pick`. They are the manifest's own ABC, with nothing re-typed. The inserted bar is E03 bar 2 (AMF original).
  - E01 and E02 are the L01 manifest. No protected edition or recording was used, and no notes were invented.
- **Tools:**
  - [film_assets.py](../tools/film_assets.py) gains `manifest_score` (read any vendored lesson manifest) and `pick` (exact chosen bars, in order). The defaults are unchanged. [plan.json](plan.json) lists the six excerpts.
  - Composition: the purchased Viral Explainer Pack workflow (private template, not committed) on HyperFrames 0.9.104. The template's SHA-256 is `9f7e55c5…` and the engraving bundle's is `aa0eb288…`.
  - Stills: `hyperframes snapshot` at one state per second.
- **Fonts (confirmed loaded):**
  - Display face: EB Garamond 400 and 700 (SIL OFL, from the HyperFrames bundle). It is declared explicitly as the Georgia substitute, so the render and the geometry check use the same metrics. There is no true italic, so no italics are used.
  - Labels: system-ui, which is DejaVu Sans on this host (the AMF site's sans stack).
- **Not shown:** the engraving's tempo line ("♩ = 60", the study tempo) is hidden on screen. Notes and bars are untouched.

## Layout contract, as built

- **Stage grid:** 1920×1080 with a 112 px side and 96 px top safe perimeter. Content stays above y 872, and **no element enters the CC band (y 896–1080)**.
- **Measured anchors:**
  - each card is cropped to the measured ink of its engraving;
  - bar labels are centred on measured barlines, with their wrapped height measured;
  - rail slots are equal divisions between the first and last barline;
  - key markers and labels are centred on computed key centres;
  - every block (title column against score, hero stacks) is vertically centred from measured heights.
- **Highlights** are the engraved glyphs whose written time span contains the frame time. The rail and keys use the same clock.

## Targeted visual-check receipt (performed)

- **Geometry report** ([geometry-report.json](geometry-report.json)): all 17 states pass these checks, measured in Chromium with the pinned fonts loaded:
  - 0 text/text collisions;
  - 0 free text over a card it does not belong to;
  - 0 text outside the safe perimeter;
  - 0 elements in the CC band;
  - 0 clipped labels.
- **Type sizes on screen:** 28–128 px, so nothing is below 28 px. Bar labels are 34 px, rail and key labels 30 px, notes 40 px, headings 42–76 px and the title 128 px. Notation follows the engraving at its scale.
- **Fixed during review:**
  - the first seam layout overlapped (rows, labels and a connector through "Return");
  - a 3-line caption collided with the keyboard;
  - the title touched the score card;
  - a credit ran outside the safe area;
  - the simpler-foundation frame was too small.

  All were rebuilt and re-checked.
- **Captions:**
  - There is one caption layer: a selectable CC track (English VTT plus `mov_text`) is planned, with no burned narration text.
  - The CC-on proof uses the longest planned cue (83 characters), wrapped at about 42 characters per line to 2 lines. It sits entirely inside the reserved band and over nothing.
  - **The CC look is a simulation of a player's caption style.** It has not been checked in a real player, because no video exists yet.
- **Phone scale** (downscaled real frames):
  - At 844 px full screen, all labels and the notation are comfortable.
  - At 390 px inline, the title, headings, keys, rail and the Home/Explore/Return labels read, but notation and 30 px labels are small (about 6 px). Full screen is the intended viewing for scores.
  - This was not viewed on a physical phone.
- **Not performed:**
  - no listening (there is no audio);
  - no motion or transition review beyond the first and last stills of scene 4;
  - no real-player CC check;
  - no physical-phone viewing.
- **Owner judgement needed:**
  - the warm academic palette;
  - the E01 cards, whose upper staff is empty because the treble staff of E01 has a whole rest (as written).
