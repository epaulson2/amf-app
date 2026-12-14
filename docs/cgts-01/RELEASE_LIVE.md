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
