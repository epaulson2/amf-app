# PR-P02V — film quality upgrade: status receipt (skill qualified; blocked only on ElevenLabs access)

**Request:** slk-C0CEW04C30V-1798325187.244749. **Spec:** AMF `56edb8100a03b57489216499597d739ec64421d8`, `video-quality-upgrade.md`.
**App base:** `0db6d9bc5db0c85529f5ee0b9a6c7fba1f4afe24` (independently reviewed). **Not deployed;** live remains `048386f`.

The rough proof film stays in place as technical evidence only. It is **not** the final film, and it was not re-published or re-labelled.

## Blockers (precise) and the smallest owner action

### 1. Purchased Ryan Collins archives — RESOLVED and qualified (slk-…1798330156.981909)

The Drive connector refuses files over 10 MB, so the owner uploaded the purchase to the existing AMF drop (`amf-uploads.service`, behind Caddy at `/drop/`, storing to `~/uploads`).

**The upload:**
- Found as `Ryan Collins.zip` (62,644,087 bytes, 2026-12-26 19:08, SHA-256 `d322af08…a5a9c`).
- Copied, unchanged, to the private untracked inbox `~/amf-work/vendor-inbox/ryan-collins/` (mode 700, outside every git repo).
- Checked: 6 entries, no path traversal or symlinks, CRC OK.

| Inner archive | Bytes (= Drive size) | SHA-256 | Contents |
|---|---|---|---|
| `Viral-Explainer-Pack.zip` | 42,109,730 ✓ | `4c26a500…646eaf` | **Viral Explainer Pack 0.4 (12 Dec 2026)**: `VIRAL-EXPLAINER.md` (the skill), `engine/` (BUILD.md, INTERACTION.md, engine.js/css, `motion.py`, `tighten.py`, `words.py`, `splice.py`, sfx/music docs), 10 looks, vendored three.js (MIT), fonts. 994 entries. |
| `Bonus-Looks-Pack.zip` | 20,762,859 ✓ | `36aaf361…b85948` | Looks 11–27, including **20 Whiteboard Scribe** and **25 Cream Steps** (each `LOOK.md` plus a working `ref/` build). 328 entries. |

**Security review (static, before anything ran):**
- The only executables are per-look `ref/build.sh` scripts, the engine's Python tools and vendored JS. I read every one I ran.
- The skill mandates **HyperFrames 0.9.104** (HeyGen's open-source renderer, Apache-2.0, `github.com/heygen-com/hyperframes`). I reviewed the npm tarball before install:
  - integrity `sha512-aXmKtFJi…mozg==`;
  - no lifecycle scripts in the package;
  - 18 dependencies;
  - PostHog telemetry is honoured off by `HYPERFRAMES_NO_TELEMETRY` / `DO_NOT_TRACK`;
  - cloud, auth, publish and events commands are never used, as the skill also requires.
- It is installed with `--ignore-scripts --save-exact` into the isolated folder `~/amf-work/vendor-inbox/hyperframes-0.9.104/` (79 packages), not into the app.
- HyperFrames' managed `chrome-headless-shell` 158.0.8127.88 sits in `~/.cache/hyperframes`.

**Licence:**
- The pack ships no buyer-licence file, so use rests on the owner's purchase, and the skill's stated purpose is making the buyer's own videos.
- Third-party parts carry their own terms: GSAP 3.15 standard licence, three.js MIT, and the fonts bundled by the pack.
- **Nothing proprietary is committed.** Only rendered output and AMF-authored planning ([P02V-STORY-MAP.md](P02V-STORY-MAP.md)) go in the repo.

**Qualified on this host with the pack's own reference script** (look 25, the pack's M1 voice, private):
- The skill's build gives `lag check PASS`: max |late| 0.115 s and true max late 0.255 s, **identical to the pack's documented proof**.
- `hyperframes check` passes with 0 errors.
- `snapshot` and `render` work.

**Two local adaptations** (in the private copy only, documented):
1. `cues.js` takes HyperFrames' puppeteer from the isolated install (`HF_PUPPETEER`) instead of `~/.npm/_npx`.
2. It passes `--no-sandbox` for that local page check (`HF_NO_SANDBOX=1`), because Ubuntu's AppArmor blocks Chrome's user-namespace sandbox. The page is our own local file.

**16:9 format:**
- The look ships 4:5 and 9:16 only. I added a **1920×1080 layout** ("169") to the private engine copy: 16:9 zones, width placeholders and a `FORMATS` switch. The look's rules are unchanged.
- On the reference script: `hyperframes check` 0 errors, `lag check PASS` (same numbers), and a full 35 s render in about 40 s.
- `motion.py --calm` on the *reference* 16:9 render shows one 2.17 s gap (21.3–23.5 s). This is tracked: the AMF scenes must pass this gate in their own build.

**Look selected:** **25 Cream Steps** (calm, warm cream paper, one caption block of the said words, one white card per idea). The story map for the lesson in the skill's own method is [P02V-STORY-MAP.md](P02V-STORY-MAP.md). Whiteboard Scribe was reviewed and not chosen (ad-style pen and pills).

### 2. ElevenLabs credential is not available to this session

- The existing integration is the QCR Route A adapter (`apps/api/src/animation/elevenlabs_adapter.py`). It reads `ELEVENLABS_API_KEY` from the process environment only.
- **The variable is not set in this session** (`narrate.py check` → `ELEVENLABS_API_KEY present: False`).
- A search for where the key is stored was **refused by the session's permission classifier (Unauthorized Access)**. I did not retry it or work around it, and no credential was read or printed.

**Owner action — run directly in the AMF host's own trusted terminal (not inside Claude), with `ELEVENLABS_API_KEY` already provided by your normal secure method (do not source a broad env file):**

```
cd ~/amf-work/amf-piano
PY=~/queen-city-redline/apps/api/.venv/bin/python
$PY -I docs/piano-rediscovery/tools/narrate.py check      # account eligibility only; exits 3 if no voice is eligible
$PY -I docs/piano-rediscovery/tools/narrate.py audition   # synthesizes only the voices check marked eligible
```

Then tell me it ran. I read `docs/piano-rediscovery/evidence-p02v/voice-eligibility.json` and `auditions/` for selection; the key never passes through this conversation.

**Narration gate (updated after the independent readback, slk-…1798326080.875549):**
- `--voice` accepts only the configured keys (`amf_eldrin`, `amf_british_instructor`, `amf_encouraging_professor`), and the doc examples match.
- `check` fails closed: exit 3 when no voice returns HTTP 200 with a matching id.
- `audition` and `lesson` refuse to run without an eligibility file made from the current `voices.json`, and never call the provider for a rejected voice.
- Account eligibility (`check`) and actual synthesis (`audition`) are recorded separately.
- Each clip is validated before acceptance: provider, voice id, model, text, audio size, duration, and an un-normalised alignment that matches the text, is ordered, and stays inside the clip. Its SHA-256 is recorded.
- Errors keep only the exception type and HTTP status; provider bodies are never logged.
- Verified offline with mocks (`tests/narrate_offline_test.py`, **10/10**): a positive case, rejected voices, none eligible, a missing key, a missing or stale eligibility file, wrong voice/provider/alignment/duration, and a provider error body containing a marker (not logged).
- There was no live provider call or credential probing.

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
