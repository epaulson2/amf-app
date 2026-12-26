# PR-P02V — film quality upgrade: status receipt (blocked on two owner inputs; preproduction done)

**Request:** slk-C0CEW04C30V-1798325187.244749. **Spec:** AMF `56edb8100a03b57489216499597d739ec64421d8`, `video-quality-upgrade.md`.
**App base:** `0db6d9bc5db0c85529f5ee0b9a6c7fba1f4afe24` (independently reviewed). **Not deployed;** live remains `048386f`.

The rough proof film stays in place as technical evidence only. It is **not** the final film, and it was not re-published or re-labelled.

## Blockers (precise) and the smallest owner action

### 1. Purchased Ryan Collins archives cannot be retrieved in this session

| Route | Result |
|---|---|
| Google Drive connector (this session's authorized Drive access) | Metadata is visible: `Viral-Explainer-Pack.zip` (`1k_ql1PouCSKQCdeci-hbqINP4v0fUM_H`, 42,109,730 bytes) and `Bonus-Looks-Pack.zip` (`1RZypXlQOO82PzFudGqWkqBgPwlpoyFyW`, 20,762,859 bytes) in folder `1Nxh-xxVXthzZcGB1XkWHsSxbR2O3dGml`.<br>**Download refused:** "This file is over Google's 10 MB limit for downloads through this connector." The connector has no raw-file streaming option. |
| Drive search for unpacked copies ("Cream Steps", "Whiteboard Scribe", "Viral Explainer") | Only the two zips exist; there are no unpacked skill files. |
| Local cache | None on this host (filesystem-wide search in PR-P01). |
| rclone | No remote is configured for this user. The service-account file route is not used: it is a credential that this session is instructed not to read. |

**Owner action:** save the two zips (unchanged, as downloaded from Drive) to `~/amf-work/vendor-inbox/ryan-collins/` (outside any git repo) and reply with the path. I will then:
- verify the SHA-256s and sizes against the Drive sizes above;
- list and statically review the contents (licence, version, skill docs, dependencies, any executable instructions), without running anything unreviewed;
- use Cream Steps #25 and/or Whiteboard Scribe #20 only as licensed;
- keep every proprietary file out of the public repo.

### 2. ElevenLabs credential is not available to this session

- The existing integration is the QCR Route A adapter (`apps/api/src/animation/elevenlabs_adapter.py`). It reads `ELEVENLABS_API_KEY` from the process environment only.
- **The variable is not set in this session** (`narrate.py check` → `ELEVENLABS_API_KEY present: False`).
- A search for where the key is stored was **refused by the session's permission classifier (Unauthorized Access)**. I did not retry it or work around it, and no credential was read or printed.

**Owner action (key never enters the conversation):** run this in the Claude Code prompt, replacing `<your existing env file>` with wherever the QCR key already lives:

```
! set -a; . <your existing env file>; set +a; ~/queen-city-redline/apps/api/.venv/bin/python -I ~/amf-work/amf-piano/docs/piano-rediscovery/tools/narrate.py check && ~/queen-city-redline/apps/api/.venv/bin/python -I ~/amf-work/amf-piano/docs/piano-rediscovery/tools/narrate.py audition
```

Alternatively, restart this Claude Code session with `ELEVENLABS_API_KEY` already in its environment.

**Expected spend:** 3 audition clips of the spec's comparison sentence, about 210 credits (3 × 157 characters, pre-flight estimate; the response header is authoritative). The full lesson narration after a voice is chosen is 11 lines, 1,595 characters, about 700 credits.

## Done (unblocked preproduction; no flite, no claim of skill use)

- **Narration tool:** [narrate.py](tools/narrate.py). It loads the QCR Route A adapter **read-only and unmodified**, with:
  - `QCR_NARRATION_CACHE` set to an AMF-only cache (`~/.cache/amf/narration/piano-rediscovery`, 0700);
  - `QCR_PROVIDER_VOICES` set to AMF's own map ([voices.json](../../lib/piano-rediscovery/narration/voices.json)), so the Torque/Quinn mapping and the QCR cache are untouched.

  It was verified offline: the cache is isolated and the map resolves Eldrin.
  - `check`: confirms the key is present (boolean only) and checks each candidate's account eligibility through `GET /v1/voices/{id}`.
  - `audition`: synthesizes the spec's exact sentence with each eligible voice via `with-timestamps`, records model, settings, credits, request id and SHA-256, and writes MP3s to `docs/piano-rediscovery/evidence-p02v/auditions/`.
  - `lesson --voice X`: synthesizes the 11 lines with alignment.
  - No voice is added, cloned or changed; ineligible voices are reported, not substituted.
- **Candidates pinned for audition:**
  - Eldrin — Crisp British Baritone, `6WwXjDDEMyNmFG95zycZ` (Infinity, the priority candidate);
  - The Encouraging British Instructor, `y7jXK18JWYxOg3VGWWms` (female);
  - The Encouraging Professor, `qoPBgWlgf9gsRT5IE7m7`.

  All use `eleven_v4` (the adapter default) with stability 0.55, similarity 0.75, style 0.1, speaker boost on and speed 0.94. These are provisional settings, to be pinned after listening.
- **Narration script:** [script.json](../../lib/piano-rediscovery/narration/script.json), the 11 contract lines verbatim, with ids `s1-n1` … `s7-n1`.
- **Storyboard and timing sheet:** [P02V-STORYBOARD.md](P02V-STORYBOARD.md). It covers the seven spec beats, one musical event per shot, the fixed deterministic score/time/audio layer (83/83 notes, 1 ms), listening-space rules, and the representative-sequence inspection gate (scene 5).

## Review findings

1. **`learn-e05-390.png` header over the first treble system:** this is a **screenshot artifact**, not a site defect.
   - Playwright's element capture scrolls the figure to the very top, under the sticky AMF header.
   - Real anchor navigation (`#score-e05`) lands the figure 16 px below the 56 px sticky header: the figure top is at 71.5 px at 390 and 72.3 px at 320, and the notation is fully clear. See [anchor-score-e05-390.png](evidence-p02v/anchor-score-e05-390.png) and [anchor-score-e05-320.png](evidence-p02v/anchor-score-e05-320.png).
   - A permanent check now asserts this at 390 and 320.
   - The affected element captures in `evidence-p02/screens/` were re-taken with the header un-stuck, for evidence capture only.
2. **Tracked `docs/piano-rediscovery/tools/__pycache__/build_media.cpython-312.pyc`:** removed from git, and `.gitignore` now ignores `__pycache__/` and `*.py[cod]`.

## Film test added (runs now on the proof film and will run on the upgraded one)

`tests/browser/piano_rediscovery_browser.py` now checks, in Chromium:
- real playback (currentTime advances);
- decode at 1280×720 with no media error;
- a seek to mid-film;
- playing to the end and replaying from 0;
- all VTT cues loaded into the text track (21/21);
- the active cue at its timestamp matching the VTT dialogue text.

The suite now runs **360 checks, 0 failures** (was 352) against the staged build of `0db6d9b`. App code is unchanged in this commit, so the CGTS and Thirds-Chain evidence from `0db6d9b` still applies; it was not re-run.

## Not changed

- No site, textbook, workbook, score or media changes.
- No deploy, no QCR writes, and no QCR voice, map or cache changes.
- No permission or settings changes, no purchases, and no voice slots or clones.
