# PR-01-V00A-01 — "The music you know, the music you can make": production receipt

**Request:** slk-C0CEW04C30V-1798389743.995499.
**Status:** produced for owner review. **Not deployed**, and no change to the public track (no route, page or `public/` file was touched). Nothing else is produced (other films, new curriculum) until the owner has reviewed this one.

**Review link (private artifact):** https://claude.ai/artifact/NK1kF7mvGTPnMySTQeUZdJ. It holds the film with its CC track, the measured listening windows, the checks and the transcript.

## Sources (pinned)

- **Commission:** AMF `4f7eef60665f470fa6bc1ad9f22d8cc22bf18508`:
  - `track-01/video/PROGRAM-INTRODUCTION-SCRIPT.md`, PR-01-V00A-01 only;
  - `ORIENTATION-ART-DIRECTION.md` §§1–3 and the A-01 shot rows.
- **Music:** Lesson 1 E01 and E02, reconciled with the corrected source `dd5e236e57358faf01b8e1a382e5e255d2542d7f` and the live app `a6876893a694008ebffa799c0d56a6c457c9d2de`.
  - Both use the same L01 manifest, byte-identical; the app's tests check this.
  - Only original AMF studies are used: no Beethoven, no protected material.
- **Narration script:** [v00a-01-script.json](../../lib/piano-rediscovery/narration/v00a-01-script.json). These are the six VOICE blocks, verbatim. The captions, the CC track and the synthesized words are checked word for word against it.

## Production (workflow as qualified in PR-P02V)

### Voice

- **Narrator:** Eldrin (`6WwXjDDEMyNmFG95zycZ`) on `eleven_multilingual_v2`, stability 0.55, similarity 0.75.
- **Route:** the existing authorized QCR ElevenLabs integration (QCR Route A adapter, loaded read-only through `narrate.py`). It uses the AMF key file, AMF cache and AMF voice map.
- **Eligibility:** re-checked before synthesis (no spend).
- **Lines:** 6, totalling 121.44 s, for **759 credits**. The record (request ids, SHA-256) is in [narration-record.json](evidence-v00a-01/narration-record.json).
- **Not done:** no other voice was used, auditioned or added, and nothing was purchased.

### Assembly

- [film_assets.py](tools/film_assets.py) now supports exact bar slices of the canonical ABC, back-to-back repeat rounds and per-plan spacing. The defaults are unchanged.
- It ran in an AMF-owned venv (`~/amf-work/vendor-inbox/amf-film-venv`: Playwright 1.63 and numpy, using the cached Chromium). No QCR Python environment was used for assembly.
- Plan: [plan.json](evidence-v00a-01/plan.json). Timeline: [timeline.json](evidence-v00a-01/timeline.json).
- **Listening windows** (no narration, no bed, no sound effects):
  - E01 Model A, 1 bar × 4 (16 s);
  - E01 Model B, 1 bar × 4 (16 s);
  - E02, both bars × 2 (16 s).
  - Each window is followed by a 1.5 s tail.

### Film

- **Method:** the purchased Viral Explainer Pack 0.4 (Cream Steps adaptation). The private composition `living-score.tpl` applies the Living Score art direction while keeping the skill's contract:
  - word-anchored landings;
  - the caption planner and holds;
  - the `__report` read by `cues.js`;
  - the HyperFrames 0.9.104 render.
- **Adaptations** are listed in [skill-execution-record.json](evidence-v00a-01/skill-execution-record.json):
  - AMF/CGTS type and colour tokens;
  - captions in a reserved bottom band (y 930–1080), each phrase shown whole;
  - no blobs, idle drift, camera motion or sound effects;
  - score, pulse rail and keyboard driven only by the canonical engraving and its written note times.
- **Nothing proprietary is committed.**

### Shots

| Shot | What is on screen |
|---|---|
| 1 | Paper sheets, an ink phrase line drawing on "opening" and "going", the gap "room for one idea", and the title |
| 2–3 | Hero: E01 Model A (score, aligned pulse rail, keyboard C3–C6) with four rounds |
| 4 | Model A and Model B compared (same rail); B's path on the keys; "same time · different notes" |
| 5 | Model B hero with four rounds |
| 6 | E02: the foundation lane, then the choice lane; left-hand and right-hand notes light on "left" and "right" |
| 7 | E02 hero with two rounds |
| 8 | Voice lanes: the held C5 over continuing attacks; "you heard C5 / E5"; the fallback card (E01 Model A, original AMF model) |
| 9 | Read · Choose · Listen; the next-film card; the AI-voice and synthesized-piano provenance line |

