# Thirds-Chain Workshop — native AMF site section: candidate receipt

**Request:** slk-C0CEW04C30V-1798251067.630429. Implement the supplementary teaching reference as a native AMF section, not a course and not a change to AMF systems.
**Status:** verified **candidate** for independent review. **Not deployed.** Release needs the established AMF authorization for this exact SHA.

## Lineage

| Item | Value |
|---|---|
| Canonical source | AMF `70f6b163087d94dc81f5968631318389a60bacfe`, branch `research/shared-video-channel-research-pilot-2026-12-25`, path `04-curriculum/thirds-chain-workshop` |
| App base | `4d7dff1c645990f19c0ec4d353b44c3a3b0a6a90` (`feat/cgts-01h-sprint-01-remediation`; docs-only on top of live `f5403f1`, which is an ancestor) |
| Candidate branch | `feat/thirds-chain-workshop-companion` (this commit) |

Neither the research branch nor stale app `main` was merged. Only the workshop's canonical files were vendored, and nothing else from the research branch reaches the app.

## Placement rationale

- **Route:** `/curriculum/thirds-chain-workshop`.
  - It mirrors the canonical AMF path `04-curriculum/thirds-chain-workshop`, exactly as `04-curriculum/classical-guitar-trance` maps to `/curriculum/classical-guitar-trance`. It is reached from the `/curriculum` hub through a tile labelled **"Companion reference · supplementary"**.
  - It was **not** added to `/systems`. That index is defined as "the nine sub-systems", and the workshop states it is not a new AMF subsystem.
- **Cross-links instead:**
  - `/systems` gains a companion note ("not a tenth system").
  - The TPS (guitar and piano), PCS and SHAPE pages each gain one line naming the companion and the relationship.
  - The workshop links to TPS, PCS, SHAPE and PDC.
  - Other system pages are unchanged.
- **UI:**
  - It reuses the qualified CGTS teaching components and stylesheet: masthead, sidebar and compact contents, prose, scrollable tables and figures with the swipe hint and keyboard scrolling, native `<details>` panels, previous/next, skip link and print rules.
  - Workshop-specific rules are limited to `tcw.css`.
  - The separate HTML edition is **not** embedded.

## Routes (15, all statically prerendered)

`/curriculum/thirds-chain-workshop`:
- overview;
- `/two-operations`, `/four-triads`, `/seventh-chords`, `/closed-chain`, `/sliding-windows`, `/extensions`, `/tps-placement`, `/pentatonic`, `/spelling-and-limits`, `/practice-lab`, which are sections 1–10;
- `/answer-key`, `/reference` (compact reference plus practical evaluation), `/provenance` (provenance and boundaries plus the canonical verification record);
- `/read-all` (every section on one page, all answers open; for printing).

Unknown slugs return 404.

## Content fidelity

- **Vendored byte-for-byte** (git blobs; [PROVENANCE.json](../../lib/thirds-chain/PROVENANCE.json) records the blob id and SHA-256 of all 16 files):
  - `README.md` (canonical text), `visual-manifest.json`, `VERIFICATION.md`, and all **13 original SVGs**;
  - [vendor_workshop.py](tools/vendor_workshop.py) reproduces the copy from the AMF commit.
  - Not vendored: the generated HTML edition, figure and reader builders, and the verifier. Those stay canonical in AMF.
- **Parsing** ([lib/thirds-chain/workshop.ts](../../lib/thirds-chain/workshop.ts)) splits the README into overview, 10 sections and 3 reference pages.
  - A unit test proves **every non-empty README line** is represented, so no teaching text is summarised or dropped.
  - The build fails on any unexpected heading, figure without a caption or manifest entry, unmapped link, or missing exercise "Check".
- **Exercises:** each of E1–E9 keeps its source text. Its answers appear in a closed **"Answer and listening key · try first"** panel placed *after* that exercise's **Check** paragraph, so prerequisite material is never hidden.
  - The panels repeat the source answer-key row (theory and musical check; the E9 spelling note).
  - The full key page gives each answer an anchor and a link back to its exercise.
- **Links:**
  - Source links resolve to site routes: provenance → `/provenance`; mastery levels → `/pedagogy/mastery-levels`; TPS quick references → `/systems/tps-*/quick-reference`; PCS → `/systems/pcs`.
  - Links into the private AMF repo (research records, design rules, visual standard) are shown as text marked "not published on this site". Nothing links to the private repository.
