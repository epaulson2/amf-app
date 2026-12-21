# CGTS-01 — Classical Guitar Trance Studies learning channel: implementation receipt

**Date:** 2026-12-13 · **Branch:** `feat/cgts-01-learning-channel-20261213` · **Base:** `f67e0b5` (live release `f9e08a2` + W2 docs + security removal of the malicious workflow; `main` lags live by 40 commits and was not used).
**Contract:** AMF `04-curriculum/classical-guitar-trance/implementation/CGTS-01-ZERO-DECISION-LEARNING-CHANNEL.md` and `CGTS-01-CLAUDE-PROMPT.md` at AMF `8f7a88e`.
**Status:** implementation verified locally on a production standalone artifact = **true** · merged = **false** · live verified = **false**. No deploy, restart, data or infrastructure change was made; release requires the existing authorization and `deploy/release.sh` procedure.

## Grounding

- Serving: `/srv/amf-site/current → releases/f9e08a2…` (standalone `server.js`, no `content/` dir, no `AMF_CONTENT_ROOT`), so `lib/content.ts` would serve "not available". CGTS therefore vendors **verbatim** learner-facing snapshots (`lib/cgts/source/*.md`, hashes + upstream blob ids in `PROVENANCE.json`) and prerenders every page at build. The staged artifact (copied exactly as `release.sh` does, including the publication-hold removal) contains no `lib/` and serves all CGTS content and assets.
- Sources (blob ids match the spec): guide v2.0 `d55b4eb`, syllabus v1.1 `b3bdeaf`, Phase 01 v1.2 `951c3f7`. The master plan, R1/R2 research records and source books are **not** vendored; links to them render as plain text marked "CGTS research record — not published on this site".
- Next 16.2.6 docs read: `generateStaticParams`, `dynamicParams`, metadata. Pattern follows Ajourné (`dynamicParams = false`, static params). No new dependencies; `package.json`/lockfile unchanged.

## Routes (18, base `/curriculum/classical-guitar-trance`)

`/`, `/how-to-study`, `/journey`, `/track-01`, `/track-01/phase-01`, `…/sprint-01`, `…/sprint-01/week-1`, `…/week-2`, `…/chapter-01` … `…/chapter-08`, `…/reference`, `…/read-all`. Unknown chapter/route → existing 404. Entry points: new tile on `/curriculum`; "Guitar Trance (CGTS)" appended to the global nav **More** list (Curriculum highlight excludes CGTS so only one item is active).

## Assets (18 accounted for)

Archive `CGTS-Month-01-Final-Handoff.zip` (Drive `1gfVDKx…`) retrieved read-only with the existing `qcr-assets-reader` service account (rclone `drive.readonly`, no sharing or credential change). SHA-256 `49ea24c4…d1ed2cd` = handoff. 36 entries, no traversal/symlink/exec; manifest identical to AMF; 18 PNG hashes/dimensions match, all with real alpha; 16 SVGs free of scripts/external refs. Served: SVG for CG-03…18, PNG for CG-01/02 (`lib/cgts/assets-provenance.json`).

| Status | Assets |
|---|---|
| Core | CG-02, 03, 06, 07*, 08*, 11, 12, 13, 14* |
| Overview | CG-01 |
| Optional / later | CG-10, CG-15 |
| Reference only | CG-09 |
| Supplemental (beyond Sprint 01 core: B major / D♯) | CG-16, CG-18 (and the uncropped CG-07 original) |
| Additional listening example (not the required seed) | CG-04, CG-05, CG-17 |

\* Deterministic scoped corrections (originals untouched; old/new hashes in `assets-provenance.json`):
- **CG-14** stated the superseded "last note before a rest" definition and marked only B. Corrected text to the syllabus §5 definition (attack with no new attack in the next slot, across the seam); E on beat 4 marked as the second stop; damping distinguished from the stop.
- **CG-08** lower thumb pattern E2–E3–B2–E3 ≠ syllabus B1 (E2–B2–E3–E2): cropped to fretboard + root/fifth/octave legend; exact B0/B1 table adjacent.
- **CG-07** cropped to the natural-minor portion (D♯/harmonic minor/B major removed for core use; original indexed as supplemental).

Four source-derived diagrams (React SVG from `lib/cgts/music.ts`): M/M-home semitone contour, combined seed B0+M/R1(+B3), R0–R3 with stops and cyclic gaps, and the **required original Emotional Map axis** DO–SO–MI–LA–RE–TI–FA with LA central and separate E-degrees.

## Content reconciliation

- 8/8 chapters split on exact `## N.` headings; all 28 deeper readings (3/4/3/3/5/4/3/3) as native `<details>`; reassembling the split reproduces the guide byte-for-byte (unit test).
- Each chapter adds syllabus excerpts (exact §1–§10 sections, incl. TAB) as "At the guitar" asides; week pages parse syllabus §9 / guide §8 rows; Phase 01 page renders the approved outline in full; reference renders the whole syllabus, practice sheets (from verified data), glossary, figure index and source notes; read-all composes the same blocks with every reading open.
- Link remaps: `sprint-01-establish.md#…` → reference anchors (GitHub-compatible slugs), guide → sprint overview, HTML manual → read-all, Phase 01 → phase route; research/master links → unlinked text.
- Bodzsar material: the guide's paraphrase and page references are published as approved by the owner in this spec; no source text or book artwork reproduced.

## Verification (actual results)

