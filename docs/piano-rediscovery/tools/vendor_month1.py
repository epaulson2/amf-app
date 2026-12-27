"""Vendor the canonical AMF Piano Rediscovery Month 1 sources (program introduction, overview, Chapters 1-2,
sprint overviews, Lessons 1-4 Learn/Practice/score manifests) into amf-app from an exact AMF commit.

    python3 -I docs/piano-rediscovery/tools/vendor_month1.py <AMF git dir> <commit>

Files are copied byte-for-byte (git blobs) into lib/piano-rediscovery/source/track-01/ and recorded in
lib/piano-rediscovery/PROVENANCE-month1.json (git blob id, SHA-256, bytes). The private master plan, passage map and
audit records are never vendored. The pilot's own lib/piano-rediscovery/source/{lesson.md,score-manifest.json}
(PROVENANCE.json) are left untouched; the tests check they are identical to the Lesson 1 files vendored here.
"""
import hashlib, json, subprocess, sys
from pathlib import Path

amf, commit = sys.argv[1], sys.argv[2]
APP = Path(__file__).resolve().parents[3]
ROOT = '04-curriculum/piano-rediscovery/track-01'
FILES = ['PROGRAM-INTRODUCTION.md', 'PROGRAM-OVERVIEW.md',
         'sprint-01/CHAPTER.md', 'sprint-01/overview.md', 'sprint-02/CHAPTER.md', 'sprint-02/overview.md']
for s, l in (('01', '01'), ('01', '02'), ('02', '03'), ('02', '04')):
    FILES += [f'sprint-{s}/lesson-{l}/{f}' for f in ('lesson.md', 'practice.md', 'score-manifest.json')]
FILES += ['sources/cappi-1802-transcription.json']
git = lambda *a: subprocess.run(['git', '-C', amf, *a], check=True, capture_output=True).stdout
full = git('rev-parse', commit).decode().strip()
blobs = {l.split('\t')[1]: l.split()[2] for l in git('ls-tree', '-r', full, ROOT + '/').decode().splitlines()}
out = []
for f in FILES:
    src = f'{ROOT}/{f}'
    data = git('cat-file', 'blob', blobs[src])
    dst = APP / 'lib/piano-rediscovery/source/track-01' / f
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_bytes(data)
    out.append({'source': src, 'app_path': str(dst.relative_to(APP)), 'git_blob': blobs[src],
                'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
prov = {'scope': 'Piano Rediscovery Track 01, Month 1: Program Introduction, Program Overview, Chapters 1-2 (Sprints 01-02, Weeks 1-4), Lessons 1-4',
        'upstream_repo': 'epaulson2/AMF (private)', 'upstream_branch': 'docs/piano-rediscovery-master-plan-2026-12-26',
        'upstream_commit': full,
        'approved_manuscripts_commit': 'a99c558433eea7a24a3a4a35abd607c5657a90e6',
        'corrected_curriculum_commit': 'ec30a9aed1d7bbfa1e021e7c666c9dfb36a08f28',
        'not_vendored': ['master-learning-track-plan.md (private planning record)', 'moonlight-sonata-passage-map.md (private analysis record)',
                         'track-01/audit/* (internal audit records)', 'sprints 03-06 (forthcoming; not published)'],
        'files': out}
(APP / 'lib/piano-rediscovery/PROVENANCE-month1.json').write_text(json.dumps(prov, indent=1, ensure_ascii=False) + '\n')
print(full, len(out), 'files')
