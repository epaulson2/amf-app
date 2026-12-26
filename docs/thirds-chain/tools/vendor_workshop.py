"""Vendor the canonical AMF Thirds-Chain Workshop into amf-app from an exact AMF commit.

    python3 -I docs/thirds-chain/tools/vendor_workshop.py <AMF git dir> <commit>

Copies README.md, visual-manifest.json, VERIFICATION.md and every figures/*.svg listed in the manifest byte-for-byte (git blobs), and writes
lib/thirds-chain/PROVENANCE.json with git blob ids and SHA-256 for every file. Nothing else is copied:
the generated HTML edition, builders and verifier stay canonical in AMF.
"""
import hashlib, json, subprocess, sys
from pathlib import Path

amf, commit = sys.argv[1], sys.argv[2]
APP = Path(__file__).resolve().parents[3]
SRC = '04-curriculum/thirds-chain-workshop'
git = lambda *a: subprocess.run(['git', '-C', amf, *a], check=True, capture_output=True).stdout
full = git('rev-parse', commit).decode().strip()
listing = git('ls-tree', '-r', full, SRC + '/').decode().splitlines()
blobs = {line.split('\t')[1]: line.split()[2] for line in listing}
plan = {f'{SRC}/README.md': APP / 'lib/thirds-chain/source/README.md',
        f'{SRC}/visual-manifest.json': APP / 'lib/thirds-chain/source/visual-manifest.json',
        f'{SRC}/VERIFICATION.md': APP / 'lib/thirds-chain/source/VERIFICATION.md'}
for p in sorted(blobs):
    if p.startswith(f'{SRC}/figures/') and p.endswith('.svg'):
        plan[p] = APP / 'public/thirds-chain/figures' / Path(p).name
listed = sorted(f'{SRC}/' + f['file'] for f in json.loads(git('cat-file', 'blob', blobs[f'{SRC}/visual-manifest.json']))['figures'])
assert sorted(p for p in plan if p.endswith('.svg')) == listed, 'figures on disk must match the manifest exactly'
files = []
for src, dst in plan.items():
    data = git('cat-file', 'blob', blobs[src])
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_bytes(data)
    files.append({'source': src, 'app_path': str(dst.relative_to(APP)), 'git_blob': blobs[src],
                  'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)})
prov = {'workshop': 'AMF Thirds-Chain Workshop (supplementary harmonic navigation companion)',
        'upstream_repo': 'epaulson2/AMF (private)', 'upstream_branch': 'research/shared-video-channel-research-pilot-2026-12-25',
        'upstream_commit': full, 'upstream_path': SRC,
        'status': 'learner-facing teaching draft; supplementary reference, not a course or a change to AMF systems',
        'not_vendored': ['AMF_Thirds_Chain_Workshop.html (generated reading edition)', 'build_figures.py', 'build_reader.py',
                         'reader-template.html', 'verify_workshop.py'],
        'files': files}
(APP / 'lib/thirds-chain/PROVENANCE.json').write_text(json.dumps(prov, indent=1, ensure_ascii=False) + '\n')
print(full, len(files), 'files')
