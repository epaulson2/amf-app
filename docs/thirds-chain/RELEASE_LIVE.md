# Thirds-Chain Workshop — release receipt (LIVE)

**Request:** slk-C0CEW04C30V-1798293700.675019. Owner authorization for this exact SHA, given after an independent ChatGPT review of candidate receipt [RECEIPT.md](RECEIPT.md).
**Released:** 2026-12-26 10:05 EST. **Live SHA:** `7fdac8101338b9eb549b1bb4fef75607a2537fa5` (branch `feat/thirds-chain-workshop-companion`).
**Previous live / rollback target:** `f5403f1f2fe9afcb186db30030d16f316d604612`. Its release directory is retained.
- Rollback command: `sudo ln -sfn /srv/amf-site/releases/f5403f1f2fe9afcb186db30030d16f316d604612 /srv/amf-site/current && sudo systemctl restart amf-site.service`.
- Rollback was not needed. `0949752` and older release directories also remain.

**Canonical source:** AMF `70f6b163087d94dc81f5968631318389a60bacfe`, `04-curriculum/thirds-chain-workshop`. It stays pinned on the reviewed research branch. Neither the research branch nor stale app `main` was merged.

## Pre-release checks

- **Candidate ref:** the remote `feat/thirds-chain-workshop-companion` was `7fdac81…`.
- **Live and in-progress releases:** live `current` was the expected `f5403f1…`. No `7fdac81` release directory existed and no release was in progress.
- **Ancestry:** `f5403f1` is an ancestor of the candidate (2 ahead, 0 behind).
- **No config or tooling changes:** the candidate has no changes to `package.json`, the lockfile, `next.config`, `deploy/` or `.github/`, and no npm lifecycle scripts.

## Procedure

`deploy/release.sh` was run from a fresh, clean clone of the remote, checked out at the exact SHA with `core.hooksPath=/dev/null`. The script ran `npm ci` from the existing lockfile, `tsc`, `next build` (with the same 2 pre-existing Turbopack warnings), a staged copy and the publication-hold removal. It then repointed `current` and restarted the service. Exit 0, `released 7fdac81…`.

No changes were made to the production database, infrastructure, credentials, dependencies, workflows or other sessions.

## Service

`amf-site.service`: active and running, `NRestarts=0`, started 10:05:05 EST. `/srv/amf-site/current` → `releases/7fdac8101338b9eb549b1bb4fef75607a2537fa5`.

## Live acceptance (https://amf.queencityredline.com)

| Check | Result |
|---|---|
| `tests/browser/thirds_chain_browser.py` on the live site | **560 checks, 0 failures**. This is the full candidate suite: 15 routes at 1280/390/320, 3 unknown slugs 404, 13 figures with alt text, captions, focusable regions and phone width ≥ 700 px, 62 internal links, 9 answer panels closed and placed after their Check, keyboard disclosure, `#answer-e5` deep link and return link, read-all with 9 open answers and no duplicate ids, JS-off, 200% zoom, print, and the skip link. |
| 13 served SVGs | **13/13 byte-identical** to the vendored files and the manifest SHA-256. |
| Invalid workshop slugs | `/nope`, `/section-11`, `/answer-key/x` → **404** |
| Discovery | The workshop link is present on `/curriculum`, `/systems`, `/systems/tps-guitar`, `/systems/tps-piano`, `/systems/pcs` and `/systems/shape` (all 200). |
| CGTS inventory | **64/64** routes 200, 10 invalid-route probes 404, failures `[]` |
| CGTS walkthrough | PASS: 14-lesson path, 0 violations, 0 old-path hits, 0 page errors |
| CGTS browser | **256** page×width runs, **0 failures** (35 practice readings open in print) |
| Learning/Practice pages | **28/28** → 200 |
| Publication holds | **55/55** → 403 |

The evidence is in [live/](live/): the JSON reports and representative live screenshots (overview at 390/1280, a section-2 figure at 390, an opened E4 answer at 1280, an opened E5 answer at 320, the answer key and the curriculum tile).

## Live URLs

- Workshop: https://amf.queencityredline.com/curriculum/thirds-chain-workshop
- One-page edition: https://amf.queencityredline.com/curriculum/thirds-chain-workshop/read-all
- Answer key: https://amf.queencityredline.com/curriculum/thirds-chain-workshop/answer-key
- Discovery: https://amf.queencityredline.com/curriculum, https://amf.queencityredline.com/systems

## Known limitations (non-blocking)

These are unchanged from the candidate receipt:
- The TPS, PCS, SHAPE and mastery-levels pages are still placeholders.
- Phone figures scroll sideways; this is signposted.
- The workshop is a teaching draft with no physical playing test or audio.
- The research provenance is private and is shown as text, not linked.
