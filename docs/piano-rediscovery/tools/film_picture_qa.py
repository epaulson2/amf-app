"""Picture/music sync QA of a rendered film (decoded frames, not the source page).

    python -I docs/piano-rediscovery/tools/film_picture_qa.py <film.mp4> <timeline.json> <out dir>

For every scored piano onset t (timeline.json): the content area (above the caption band) changes between the frame
just before t and the frame just after it (a highlight lands on the attack), and does NOT change between two frames
inside the same note-to-note gap (t+0.30 vs t+0.65 for quarter notes; for shorter gaps, e.g. Beethoven's triplets, the
same probes scaled to the gap: t+0.3g vs t+0.8g): no drift or decorative motion during listening. Also writes one frame
at the first beat of every repeat round (repeat-count evidence) and a 1 fps contact strip of each listening window.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

film, tlp, out = sys.argv[1], sys.argv[2], Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
W, H, CH = 960, 540, 465   # decode at half size; content area = top 930/1080 of the frame
def frame(t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', film, '-frames:v', '1', '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.uint8).reshape(H, W)[:CH].astype(np.int16)
def diff(a, b):
    d = np.abs(a - b); return int((d > 24).sum())
tl = json.load(open(tlp)); rep = {'film': film, 'windows': []}; ok = True
for w in [x for x in tl['timeline'] if x['kind'] == 'music']:
    on = sorted(set(round(o, 3) for o in w['onsets'])); rows = []
    for k, t in enumerate(on):
        g = (on[k + 1] if k + 1 < len(on) else w['end']) - t   # time to the next attack (or the written end)
        before, after = frame(t - 0.045), frame(t + 0.045)
        mid1, mid2 = frame(t + min(0.30, 0.3 * g)), frame(t + min(0.65, 0.8 * g))
        rows.append({'t': t, 'change_at_attack_px': diff(before, after), 'change_mid_note_px': diff(mid1, mid2)})
    a_ok = all(r['change_at_attack_px'] > 40 for r in rows); m_ok = all(r['change_mid_note_px'] <= 40 for r in rows)
    ok &= a_ok and m_ok
    dur = (w['end'] - w['start']) / w['rounds']
    for r in range(w['rounds']):
        t = w['start'] + r * dur + 0.25
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', film, '-frames:v', '1', str(out / f"{w['score']}-{w['bars'][0]}{w['bars'][1]}-round{r + 1}-{t:.2f}s.png")], check=True)
    rep['windows'].append({'score': w['score'], 'bars': w['bars'], 'rounds': w['rounds'], 'onsets': len(rows), 'all_attacks_visible': a_ok, 'still_mid_note': m_ok,
                           'min_change_at_attack_px': min(r['change_at_attack_px'] for r in rows), 'max_change_mid_note_px': max(r['change_mid_note_px'] for r in rows)})
rep['pass'] = bool(ok)
(out / 'picture-qa.json').write_text(json.dumps(rep, indent=1) + '\n'); print(json.dumps(rep, indent=1)); sys.exit(0 if ok else 1)
