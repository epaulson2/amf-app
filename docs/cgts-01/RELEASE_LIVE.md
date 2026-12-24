# CGTS-01 + CGTS-01E — live release

**Released:** 2026-12-13 18:26 EST · **Live SHA:** `c9221552ccdc766f3b21c2ed970029d726874a7b` (branch `feat/cgts-01-learning-channel-20261213`) · **URL:** https://amf.queencityredline.com/curriculum/classical-guitar-trance
**Previous live / rollback target:** `f9e08a2c4beb5e38ecbe275f616f7b31065f7fd1` (release dir retained; rollback = `sudo ln -sfn /srv/amf-site/releases/f9e08a2c4beb5e38ecbe275f616f7b31065f7fd1 /srv/amf-site/current && sudo systemctl restart amf-site.service`).
**Source merge status:** not merged (main remains stale at `ca936d8`; not a deployment base). **Release status:** live and verified. **Physical guitar validation:** outstanding.

## Preflight (before cutover)
- Live was still `f9e08a2` and is an ancestor of the candidate; remote ref = local HEAD = `c922155`; worktree clean.
- Non-CGTS diff vs live: `app/curriculum/page.tsx` (tile), `components/Nav.tsx` (More entry), removal of the malicious workflow file. No `.github/`, no repo hooks (`core.hooksPath=/dev/null`), no npm lifecycle scripts. Actions not touched; workflow 368242248 reports `deleted`.
- Owner authorization in the CGTS release request; existing sudo for the release user. Released with `deploy/release.sh` from a fresh clean clone checked out at the exact SHA (established procedure). No production data or infrastructure change.

## Live acceptance (public URL)
- Service active, NRestarts 0; only journal entry is the old process's expected SIGTERM (143) on the scripted restart.
- `tests/browser/cgts_inventory.py` on the live URL: 18/18 routes 200 (one H1 each); 8 chapters; 35/35 readings (35 open on read-all); workshops A,C,D,B,E,F,G in chapters 1,2,3,4,6,7,8; 6/6 CGX images; 1254/1254 guide text units; 332/332 syllabus units; 52 internal paths + anchors; unknown CGTS routes 404.
- All 24 asset IDs served byte-identical to provenance (27 files incl. 3 corrected derivatives). Publication-hold files absent from the release and answered 403 (55/55).
- `tests/browser/cgts_browser.py` on the live URL: 72 route×width checks (1440/1024/390/320), 0 failures (no overflow, broken images, console errors or failed requests); skip link, keyboard disclosure, JS-off, 200% zoom, print (35 readings, chrome hidden).
- Navigation: More → Guitar Trance (CGTS), mobile menu, /curriculum tile → Track → Phase → Sprint → Chapter 1, back/forward, chapter 8 → reference — all reach the expected URLs, no page errors.
- Regression vs pre-release live snapshot: `/`, `/curriculum/soundscape-path`, Ajourné weeks 1–2, `/curriculum/semester-1` (HLS-era curriculum), `/ted-greene`, `/systems`, `/musical-universe`, `/materials` main text identical; `/curriculum` differs only by the CGTS tile.

---

# CGTS-01D — live release (integrated fourteen-day Sprint 01)

**Released:** 2026-12-13 21:27 EST · **Live SHA:** `4e8e30200e4df5594eee53ec8949b552c6cd12dc` (branch `feat/cgts-01-learning-channel-20261213`) · owner authorization slk-C0CEW04C30V-1797215136.769349
**Sprint:** https://amf.queencityredline.com/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01 · **Day 1:** https://amf.queencityredline.com/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01/day-01
**Previous live / rollback target:** `c9221552ccdc766f3b21c2ed970029d726874a7b` (release dir retained; rollback = `sudo ln -sfn /srv/amf-site/releases/c9221552ccdc766f3b21c2ed970029d726874a7b /srv/amf-site/current && sudo systemctl restart amf-site.service`). Not needed.
**Source merge status:** not merged (main not a deployment base; no stale-main merge). **Physical guitar validation:** outstanding.

