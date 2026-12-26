# Thirds-Chain Workshop R2 — introductory overview chapter: candidate receipt

**Request:** slk-C0CEW04C30V-1798299362.724259. This responds to owner feedback on the live workshop:
> it just dives right into the use of it … What is the system? What are its benefits? How does it work? … make this like a kind of a mini textbook

**Status:** verified **candidate** for independent review. **Not deployed.** Releasing it needs exact-SHA authorization. Live remains `7fdac8101338b9eb549b1bb4fef75607a2537fa5`.

## Lineage

| Item | Value |
|---|---|
| Canonical source | AMF `534e49fb0bfaba9a043bcb85da21f41f5e80a340`. It is a single commit directly on R1 `70f6b16` (branch `research/shared-video-channel-research-pilot-2026-12-25`, path `04-curriculum/thirds-chain-workshop`). |
| App base | `3953b08510bc87d5384c22b2e44e2317ac227582`: the live-release receipt, which is docs-only on top of live `7fdac81` |
| Candidate branch | `feat/thirds-chain-overview-r2` (this commit). It is a clean child of the live lineage. |

No research branch, stale `main` or other session's work was merged. Only the canonical workshop files were re-vendored.

## Source delta (vendored byte-for-byte)

[PROVENANCE.json](../../lib/thirds-chain/PROVENANCE.json) now lists **17 files** (previously 16), each with its git blob id and SHA-256. [vendor_workshop.py](tools/vendor_workshop.py) reproduces the copy and now requires the SVGs on disk to match the manifest exactly.

- **`README.md`** (blob `908df6e`) changes in two ways:
  - The title-block lead and payoff are revised, and the old "How to use it" paragraph is replaced. Its guidance now sits in the chapter's last subsection.
  - The new unnumbered chapter **"Overview — Understanding the Thirds-Chain Model"** is about 2,860 words in nine subsections.
  - Everything from "## 1 ·" through the back matter is **byte-identical to R1**. A unit test pins its SHA-256 (`14342176…`).
- **`figures/00-one-chain-many-readings.svg`** (Figure 0, blob `5c36720`, SHA-256 `728fda55…`) is new and matches its manifest entry.
- **`visual-manifest.json`** has 14 figures. **`VERIFICATION.md`** has the R2 note.
- Figures 01–13 are **unchanged**: the same blobs as R1.

## Implementation

- **Parser** ([workshop.ts](../../lib/thirds-chain/workshop.ts)):
  - It parses the unnumbered overview chapter first, so the figures run in reading order 0–13.
  - Each subsection gets a short, stable anchor: `#the-idea`, `#foundations`, `#mechanism`, `#one-chain-many-readings`, `#why-it-works`, `#benefits`, `#musical-example`, `#amf-framework`, `#how-to-learn`.
  - The build fails on any unknown, missing or reordered subsection, any text before the first subsection, an unexpected figure count or order, or any unplaced source section.
  - The seven numbered benefit paragraphs (`**1. …**`) are grouped as a list of cards with their text unchanged. Only the benefits section matches this rule, and sections 1–10 render as before.
- **Overview route** (`/curriculum/thirds-chain-workshop`), restructured as an introductory chapter (top to bottom):
  - Page top: kicker, title and status line, then the source lead and payoff.
  - Three actions: **Begin with the overview ↓**, **Go to the ten sections** and **Whole workshop on one page**.
  - Local contents, **"In this overview"**, which deep-links all nine subsections and then the ten sections and the answers. It sits before the chapter text, in two columns on desktop.
  - The full chapter, as a semantic `<h2>` with nine `<h3>` subsections: readable prose, the three source tables, Figure 0 in "one chain, many readings", and the benefit cards.
  - A "Continue to section 1" link, then the existing ten-section map, answers/reference and related-systems note.
  - The sidebar's "On this page" lists the nine subsections, with scroll tracking. On phones, the compact "Workshop contents" menu sits above the page.
  - No conceptual text is placed in a collapsed panel.
