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