## Preflight
- Live was `c922155` as expected and is an ancestor of the candidate; remote ref = local HEAD = `4e8e302`; worktree clean.
- Non-CGTS diff vs live: `app/curriculum/page.tsx` tile wording only. `package.json`/lock, `deploy/`, `next.config` unchanged; no `.github/`, no npm lifecycle scripts, `core.hooksPath=/dev/null`. No workflow executed or re-enabled; Actions not touched (workflow 368242248 independently confirmed deleted).
- Released with `deploy/release.sh` from a fresh clean clone checked out at the exact SHA (npm ci, tsc, build, staged copy, publication-hold removal, symlink, restart). No production data or infrastructure change.

## Live acceptance (public URL)
- Service active/running, NRestarts 0, no warning-level journal entries after cutover.
- `cgts_inventory.py`: 32/32 routes 200 (one H1 each); invalid day/chapter/track routes 404; 14 days with 35/35 deeper readings on day pages; 8 reference chapters with 35/35 readings and 1254/1254 text units; read-all 1781/1781 daily text units, 35/35 readings open, 20 figures, 6 CGX images; syllabus 332/332 units; 66 internal paths + anchors resolve; failures [].
- Assets: 27/27 files under `/cgts/` (24 asset IDs incl. 3 corrected derivatives, 6 CGX) byte-identical to the repo; publication-hold 55/55 answer 403 and are absent from the release.
- `cgts_walkthrough.py`: Start Day 1 → Next through Days 1–14 in order, sidebar marks each current day, Day 14 → Sprint `#readiness`. First use: B0 D1; M/R0, R0 D2; M-home D4; R1, clave D5; R2/R3, stop map D9; B1 D10; M-middle, Cmaj7 D11 — 0 violations, no route table before Day 7, 0 old-path hits, 0 page errors; mobile contents grouped Sprint/Week 1/Week 2/Reference, no overflow.
- Day 7 four-bar table (B0 + M/R0 ×2, M-home bar 3, loop/close bar 4) and Day 13 Still Current identifier and route tables render as in the syllabus.
- `cgts_browser.py`: 128 route×width checks (1440/1024/390/320), 0 failures; skip link + focus outlines, keyboard disclosure, JS-off, 200% zoom (no overflow), print (35 readings, chrome hidden).
- Navigation: More → Guitar Trance (CGTS), /curriculum tile → Track → Phase → Sprint → Start Day 1, back, Week 2 → Start Day 8, mobile menu — all reach expected URLs, no page errors.
- Regression vs pre-cutover live snapshot: `/`, soundscape path + weeks 1–2, semester-1, ted-greene, systems, musical-universe, materials identical; `/curriculum` differs only by the CGTS tile sentence.
- Reports: `docs/cgts-01/live-01d/`.

---

# Dec 18 revision — live release (revised first two weeks + CGN notation graphics)

**Released:** 2026-12-18 23:37 EST · **Live SHA:** `234ca92632ae69f052e1c7e3a0ba55feb5c4df80` (branch `feat/cgts-01-learning-channel-20261213`) · owner request slk-C0CEW04C30V-1797653507.897749; authority AMF `739ec7c`.
**Sprint:** https://amf.queencityredline.com/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01 · **Day 1:** https://amf.queencityredline.com/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01/day-01
**Previous live / rollback target:** `4e8e30200e4df5594eee53ec8949b552c6cd12dc` (`sudo ln -sfn /srv/amf-site/releases/4e8e30200e4df5594eee53ec8949b552c6cd12dc /srv/amf-site/current && sudo systemctl restart amf-site.service`). Not needed.
**Source merge status:** not merged (no stale-main merge). **Physical guitar validation:** outstanding.

## Preflight
- Branch head was `9d66584` (= remote), worktree clean; live was `4e8e302`, an ancestor of the candidate. Candidate diff vs live touches only CGTS paths, tests and docs; no dependency, deploy, config, `.github/` or hook change; Actions not touched.
- `deploy/release.sh` run from a fresh clean clone of the remote at the exact SHA (`core.hooksPath=/dev/null`). No production data or infrastructure change.

