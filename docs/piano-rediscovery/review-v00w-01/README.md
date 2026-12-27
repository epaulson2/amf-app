# PR-01-V00W-01 "Welcome to Piano Rediscovery": review film

**Requests:**
- slk-C0CEW04C30V-1798397394.563939 (commission and prep);
- slk-C0CEW04C30V-1798398229.262549 (no project credit cap; produce the film).

**Commission:** AMF `68147827ff2aa394eed12db43a2364fe1e39d377`. **Standard:** v1.1 (AMF `8f4fe42`), with the approved reference at app `117dfab`.

**Status:** review film complete, **for owner review**. **Not done:** no deployment and no site change. **Unchanged:** the V00A-01 proof (`117dfab`).

**Watch (owner-private Drive):** https://drive.google.com/file/d/1O_ghg_LpE4KzicYF43kSEm_18sXgqf2V/view
- File ID: `1O_ghg_LpE4KzicYF43kSEm_18sXgqf2V`
- Size: 7,105,762 bytes
- MD5: `649e0d46bc4d9d4030eb47440ac46047`
- SHA-256: `d7ae42b0b72fbc80bc54f4307aa198ca46b33f81cc1fceee264d3c99d1b0b261` ([light-copy-identity.txt](film/light-copy-identity.txt))

The copy downloaded back from Drive is identical, decodes the full 237.4 s, and only the owner has access.

**Review master with CC:** [pr-01-v00w-01-review.mp4](film/pr-01-v00w-01-review.mp4) (SHA-256 `21ab04cd7878b5e1339ddad5b1b5447c955c2bc214593c5f09189b8e7f02d9f9`). It is 1920×1080 at 30 fps, **3:57**, with a selectable English CC track (off by default).

**Transcript and cue table:** [transcript-and-cues.md](film/transcript-and-cues.md); captions: [VTT](film/pr-01-v00w-01.en.vtt); moments sheet: [moments-sheet.png](film/moments-sheet.png).

## Production

- **Narration:** Eldrin (`eleven_multilingual_v2`) through the existing integration.
  - 8 passages, verbatim, 165.9 s, **1,025 credits** ([narration-record.json](film/narration-record.json)).
  - The quota was checked before synthesis against the account's actual allowance. There is no project cap (standard v1.1).
- **Music (piano only, score-driven):**
  - S02: E03 bars 1 and 3 (Beethoven mm. 1–2 as written, Cappi 1802), 8 s.
  - S04: E03 m. 1 → AMF bar → m. 2, 12 s.
  - S07: E02 ×2, 16 s.
  - S09: L05-E05 (F/C → D minor → F/C), 12 s.
  - Each is followed by a 1.7 s decay, with no speech, bed or sound effects.
  - L05-E05 is vendored verbatim from AMF `dd5e236`.
- **Picture:** approved v1.0 grammar on the purchased pack engine and HyperFrames 0.9.104.
  - 82 word-anchored reveals, one per cue in the commission's register.
  - Restrained pushes (≤ 3 %), only during narration.
  - Engraving-led edition: H01–H03 imagery has no authorized source (see "Prep" below). No photographs.

## Technical checks on the actual file (automated)

| Check | Result |
|---|---|
| `cues.js` gate ([skill-lag-plan.txt](film/skill-lag-plan.txt)) | PASS. 82 landings, max lateness 0.05 s. One CC cue ("…at the piano") holds 0.44 s under the pack's voice-runs-on floor: Eldrin says 99 characters with no pause over 0.46 s. |
| **No motion during music** (new build guard) | PASS. The first render failed `film_picture_qa` because S02's labels finished fading in as the first notes sounded. That was fixed, the guard was added, and the film was re-rendered. |
| Picture QA ([picture-qa.json](film/picture-qa.json)) | PASS. Every attack changes the picture on time (E03 24 and 26, E02 16, E05 6), with 0 px change between attacks. Round frames are in [rounds/](film/rounds/). |
| Geometry sweep ([geometry-sweep.json](film/geometry-sweep.json)) | 0 problems in 474 samples: no text collisions, the safe perimeter is held (with a 48 px edge margin during pushes), and nothing is in the CC band. |
| Audio ([audio-qa.json](film/audio-qa.json)) | The mix is the assembly (correlation 0.9999, lag 0). No speech or music overlap. −21.2 LUFS, −2.4 dBTP. E02 16/16 attacks within 5 ms. |
| **Stem identity** ([stem-identity.json](film/stem-identity.json)) | Each listening window equals an isolated render of its source score: correlation 0.99998–0.99999, offset ≤ 0.31 ms. So every window holds exactly the written notes and nothing else. |
| Onset-detector exceptions (reported, explained) | The generic level-jump detector "fails" E03 (beating in Beethoven's sustained C♯ octave) and E05 (sustained triads). The treble-band check ([audio-qa-treble.json](film/audio-qa-treble.json)) finds **every written attack within 14 ms** in all 4 windows. Its extra detections fall during held notes and chords, and the stem identity above shows no extra notes exist. |
| Real-player CC ([player/](film/player/)) | Chromium's native `<video>` with the VTT track, CC on and off, at 390 px inline and 844 px landscape. Cues sit in the bottom band below the content, 2 lines of 42 characters or fewer. Piano descriptions appear only during listening. |
| Drive copy | Video-only re-encode. The audio and CC packets have identical MD5s, and all frame timestamps and the duration are identical. SSIM 0.993 mean (0.974 at worst), picture QA PASS on the copy. It is 7.1 MB (above the ~6 MB guide, because the bit-exact audio alone is about 5.1 MB over 3:57); the connector accepted it. |
| Private learner data | None: no names, no images of people, no learner details. |

## Human checks (not performed by the production tooling; left for the owner)

- **Listening:** Eldrin's warmth and pace, the piano sound, and the overall flow.
- **Viewing on a physical phone.** At 390 px inline the rail and key labels are small; full screen is comfortable.
- **Drive's own player captions** (the connector cannot attach a Drive caption track; CC is embedded in the MP4).

## Prep (unchanged from `990adae`)

- **Sources:** L05-E05 was verified and vendored.
- **Imagery:** H01–H03 have no rights-cleared or authorized source, so none was used.
- **Dry-run preflight:** see [preflight/](preflight/).
- The earlier budget section is **superseded**: there is no project credit cap (owner directive; standard v1.1).
