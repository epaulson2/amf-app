# PR-P02V — film quality upgrade: status receipt (skill qualified; key verified; voices must be added to My Voices)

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

### 2. ElevenLabs — official onboarding prepared; waiting on one owner step (slk-…1798339506.795959)

**Official CLI, verified:**
- `@elevenlabs/cli` **1.21.0**: MIT, `github.com/elevenlabs/cli`, published by ElevenLabs staff, integrity `sha512-D46+bIWc…CvnQ==`.
- Platform binary `@elevenlabs/cli-linux-x64` 1.21.0: integrity `sha512-JLS2qkNY…j5BA==`, binary SHA-256 `601ed266…dbee1aa`.
- No lifecycle scripts. Installed with `--ignore-scripts --save-exact` in the isolated `~/amf-work/vendor-inbox/elevenlabs-cli/tool/`. There is no global install and no SDK.

**Onboarding:**
- `elevenlabs onboard init --env-path ./.env --no-browser` was run in the AMF-only folder `~/amf-work/vendor-inbox/elevenlabs-amf/` (mode 700, outside every repo; the CLI wrote a 600 `.env` template and a `.gitignore`).
- The CLI detected a headless server ("A browser can't reach this machine … the approval page can't hand a key to it"). Its instruction is that **the owner adds a key by hand**, never through chat.
- I have not opened the `.env` file (CLI rule), and no key has been created or seen.

**Owner step (exact, safe):**
1. In the existing ElevenLabs account, open <https://elevenlabs.io/app/api/api-keys?quickstart=true> and create a key named `AMF Piano Rediscovery`.
2. If the form offers restrictions: **Text to Speech: Access**, **Voices: Read** (and **Models: Read** if listed), everything else off, and a **credit limit of 2,000**.
3. In your own terminal on the AMF host (not in chat or Slack), run `nano ~/amf-work/vendor-inbox/elevenlabs-amf/.env` and paste the key after `ELEVENLABS_API_KEY=`, then save.
4. Reply "key added".

**Then I run, in order:**
1. `elevenlabs onboard check --env-path ~/amf-work/vendor-inbox/elevenlabs-amf/.env`, the CLI's own key check.
2. `narrate.py check`, which covers account eligibility and the `/v1/models` capability flags.
3. `narrate.py audition` with the eligible British voices only.

`narrate.py` reads **only** the `ELEVENLABS_API_KEY` line of that file into its own process; the value is never printed, logged or committed.

**Model settings:**
- QCR's evidence (CP3-EL1 2026-10-18; CP-LAB-01 L7) shows `eleven_v4` reports `can_use_style` and `can_use_speaker_boost` false, so `style` and `use_speaker_boost` are removed from the AMF voice map.
- `speed` is unverified on v4, so it is omitted (provider default).
- `check` now re-reads `/v1/models` and marks a voice ineligible if its settings use a capability the model flags as unsupported. This is offline-tested; the narration tests are now **12/12**.

### 3. Voice eligibility — run 1 result and the one owner step left (slk-…1798341662.042029)

**Key and model, verified with the restricted AMF key** (never shown):
- `elevenlabs onboard check`: the key is present and accepted, `api_key_source: env_file` (the AMF onboarding folder).
- `GET /v1/models`: `eleven_v4` gives `can_do_text_to_speech` true, `can_use_style` false and `can_use_speaker_boost` false. This matches the QCR evidence; the AMF settings are stability 0.55 and similarity 0.75 only.

**`narrate.py check` exited 3: no voice is eligible**, so **nothing was synthesized and no credits were spent**. Evidence: [voice-eligibility-run1-library-ids-not-in-account.json](evidence-p02v/voice-eligibility-run1-library-ids-not-in-account.json).
- **Cause:** all three spec IDs return HTTP 400 `voice_not_found` from `GET /v1/voices/{id}`. Only the short error code was read, never the body.
- The key works for `GET /v2/voices` and `/v1/user/subscription`. Library voices are usable only after they are added to the account's **My Voices**, and that is a voice-slot change the spec reserves for the owner. The restricted key cannot do it in any case.

**Read-only shared-library lookup:**
- **Eldrin — Crisp British Baritone** (`6WwXjDDEMyNmFG95zycZ`) exists: high_quality, British, male, middle-aged, rate 1.0, **notice period 4,015 days (durable)**.
- The Encouraging British Instructor (`y7jXK18JWYxOg3VGWWms`) is **not found**. The "Encouraging Professor" match is an American voice (Dean).
- The account's own British voices are George, Alice, Daniel and Lily. All are **default voices retiring 2026-12-31**, so they are not used.

**Audition set (durable, British, middle-aged educators; pinned in [voices.json](../../lib/piano-rediscovery/narration/voices.json)):**
- Eldrin, `6WwXjDDEMyNmFG95zycZ`, male;
- **Millie — Warm, Clear and British**, `Nk0iUG137ZABNEQYgAMl`, female, notice 730 days;
- **Kate — Calm, instructional English woman**, `LmBeiuCEOHOsilCkLod0`, female, notice 730 days.

**Owner step (in the ElevenLabs web app; no key or terminal needed):**
1. Open Voices, then **Voice Library**, and search each name above.
2. Choose **Add to my voices** for *Eldrin — Crisp British Baritone*, *Millie — Warm, Clear and British* and *Kate — Calm, instructional English woman*. This uses 3 voice slots; no subscription change is needed.
3. Reply "voices added". I then re-run `check` and audition only the voices that pass.

If you prefer different voices, add them instead and name them; I'll update `voices.json`. To stay within slots, Eldrin plus one female voice is enough for a two-voice audition.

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
