# PR-01-V00A-01 revision 02 "The music you know, the music you can make": full review film

**Request:** slk-C0CEW04C30V-1798398229.262549.
**Screenplay:** AMF `cc06cbb` (R2 visual lock). **Prep:** app `a87d90e` (this branch). **Approved reference:** the R2 pacing proof, app `117dfab`.
**Standard:** v1.1 (AMF `8f4fe42`).

**Status:** review film complete, **for owner review**. **Not done:** no deployment. **Unchanged:** the proof, the `dd6cab6` original and all earlier scripts.

**Watch (owner-private Drive):** https://drive.google.com/file/d/18ZFoETxPYmfI8IKi0SEww2tIMkF_OUmU/view
- File ID: `18ZFoETxPYmfI8IKi0SEww2tIMkF_OUmU`
- Size: 7,029,818 bytes
- MD5: `68054eca8f46f1bb5d4b5b352e405266`
- SHA-256: `349cd6850d9c9ef11b59e974e992625f6a9caf87221b3dab21027fbc7e5b94a8`

The copy downloaded back from Drive is identical, decodes the full 219.6 s, and only the owner has access.

**Review master with CC:** [pr-01-v00a-01-r2-film-review.mp4](pr-01-v00a-01-r2-film-review.mp4) (SHA-256 `0e1ed96edf35211a38767c1d0d20138f48a9876d3ae1402ca30189a0dc8561aa`). It is 1920×1080 at 30 fps, **3:40**, with a selectable English CC track.

**Transcript and cue table:** [transcript-and-cues.md](transcript-and-cues.md); captions: [VTT](pr-01-v00a-01-r2-film.en.vtt); moments sheet: [moments-sheet.png](moments-sheet.png).

## Production

- **Narration:** Eldrin, 8 passages verbatim from the R2 screenplay ([narration-record.json](narration-record.json)).
  - Scene 1 and the end of scene 2 are the **exact approved proof clips** (same SHA-256 as `117dfab`), reused at no charge.
  - 6 new passages (the start of scene 2, and scenes 4, 6, 8, 10 and 11): **682 credits**. There is no project cap.
- **Music (piano only, score-driven):**

  | Scene | Example | Length | Source |
  |---|---|---|---|
  | 3 | E03 (Beethoven m. 1 → AMF bar → m. 2) | 12 s | Cappi 1802 + AMF |
  | 5 | E01 Model A ×4 | 16 s | AMF |
  | 7 | E01 Model B ×4 | 16 s | AMF |
  | 9 | E02 ×2 | 16 s | AMF |

  Each is followed by a 1.6 s decay, with no speech, bed or sound effects.
- **Picture:** scenes 1–3 keep the owner-approved proof's grammar exactly. Scenes 4–11 use the approved R2 frame forms:
  - **Scene 2 (opening):** atmosphere, two hands and the moving bass, each shown on the real mm. 1–2.
  - **Scene 4:** the seam annotated: Beethoven's outer bars, then "our own" middle bar.
  - **Scene 6:** A/B at one scale with one clock.
  - **Scene 8:** E02, anchor first, then the upper choice.
  - **Scene 10:** C5 "settled" and E5 "colour", then the fallback fully engraved with both hands (an AMF simplified study, not Beethoven).
  - **Scene 11:** the same excerpt returns, then the next film's title.

  There are 71 word-anchored reveals in total.

## Technical checks on the actual file (automated)

| Check | Result |
|---|---|
| `cues.js` gate ([skill-lag-plan.txt](skill-lag-plan.txt)) | PASS. 71 landings, max lateness 0.05 s. |
| No motion during music (build guard) | PASS. |
| Picture QA ([picture-qa.json](picture-qa.json)) | PASS. Every attack is visible on time (E03 26, E01 16 + 16, E02 16), with at most 1 px change between attacks. Round frames are in [rounds/](rounds/). |
| Geometry sweep ([geometry-sweep.json](geometry-sweep.json)) | 0 problems in 439 samples. A kicker/round-counter collision was found and fixed before render. |
| Audio ([audio-qa.json](audio-qa.json)) | The mix is the assembly (correlation 0.9999, lag 0). No speech or music overlap. −21.4 LUFS, −2.7 dBTP. E01 A, E01 B and E02 each 16/16 attacks within 5 ms with no extras, so the 4 / 4 / 2 rounds are confirmed. |
| Stem identity ([stem-identity.json](stem-identity.json)) | Every window equals an isolated render of its score: correlation 0.99997–0.99999, offset ≤ 0.31 ms. |
| E03 detector exception | The generic detector fails E03 (sustained C♯ octave beating). The treble-band check ([audio-qa-treble.json](audio-qa-treble.json)) and the stem identity show all 26 written attacks and no extra notes. |
| Real-player CC ([player/](player/)) | Chromium's native `<video>` with VTT, CC on and off, at 390 px inline and 844 px landscape. Cues sit in the bottom band, 2 lines of 42 characters or fewer. |
| Drive copy ([light-copy-identity.txt](light-copy-identity.txt)) | Video-only re-encode. Audio and CC packets are bit-identical, timestamps and duration are identical. SSIM 0.995 mean (0.979 at worst), picture QA PASS. 7.0 MB. |
| Private learner data | None. |

## Human checks (left for the owner)

- **Listening:** Eldrin's warmth and pace in the new passages, the piano sound, and the flow from scene to scene.
- **A physical phone.** The small rail and key labels at 390 px inline are a known limitation.
- **Drive player captions.**