## Live acceptance (public URL)
- Service active, NRestarts 0, no warning-level journal entries after cutover.
- Inventory: 32/32 routes 200, invalid routes 404; 14 days, 35/35 readings on day pages and on chapter pages; read-all 1859/1859 daily text units, 35 readings open, 6 CGN (`d1/d2/d5/d6/d9/d12-fig-CGN-NN`) + 6 CGX; syllabus 334/334; 72 internal paths + anchors; failures [].
- Walkthrough Start Day 1 → Day 14 → Sprint `#readiness`: first use B0, Lap Map, ta ka D1; M/R0, R0, ta ki ta, half note D2; M-home, m8M/M4m, C/G D4; R1, clave, dotted, tie D5; R2/R3, stop map D9; B1 D10; M-middle, Cmaj7 D11 — 0 violations. Image sequence: CGN-01 D1, CGN-02 D2, CGN-03 D5, CGN-04 D6, CGN-05 D9, CGN-06 D12, each loaded, in the main lesson before the guitar application; CGX remain inside optional readings.
- Day 7 four-bar table and Day 13 Still Current identifier/route tables render as the syllabus.
- Assets: 33/33 served `/cgts/` files byte-identical to the repo (30 asset IDs incl. 3 corrected derivatives); 4 generated diagrams render; publication holds 55/55 → 403, absent from release.
- Browser: 128 route×width checks (1440/1024/390/320) 0 failures — no broken images, overflow or console errors; keyboard/skip link, JS-off, 200% zoom, print (35 readings, chrome hidden).
- Navigation: More → CGTS, /curriculum tile → Track → Phase → Sprint → Start Day 1, back, Week 2 → Start Day 8, mobile menu — all as expected.
- Regression vs pre-cutover snapshot: `/`, `/curriculum`, soundscape path + weeks 1–2, semester-1, ted-greene, systems, musical-universe, materials identical.
- Reports: `docs/cgts-01/live-dec18/`.

---

# CGTS-01F — live release (separate Learning / Practice streams, Learning · Lesson 1)

**Released:** 2026-12-19 11:30 EST · **Live SHA:** `0949752a6c98e669f4b2c5ee166466e377592cbc` (exact reviewed candidate; `feat/cgts-01f-learning-practice`, fast-forwarded into `feat/cgts-01-learning-channel-20261213` from `3a75748`) · owner approval slk-C0CEW04C30V-1797697558.885629.
**Canonical source merge:** AMF `main` fast-forwarded `d9c3e5a → c639d0fd12676fbd4553a6c6fd685c5fa3699aad` (only `day-01-textbook/lesson.md` + `REVIEW.md`); the lesson blob on main `dab52dc` = the vendored snapshot; PROVENANCE `upstream_commit` = AMF main.
**Previous live / rollback target:** `234ca92632ae69f052e1c7e3a0ba55feb5c4df80` (`sudo ln -sfn /srv/amf-site/releases/234ca92632ae69f052e1c7e3a0ba55feb5c4df80 /srv/amf-site/current && sudo systemctl restart amf-site.service`). Not needed.
**App main:** not merged (stale; not a deployment base). **Physical guitar validation:** outstanding.

## Preflight
- AMF main `d9c3e5a` and source `c639d0f` exactly as approved; fast-forward pushed with a lease on `d9c3e5a`.
- App candidate remote = `0949752`; live was `234ca92` (ancestor); release branch `3a75748` (ancestor) fast-forwarded with a lease. Candidate scope: CGTS paths, tests and docs only; no dependency, config, deploy, `.github/` or hook change; Actions untouched.
- `deploy/release.sh` from a fresh clean clone of the remote at the exact SHA (`core.hooksPath=/dev/null`). No production data or infrastructure change.

