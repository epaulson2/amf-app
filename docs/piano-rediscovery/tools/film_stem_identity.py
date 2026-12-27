# stem-identity.py <plan.json> <timeline.json> <film.mp4> <work dir> <out.json>
# For every listening window: render ONLY that play cue (same plan entry, same synth) in isolation with film_assets.py and
# compare it with the film's decoded audio over the window plus its tail: normalised correlation and best lag.
# ~1.0 at lag 0 means the window holds exactly the score's notes (same attacks, durations, envelopes) and nothing else.
import json, subprocess, sys, numpy as np
from pathlib import Path
plan, tlp, film, work, out = sys.argv[1:]; work = Path(work); work.mkdir(parents=True, exist_ok=True); SR = 48000
P = json.load(open(plan)); TL = [x for x in json.load(open(tlp))['timeline'] if x['kind'] == 'music']
dec = lambda p: np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').astype(float)
x = dec(film); res = []
plays = [c for c in P['cues'] if 'play' in c]
for k, (c, w) in enumerate(zip(plays, TL)):
    iso = {'spacing': {'gap_after_speech': 0.0, 'pre_music': 0.0, 'post_music': 2.0}, 'staffwidth': P.get('staffwidth', {}), 'cues': [c]}
    (work / f'iso{k}.json').write_text(json.dumps(iso))
    subprocess.run([str(Path.home() / 'amf-work/vendor-inbox/amf-film-venv/bin/python'), '-I', 'docs/piano-rediscovery/tools/film_assets.py', str(work / f'iso{k}.json'), str(work / f'iso{k}')], check=True, capture_output=True, cwd='/home/elderle/amf-work/amf-piano-m1')
    y = dec(work / f'iso{k}' / 'vo.wav'); it = json.load(open(work / f'iso{k}' / 'timeline.json'))['timeline'][0]
    L = int((w['end'] - w['start'] + 1.5) * SR); a = x[int(w['start'] * SR): int(w['start'] * SR) + L]; b = y[int(it['start'] * SR): int(it['start'] * SR) + L]
    a0 = int(w['start'] * SR); best = (-1.0, 0)
    for d in range(-240, 241):   # single-sample lag search (timeline times are rounded to 0.1 ms)
        seg = x[a0 + d: a0 + d + len(b)]
        if len(seg) == len(b): best = max(best, (float(np.dot(seg, b) / np.sqrt(np.dot(seg, seg) * np.dot(b, b))), d))
    res.append({'score': w['score'], 'rounds': w['rounds'], 'start': w['start'], 'end': w['end'], 'corr_with_isolated_score_render': round(best[0], 5), 'lag_samples': best[1], 'lag_ms': round(best[1] / 48, 2),
                'onsets_in_isolated_render': len(w['onsets'])})
    print(res[-1])
json.dump({'method': 'normalised correlation of the film audio (window + 1.5 s tail) with an isolated film_assets render of the same play cue', 'windows': res}, open(out, 'w'), indent=1)
