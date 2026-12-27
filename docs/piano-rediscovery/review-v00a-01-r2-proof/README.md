# PR-01-V00A-01 revision 02: corrections and one pacing proof (for owner review)

**Request:** slk-C0CEW04C30V-1798394788.416869 (it supersedes …769.486339).
**Base:** app `94fc1bbb6f3d7153464d50c5a39da61347f54919` (the approved R2 frames). The screenplay and visual lock are AMF `cc06cbb596c66b95021bb9ae223f06c599f2cf0c`.

**Status:** owner review. **Stopped before the full film.** There is:
- no deployment;
- no other film;
- no purchase.

The earlier R2 frames, the `dd6cab6` master MP4 and all prior scripts are unchanged.

**Playable proof (owner-private Drive):** https://drive.google.com/file/d/1Rqx9gzXMpeEV1dZRL1ZCTSuf1f3vae2g/view
- File ID: `1Rqx9gzXMpeEV1dZRL1ZCTSuf1f3vae2g`
- Size: 5,996,911 bytes
- MD5: `452a7535ace321dc1f3970725df7ceba`
- SHA-256: `f3dd82c9…0414c756`

The copy downloaded back from Drive is identical, decodes the full 79.0 s, and only the owner has access.

## Corrections (stills)

The corrected storyboard has 19 states; the dense labels are now larger.

![corrected storyboard](stills/storyboard.png)

1. **Welcome:** names **Beethoven · Moonlight Sonata, first movement · Op. 27 No. 2** next to the real m. 1.
   - Frame: [welcome](stills/frames/00-s01-proof-1-welcome.png).
   - In the proof, the welcome narration and the programme's promise come before the invitation to explore.
2. **Progressive reveals:** bars are written in as they are named, the reference row steps back, and there is one slow push between ideas, never during music. See the [moments sheet](proof/moments-sheet.png).
3. **Fallback fully engraved with both hands:** E02's upper voice (C5, then E5, held) over E01 Model A's repeated low C3, bar for bar from the source manifests (`film_assets.py` `combine`). It is labelled "AMF simplified study · not Beethoven". The rails, keys and score show attack and hold:
   - [C5 + C3 attack](stills/frames/14-s10-fallback-written-out-held-c5-over-the-repeated-low-c-bar-1-pulse-1-a.png);
   - [C5 held, C3 repeats](stills/frames/15-s10-fallback-c5-held-c3-repeats-bar-1-pulse-3.png);
   - [E5 over C3](stills/frames/16-s10-fallback-e5-attack-over-c3-bar-2-pulse-1.png).

   No physical playability claim is made.
4. **Larger dense labels:**
   - bar labels 34→40 px;
   - rail notes 30→34 px;
   - tags and kickers 30→32 px.

   Phone-scale copies are in [phone/](stills/phone/). The [geometry report](stills/geometry-report.json) passes all 19 states.

## The pacing proof: 79.0 s, two clearly separated excerpts

Made with the purchased Viral Explainer Pack engine (word-anchored landings, holds, caption planner, `cues.js`) on HyperFrames 0.9.104, with native score-driven piano (`synth.ts`). See the [transcript](proof/transcript.md) and the [review MP4 with CC](proof/pr-01-v00a-01-r2-proof-review.mp4) (master streams plus CC; SHA-256 `60cc0c5a…7d7582fb`).

| Time (s) | What happens |
|---|---|
| 0.0–1.9 | Silence. Beethoven m. 1 appears with "Beethoven · Moonlight Sonata, first movement". |
| 1.9–18.7 | **Scene 1 welcome** (new Eldrin line):<br>• the kicker lands on "Welcome", the title on "Piano";<br>• the 1802 source note on "written";<br>• the rule on "foundation";<br>• "From reading music to making music" on "make";<br>• one 2.5 % push. |
| 19.6–29.1 | **End of scene 2** (new line). The welcome dissolves to the as-written mm. 1–2.<br>• "leave", "explore", "back" write in Home · m. 1, Explore (AMF bar), Return · m. 2;<br>• on "show", the as-written row steps back and the frame settles (4 % push, ending 1.1 s before the music). |
| 30.1–42.1 | **Listen: PR-01-L02-E03** once (m. 1 → AMF bar → m. 2, 12 s), then a 1.6 s decay. Notes light at their written times and the active bar is framed. No speech, bed or sound effects. |
| 43.7–45.3 | Quiet break: "Proof excerpt 2 · scenes 4–5". |
| 45.5–59.9 | **Lead-in** (the **exact approved V00A-01 clip `s2-n1`**, reused from the cache at no cost): the score, the rail (on "Listen"), the keyboard (on "note"), and the four pulses once (on "expect"). |
| 60.9–76.9 | **Listen: E01 Model A ×4** (one bar, 16 s), then a 1.6 s decay. The round counter changes on each round's first beat. |