## Live acceptance (https://amf.queencityredline.com)
- Service active, NRestarts 0, no warning-level journal entries.
- Inventory: 50/50 routes 200; 10 invalid paths 404 (day-15/00/1, chapter-09, track-02, learn/lesson-02 and -14, practice/lesson-15 and -00, practice/day-01). Sprint overview and both week overviews/reviews complete on their pages and in the manual (19/12/9/11/9 units). Learning · Lesson 1 192/192 units, 11 figures, 3 listening stations, 8 checks, Practice link above §1; Learning index: only Lesson 1 linked, 13 "Not yet published". Practice 1–14 complete, each former Day address identical; combined manual 35 readings + 8 Lesson 1 checks open, 0 missing; practice-only view without Learning, 0 missing. 86 internal paths + anchors resolve; failures [].
- Walkthrough: Practice 1→14→readiness, first-use 0 violations; Sprint → Learning 1 → Practice 1 → back → forward → Learning 1 → concept↔exercise anchors; Practice index → 3 → 4 → back; direct Learning URL; keyboard stream switch; 14/14 Day aliases 200 with canonical Practice URL; 320 px week-grouped Learning/Practice lists (14 Practice links), no overflow; 11/11 Lesson 1 images loaded; 0 page errors.
- Audio: Lesson 1 stations enabled with JS, "Quieter third bar" plays (status and bar/beat position update) and stops; JS-off: disabled with note.
- Browser: 200 route×width checks (1440/1024/390/320) 0 failures; JS-off 50/50; 200% zoom no overflow (8 pages); print: Lesson 1 without nav/switch/audio, 11 figures; combined manual 43 open, practice-only 35 open; skip link/focus unchanged.
- Assets: 43/43 served `/cgts/` files byte-identical (incl. 10 Lesson 1 figures); publication holds 55/55 → 403, absent from release.
- Regression vs pre-cutover snapshot: home, /curriculum, soundscape path + weeks 1–2, semester-1, ted-greene, systems, musical-universe, materials identical.
- Reports: `docs/cgts-01/live-01f/`.

---

# CGTS-01H — live release (Sprint 1 Learning Lessons 1–14, audit findings F01–F10 remediated)

**Released:** 2026-12-20 23:08 EST · **Live SHA:** `f5403f1f2fe9afcb186db30030d16f316d604612` (exact reviewed candidate, branch `feat/cgts-01h-sprint-01-remediation`) · owner approval slk-C0CEW04C30V-1797825503.103039 / retry slk-C0CEW04C30V-1797825884.523169.
**Canonical source:** AMF `main` = `beef59211a5c375486e43a7c302db3c880177c5a` (PR #2), contains closure receipt `3c16108`; phase-01 tree identical to vendored source `eb01f19`.
**Previous live / rollback target:** `0949752a6c98e669f4b2c5ee166466e377592cbc` (`sudo ln -sfn /srv/amf-site/releases/0949752a6c98e669f4b2c5ee166466e377592cbc /srv/amf-site/current && sudo systemctl restart amf-site.service`). Not needed.
**App main:** not merged. **Physical guitar validation:** outstanding.

## Preflight
- Live was `0949752` (ancestor of candidate); no release in progress; remote ref = local = `f5403f1`, worktree clean. Diff vs live: 156 files, all CGTS paths/tests/docs; no dependency, config, deploy, `.github/` or hook change; Actions untouched.
- `deploy/release.sh` from a fresh clean clone at the exact SHA (`core.hooksPath=/dev/null`). No production data or infrastructure change.

## Live acceptance (https://amf.queencityredline.com)
- Service active, NRestarts 0, process cwd = release `f5403f1`, no warning-level journal entries.
- All 28 Learning/Practice lesson pages 200. Inventory: 64/64 routes 200, 166 internal paths, failures []; Learning L1 192 units (locked exemplar unchanged) … all 14 lessons complete, figures/stations/checks = meta; read-all 1859/1859 text units, 246/246 disclosures open, 35 readings; Learning/Practice streams separate.
- Walkthrough passes (Learning ↔ Practice links, legacy day routes). Browser: 256 page×width runs, 0 failures; keyboard, JS-off, 200% zoom, print (246 open; Learning manual 211/211).
- CGTS-01H targeted checks 185/185 (reading paths, optional marks, Deeper study / Check labels, recall cards + index, phone swipe cue + keyboard scroll, one station at a time, loop-seam return, closing ring then finish).
- Assets: 109/109 served `/cgts/` files byte-identical to the commit. Publication holds 55/55 → 403 and absent from the release.
- Regression: `/`, `/curriculum`, soundscape path + week 1, semester-1, ted-greene, systems, musical-universe, materials — main text identical to pre-cutover snapshot.
- Reports: `docs/cgts-01/live-01h/`.
