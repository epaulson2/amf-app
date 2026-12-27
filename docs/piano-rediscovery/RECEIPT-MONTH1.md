# Piano Rediscovery — Month 1 native track candidate (receipt)

**Scope (owner request slk-C0CEW04C30V-1798385129.574399):** a new native AMF learning track, first month only:
- Introduction
- Program Overview, with the six-chapter roadmap
- Chapters 1–2 (Sprints 01–02, Weeks 1–4)
- Learning 1–4 and Practice 1–4

**Status:** candidate on branch `feat/piano-rediscovery-month1`. **Not deployed.** It stops here for independent verification. Nothing was changed in QCR sessions or worktrees, and there is no new video, narration or audio spend.

## Sources (pinned)

- **AMF source:** `dd5e236e57358faf01b8e1a382e5e255d2542d7f` on branch `docs/piano-rediscovery-master-plan-2026-12-26`. It merges:
  - the approved manuscripts `a99c558433eea7a24a3a4a35abd607c5657a90e6` (PROGRAM-INTRODUCTION, PROGRAM-OVERVIEW, sprint-01/CHAPTER, sprint-02/CHAPTER);
  - the corrected curriculum `ec30a9aed1d7bbfa1e021e7c666c9dfb36a08f28`.
- **Corrections made in `dd5e236`:**
  - L02 E03 description (C♯5 half, E5 quarter, quarter rest).
  - Printed final quarter rest in the write-in choices L02 E04 and L04 E07 (L02 E06 and L04 E08 already had it).
  - Chapter 2 §4.6 now uses the verified seam L04 E06–E09 instead of the provisional "until supplied" text.
  - Chapter 1 includes the optional two-bar E06.
- **Vendoring:** the 19 source files are copied byte-for-byte by `docs/piano-rediscovery/tools/vendor_month1.py` and recorded in `lib/piano-rediscovery/PROVENANCE-month1.json` (git blob and SHA-256). Lesson 1 is identical to the pilot's vendored copy.
- **App base:** the live lineage, not `main`. Live is `048386f`, and this branch is built on the PR-P02V candidate `6a237eb`, which descends from it. `origin/main` (`ca936d8`) does not contain the live release.

## Route inventory (14)

| Route | Content |
|---|---|
| `/curriculum/piano-rediscovery` | Track home: start here, the Month 1 chapters and lessons, the six-chapter roadmap with status, PRF-02 |
| `…/track-01/introduction` | PROGRAM-INTRODUCTION.md, complete; PRF-01 |
| `…/track-01/overview` | Roadmap/status table and PROGRAM-OVERVIEW.md, complete. Links into Chapters 3–6 are shown as text marked forthcoming, never as links. PRF-02 |
| `…/track-01/sprint-01` | Chapter 1: opening, the two weeks, reflection, and practice-and-review (sprint-01/overview.md) |
| `…/track-01/sprint-01/learn/lesson-01` | Chapter 1 Learning 1 (PRF-03–05), then the pilot Lesson 1 unchanged, with the Cream Steps / Eldrin film |
| `…/track-01/sprint-01/practice/lesson-01` (+ `/workbook`) | Pilot Practice 1 and its two-page workbook, unchanged apart from the new navigation |
| `…/track-01/sprint-01/learn/lesson-02` | Chapter 1 Learning 2 (PRF-06–08), then Lesson 2 complete with E01–E06 |
| `…/track-01/sprint-01/practice/lesson-02` | Practice 2 complete, with spreads and E01–E06 |
| `…/track-01/sprint-02` | Chapter 2: opening, the two weeks, reflection with "Looking back at Month 1", and practice-and-review |
| `…/track-01/sprint-02/learn/lesson-03` | Chapter 2 Learning 3 (PRF-09–11), then Lesson 3 complete with E01–E06 |
| `…/track-01/sprint-02/practice/lesson-03` | Practice 3 complete |
| `…/track-01/sprint-02/learn/lesson-04` | Chapter 2 Learning 4 (PRF-12–14), then Lesson 4 complete with E01–E09, including the printed seam |
| `…/track-01/sprint-02/practice/lesson-04` | Practice 4 complete, with spreads 4A and 4B |

**Navigation:**
- Masthead: Track, Introduction, Overview, Chapter 1, Chapter 2.
- Track contents sidebar, compact on mobile, with the current location and on-page sections. Chapters 3–6 are listed as forthcoming, with no routes.
- Breadcrumbs and a reading-order previous/next across all 13 reading pages.
- Learning ↔ Practice switch on every lesson.
- Each score reference in the chapter text links to the engraved score on its Learning page. No page shows raw ABC or JSON.

## Scores (27 = 6 + 6 + 6 + 9; 603 notes)