## Checks on the actual file (performed)

- **Skill gate `cues.js`:** PASS. 23 landings, max lateness 0.05 s, shortest CC hold 0.65 s ([skill-lag-plan.txt](proof/skill-lag-plan.txt)). Camera moves never overlap music (the build fails otherwise).
- **Audio** ([audio-qa.json](proof/audio-qa.json)):
  - the film audio is the assembled mix (correlation 0.9999, lag 0);
  - speech and music never overlap;
  - −21.8 LUFS, true peak −3.0 dBFS;
  - **E01:** 16/16 attacks within 5 ms (4 rounds), no extras.
  - **E03:** the generic level-jump detector fails here (24/26 plus 4 extras), because it trips on beating in Beethoven's sustained C♯ octave. A treble-band flux check ([audio-qa-e03-flux.json](proof/audio-qa-e03-flux.json)) finds **26/26 written attacks within 14 ms**, plus one spurious detection at 30.597 s (the C♯4 against the bass's 2nd harmonic). This is not confirmed by ear.
- **Picture** ([picture-qa.json](proof/picture-qa.json)): PASS.
  - Every attack changes the picture on time (E03 26/26, E01 16/16).
  - There is 0 px change between attacks.
  - The tool's mid-note probes now scale to the note gap (Beethoven's triplets are 0.333 s apart).
  - Round frames are in [rounds/](proof/rounds/).
- **Captions:**
  - 11 CC cues, at most 2 lines and 41 characters a line, none during piano.
  - The VTT has bracketed piano descriptions.
  - Checked in an **actual player** (Chromium's native `<video>` with the `.vtt` track), CC on and off, at **390 px inline** and **844 px landscape full screen**: [player/](proof/player/).
  - That check found my `line:88%` cue setting lifted 2-line cues into the keyboard-label band. It was removed, and cues now sit in the reserved bottom band.
- **Light Drive copy:** video re-encoded only. The audio and CC packets have identical MD5s to the review file, as do all 2,370 frame timestamps and the 79.0 s duration. SSIM is 0.9994 mean (0.9985 at worst), and picture QA PASS on the light copy itself.
- **Narration** ([narration-record.json](proof/narration-record.json)):
  - 2 new Eldrin lines (scene 1, and the last two sentences of scene 2, verbatim), **169 credits** (about 1,925 of the 2,000 budget);
  - 1 exact approved clip reused for 0 credits;
  - no auditions and no new voices.

## Limitations and owner decisions (not claimed)

- **Listening:** not performed. Eldrin's warmth, naturalness and the piano sound are unverified by ear.
  - **Measured pace:** 153 wpm (welcome), 164 wpm (scene 2) and 133 wpm (reused line), against the script's 112–120 wpm budget. This is Eldrin's natural rate, not compression.
- **Phone inline (390 px):** titles, score, captions and Home/Explore/Return read. Rail numbers and key names are about 6.5–8 px. Full screen at 844 px is comfortable. This was not viewed on a physical phone, and the Drive player's own CC was not checked (the connector cannot add a Drive caption track).
- **Runtime:** 79 s, slightly above the 45–75 s guide. Music and decays were not shortened.
- **Proof scope:** the lead-in uses the approved V00A-01 wording, not the revised scene 4 text. The full film will use the revised scene 4.
- **Owner judgement:**
  - whether the motion cadence and the 2.5–4 % pushes suit the house style (the pack's ad-pacing gate is not the acceptance bar);
  - E01's empty treble staff (it is written that way).

## Provisional production standard

AMF branch `docs/piano-rediscovery-video-standard-provisional`, `04-curriculum/piano-rediscovery/track-01/video/PRODUCTION-STANDARD.md` (v0.1 PROVISIONAL). It is finalized only after the owner approves this proof.

## Tool changes on this branch

- `narrate.py quota` (credits used/limit, no synthesis, no key output).
- `film_assets.py` `combine` (voices bar for bar from source scores; meter, key and tempo must agree).
- `film_picture_qa.py` gap-scaled mid-note probes. Quarter-note results are unchanged.
- The private compositions (`r2-proof.tpl`, `r2c-frames.tpl`) stay in the vendor inbox and are not committed.
