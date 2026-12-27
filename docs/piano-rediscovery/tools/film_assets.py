"""Assemble the deterministic inputs for the PR-P02V film build (Cream Steps #25, private 16:9 copy).

    python -I docs/piano-rediscovery/tools/film_assets.py <plan.json> <out dir>

The plan lists cues in order: {"say": {"voice": "<voices.json character>", "text": "..."}} or {"play": {"score": "E05",
"bars": [0, 5]}}. It writes into <out dir> (outside the repo; it feeds the private skill build):
  vo.wav       48 kHz mono: the ElevenLabs narration clips and the canonical piano examples, never overlapping
  words.js     window.KW = [[word, start, end], ...]: narration words only, times from each clip's ElevenLabs
               alignment (un-normalised block) plus the clip's place on the timeline. No time is typed by hand.
  music.js     window.MUSIC = [{score, bars, t0, dur, svg, barEdges, notes}]: the canonical engraving (abcjs from the
               manifest ABC) with every sounding note tagged data-on/data-off (seconds from t0), and the note list.
  timeline.json  cue times, clip SHA-256s and request ids, music onsets, levels.
Narration is never synthesized here: a "say" cue must already be in the AMF narration cache (made by narrate.py), and
its record is re-validated. The piano is lib/piano-rediscovery/synth.ts in an OfflineAudioContext (same as the site).
"""
import base64, hashlib, json, subprocess, sys, tempfile, wave
from pathlib import Path
import numpy as np

TOOLS = Path(__file__).resolve().parent
APP = TOOLS.parents[2]
sys.path.insert(0, str(TOOLS))
import build_media as BM  # noqa: E402  (stage helpers, manifest)
import narrate as N  # noqa: E402  (voices, validation)
from playwright.sync_api import sync_playwright  # noqa: E402

SR = 48000
LEAD, GAP_AFTER_SPEECH, PRE_MUSIC, POST_MUSIC = 0.3, 0.5, 0.7, 1.1
SPEECH_GAIN = 1.0


def decode(path: Path) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def resample(x: np.ndarray, sr: int) -> np.ndarray:
    with tempfile.TemporaryDirectory() as d:
        src = Path(d) / 'in.f32'; src.write_bytes(x.astype('<f4').tobytes())
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', str(src), '-ar', str(SR), '-f', 'f32le', '-'],
                             check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def find_clip(voice: str, text: str) -> dict:
    el = N.voices()[voice]['providers']['elevenlabs']
    rows = json.loads((N.CACHE / 'manifest.json').read_text())
    hits = [r for r in rows.values() if r.get('voice_id') == el['voice_id'] and r.get('model') == el['model'] and r.get('text') == text and r.get('alignment')]
    if not hits:
        raise SystemExit(f'no cached ElevenLabs clip for {voice!r}: run narrate.py first (this tool never synthesizes)')
    return N.validate(hits[-1], text=text, voice_id=el['voice_id'], model=el['model'])


def words_of(al: dict, offset: float):
    out, cur = [], None
    for c, s, e in zip(al['characters'], al['start_ms'], al['end_ms']):
        if c.isspace():
            if cur: out.append(cur); cur = None
        else:
            cur = [cur[0] + c, cur[1], e / 1000] if cur else [c, s / 1000, e / 1000]
    if cur: out.append(cur)
    return [[w, round(a + offset, 3), round(b + offset, 3)] for w, a, b in out]


def rms(x):
    x = x[np.abs(x) > 1e-4]
    return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0