- **`/read-all`**: the overview chapter is the first chapter, before section 1, with ids prefixed `ov-`.
- **Tables:** tables whose body cells average more than 30 characters (2 in the overview and 4 elsewhere in the workshop) stack as labelled rows on screens ≤ 560 px. The column header is copied onto each cell, so no column is cut off. Compact reference grids, such as the seventh-chord codes, stay as tables. The text is unchanged.
- **Reuse:** it uses the existing CGTS teaching UI and stylesheet. Workshop-specific rules stay in `tcw.css`, scoped to `.tcw-root`.

No dependency, configuration, deploy, workflow, database or infrastructure changes.

## Verification (local production build, staged exactly as `deploy/release.sh` stages it, with publication holds removed)

| Check | Result |
|---|---|
| `tsc --noEmit` | clean |
| `next build` | OK; same 2 pre-existing Turbopack warnings; 15 workshop routes prerendered |
| ESLint (workshop files) | clean |
| Unit tests `tests/thirds-chain.test.mts` | **12/12**. They cover: 17-file blob and SHA-256 fidelity; 14 manifest SVG hashes plus accessibility and no-script checks; 10 sections, 9 exercises and answer panels after their Checks; figures 0–13 in order; **every non-empty README line represented**; overview structure and source order (Figure 0 in the readings subsection, 7 benefit cards); sections 1–10 byte-identical to R1; links; routes; and the answer-key recomputations. A new test checks **Figure 0 and the overview examples against independent interval arithmetic** (details below the table). |
| CGTS unit tests | 45/45 |
| Browser `tests/browser/thirds_chain_browser.py` | **625 checks, 0 failures**. This is the full R1 suite (15 routes at 1280/390/320, 404s, figures, links, 9 answer panels, keyboard, deep links, JS-off, zoom, print, cross-links) plus the overview checks listed after the table. |
| CGTS regression | inventory **64/64** routes (failures `[]`); walkthrough PASS; browser **256** page×width runs, **0 failures** |

**Figure 0 arithmetic** (unit test):
- The chain D F♯ A C♯ E G B D has code `1010010`.
- The SVG's chord-tone labels 1–15 and its operation labels are correct.
- D triad `10`, Dmaj9 `1010` and the A7 window `100` all fall inside the chain.
- The scale order is D E F♯ G A B C♯.
- The closure arithmetic is 24 = 3×4 + 4×3, against 21 for seven minor thirds.
- The prose examples check out: D 01/00/11, D7 and Dmaj7, G `101`, F♯m over D = Dmaj7, A over D, Dorian vs Aeolian (sixth only), and the D minor pentatonic candidates E/E♭ and B/B♭.

**Overview browser checks**, at 1280, 390 and 320 px:
- nine `h3`s in order under the chapter `h2`;
- local contents with 9 links, placed before the chapter and within 2.5 screens;
- the "ten sections" link appears before the chapter;
- Figure 0 sits in the right subsection;
- 7 benefit cards;
- 3 tables, each in a focusable region;
- on phones, no table is cut off and the 2 text-heavy tables stack with labels;
- body text ≥ 16 px with a measure ≤ 760 px;
- no conceptual text is collapsed.

Also checked:
- The `#benefits` deep link lands on the subsection.
- The sidebar lists the 9 subsections.
- read-all puts the overview first, with its 9 subsections, Figure 0, 14 figures and 9 open answers, and has no duplicate ids.
- JS-off renders the whole chapter.
- Print shows the chapter and hides the screen-only contents.

**Screenshots inspected** (in [evidence-r2/](evidence-r2/)): at 1280, 390 and 320 px — the page top, chapter start, chapter middle ("why it works"), benefits, the AMF crosswalk and Figure 0. Also the local contents and a compact section table at 390. Print PDFs: overview 11 pages, read-all 33 pages (R1: 25).

## Limitations (unchanged from R1 unless stated)

- **Figure 0 scrolls on phones.** It keeps its ≥ 700 px legible width, like figures 1–13, and is signposted and keyboard-scrollable with a full-size link. Fitting it to 390 px would shrink its labels to about 6 px.
- **Placeholder system pages.** The TPS, PCS, SHAPE and mastery-levels pages are still placeholders.
- **Draft status.** It is a teaching draft with no physical playing test, learner-utility measurement or audio.
- **Private provenance.** The research provenance stays private and is shown as text.
- **Local verification only.** Nothing was deployed.
