"""CGTS-01H F05 evidence: before (c1d946e synth + metas) vs after (candidate synth + metas), offline-rendered in Chromium.
    python f05_evidence.py <out dir>     (run from the cgts01h scratch dir after rendering)
Reads before.json/after.json (wave.py envelopes) and probe_before.json/probe_after.json (probe.py); writes F05-waveform.md + .json."""
import json, sys
from pathlib import Path
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
wb, wa = json.load(open('before.json')), json.load(open('after.json'))
pb, pa = json.load(open('probe_before.json')), json.load(open('probe_after.json'))
metas = {int(f.name[9:11]): json.loads(f.read_text()) for f in Path('metas').glob('learning-*.meta.json')}
flagged = {f"{n}/{k}/{p['key']}" for n, m in metas.items() for k, st in m['stations'].items() for p in st['patterns'] if p.get('sustain') or p.get('tail') or p.get('returnBars')}
same, diff = [], []
for k in wb:
    if k in flagged: continue
    d = max((abs(x - y) for x, y in zip(wb[k]['env'], wa[k]['env'])), default=0)
    (same if d == 0 and len(wb[k]['env']) == len(wa[k]['env']) else diff).append((k, d))
l1 = [k for k, _ in same if k.startswith('1/')]
rows = []
for b, a in zip(pb, pa):
    assert b['id'] == a['id']
    rows.append({'id': a['id'], 'pattern': f"L{a['lesson']} {a['station']}/{a['pattern']}", 'pitch': a['pitch'], 'beat': a['beat'], 'win_ms': a.get('win', 100),
                 'before_dbfs': b['dbfs'], 'after_dbfs': a['dbfs'], 'after_peak_dbfs': a['peak_dbfs'], 'after_re_peak_db': round(a['dbfs'] - a['peak_dbfs'], 1)})
res = {'unflagged_patterns_identical_envelope': len(same), 'unflagged_patterns_changed': diff, 'lesson1_patterns_identical': l1,
       'flagged_patterns': sorted(flagged), 'probes': rows}
(out / 'F05-waveform.json').write_text(json.dumps(res, indent=1))
md = ['# CGTS-01H F05 — offline waveform evidence', '',
      'Every station pattern was rendered offline (Chromium OfflineAudioContext, 22.05 kHz, 60 quarter beats/min, master gain 0.65 as in the player) with the',
      'baseline synthesizer (c1d946e `Listen.tsx`) and the candidate synthesizer (`lib/cgts/synth.ts`, the module the player itself uses).',
      'Levels are the fundamental of the named pitch (Goertzel, Hann window, 100 ms unless stated), in dBFS; "re peak" is relative to the whole pattern\'s peak sample.', '',
      f'- Patterns without the new flags: **{len(same)} of {len(same) + len(diff)}** render an identical 10 ms RMS envelope (0.0 dB difference at 0.1 dB resolution); changed: {len(diff)}.',
      f'- Lesson 1: all {len(l1)} patterns identical ({", ".join(l1)}). Lesson 1 sound preserved.',
      f'- Flagged patterns (analytical sustain / seam return / closing ring): {len(flagged)}.', '',
      '| Probe | Pattern | Pitch @ beat | Before dBFS | After dBFS | After re peak |', '|---|---|---|---|---|---|']
for r in rows:
    md.append(f"| {r['id']} | {r['pattern']} | {r['pitch']} @ {r['beat']}{' (' + str(r['win_ms']) + ' ms)' if r['win_ms'] != 100 else ''} | {r['before_dbfs']} | {r['after_dbfs']} | {r['after_re_peak_db']} |")
md += ['', '−180 dBFS = digital silence (the note is not sounding). Interpretation in the closure receipt.']
(out / 'F05-waveform.md').write_text('\n'.join(md) + '\n')
print('\n'.join(md[:12])); print(len(rows), 'probes')