| Check | Result |
|---|---|
| `tsc --noEmit` | pass |
| eslint (changed/new files) | 0 problems (repo-wide pre-existing errors in semester-1/soundscape untouched) |
| `next build` | pass; 2 warnings, both pre-existing (`AlphaTabViewer` module, NFT trace via `lib/content.ts`) |
| `tests/cgts.test.mts` | 17/17 pass — source hashes and git blob ids; B0/B1, M/M-home, middle, R0–R3, seed grid, clave, stop map, solmization axis, Em/Cmaj7, W1 and Still Current all compared with tables parsed from the syllabus/guide; stop function incl. CG-14 and the 16-slot worked example; 28 readings; asset hashes; corrections; placements |
| `npm run test:soundscape` | 38/39 — the 1 failure (`visual.test.mts` #22) is identical on the untouched base |
| `tests/browser/cgts_inventory.py` on standalone | 18/18 routes 200, one H1 each; 1025/1025 guide text units on chapter pages and read-all; 332/332 syllabus units on reference; 28/28 readings (28 open on read-all); all source tables rendered; 46 internal paths + every fragment resolve; 5 unknown routes 404 |
| `tests/browser/cgts_browser.py` (Playwright) | 72 route×width checks (1440/1024/390/320): 0 overflow, 0 broken images, 0 console errors, 0 failed requests; skip link → `#cg-content`; summary opens with Enter; 3px focus outlines; JS disabled: all 18 render, disclosures work; 200% zoom (720px@2x): no overflow; print: global nav/sidebar hidden, white, 28 readings open, PDF generated |
| Regression | `/`, Ajourné (`/curriculum/soundscape-path`, week-1, week-2), semester-1, ted-greene, systems: main text identical to live; `/curriculum` differs only by the new tile |
| Contrast | text tokens 6.6–14.5:1; white on canonical E/F♯ fills 3.85/3.35:1 (≥3:1 graphics) — own diagrams add a dark label halo |

Evidence: `docs/cgts-01/inventory-report.json`, `browser-report.json`, `shots/`.

## Known limitations

- No physical play-testing: fingerings, holds and B1+M/R1 remain paper-checked (stated on the pages).
- Approved archive SVG labels keep their locked styling; small white labels on E/F♯ fills are below 4.5:1 at phone sizes (dense figures keep a legible minimum width and scroll inside the figure; full-size link and exact adjacent tables provided).
- Chapter pages print only opened readings; use read-all for a complete printout.
- Sprint 02–04 and Phases 02–03 are roadmap only (marked Planned, unlinked).

---

# CGTS-01E — textbook enrichment delta (2026-12-13)

**Contract:** AMF `implementation/CGTS-01E-TEXTBOOK-ENRICHMENT.md` at AMF `281a286`. Same branch/worktree as CGTS-01; no new channel or branch.
**Baseline state found:** CGTS-01 commit `2e226bb` was already on `origin/feat/cgts-01-learning-channel-20261213` (not pending); worktree clean, branch has no `.github/`, no repo hooks; Actions untouched (workflow 368242248 reports `deleted`).
**Status:** implementation verified locally on a production standalone artifact = **true** · merged = **false** · live verified = **false**.

## Inputs (all blob ids verified equal to the contract)

| File | Version | Blob |
|---|---|---|
| sprint-01-teaching-guide.md | 2.2 | `bbe6ede` |
| sprint-01-establish.md | 1.1 (byte-unchanged, sha256 `9f0d6d61…`) | `b3bdeaf` |
| phase-01-foundations.md | 1.3 | `1a41212` |
| phase-02-expansion.md / phase-03-creative-freedom.md | 1.0 (new, vendored) | `4fdb09a` / `2314f7d` |
| master plan | 1.6 — §8 sprint progression restated in `lib/cgts/track.ts`; plan itself not vendored | `03ad87e` |
| CGX-01…06 SVGs | AMF `visual-library/sprint-01-enrichment` (git) → `public/cgts/sprint-01-enrichment/` | blobs = AMF README table |

v2.2 retains every v2.0 line except the version line and one expanded source-note paragraph. The 18-asset Drive archive was not re-downloaded or changed.

## Changes

- Content snapshot and provenance updated; same renderer, routes, native disclosures and read-all. Workshops A→1, C→2, D→3, B→4, E→6, F→7, G→8, each the last reading of its chapter; chapter 5 unchanged (5).
- Markdown images mapped by the existing pipeline to the bundled CGX SVGs (alt preserved, rendered once, full-size link, legible-width scrolling on phones); `visual-library/*.md` and the Callipari research record render as unlinked "not published" text.
- Journey: 12-row approved sprint progression (only P01·S01 available). Track 01: Phase 02/03 summaries from the new outlines and per-phase sprint lists parsed from them (Planned, unlinked). Phase 01: v1.3 outline (incl. teaching enrichments) and each sprint's integrated emphasis.
- Figure index: 24 approved asset IDs (18 + CGX-01…06 as "Supplemental workshop figure (optional)") plus the 4 source-derived diagrams. No exercise, route, readiness gate or musical fact changed.

## Verification (actual results)

| Check | Result |
|---|---|
| tsc / scoped eslint / `next build` | pass / 0 problems / pass (same 2 pre-existing warnings) |
| `tests/cgts.test.mts` | **20/20** — prior fidelity tests unchanged and passing on v2.2; new: blobs, syllabus sha, 35 = 4/5/4/4/5/5/4/4, all 28 v2.0 reading titles present, workshop→chapter map, CGX blobs/safety/one image each, Phase 02/03 parse, 12-sprint progression |
| `npm run test:soundscape` | 38/39 — same pre-existing `visual.test.mts` #22 failure as base |
| Inventory on standalone | 18/18 routes 200; 1254/1254 guide text units on chapters and read-all; 35/35 readings (35 open on read-all); 6/6 workshop images in mapped chapters; 332/332 syllabus units; 52 internal paths + fragments resolve |
| Playwright | 72 route×width checks, 0 failures; JS-off 18/18; 200% zoom no overflow; print hides chrome, 35 readings open; all 7 workshops captured at 1440/1024/390/320 with no page overflow (`shots-01e/`) |
| Regression vs live | `/`, Ajourné (+weeks 1–2), semester-1, ted-greene, systems identical main text; `/curriculum` differs only by the CGTS tile |

Limitations unchanged: no physical play-testing; dense CGX/archive figures scroll inside the figure on phones (full-size link and adjacent "How to read the figure" text provided).

---

# CGTS-01D — integrated fourteen-day learning path (2026-12-13)

**Contract:** AMF `implementation/CGTS-01D-DAILY-LEARNING-PATH.md` at AMF `f93b99b`. Same branch/worktree.
**Custody found:** release receipt `d16b75d` on `origin/feat/cgts-01-learning-channel-20261213`; worktree clean; temporary release clone already removed after the receipt was pushed; live `/srv/amf-site/current` = `c922155` (unchanged by this work). No `.github/`, hooks disabled; Actions untouched.
**Status:** implementation verified locally on a production standalone artifact = **true** · merged = **false** · live = **false** (live remains `c922155` until a separately authorized release).

## How the sequencing defect was eliminated

The reviewed live site injected the syllabus §8 Week 1 miniature (B0, M, M-home, R0) into Chapter 1 before any of those identifiers were taught, and split learning into a chapter textbook plus a separate practice schedule. Now:
- The **daily manual v3.0** is the primary course: 14 static day routes render its authored text in order (objective, prerequisites, Learn, Hear and explore, At the guitar, Create/Reflect, optional readings). The Sprint overview, week pages, sidebar, Prev/Next and the complete manual all derive from that one source; "Start Day 1" is the primary action everywhere.
- The **Chapter 1 preview insertion is removed**; the piece is taught on Day 7. Chapters 1–8 remain complete as labelled *optional topic reference*, each linking to the days that teach it; their "start/next lesson" language is gone.
- **Figures in daily context** show day-specific notes instead of inherited chapter prompts (e.g. CG-11 Day 1: beats only; CG-12/13: body/voice first; CG-03/17, CG-04, CG-05 labelled as different material; CGX-04 core on Day 8).
- **Verified in the rendered flow:** a browser walkthrough clicks Start Day 1 → Next ×14 and reads only visible main text: first use B0 Day 1, M/R0 and R0 Day 2, M-home Day 4, R1 and clave (named) Day 5, R2/R3 and stop map Day 9, B1 Day 10, M-middle and Em/Cmaj7 Day 11 — exactly the audit; no route table before Day 7; no old textbook/practice-path language; Day 14 → Sprint review.

## Inputs (blobs verified)

daily manual v3.0 `bfedc2c` (vendored) · Phase 01 v1.4 `4e971ee` (vendored) · guide v2.2 `bbe6ede`, syllabus v1.1 `b3bdeaf` (sha256 `9f0d6d61…`), Phase 02/03 unchanged · sequencing audit `671fef3` and master plan v1.7 `ae7cbf0` read, **not** vendored (audit links render as "not published"; master §8 progression unchanged from v1.6).

## Verification (actual results)

| Check | Result |
|---|---|
| scoped eslint / tsc / `next build` | 0 problems / pass / pass (same 2 pre-existing warnings) |
| `tests/cgts.test.mts` | **25/25** — all prior fidelity tests kept; new: daily split reassembles the source byte-for-byte; 14 ordered days with required sections; 35 readings = the 35 v2.2 readings once each, every original body line preserved; per-day counts 0/3/2/3/1/2/2/3/5/1/6/3/1/3; workshops A→7, B→5, C→2, D→4, E→11, F→12, G→14; 20 figure markers resolve, 21 lesson-mapped asset IDs + CG-09/16/18 reference-only + 4 diagrams; R0/R1/B0 grids, Day 7 route and Day 13 table vs syllabus; teach-before-use rules; chapter→day coverage; 32 routes |
| `npm run test:soundscape` | 38/39 — same pre-existing `visual.test.mts` #22 failure as base |
| Inventory (standalone) | 32/32 routes 200, 5 invalid → 404; one H1 and no duplicate DOM ids per page; no raw markers; 1781/1781 daily text units on day pages and read-all; 35/35 readings on days (Day 1: none, no empty section) and 35/35 open on read-all; 20 figures + 6 workshop images in place; topic chapters 1254/1254; syllabus 332/332; 66 internal paths + fragments |
| Walkthrough (`tests/browser/cgts_walkthrough.py`) | 14/14 Next destinations correct, sidebar marks the active day, first use as above, 0 violations, mobile contents grouped by week, no page errors |
| Browser suite | 128 route×width checks (1440/1024/390/320) 0 failures; JS-off 32/32; keyboard/skip link; 200% zoom; print: chrome hidden, 35 readings open |
| Regression vs live | `/`, Ajourné (+weeks 1–2), semester-1, ted-greene, systems, musical-universe, materials identical; `/curriculum` differs only by tile wording |

Fix made during verification: 40-character source blob ids in the manual preamble overflowed at 320/390 px; scoped `overflow-wrap` added. Evidence: `inventory-report.json`, `walkthrough-report.json`, `browser-report.json`, `shots-01d/`. No physical guitar validation claimed.

---

# Dec 18 revision — revised first two weeks and core notation graphics (2026-12-18)

**Authority:** owner request slk-C0CEW04C30V-1797653507.897749; AMF `739ec7c8f4aa5c38c9873bc9dd6a75d7dda311e4` (`04-curriculum/classical-guitar-trance`). Same branch/worktree.
**Custody found:** branch head `9d66584` (= remote); worktree clean; live `/srv/amf-site/current` = `4e8e302` (ancestor of head); no `.github/`, `core.hooksPath=/dev/null`; Actions untouched.

## Inputs (exact copies; blob = upstream)

| File | Version | Blob |
|---|---|---|
| sprint-01-daily-lessons.md | 3.1 | `c68bacb` |
| sprint-01-establish.md | 1.2 — prose only; all 64 score-table/grid lines byte-identical to v1.1 (sha256 `415fe173…`) | `6e0c4ca` |
| phase-01-foundations.md | 1.9 | `89cd5fd` |
| phase-02-expansion.md / phase-03-creative-freedom.md | 1.5 / 1.5 | `4a96cce` / `b6c676e` |
| sprint-01-teaching-guide.md | 2.2 unchanged | `bbe6ede` |
| CGN-01…06.svg | notation library v1.0 → `public/cgts/sprint-01-notation/` | `099980d`, `0494ec3`, `ad7c751`, `be85756`, `609bce4`, `5fe849b` |

PROVENANCE.json and `assets-provenance.json` (`notation_sprint01`: git blob, sha256, bytes) refreshed. Master plan v2.2, sequencing audit, frameworks, research and the rhythm/creative companions are not vendored; their links render as unlinked private citations. Publication holds unchanged (55 paths).

## Changes

- Daily manual v3.1 drives Days 1–14, week lists, Prev/Next and read-all (same renderer). All v3.0 score grids/TAB remain (319/319 lines present); Day 7 miniature and Day 13 Still Current tables unchanged; 35 readings on the same days; 8 topic chapters unchanged.
- CGN-01…06 render at their authored inline places in the main lesson (outside optional readings, in Learn, before At the guitar): CGN-01 D1, CGN-02 D2 (follow-up D3), CGN-03 D5, CGN-04 D6, CGN-05 D9, CGN-06 D12. Labelled "Core notation illustration · CGN-NN" with title, authored alt text, intrinsic size, full-size link, solid frame, 600px readable minimum with sideways scroll on phones; anchors `fig-CGN-NN` (read-all `dN-fig-CGN-NN`). Reference figure index: 30 asset IDs + 4 diagrams, CGN rows linking to the actual day anchor (CGN-02 also Day 3).
- Twelve-sprint progression is now parsed from the three revised outlines (core harmony, core rhythm, evidence, optional depth) — equal to master v2.2 §8 for all 12 rows. Journey shows harmony/rhythm per sprint and evidence/optional per sprint; Phase 01 cards show the same; phase summaries, harmony strand and Sprint 01 core/optional table aligned (Lap Map, spoken groups, notation/reading/echo, Em/G↔C/G core; Cmaj7 demo, R2/R3 guitar, mixed subdivisions, other rings optional). No later daily lessons added.

## Verification (local production standalone)

- `tsc` clean; build OK (the same 2 pre-existing warnings); `tests/cgts.test.mts` 26/26 (fixtures updated to the approved blobs; new CGN test; syllabus check now pins the unchanged score grid instead of the whole v1.1 file).
- Inventory: 32/32 routes 200, invalid 404; 14 days, 35/35 readings; every daily text unit on day pages and read-all (1859/1859); CGN once each on the right day, before the guitar heading; read-all 6 CGN + 6 CGX, CGN anchors `d1/d2/d5/d6/d9/d12-fig-CGN-NN`; syllabus 334/334; 72 internal paths + anchors resolve; failures [].
- Walkthrough Day 1→14: first use B0 D1; Lap Map, ta ka D1; M/R0, R0, ta ki ta, half note D2; M-home, m8M/M4m, C/G D4; R1, clave, dotted, tie D5; R2/R3, stop map D9; B1 D10; M-middle, Cmaj7 D11 — 0 violations; notation sequence exact, all images loaded, none optional.
- Browser: 128 route×width checks 0 failures; keyboard/skip link, JS-off, print (35 readings), 200% zoom no overflow (journey evidence list fixed to stack). Visual inspection of all six CGN at 1440 and 320 (`docs/cgts-01/dec18/`).
- Regression vs live: home, soundscape path + weeks 1–2, semester-1, ted-greene, systems, musical-universe, materials and `/curriculum` identical.

---

# CGTS-01F — Sprint 01 orientation and the first matched Learning / Practice exemplar (2026-12-19)

**Contract:** AMF `implementation/CGTS-01F-LEARNING-PRACTICE-EXEMPLAR.md` at AMF `d9c3e5a` (master v2.5, architecture v1.2 §§2, 5–8). Owner request slk-C0CEW04C30V-1797695931.452059.
**Custody found:** release branch `feat/cgts-01-learning-channel-20261213` at `3a75748` (= remote); live `/srv/amf-site/current` = `234ca92` (unchanged by this work). Staged orientation candidate `feat/cgts-sprint-01-curriculum-orientation` at `00ca465` (descends from `3a75748`, seven files, not built) integrated as-is: this branch, `feat/cgts-01f-learning-practice`, starts from `00ca465`. No `.github/`, `core.hooksPath=/dev/null`, Actions untouched, no stale-main merge.
**Status:** verified on a local production standalone build = **true** · merged = **false** · live = **false** (awaits the exact-candidate release authorization).

## Sources (vendored verbatim, hash-checked at build)

| Snapshot | Upstream | Blob |
|---|---|---|
| `learning-01.md` — Learning · Lesson 1 textbook | AMF `docs/cgts-01f-lesson-01-source` @ `c639d0f` (= main `d9c3e5a` + one commit), `curriculum/t01/phase-01/day-01-textbook/lesson.md` | `dab52dc` |
| `sprint-01-overviews.md` — sprint orientation, both week overviews and reviews | authored at AMF `05ed5dc` (staged as-is) | `654faa7` |
| daily manual v3.1, syllabus v1.2, guide v2.2, Phase 01–03 | unchanged | as before |
| 10 Lesson 1 figures (`public/cgts/learning-01/`) | `day-01-textbook/figures/*.svg` @ `c639d0f` | recorded in `assets-provenance.json` `learning_lesson_01` |

**Lesson 1 already existed** (AMF `6818d5e`, 11 figures, 3 listening stations, traceability in `REVIEW.md`), so it was audited against contract §3 and reused, not duplicated. Source gaps fixed in the canonical source (AMF commit `c639d0f`, branch `docs/cgts-01f-lesson-01-source`, for owner merge):
- §3 now teaches the original Lap Map method as recorded in AMF's Plogger Ch.4–5 summary (amf-app `app/plogger/page.tsx` L502–642): Marianne Ploger and the Starer (1969) lineage given as the source's account; left leg = strong / right leg = weak, with stronger beats nearer the hip; speaking, tapping and imagining at the same time; Ex. 5-1…5-11 groupings; the three-stage sequence; the brisk-tempo recommendation; the method as a permanent tool.
- The evidence limits are stated: the printed edition was not rechecked, the original diagrams are uncertain, and the two AMF records differ (Longy/Lange chart). The section also says what CGTS keeps and changes: 4/4 only, CGTS syllables, and a slow guitar tempo as a deliberate departure.
- "Plogger" → Marianne Ploger in the prose, "Day 01" → Learning · Lesson 1 / Practice 1. No musical change. `REVIEW.md` traceability row updated.

## Traceability (Lesson 1 → Practice 1)

| Concept (first taught) | Source / locator | Learning § | Practice 1 application |
|---|---|---|---|
| Anchor, loop, ostinato; repetition vs stasis; ALTER (all five; A/T/R used) | CGTS master §4 (original synthesis) | §1, §7 | Hear and explore; Create and reflect (quieter third bar) |
| Pulse, tempo, 4/4, landmarks 1/3, subdivision; attack/hold/rest, decay | standard literacy | §2 | B0 holds; counting 1 & 2 & |
| Lap Map (original method, limits, CGTS adaptation) | Ploger via AMF Ch.4–5 summary; supplied PDF pp. 23–32 / framework pp. 25–32 | §3 | Lap Map before B0; imagined while playing |
| Spoken groups ta / ta ka; solkattu/konnakol context; Takadimi distinction | Nelson (public descriptions), founder-supplied *Ultimate Rhythm Mastery* S01/S03 (private citation), Takadimi short guide p. 1 | §4 | Speak eight units over four B0 attacks |
| Quarter/eighth notation; fresh reading with answer; A/B cell preview (not assigned) | standard literacy; CGN-01 unchanged | §5 | Read the three CGN-01 rows |
| Standard tuning, 6/0, sounding E2, p free stroke, damping, presence | standard technique; syllabus v1.2 | §6 | Four relaxed p attacks; dynamic comparison |
| B0 exact (E2 on 1–4, holds on &, p) | syllabus v1.2 §2 | §6 (table checked against `SEED_GRID`) | At the guitar |

Not introduced in Lesson 1 (test-enforced): R0–R3, M/M-home, B1, half notes, ties, dotted values, triplets, clave, ta ki ta / ta ka di mi, Cmaj7.

## Implementation

- **Routes (+18, total 50):**
  - `…/sprint-01/learn` is the Learning index, grouped by week. Lesson 1 is linked; Lessons 2–14 are shown as "Not yet published" with no link to an empty page, each pointing to its Practice session.
  - `…/learn/lesson-01` is the complete textbook. Unpublished lesson numbers return 404.
  - `…/practice` is the Practice index, grouped by week, with each lesson's Learning status.
  - `…/practice/lesson-01…14` are the fourteen existing sessions, unabridged.
  - `…/practice/read-all` is the Practice continuous view.
- **Former Day URLs:** the former `…/day-01…14` addresses still render the same Practice session (bookmarks and `#anchors` resolve), say that they are the earlier Day address, and declare `rel=canonical` to `/practice/lesson-NN`. No redirects or config changes.
- **Navigation:**
  - The sidebar and the phone contents list show the Sprint orientation, then separate labelled **Learning** and **Practice** lists grouped by week, with the current page marked (`aria-current`) and the Reference section.
  - The Learning ↔ Practice switch on lesson pages keeps the lesson number.
  - Each paired lesson has a reciprocal link near the top, plus deep links between concepts and exercises.
  - Prev/next stays within each stream: Practice 1→14→readiness; Learning 1 → back to the index.
- **Sprint and week pages:** Learning and Practice entry points sit side by side. A "How Learning and Practice work together" section explains the pairing, and lists label each lesson with both streams. Public labels are "Lesson N" / "Practice N".
- **Complete manual (`read-all`):** orientation, then Learning · Lesson 1 before Practice 1, all 14 Practice sessions and both week reviews (namespaced `l1-` / `dN-` ids). The Practice-only view leaves Learning out.
- **Rendering of Lesson 1:**
  - Pandoc `{#id}` headings and figures, `::: {.listen}` stations and one-line HTML answers are parsed; any other attribute or div syntax fails the build.
  - The lesson figures are numbered `<figure>`s with the author's captions and full alt text, and they scroll sideways on phones.
  - Listening stations are a client Web Audio port of the review export. Without JavaScript they render with disabled buttons and a plain note, and they are hidden in print.
- **Private links:** founder Drive folders and links into the private `github.com/epaulson2/*` repositories render as unlinked private citations.

## Verification (local production standalone, port 3391)

- `tsc` clean; production build OK, with the same 2 pre-existing warnings.
- `tests/cgts.test.mts`: 31/31 pass. Fixtures were updated for the two new snapshots and the 50 routes. New tests cover:
  - orientation completeness;
  - Lesson 1 parse and every source line surviving;
  - the concept checks;
  - the exact B0 table and no early identifiers;
  - reciprocal anchors;
  - stream and legacy-address rules;
  - figure provenance.
- **Inventory:**
  - 50/50 routes return 200; 10 invalid routes return 404, including Learning 2/14 and Practice 0/15.
  - Lesson 1: 192/192 source units on the page and in the combined manual; 11 figures, 3 stations and 8 checks; the Practice link sits before §1.
  - Practice 1–14: every source unit is present; each page's Learning status is correct; each former Day address is identical.
  - Combined manual: 35 daily readings plus 8 Lesson 1 checks, all open, with orientation in order.
  - Practice-only view: no Learning content, every unit present.
  - 86 internal paths and anchors resolve; failures [].
- **Walkthrough:**
  - Practice 1→14 shows the Practice stream as current, keeps the first-use order (B0 L1 … Cmaj7 L11) with 0 violations, and the notation-image sequence is exact.
  - Learning: Sprint → Learning 1 → Practice 1 → back → forward → Learning 1 → concept/exercise anchors in both directions.
  - Practice index → 3 → 4 → back; direct Learning URL; keyboard Enter on the stream switch.
  - All 14 former Day URLs return 200 with a canonical Practice URL.
  - At 320 px: both stream lists, "not yet published" groups, 14 Practice links, current lesson marked, no overflow; 0 page errors.
- **Browser:**
  - 200 route×width checks (1440/1024/390/320), 0 failures.
  - JS-off 50/50; Lesson 1 with JS off has 11 figures, 8 native checks, and stations disabled with a note.
  - No overflow at 200% zoom on 8 pages, including Learning 1, Practice 1 and both indexes.
  - Print: the Lesson 1 PDF has no navigation, switch or audio, and all 11 figures show; the combined manual opens all 43 disclosures; the Practice-only view opens 35.
  - Keyboard and skip link unchanged.
- **Visual review** (desktop and 320 px; `docs/cgts-01/01f/`): Lesson 1 top and §3/§5, Sprint entry cards, Practice 1 pairing box, Learning index, phone contents.
- **Regression vs live:** home, `/curriculum`, soundscape path + weeks 1–2, semester-1, ted-greene, systems, musical-universe and materials are identical. `visual.test.mts` "visual copy" fails identically on the untouched live base `3a75748` (pre-existing).

## Open limitations

- The Plogger PDF and Starer were not rechecked in this pass; the claims rest on the AMF records and are labelled as such in the lesson.
- Audio is a synthesized illustration.
- Physical guitar validation is still outstanding.
- Learning · Lessons 2–14 are deliberately not authored (owner review of this exemplar comes first).
- The AMF source branch `docs/cgts-01f-lesson-01-source` still needs owner merge into AMF main.

---

# CGTS-01G — complete Sprint 01 Learning textbook, Lessons 2–14 (2026-12-20)

**Contract:** AMF `implementation/CGTS-01G-COMPLETE-SPRINT-01-TEXTBOOK.md` at AMF `95e3394` (master v2.6, architecture v1.3 §§2, 5–9; owner acceptance of Lesson 1 as the standard). Owner request slk-C0CEW04C30V-1797699509.288679.
**Custody found:** release branch `feat/cgts-01-learning-channel-20261213` at `7b74883` (= remote, docs-only receipt over live `0949752`); live `/srv/amf-site/current` = `0949752` (unchanged by this work). This branch, `feat/cgts-01g-sprint-01-textbook`, starts from `7b74883`. No stale-main merge, no `.github/`, hooks off, Actions untouched.
**Status:** verified on a local production standalone build = **true** · merged = **false** · live = **false** (awaits exact-candidate release authorization).

## Canonical source (authored first, then vendored verbatim)

AMF branch `docs/cgts-01g-sprint-01-textbook` (from AMF main `95e3394`), final commit `f38d1b323bf2d1f9ad5f804845759a12b8b4851e`:
- `curriculum/t01/phase-01/day-02-textbook/` … `day-14-textbook/`: `lesson.md`, `meta.json` (figure captions, synthesized listening stations, deep links), `figures.py` + original SVGs, `REVIEW.md` (source and concept traceability table, checks performed, independent review section, open limitations).
- `day-01-textbook/meta.json`: Lesson 1's existing captions, stations (same sound, shared event format) and links. **Lesson 1 `lesson.md` unchanged** (blob `dab52dc`).
- `textbook-tools/`: `svgkit.py` (figure kit derived from Lesson 1), `lint_lesson.py` (renderer-syntax, link/anchor, station, first-use and plain-text-heading/summary validator; passes on the locked Lesson 1), `render_check.py`, `AUTHORING-BRIEF.md`, `REVIEW-BRIEF.md`, `manifest.py`; `sprint-01-textbook-manifest.md` (status, hashes, dependencies, Practice destination per lesson).
- Commits by group: `3f0ec7d` (Lessons 2–4), `10bc874` (5–7), `b450f3f`/`223d2b3` (plain-text summary/heading fixes), `47874da` (8–10), `f38d1b3` (11–14 + spelling + manifest).

**Process per lesson:**
- An author worked from the brief: the locked Lesson 1 as the standard, the exact Practice N, syllabus v1.2, the sequencing audit, the frameworks, and AMF source records.
- Every figure was rendered and inspected, and `lint_lesson.py` had to pass.
- A different reviewer then did an independent adversarial review-and-fix (the REVIEW.md "Independent review" section):
  - musical data recomputed against the syllabus, Practice and `music.ts`;
  - every station event checked;
  - figures re-rendered;
  - teach-before-use against Practice 1…N and the earlier lessons;
  - source claims traced to AMF records or checked public pages;
  - back-links added, re-teaching reduced to recall.
- The integrator re-checked lint, spelling and figure renders, and resolved cross-lesson issues.

**Examples of defects caught in review and fixed:**
- false CGN-02 alt text;
- the meaning of "tresillo";
- the habanera pattern;
- the hypermeter attribution;
- misattributed Callipari, Butler and voice-roles claims;
- a resonance figure that contradicted the syllabus's E2 pedal;
- a readiness chart that differed from syllabus §10;
- markup inside headings and summaries (now lint- and test-enforced).

## Per-lesson evidence (local production standalone)

| Lesson | Words | Figures | Stations | Checks | Units on page / manual | Practice anchors | Learning anchors | Lint |
|---|---|---|---|---|---|---|---|---|
| 1 The sound of a musical anchor | 6270 | 11 | 3 | 8 | 192/192 | 4 | 7 | OK |
| 2 A small melody inside E minor | 8570 | 8 | 3 | 11 | 302/302 | 6 | 8 | OK |
| 3 Two voices, one pulse | 8155 | 8 | 3 | 9 | 226/226 | 6 | 6 | OK |
| 4 Melodic identity and an answering ending | 8030 | 5 | 3 | 9 | 282/282 | 6 | 6 | OK |
| 5 Ground and Air — change the timing, not the pitches | 9133 | 8 | 3 | 12 | 253/253 | 7 | 8 | OK |
| 6 Son clave — a two-bar rhythmic relationship | 8268 | 5 | 3 | 10 | 221/221 | 8 | 8 | OK |
| 7 Make your first complete four-bar piece | 9338 | 4 | 3 | 18 | 282/282 | 8 | 9 | OK |
| 8 Transform the two-voice groove | 9996 | 5 | 3 | 10 | 276/276 | 9 | 8 | OK |
| 9 Rhythm Code — stops, rotations and accents | 10232 | 6 | 3 | 16 | 269/269 | 9 | 8 | OK |
| 10 A moving bass inside the same world | 8641 | 5 | 3 | 10 | 268/268 | 7 | 8 | OK |
| 11 Harmonic context and a possible middle voice | 10695 | 5 | 3 | 11 | 418/418 | 12 | 8 | OK |
| 12 Presence, space and return | 11239 | 6 | 3 | 12 | 260/260 | 11 | 8 | OK |
| 13 Still Current — assemble the musical journey | 10090 | 3 | 3 | 11 | 360/360 | 8 | 8 | OK |
| 14 Own the music — perform, vary and reflect | 11779 | 5 | 3 | 23 | 432/432 | 11 | 9 | OK |

Units = every non-empty source line (table cells split), found on the lesson page, in the Learning-only view and in the combined manual. Anchors = meta deep links verified against real ids. Every station pattern in all 14 lessons was clicked in Chromium and reported "Playing" (42 stations).

## App integration

- **Data-driven Learning lessons.** Any vendored `learning-NN.md` + `learning-NN.meta.json` pair is a published lesson. Both files are hash-checked at build, and publication state is derived from provenance. The same renderer handles all 14 lessons.
- **Stations play data.** They use a shared synth with exact sounding pitches and durations; Lesson 1 sounds as before.
- **Routes (+14 → 64 total):**
  - `/learn/lesson-01…14`;
  - `/learn/read-all`, the Learning-only continuous view.
- **Existing views:**
  - The Practice-only view is unchanged.
  - The combined manual places every Learning lesson before its Practice session, with orientation and both week reviews.
  - Former `/day-NN` aliases are unchanged.
- **Navigation and status:**
  - Learning prev/next runs 1→14; Lesson 14 ends at the Week 2 review and Sprint readiness.
  - Index, sidebar, status text and the reference figure index all reflect real availability (all 14 published, no placeholders).
- **Links:** sibling-lesson links (`day-NN-textbook/lesson.md#id`) map to `/learn/lesson-NN#id`. Framework, research and audit links render as private citations.

## Verification

- `tsc` clean. Production build OK, with the same 2 pre-existing warnings.
- `tests/cgts.test.mts` 44/44: a generic per-lesson test for each of the 14 lessons covers completeness, figures, stations, anchors, plain-text headings and summaries, first-use rules and asset hashes. Lesson 1 locked assertions are kept, and the provenance and route-count fixtures are updated.
- **Inventory:**
  - 64/64 routes return 200, and 10 invalid paths return 404.
  - All 14 Learning lessons are complete on their pages, in `/learn/read-all` and in `/read-all`.
  - The combined manual has 205 disclosures open (35 daily readings + 170 lesson checks), with daily text 1859/1859.
  - The Practice-only view has no Learning content; the Learning-only view has no Practice content.
  - Orientation is complete. 164 internal paths and anchors resolve. Failures [].
- **Walkthrough:**
  - Practice 1→14→readiness, with first use in order and 0 violations.
  - Learning index → Lesson 1 → Next … Lesson 14: every page is in the Learning stream, all images load, figure and station counts equal meta, and no identifier is named before its lesson.
  - Pairs, deep anchors, back/forward and the keyboard stream switch all work.
  - All 14 Day aliases return 200 with a canonical Practice link.
  - At 320 px: both stream lists are present, nothing is pending, and nothing overflows.
- **Browser:**
  - 256 route×width checks (1440/1024/390/320), 0 failures.
  - JS-off 64/64.
  - No overflow at 200% zoom.
  - Print: the combined manual opens 205/205; the Learning-only view opens 170/170 with audio hidden; Lesson 1 prints its figures with no chrome.
  - Keyboard and skip link unchanged.
- **Regression vs live:** home, `/curriculum`, soundscape path and weeks 1–2, semester-1, ted-greene, systems, musical-universe and materials are identical.
- **Visual review:** lesson tops and key figures at 1440 and 390 px (`docs/cgts-01/01g/`), plus all figures inspected as PNGs at the source stage.

## Open limitations

- **Source books not reopened.** The books cited (Bodzsar, Ploger, Callipari, Starer, Nelson, Cone, Iler, Agres et al., Roediger & Karpicke) were not available. Locators are only those AMF records give, and conflicts between records are reported rather than resolved. Public pages were cited only where they were actually checked.
- **Listening claims.** Listening effects are hypotheses. Audio is synthesized, not a guitar recording.
- **No physical playing validation** of any fingering, coordination or timing.
- **Station endings.** The closing ending of Lesson 13's full-piece station rings for one beat, because the pattern is exactly 12 bars.
- **Owner merge.** The AMF branch awaits owner merge into AMF main, together with release authorization.

# CGTS-01H — bounded curriculum remediation of the independent audit, F01–F10 (2026-12-20)

Owner approval (slk-C0CEW04C30V-1797793929.914319): "yes address the 10 findings and verify the corrections." Standard:
[CGTS-01G independent curriculum audit](https://github.com/epaulson2/AMF/blob/546f24c34b236bcc70db0c7bdf6aa54c5881fc55/04-curriculum/classical-guitar-trance/implementation/CGTS-01G-INDEPENDENT-CURRICULUM-AUDIT-2026-12-20.md)
(AMF `546f24c`, §4 owner-verified source observations, §5 F01–F10, §6 gate). Custody confirmed before edits: AMF candidate
`f38d1b3` (ancestor of the audit commit), app candidate `c1d946e`, live `0949752` (unchanged; ancestor of this branch).
Child branches: AMF `docs/cgts-01h-sprint-01-remediation` (from `f38d1b3`), app `feat/cgts-01h-sprint-01-remediation`
(from `c1d946e`). Nothing merged, nothing deployed. The finding-to-evidence closure table is the pinned AMF receipt
`04-curriculum/classical-guitar-trance/implementation/CGTS-01H-CLOSURE-RECEIPT.md`.

## Canonical source first, then exact vendoring

- AMF `1333baa` (authored pass: five authors, one per lesson group, under `textbook-tools/REMEDIATION-BRIEF.md`), then
  `eb01f19` (three independent verifiers who did not author those lessons; 25+ residual defects fixed in place; sustain-note
  wording; manifest). Every lesson REVIEW.md carries "CGTS-01H remediation" and "CGTS-01H independent verification".
- Vendored with `docs/cgts-01/01h/tools/vendor_lessons.py eb01f19 1…14` (bytes via `git show`, so the snapshot equals the
  commit): 28/28 lesson files equal their `eb01f19` blobs; 76/76 lesson figure assets equal their recorded blobs;
  `PROVENANCE.json` `upstream_commit` = `eb01f19bc67194c5205ea6aa1db74af903aa2614`. Non-lesson snapshots (daily manual,
  syllabus, guide, overviews, outlines) unchanged.
- Lesson 1: only the owner-approved F04 provenance correction — blob `dab52dc` → `4df409c`, three passages, 3 lines; meta
  `93db490` unchanged (unit test asserts both).
- No station `events`/bars/timbre/click, Practice, syllabus, score or deep-link change (scripted comparison of all 14 metas
  against `f38d1b3`: 0 changes).

Per-lesson before/after (blobs, words, core-path words, check split, panels, recall cards, reading path):
[01h/lesson-table.md](01h/lesson-table.md).

## App changes (CGTS paths only)

| Finding | Change |
|---|---|
| F05 | `lib/cgts/synth.ts` (new, pure, shared by player and offline verification): the default envelope is byte-for-byte the Lesson 1 code path; opt-in per pattern `sustain` (audible until a 60 ms release at the written end: reading tone holds level, pluck decays gently, never below ≈ −10.5 dB of attack), `returnBars` (bar 1 replayed after the pattern as an audible loop seam, labelled "Return to bar 1 … (loop seam)"), `tail` (unmetered closing ring, "Closing ring · outside the meter"). `Listen.tsx`: one station at a time (starting another stops the first). |
| F08 | On ≤ 620 px every wide lesson/notation figure shows a "↔ swipe sideways … or open it full size" cue and scroll-edge shadows; figures stay keyboard-focusable scroll regions (arrow keys scroll). Learning page: more than four Practice deep links collapse into "Jump to a part of Practice N (k links)"; the primary Practice link stays visible. |
| F09 | Reading-path box from `meta.path` (core reading minutes at 220 wpm excluding optional sections and Deeper study panels; optional sections linked; "You can begin Practice N after §…"; "Nothing here has to be finished before you pick up the guitar"); "Optional excursion" heading badges and "· optional" in the contents. Disclosures now say what they are: "Deeper study · optional" (summary prefix `Deeper study:` shown as kicker) vs "Check · answer inside" (Lesson 1's 7 checks were previously mislabelled "Deeper study · optional"). Print and both continuous views open everything. |
| F10 | `::: {.recall #recall-… title="…"}` blocks render as "Recall card" asides; the Learning index lists all seven cards with deep links. |
| Tests | Unit: Lesson 1 F04 blob + unchanged meta; per lesson reading path, recall-card shape, station flags; synth timeline/labels and "Lesson 1 uses no new flags". Browser inventory/walkthrough adapted to the kicker and the collapsed link list. |

## Verification (local production standalone, port 3391, final content `eb01f19`)

- `tsc` clean; build OK (the 2 pre-existing Turbopack warnings); unit tests **45/45**; lint OK for all 14 lessons.
- Inventory: **64/64** routes 200; 10 invalid → 404; **166** internal paths/anchors; every lesson's source units on its page,
  in Learning read-all and the complete manual (L1 192 … L14 472, 0 missing); complete manual 246/246 disclosures open; daily
  text 1859/1859; **35** Practice readings; Practice/Learning continuous views separate.
- Walkthrough: Practice 1→14, Learning 1→14 (figures/stations/images per meta, pairs both ways), 14/14 legacy day aliases,
  first-use 0 violations, 320 px no overflow — pass.
- Browser suite: **256** page×width runs, 0 failures; keyboard (skip link, summary Enter, focus outlines); JS-off; 200 % zoom;
  print (246 readings open; Learning read-all 211/211 checks open).
- CGTS-01H browser checks (`01h/browser-01h.json`): **185/185** — reading path on L2–14 (absent on locked L1) with resolving
  links; badges = contents marks; every disclosure labelled check or deeper; 7 recall cards visible and indexed; long deep-link
  lists collapsed; at 320 and 390 px every overflowing figure shows the cue and is focusable, no page overflow; Lesson 11 map
  scrolls by keyboard (0 → 240 px at 320); desktop figures fully visible; second station stops the first; Lesson 14 looping
  variant reaches "Return to bar 1 · beat 1 (loop seam)"; closing variant shows "Closing ring · outside the meter" then finishes.
- Audio playback: all 42 stations, every pattern plays (`01h/stations-playback.json`).
- **Waveform evidence** (`01h/F05-waveform.md`): offline Chromium renders of all 130 patterns with the baseline and candidate
  synth. 75/75 unflagged patterns (incl. all 6 Lesson 1 patterns) have identical envelopes. Held/ringing/retained notes now
  sit 2–23 dB below the pattern peak at the judged moment (before: 32–43 dB below, i.e. effectively inaudible under the bass),
  while rests/released/absent states stay at −93 dBFS to digital silence; reattack and untied onsets show a ≈ 48 dB release dip
  at the boundary that a tie/hold does not; the Lesson 13/7/14 closes ring ≈ 10–13 dB below attack 1.5 beats after the final
  barline (before: silent) and the loops audibly return to bar 1 (before: silent).

## Open limitations

- Original books were not reopened by us; owner-verified locators/facts come from audit §4 only, and page-by-page pairing within
  the owner-checked ranges follows AMF records (stated in each source note). Starer, Nelson, Ploger primary materials etc.
  remain unchecked.
- Waveform evidence measures the synthesized output; nobody listened on speakers for this receipt beyond automated playback, and
  analytical sustain is deliberately less guitar-like (stated in each station description). No physical playing validation.
- Core reading paths remain substantial (≈ 26–47 min per lesson); the remediation discloses and paths depth rather than cutting
  it, as F09 requires. Lessons grew 104–1,562 words (source teaching, precision, panel/summary text).
- Phone users must scroll wide figures sideways (now signposted); figures are not re-laid-out for phones.
