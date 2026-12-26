# Piano Rediscovery Track 01 — PR-P01 preflight (site, notation, audio, print, video)

**Request:** slk-C0CEW04C30V-1798317428.079119. Approves PR-01-L01 first-lesson development. This increment is **preflight only**: no lesson authoring, no deployment and no permission or configuration changes.
**Plan read:** the private AMF master learning track plan v1.5 and the first-edition passage map at AMF `a9675518e56dd0aa9c810f46808f1a64ef6a06df` (`04-curriculum/piano-rediscovery/`). They are read in place and **not** vendored here. Private learner details stay in AMF and are not repeated in this public app repository.
**Date:** 2026-12-26.

## 1. Live state and candidate lineage

| Item | Value |
|---|---|
| Live SHA | `048386fa95bf25f8334805541cca5f136c4482a0` (Thirds-Chain R2). `amf-site.service` is active with `NRestarts=0`, started 2026-12-26 12:11:41 EST. |
| Rollback target | `7fdac8101338b9eb549b1bb4fef75607a2537fa5`. The release directory is retained. |
| Candidate base | `1be18f9a1acc6f347c8d63aae507b4a8eddcbf7f`, the R2 live receipt. It is docs-only on top of live. |
| Ancestors confirmed | `048386f` (Thirds-Chain R2), `7fdac81` (R1) and `f5403f1` (CGTS-01H). Thirds-Chain and CGTS are therefore both preserved. |
| Branch | `feat/piano-rediscovery-p01-preflight` (this commit) |

App `main` is stale: 72 commits behind this lineage, plus 1 commit of its own. It is **not** merged, and neither is any research branch.

## 2. Existing site capabilities (inspected)

| Capability | What exists | Fit for PR-01-L01 |
|---|---|---|
| Native curriculum and paired Learn/Practice | CGTS (`/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01/{learn,practice}/lesson-NN`, plus `read-all` and `reference`) is driven by one registry (`lib/cgts/registry.ts`). It uses vendored, hash-checked AMF source (`lib/cgts/source/learning-NN.md` and `.meta.json`, `PROVENANCE.json`) and shared components (`components/cgts/*`, `cgts.css`). Thirds-Chain shows the same pattern for a stand-alone reference. | **Reuse.** Mirror the AMF path as `/curriculum/piano-rediscovery/…`, with Learn and Practice for each lesson, vendored hash-pinned canonical source, the CGTS shell and stylesheet, and unit and browser suites. |
| Staff notation | `abcjs` 6.6.3 (MIT) is already a dependency, used by `components/LeadSheet.tsx` and `/curriculum/semester-1/songs`. **No** LilyPond, MuseScore, Verovio or MusicXML tooling is installed, and there is no score engraving in CGTS: its notation figures are pre-made SVGs. | **Reuse abcjs.** Its spike result is in §4. ABC text becomes the canonical score source, from which the engraving, the highlight timings and the audio note list are all derived. |
| Playback | `lib/cgts/synth.ts` is a deterministic Web Audio synth with an offline render used as test evidence, and `components/cgts/Listen.tsx` is an accessible listening station that works without JavaScript and has no auto-play. `tone` is in `package.json` but is unused in `app`, `components` and `lib`. abcjs's own synth fetches soundfonts from `paulrosen.github.io` at runtime. | **Reuse the CGTS synth pattern**, fed from the abcjs note list. **Do not** use abcjs's CDN soundfont, since that would add an external runtime request. A sampled piano would be a separately approved, vendored and licensed asset (open decision 3). |
| Print / PDF | Print CSS, `read-all` print pages, and Playwright `page.pdf()` evidence (CGTS and Thirds-Chain). | **Reuse.** Use a dedicated workbook-proof route with US Letter `@page` rules and mirrored `:left`/`:right` inside binding margins. |
| Video | **Nothing in the app.** The host has `ffmpeg` 6.1.1, `ffprobe`, `sox` and Playwright Chromium. There is **no** TTS engine, LilyPond, MuseScore or FluidSynth. | Build video **offline from the same score** with Playwright frames, ffmpeg muxing and WebVTT. Nothing new is added to the runtime site. |
| QA harness | Node `--test` unit tests, Python Playwright browser suites, the CGTS inventory, walkthrough and browser regressions, and the established staged local production build. | **Reuse.** |

## 3. Ryan Collins Viral Explainer Pack — **BLOCKED (unavailable in this environment)**

- **Drive records confirmed (metadata only):**
  - Folder `1Nxh-xxVXthzZcGB1XkWHsSxbR2O3dGml` contains exactly `Viral-Explainer-Pack.zip` (`1k_ql1PouCSKQCdeci-hbqINP4v0fUM_H`, 42,109,730 bytes, modified 2026-12-24) and `Bonus-Looks-Pack.zip` (`1RZypXlQOO82PzFudGqWkqBgPwlpoyFyW`, 20,762,859 bytes).
  - Both are owned by the account owner. The connector reports `canEdit: false`.
- **Precise blocker:**
  - The authorized connected copy cannot be retrieved. The Google Drive connector refuses the download because the file "is over Google's 10 MB limit for downloads through this connector".
  - A filesystem-wide search found **no local copy** of either archive.
  - No package inventory, license text or skill manifest exists in the AMF repository (pinned commit, research branch or `main`). The QCR repository mentions "viral explainer" only as a content category in the QCR doctrine and audit extracts. That is not this package.