- **No** external artwork, recordings, reconstructed protected music or audio.

## Verification (local production build, staged exactly as `deploy/release.sh` stages: publication holds removed)

| Check | Result |
|---|---|
| `tsc --noEmit` | clean |
| `next build` | OK; workshop routes prerendered; 2 warnings, the same pre-existing pair as the live release |
| ESLint (new and changed files) | clean |
| Unit tests `tests/thirds-chain.test.mts` | **10/10**: blob and SHA-256 fidelity (16 files); SVG manifest hashes, accessible `<title>`/`<desc>`/`role="img"` and no scripts or remote refs; 10 sections / 9 exercises / 13 figures; answer panel after each Check; no source line dropped; link mapping; route registry; independent recomputation of answer-key facts E1–E5, E8, E9 (spelled stacks, chain codes, ii–V–I in four families, pentatonic completions) |
| CGTS unit tests | 45/45 (unchanged) |
| Browser `tests/browser/thirds_chain_browser.py` | **560 checks, 0 failures** (detail below) |
| CGTS regression | inventory 64/64 routes, failures []; walkthrough PASS; browser suite 256 page×width runs, 0 failures (no overflow, broken images, console errors or failed requests; print 246 readings open) |
| Page-text comparison against live | `/`, CGTS hub and Lesson 11, soundscape path, semester-1, ted-greene, materials, musical-universe, pedagogy, `/systems/pdc`, `/systems/rxp`, `/systems/tps-piano/quick-reference`: **identical**. `/curriculum`, `/systems`, `/systems/tps-guitar`, `/systems/pcs`, `/systems/shape`: differ **only** by the added companion tile or line. |

**Browser detail** (1280 / 390 / 320 px):
- **Routes:** all 15 routes 200; 3 unknown slugs 404; one `<h1>` each; no page-level horizontal overflow; all images loaded; no console or page errors; no failed or 4xx requests.
- **Figures:** all 13 distinct figures present.
  - Every figure has alt text and its source caption, and sits in a keyboard-focusable region.
  - Desktop shows each figure whole.
  - On phones each figure keeps ≥ 700 px width, so the smallest SVG label is ≈ 12 px, and the swipe cue shows when it overflows.
- **Links:** 62 internal links → 200, including the TPS/PCS/SHAPE/PDC cross-links; all in-workshop fragments exist.
- **Answer panels:** 9 panels closed by default, each directly after its Check paragraph. Enter on the summary opens one.
- **Answer key:** the `#answer-e5` deep link lands on E5, and "Back to exercise" returns to its section anchor.
- **One-page edition:** `/read-all` has 9 open answers, 13 figures and no duplicate ids.
- **Accessibility and print:**
  - the skip link is reachable after the site header (10 Tabs, as in CGTS) and moves focus to the content;
  - with JavaScript off, all 15 routes render and the native disclosures still open;
  - at 200% zoom, no overflow;
  - in print, navigation is hidden (`read-all` prints at 25 pages).
- **Cross-links:** `/curriculum`, `/systems` and the 4 related system pages link to the workshop; `/systems/pdc` and `/systems/rxp` are unchanged.

Screenshots and the JSON report are in [evidence/](evidence/).

## Limitations

- **System pages are placeholders.** The live TPS, PCS and SHAPE pages, and `/pedagogy/mastery-levels`, currently show the site's "not available on this site yet" notice, because their source material is unpublished. The cross-links resolve, but they don't yet reach published system content. No system content was added.
- **Phone figures scroll sideways.** They are signposted and keyboard-scrollable, with a full-size link. The 13 canonical SVGs were not redesigned.
- **Draft status.** The workshop is a learner-facing teaching draft. Its mathematics and diagrams are verified, but there is no physical playing test, learner-utility measurement or audio. The site states it is supplementary and not a course.
- **Research provenance is private.** The provenance page names the private AMF research records and the pinned commit but cannot link them.
- **Local verification only.** All of the above ran against a local production build. Nothing was deployed, and production, its database, its infrastructure, the dependencies (installed only from the existing lockfile) and the workflows are unchanged.