## Final media

| File | Facts | SHA-256 |
|---|---|---|
| HyperFrames master (private) | 187.1 s, H.264 1920×1080, 30 fps, AAC | `a3062285799197fdfe4d9f857ccfb3115772a03a9364cdb33800e79bdd5467ad` |
| [pr-01-v00a-01-review.mp4](evidence-v00a-01/pr-01-v00a-01-review.mp4) | the master's streams copied, plus an English `mov_text` CC track (off by default) and faststart; 8.9 MB | `c48c370f5ba0fe672c2fbc4ab4e63d48a2d949b444133ec828e93a5103384584` |
| [pr-01-v00a-01.en.vtt](evidence-v00a-01/pr-01-v00a-01.en.vtt) | 22 speech cues and 3 piano descriptions | `98d1c1cc93f204f2b9c3502ca888c67f0f8dd211ede73822302d8c9aa2016d34` |
| [transcript](evidence-v00a-01/pr-01-v00a-01-transcript.md) | speech verbatim, with the piano windows described | — |

**Actual runtime: 3:07** (target 3:59). Eldrin's natural delivery is about 150 wpm against the script's 112 wpm budget. Listening windows were not shortened, and no padding was added to reach the target.

## Checks on the rendered file (performed)

- **Skill gate `cues.js`:** PASS. Max lateness 0.05 s (limit 0.12), with no hold failures ([skill-lag-plan.txt](evidence-v00a-01/skill-lag-plan.txt)).
- **`hyperframes check`:** passed. It reports 0 errors and 64/64 text contrast checks at WCAG AA ([hyperframes-check.json](evidence-v00a-01/hyperframes-check.json)). The remaining warnings are notation glyphs and the rail's beat numbers below the 28 px type floor.
- **Audio** ([audio-qa.json](evidence-v00a-01/audio-qa.json), [film_audio_qa.py](tools/film_audio_qa.py)):
  - the film's audio is the assembled mix (correlation 0.9999, lag 0);
  - speech and music never overlap;
  - 48/48 piano attacks are found within 10 ms of their written times, with no extra attacks, so the 4 / 4 / 2 rounds are as scripted;
  - each tail decays to silence before speech;
  - level is −21.5 LUFS integrated, true peak −2.8 dBFS.
- **Picture** ([picture-qa.json](evidence-v00a-01/picture-qa.json), [film_picture_qa.py](tools/film_picture_qa.py)):
  - the content area changes exactly at every one of the 48 attacks;
  - there is no change mid-note during listening (max 3 px), so there is no drift;
  - round-start frames for all 10 rounds are in [rounds/](evidence-v00a-01/rounds/).
- **Captions:** the on-screen blocks equal the narration, and the narration equals the pinned script, word for word. No caption shows during a piano window.
- **Inspected frames:** [frames/](evidence-v00a-01/frames/), including a contact sheet and phone-scale frames at 390 and 844 px.

## Limitations and open checks (not claimed)

- **Pack motion gate:** `motion.py --calm` **FAILS** ([motion-check.txt](evidence-v00a-01/motion-check.txt)): narration scenes hold still for up to 23 s. This is the look's ad-pacing gate. The commission asks for quiet holds and no decorative animation, so changes are tied to the words that name them; they are small and fall below that gate's action threshold. **Owner judgement needed.**
- **Listening:** human listening (narration naturalness, piano sound, pacing) was **not performed**. Audio was measured, not heard.
- **Real phones:** not viewed on a real phone. Captions are small in a 390 px inline player and comfortable full screen.
- **Physical playability:** no physical keyboard or playability claims are made. The fallback is labelled as an original AMF model only.
- **Fonts:** the host has no Georgia, so titles render in DejaVu Serif and labels in DejaVu Sans (the same fallbacks the site shows on this host).