- **Not attempted, deliberately:** the read-only service-account route (rclone with `qcr-assets-reader`). It needs a credential that this request does not authorize. There was also no browser or other bypass, and nothing was written to QCR.
- **Therefore unverified:** the license and permitted use (AMF, public distribution), the contents, dependencies, executable or skill instructions, security boundaries, input format, the ability to synchronise authored scores, and whether its look suits calm adult piano teaching. No assets were copied or executed.
- **Owner step to unblock (optional):** place the archive in a local folder of the owner's choosing and send its path. It will then be inspected as untrusted data: hash, listing, licence, a static review of any instructions or scripts, and no execution. Inspecting the 20 MB Bonus Looks archive is not needed for the pilot.

## 4. Qualified alternative: code-driven, score-synchronous explainer (spike passed)

This uses only existing tooling. One ABC source drives the engraving, the per-note highlight, the audio and the captions. The fixture is a neutral 2-bar C-major grand-staff test. It is **not lesson material**, and the PR-01-L01 musical content waits for the canonical manifest.

| Check | Result ([sync-report.json](preflight/sync-report.json)) |
|---|---|
| Engraving | Grand staff (2 staves), 11 notes and 3 rests rendered by abcjs 6.6.3 in headless Chromium. 0 page errors and **0 non-local requests**. |
| Single source | The abcjs `setTiming` events (SVG elements and milliseconds) and `setUpAudio` note list (MIDI pitch, onset, duration) come from the same parse. The pitches are correct (C3 = 48; C5/E5/G5 = 72/76/79). |
| Audio | A deterministic piano-like additive tone rendered from that note list, giving a 44.1 kHz WAV. All **8/8** onsets were detected in the audio. |
| Sync | The highlight is on at **every** note onset. The maximum visual lag is **33 ms**, which is under one 25 fps frame, and is just frame quantisation. 30 or 50 fps would reduce it. |
| Video | H.264 1280×720, AAC audio, an embedded English `mov_text` caption track and a separate WebVTT. Length 7.8 s. Frame checked: [check-3.4s.png](preflight/check-3.4s.png). It looks calm: warm paper background, serif type, a single copper highlight and no motion graphics. |
| Print | Playwright PDF, US Letter (MediaBox `0 0 612 792`), vector notation, and a 1 in binding margin set with `@page`. |

**Spike limitations to resolve in PR-P02:**
- The highlight currently stays on for one beat, so a half note is lit only for its first beat. Use per-note durations instead.
- Mirrored `:left`/`:right` inside margins and an actual-size proof on a music stand are not yet checked.
- The synthesized tone must be labelled "synthesized demonstration, not a piano recording", as CGTS does.
- **Narration:** there is no local TTS. The options are owner- or teacher-recorded voice (preferred) or captioned silent narration with piano audio. No new paid provider is used.

The scripts are reproducible: [score.html, probe.py and render.py](preflight/spike/). Outputs: [fixture.mp4](preflight/fixture.mp4), [print-proof.pdf](preflight/print-proof.pdf) and [captions.vtt](preflight/captions.vtt).

## 5. Recommended minimal stack for PR-P02 (PR-01-L01)

1. **Canonical source.** Vendor the owner's lesson and source manifest from AMF byte-for-byte, with blob and SHA-256 provenance as CGTS and Thirds-Chain do. Each exercise has an ABC score with a stable ID (`PR-01-L01-E01` …) and version. A build-time test fails on any drift between the manifest, ABC, audio, video cues and workbook.
2. **Web.** A native route `/curriculum/piano-rediscovery/track-01/sprint-01/{learn,practice}/lesson-01`, reusing the CGTS shell and components:
   - an abcjs grand-staff component, server-safe and showing the score text or a fallback without JavaScript;
   - a listening station built on the existing synth (no auto-play, keyboard controls, beat/position readout, highlight synchronized with the score);
   - clear **Home (as written) / Explore (guided choice) / Return to Home** labelling.
3. **Workbook proof.** A print-only route rendered to a US Letter PDF by Playwright, with mirrored inside margins (0.75–1 in), no page turn mid-exercise and blank choice staves. The actual-size proof is checked by people.
4. **Video.** An offline renderer (the spike, hardened) produces a 16:9 MP4 and a WebVTT file from the same ABC and a cue script. The narration is recorded; it is not synthesized. The video is published as a static file with captions and a transcript, and the lesson text remains complete without it.
5. **QA.** Unit tests (manifest ↔ ABC ↔ notes), a browser suite (routes, widths, no-JS, print, keyboard, accessibility), the automated A/V sync report, CGTS and Thirds-Chain regressions, and real-keyboard verification by the owner before publication.

No new runtime dependency and no new external request. The only external material is the 1802 Cappi first edition (public domain), and only for later repertoire lessons; L01 is entirely original.

## 6. Open decisions for the owner

1. The canonical lesson and source manifest commit, which is awaited before any authoring.
2. The Explainer Pack: provide a local copy for inspection, or accept the qualified code-driven alternative (recommended for the pilot either way).
3. Audio timbre: the synthesized tone (default, no new asset), or a vendored, licence-verified sampled piano (a separate approval).
4. Narration voice: recorded by the owner or teacher, or captions only.
5. The public route and title. Proposed: `/curriculum/piano-rediscovery`, titled "Piano Rediscovery: From Reading Music to Making Music".

## Boundaries kept

- Read-only on production; no deploy.
- No change to settings, permissions or configuration, and no QCR writes.
- No credentials were used, and no package assets were exposed or executed.
- No protected music or recordings.
- No learner-identifying information in this repository.