def main(plan_path: str, out_dir: str):
    plan = json.loads(Path(plan_path).read_text())
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    parts, KW, MUSIC, tl = [], [], [], []
    t = LEAD
    with tempfile.TemporaryDirectory() as work, sync_playwright() as p:
        b, pg, errors, remote = BM.open_stage(p, Path(work))
        for cue in plan['cues']:
            if 'say' in cue:
                rec = find_clip(cue['say']['voice'], cue['say']['text'])
                x = decode(Path(rec['path'])) * SPEECH_GAIN
                parts.append((t, x, 'speech'))
                KW += words_of(rec['alignment'], t)
                d = len(x) / SR
                tl.append({'kind': 'speech', 'voice': cue['say']['voice'], 'voice_id': rec['voice_id'], 'model': rec['model'], 'start': round(t, 3),
                           'end': round(t + d, 3), 'sha256': rec['sha256'], 'request_id': rec.get('request_id'), 'text': rec['text']})
                t += d + GAP_AFTER_SPEECH
            else:
                sid, (a, z) = cue['play']['score'], cue['play']['bars']
                s = BM.SCORES[sid]
                bars = len(s['events_per_bar']['rh'])
                t += PRE_MUSIC - GAP_AFTER_SPEECH
                res = pg.evaluate('([abc, meter, a, z, qpm]) => STAGE.music(abc, meter, a, z, qpm)', [s['abc'], s['meter'], a, z, s['tempo_quarter_bpm']])
                x = resample(np.frombuffer(base64.b64decode(res['pcm']), dtype='<f4').astype(np.float64), 44100)
                dur = (z - a) * res['barWholes'] * res['secondsPerWhole']
                ex = pg.evaluate('([abc, meter, a, z, qpm, w, bars]) => STAGE.exportScore(abc, meter, a, z, qpm, w, bars)',
                                 [BM.untitled(s['abc']), s['meter'], a, z, s['tempo_quarter_bpm'], 1100 if bars > 2 else 760, bars])
                parts.append((t, x, 'music'))
                MUSIC.append({'score': sid, 'bars': [a, z], 't0': round(t, 4), 'dur': round(dur, 4), 'meter': s['meter'], 'key': s['key'],
                              'svg': ex['svg'], 'width': ex['width'], 'height': ex['height'], 'barEdges': ex['barEdges'], 'start0': ex['start0'], 'tagged': ex['tagged'],
                              'notes': [{'t': round(n['t'], 4), 'dur': round(n['dur'], 4), 'pitch': n['pitch'], 'hand': n['hand']} for n in ex['notes']]})
                tl.append({'kind': 'music', 'score': sid, 'bars': [a + 1, z], 'start': round(t, 3), 'end': round(t + dur, 3),
                           'onsets': [round(t + n['t'], 4) for n in ex['notes']]})
                t += dur + POST_MUSIC
        b.close()
    if errors or remote:
        raise SystemExit(f'stage errors {errors} remote {remote}')
    for x in tl:
        for y in tl:
            if x is not y and x['kind'] != y['kind']:
                assert x['end'] <= y['start'] or y['end'] <= x['start'], ('speech/music overlap', x, y)
    # level the piano to sit about 3 dB under the voice (RMS of active samples), then mix
    sp = np.concatenate([x for _, x, k in parts if k == 'speech']) if any(k == 'speech' for *_, k in parts) else np.zeros(1)
    mu = np.concatenate([x for _, x, k in parts if k == 'music']) if any(k == 'music' for *_, k in parts) else np.zeros(1)
    music_gain = (rms(sp) * 10 ** (-3 / 20) / rms(mu)) if rms(mu) and rms(sp) else 1.0
    n = int((t + 0.5) * SR)
    mix = np.zeros(n)
    for st, x, k in parts:
        i = int(round(st * SR)); y = x * (music_gain if k == 'music' else 1.0); mix[i:i + len(y)] += y[:max(0, n - i)]
    peak = float(np.abs(mix).max())
    if peak > 0.95:
        mix *= 0.95 / peak
    with wave.open(str(out / 'vo.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    (out / 'words.js').write_text('window.KW = ' + json.dumps(KW, ensure_ascii=False) + ';\n')
    (out / 'music.js').write_text('window.MUSIC = ' + json.dumps(MUSIC, ensure_ascii=False) + ';\n')
    rep = {'plan': plan, 'timeline': tl, 'duration_s': round(n / SR, 3), 'music_gain': round(music_gain, 3), 'peak_before_limit': round(peak, 3),
           'vo_wav_sha256': hashlib.sha256((out / 'vo.wav').read_bytes()).hexdigest(), 'words': len(KW),
           'tagged_notes': {m['score']: m['tagged'] for m in MUSIC}, 'notes': {m['score']: len(m['notes']) for m in MUSIC}}
    (out / 'timeline.json').write_text(json.dumps(rep, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({k: v for k, v in rep.items() if k not in ('plan', 'timeline')}))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