- **Rendering:** every score is engraved at its point of teaching.
  - Static SVG: the no-JavaScript and print view, `public/piano-rediscovery/track-01/scores`, built by `build_month1_scores.mjs` with abcjs 6.6.3 in headless Chromium.
  - Live abcjs engraving with listening buttons (synthesized; no recording).
  - A bar ribbon stating what each bar is:
    - **Beethoven m. N · 1802 edition** (solid outline);
    - **AMF inserted bar / your choice** (dashed);
    - **AMF reduction (not Beethoven's bass)** (dotted);
    - **Original AMF study.**
  - Plus a caption, a bar-by-bar plain-language reading, and source IDs.
- **Three-voice scores:** an upper voice and the triplet figure in the right hand, and the left hand. They play with the correct hand mapping. A shared-staff timing bug in highlighting was fixed (voices keyed by staff and voice).
- **Narrow screens:** at most two bars per line.

## Visual mapping (original figures, deterministic SVG from score data)

| Figure | Page · section | Drawn from |
|---|---|---|
| PRF-01 Home → Explore → Return; local loop vs onward route | Introduction §4 | — (concept) |
| PRF-02 Three months, six chapters | Overview "A spiral…"; Track home | roadmap |
| PRF-03 Pulse and pattern | Learning 1 · 1.1 | L01 E01 |
| PRF-04 Attack, hold and rest | Learning 1 · 1.2 | L01 E02, E04 bar 1 |
| PRF-05 C-major palette and broken bass (keyboard) | Learning 1 · 1.3 | L01 E01 bar 2, E03 |
| PRF-06 Two vs three subdivision (12-grid 0/6 vs 0/4/8) | Learning 2 · 2.2 | L02 E01 |
| PRF-07 C major and C♯ minor (keyboards) | Learning 2 · 2.3 | L02 E01, E02 cells |
| PRF-08 Laboratory 1 seam map | Learning 2 · 2.4 | L02 E03, E06 |
| PRF-09 Three roles, two hands (m. 9) and balance | Learning 3 · 3.1 | L04 E06 bar 1 |
| PRF-10 Dotted vs triplet (0, 9 vs 0, 4, 8 on 12) | Learning 3 · 3.3 | L03 E04 |
| PRF-11 Question, answer and space | Learning 3 · 3.5 | L03 E05; L04 E03 bar 4 |
| PRF-12 E major / E minor (keyboards) | Learning 4 · 4.3 | L04 E02 |
| PRF-13 Common tones (keyboards) | Learning 4 · 4.4 | L04 E05 |
| PRF-14 Laboratory 2 seam map | Learning 4 · 4.6 | L04 E06, E08 |

**How the figures are built:**
- **Keyboards:** true layout (groups of two and three black keys), with note names and octaves (middle C = C4).
- **Non-colour cues:** square = left hand, circle = right hand, role letters (R, 3, ♭3, 5), dashed rings for shared or common tones, and a dashed circle for an optional note that is not in the score.
- **Colour:** canonical AMF interval fills from `lib/cgts/music.ts`, with the reference stated.
- **Text equivalents:** each figure has a title, description, caption and "How to read this figure".

## Tests and QA (this candidate)

- **`tests/piano-rediscovery-month1.test.mts`** (13 tests) checks:
  - vendoring is byte-identical;
  - abcjs output matches the oracle for all 27 scores (603 notes);
  - all 14 printed Beethoven bars equal the facsimile transcription;
  - write-in final rests;
  - bar provenance;
  - every chapter paragraph is rendered exactly once;
  - link mapping, including no raw JSON or private targets;
  - privacy;
  - figure facts against the scores;
  - keyboard geometry;
  - engravings are fresh against the current ABC;
  - the route inventory.
- **Existing suites:** with the pilot (`piano-rediscovery.test.mts`) and CGTS (`cgts.test.mts`) suites, 68 of 68 tests pass.
- **`next build`:** succeeds, with all 14 routes prerendered statically. ESLint is clean on the changed code.
- **Browser QA:** run with `docs/piano-rediscovery/tools/qa_month1.mjs`; results in `evidence-month1/qa-month1.json`.
  - **Coverage:** all 14 routes at 1280, 390 and 320 px, and at 200% zoom (640 px).
  - **Per-route checks**, with zero failures:
    - HTTP 200;
    - no console or JavaScript errors;
    - no page-level horizontal overflow;
    - one h1 and no skipped heading levels;
    - alt text on every image and a title/description on every figure;
    - every score engraved live;
    - no raw ABC, JSON or private text;
    - every in-page anchor resolves.
  - **Links:** all 51 internal link targets return 200.
  - **JavaScript off:** static engravings and figures are present.
- **CGTS regression:** six routes at 1280 and 320 px, all 200 with no errors or overflow.
- **Print** (Chromium, US Letter):
  - Each exercise and its score stay on one sheet; each spread page starts a new sheet.
  - Printed staves use the static engraving at intrinsic size (staff 31 px ≥ 7 mm).
  - Sheet counts: Practice 2 = 6, Practice 3 = 5, Practice 4 = 8, pilot workbook = 2.

## Open checks (not performed, not claimed)

- **Physical print proof** at actual size, binding margin and readability on a music stand. The web print uses more sheets than the workbook targets (3/2/4), which the contract allows ("more pages are preferred to small, dense scores"). The compact two-page spiral workbook has not been built, as instructed.
- **Real-keyboard playability** of every study and seam, including m. 16's ninth (not in Month 1), the m. 9 and m. 10 octaves, and the reductions.
- **Listening check** of the synthesized playback. No new audio was produced. Lesson 1 keeps the existing film.
- **Human editor's second reading** of the transcribed seams (mm. 9–10 in Month 1). Two independent machine-assisted readings agree.
- **Learner edition match.**
- **Manual screen-reader and keyboard-only walkthrough**, beyond the automated structure checks.
- **Narrow screens:** dense figures scroll sideways inside a labelled region (the CGTS pattern), not reflowed.
- **Practice 1 differs in format from Practice 2–4.** It remains the approved pilot page (lesson §7 and the pilot workbook) rather than a render of the canonical `practice.md` spread.
