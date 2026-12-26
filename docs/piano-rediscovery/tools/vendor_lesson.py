"""Vendor the canonical AMF Piano Rediscovery lesson into amf-app from an exact AMF commit.

    python3 -I docs/piano-rediscovery/tools/vendor_lesson.py <AMF git dir> <commit>

Copies lesson.md and score-manifest.json byte-for-byte (git blobs) into lib/piano-rediscovery/source/ and writes
lib/piano-rediscovery/PROVENANCE.json with the git blob id and SHA-256 of each, plus the blob of the production
contract (read, not vendored). The private master plan and passage map are not vendored: they contain internal
planning and learner-specific records.
"""
import hashlib, json, subprocess, sys
from pathlib import Path

amf, commit = sys.argv[1], sys.argv[2]
APP = Path(__file__).resolve().parents[3]
SRC = '04-curriculum/piano-rediscovery/track-01/sprint-01/lesson-01'
git = lambda *a: subprocess.run(['git', '-C', amf, *a], check=True, capture_output=True).stdout
full = git('rev-parse', commit).decode().strip()
blobs = {l.split('\t')[1]: l.split()[2] for l in git('ls-tree', '-r', full, SRC + '/').decode().splitlines()}
plan = {f'{SRC}/lesson.md': APP / 'lib/piano-rediscovery/source/lesson.md',
        f'{SRC}/score-manifest.json': APP / 'lib/piano-rediscovery/source/score-manifest.json'}
files = []
for src, dst in plan.items():
    data = git('cat-file', 'blob', blobs[src])
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_bytes(data)
    files.append({'source': src, 'app_path': str(dst.relative_to(APP)), 'git_blob': blobs[src],
                  'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
contract = git('cat-file', 'blob', blobs[f'{SRC}/production-contract.md'])
prov = {'lesson': 'PR-01-L01 — Making Music Without a Script (Piano Rediscovery, Track 01, Sprint 01)',
        'upstream_repo': 'epaulson2/AMF (private)', 'upstream_branch': 'docs/piano-rediscovery-master-plan-2026-12-26',
        'upstream_commit': full, 'upstream_path': SRC,
        'read_not_vendored': [{'source': f'{SRC}/production-contract.md', 'git_blob': blobs[f'{SRC}/production-contract.md'],
                               'sha256': hashlib.sha256(contract).hexdigest()},
                              {'source': '04-curriculum/piano-rediscovery/master-learning-track-plan.md (private planning record)'},
                              {'source': '04-curriculum/piano-rediscovery/moonlight-sonata-passage-map.md (private analysis record)'}],
        'files': files}
(APP / 'lib/piano-rediscovery/PROVENANCE.json').write_text(json.dumps(prov, indent=1, ensure_ascii=False) + '\n')
print(full, len(files), 'files')
