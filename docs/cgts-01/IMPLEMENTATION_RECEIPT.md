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
