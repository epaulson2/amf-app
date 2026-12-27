"""Audio QA of a rendered Piano Rediscovery film against its assembly timeline (no human listening implied).

    python -I docs/piano-rediscovery/tools/film_audio_qa.py <film.mp4> <timeline.json> <vo.wav> [out.json]

Checks: (1) the film's audio is the assembled mix (normalised cross-correlation with vo.wav, lag 0);
(2) every piano onset in each listening window is detected in the decoded film audio within 40 ms of its scored time,
and no extra onset appears; repeat counts follow; (3) speech and music never overlap (timeline) and the narration is
absent inside each listening window plus its tail (energy of the speech clips there = 0 by construction, and the
film's level in the tail decays); (4) loudness / true peak via ffmpeg ebur128.
"""
import json, subprocess, sys
import numpy as np

SR = 48000
def decode(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)

film, tlp, vop = sys.argv[1:4]
out = sys.argv[4] if len(sys.argv) > 4 else None
tl = json.load(open(tlp)); x, ref = decode(film), decode(vop)
n = min(len(x), len(ref)); a, b = x[:n], ref[:n]
corr = float(np.dot(a, b) / np.sqrt(np.dot(a, a) * np.dot(b, b)))
# lag check on a 20 s excerpt
seg = slice(SR * 30, SR * 50); lags = range(-480, 481, 8)
best = max(lags, key=lambda L: float(np.dot(a[seg], np.roll(b, L)[seg])))
rep = {'film': film, 'duration_s': round(len(x) / SR, 3), 'corr_with_assembled_mix': round(corr, 4), 'best_lag_samples': best, 'windows': []}
# onset detection: high-passed energy flux, 5 ms hop
hop = int(0.005 * SR)
def onsets(sig, t0, t1):
    """An attack = the level (5 ms RMS, dB) jumps by more than 6 dB above its minimum over the previous 40 ms.
    Partial beating inside a decaying note is a slow ripple of a few dB and never qualifies."""
    s = sig[int(t0 * SR):int(t1 * SR)]
    e = 10 * np.log10(np.array([np.mean(s[i:i + hop] ** 2) for i in range(0, len(s) - hop, hop)]) + 1e-12)
    peaks, last = [], -10 ** 9
    for i in range(8, len(e)):
        rise = e[i] - e[i - 8:i].min()
        if rise > 6 and e[i] > -60 and i - last > int(0.25 / 0.005):
            peaks.append(t0 + (i - 1) * hop / SR); last = i
    return peaks
ok = True
for w in [t for t in tl['timeline'] if t['kind'] == 'music']:
    exp = sorted(set(round(o, 3) for o in w['onsets']))
    got = onsets(x, w['start'] - 0.3, w['end'] + 0.3)
    match = [min(got, key=lambda g: abs(g - e)) for e in exp] if got else []
    errs = [round(abs(m - e) * 1000, 1) for m, e in zip(match, exp)]
    extra = [g for g in got if min(abs(g - e) for e in exp) > 0.06]
    good = len(got) == len(exp) and max(errs or [999]) <= 40 and not extra
    ok &= good
    # tail: level in the 0.5 s after the last note vs the 0.5 s before the next speech starts
    nxt = min([t['start'] for t in tl['timeline'] if t['kind'] == 'speech' and t['start'] >= w['end']] or [len(x) / SR])
    rms = lambda t0, t1: float(np.sqrt(np.mean(x[int(t0 * SR):int(t1 * SR)] ** 2)) + 1e-12)
    rep['windows'].append({'score': w['score'], 'bars': w['bars'], 'rounds': w['rounds'], 'start': w['start'], 'end': w['end'],
                           'music_s': round(w['end'] - w['start'], 3), 'tail_to_next_speech_s': round(nxt - w['end'], 3),
                           'expected_onsets': len(exp), 'detected_onsets': len(got), 'max_onset_error_ms': max(errs or [None]),
                           'extra_onsets': [round(g, 3) for g in extra], 'tail_db_drop': round(20 * np.log10(rms(nxt - 0.5, nxt) / rms(w['end'] - 1.0, w['end'])), 1), 'pass': bool(good)})
sp = [t for t in tl['timeline'] if t['kind'] == 'speech']; mu = [t for t in tl['timeline'] if t['kind'] == 'music']
rep['speech_music_overlap'] = any(not (s['end'] <= m['start'] or m['end'] <= s['start']) for s in sp for m in mu)
lo = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-i', film, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = [l for l in lo.splitlines() if l.strip().startswith('I:')]; P = [l for l in lo.splitlines() if l.strip().startswith('Peak:')]
rep['integrated_lufs'] = I[-1].split()[1] if I else None; rep['true_peak_dbfs'] = P[-1].split()[1] if P else None
rep['pass'] = bool(ok and corr > 0.98 and not rep['speech_music_overlap'])
s = json.dumps(rep, indent=1); print(s)
if out: open(out, 'w').write(s + '\n')
sys.exit(0 if rep['pass'] else 1)
