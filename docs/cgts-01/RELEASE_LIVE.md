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
