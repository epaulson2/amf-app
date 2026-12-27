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


DRY_CPS = 14.2   # Eldrin's measured rate on the approved R2 proof lines (13.3-14.7 characters/s)


def dry_words(text: str, offset: float):
    """PREFLIGHT ONLY (plan "dry": true): word timings for narration that is not synthesized yet, spread at Eldrin's
    measured rate with short pauses after punctuation. The audio is silence; nothing made this way is a review film."""
    out, t = [], offset
    for w in text.split():
        d = len(w) / DRY_CPS + 1 / DRY_CPS
        out.append([w, round(t, 3), round(t + d * 0.9, 3)]); t += d + (0.35 if w[-1] in '.!?' else 0.15 if w[-1] in ',;:' else 0)
    return out, t - offset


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


def bar_slice(abc: str, a: int, z: int) -> str:
    """The canonical ABC cut to bars [a, z): header unchanged, each voice line keeps exactly those bars (PR-01-V00A-01:
    a single model bar is shown and played on its own). Nothing is re-typed: the bar text is the manifest's own."""
    out = []
    for line in abc.split('\n'):
        if line.startswith('[V:'):
            head, body = line.split('] ', 1)
            bars = [b.strip() for b in body.replace('|]', '').split('|') if b.strip()]
            out.append(f"{head}] {' | '.join(bars[a:z])} |]")
        else:
            out.append(line)
    return '\n'.join(out)


def bar_pick(abc: str, idxs: list) -> str:
    """The canonical ABC with only the listed bars, in order (e.g. E03 bars 1 and 3 = Beethoven mm. 1-2 as written,
    without the AMF inserted bar). Bar text is the manifest's own; nothing is re-typed."""
    out = []
    for line in abc.split('\n'):
        if line.startswith('[V:'):
            head, body = line.split('] ', 1)
            bars = [b.strip() for b in body.replace('|]', '').split('|') if b.strip()]
            out.append(f"{head}] {' | '.join(bars[i] for i in idxs)} |]")
        else:
            out.append(line)
    return '\n'.join(out)


def manifest_score(path: str, sid: str) -> dict:
    """A score from any vendored lesson manifest (compact-expected-v1 or events_per_bar)."""
    m = json.loads((APP / path).read_text())
    s = next(x for x in m['scores'] if x['id'] == sid)
    if 'events_per_bar' not in s:
        s = dict(s, events_per_bar={'rh': [[]] * len(s['expected']['rh'])})   # bar count only
    return s


def voice_bars(abc: str, voice: str) -> list:
    line = next(l for l in abc.split('\n') if l.startswith(f'[V:{voice}]'))
    return [b.strip() for b in line.split('] ', 1)[1].replace('|]', '').split('|') if b.strip()]


def combine(src: dict, spec: dict) -> dict:
    """An AMF study written out from source voices, bar for bar (e.g. the E02 upper voice over the E01 Model A low C).
    spec = {"RH": ["E02", [0, 1]], "LH": ["E01", [0, 0]], "title": "..."}: each voice line is the listed bars of that
    score's own voice line, verbatim. Meter, key and tempo must agree; nothing is re-typed or invented."""
    parts = {v: src[spec[v][0]] for v in ('RH', 'LH')}
    for k in ('meter', 'key', 'tempo_quarter_bpm'):
        assert parts['RH'][k] == parts['LH'][k], f'combine: {k} differs'
    n = {len(spec[v][1]) for v in ('RH', 'LH')}
    assert len(n) == 1, 'combine: voices need the same number of bars'
    lines = []
    for line in parts['RH']['abc'].split('\n'):
        if line.startswith('T:') and spec.get('title'):
            line = 'T:' + spec['title']
        for v in ('RH', 'LH'):
            if line.startswith(f'[V:{v}]'):
                bars = voice_bars(parts[v]['abc'], v)
                line = f"[V:{v}] {' | '.join(bars[i] for i in spec[v][1])} |]"
        lines.append(line)
    return dict(parts['RH'], abc='\n'.join(lines), events_per_bar={'rh': [[]] * n.pop()})


def main(plan_path: str, out_dir: str):
    plan = json.loads(Path(plan_path).read_text())
    # per-plan spacing (PR-01-V00A-01 asks for room to breathe between scenes); defaults are the P02V values
    global GAP_AFTER_SPEECH, PRE_MUSIC, POST_MUSIC
    sp = plan.get('spacing', {})
    GAP_AFTER_SPEECH, PRE_MUSIC, POST_MUSIC = sp.get('gap_after_speech', GAP_AFTER_SPEECH), sp.get('pre_music', PRE_MUSIC), sp.get('post_music', POST_MUSIC)
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    parts, KW, MUSIC, tl = [], [], [], []
    t = LEAD
    with tempfile.TemporaryDirectory() as work, sync_playwright() as p:
        b, pg, errors, remote = BM.open_stage(p, Path(work))
        for cue in plan['cues']:
            if 'say' in cue:
                t += cue['say'].get('pause_before', 0)
                try:
                    rec = find_clip(cue['say']['voice'], cue['say']['text'])
                except SystemExit:
                    if not plan.get('dry'):
                        raise
                    rec = None
                if rec is None:   # PREFLIGHT ONLY: silent placeholder timed at the measured rate (see dry_words)
                    ws, d = dry_words(cue['say']['text'], t); KW += ws
                    parts.append((t, np.zeros(int(d * SR)), 'speech'))
                    tl.append({'kind': 'speech', 'dry': True, 'voice': cue['say']['voice'], 'start': round(t, 3), 'end': round(t + d, 3), 'text': cue['say']['text']})
                    t += d + GAP_AFTER_SPEECH
                    continue
                x = decode(Path(rec['path'])) * SPEECH_GAIN
                parts.append((t, x, 'speech'))
                KW += words_of(rec['alignment'], t)
                d = len(x) / SR
                tl.append({'kind': 'speech', 'voice': cue['say']['voice'], 'voice_id': rec['voice_id'], 'model': rec['model'], 'start': round(t, 3),
                           'end': round(t + d, 3), 'sha256': rec['sha256'], 'request_id': rec.get('request_id'), 'text': rec['text']})
                t += d + GAP_AFTER_SPEECH
            else:
                sid, (a, z) = cue['play']['score'], cue['play']['bars']
                if cue['play'].get('combine'):   # an AMF study written out from source voices (see combine)
                    spec = cue['play']['combine']
                    s = combine({v[0]: (manifest_score(cue['play']['manifest'], v[0]) if cue['play'].get('manifest') else BM.SCORES[v[0]])
                                 for v in (spec['RH'], spec['LH'])}, spec)
                else:
                    s = dict(manifest_score(cue['play']['manifest'], sid) if cue['play'].get('manifest') else BM.SCORES[sid])
                if cue['play'].get('pick'):   # only these bars, in order (e.g. the original bars around an insert)
                    s['abc'] = bar_pick(s['abc'], cue['play']['pick']); s['events_per_bar'] = {'rh': [[]] * len(cue['play']['pick'])}
                rounds = cue['play'].get('rounds', 1)
                if cue['play'].get('slice'):   # show and play exactly these bars, as their own engraving
                    s['abc'] = bar_slice(s['abc'], a, z); a, z = 0, z - a
                bars = z if cue['play'].get('slice') else len(s['events_per_bar']['rh'])
                t += PRE_MUSIC - GAP_AFTER_SPEECH
                res = pg.evaluate('([abc, meter, a, z, qpm]) => STAGE.music(abc, meter, a, z, qpm)', [s['abc'], s['meter'], a, z, s['tempo_quarter_bpm']])
                x = resample(np.frombuffer(base64.b64decode(res['pcm']), dtype='<f4').astype(np.float64), 44100)
                dur = (z - a) * res['barWholes'] * res['secondsPerWhole']
                ex = pg.evaluate('([abc, meter, a, z, qpm, w, bars]) => STAGE.exportScore(abc, meter, a, z, qpm, w, bars)',
                                 [BM.untitled(s['abc']), s['meter'], a, z, s['tempo_quarter_bpm'], plan.get('staffwidth', {}).get(str(bars), 1100 if bars > 2 else 760), bars])
                for r in range(rounds):   # consecutive rounds, no gap: each bar starts exactly on the previous bar's end
                    parts.append((t + r * dur, x, 'music'))
                MUSIC.append({'score': sid, 'bars': [a, z], 't0': round(t, 4), 'dur': round(dur, 4), 'rounds': rounds, 'abc': s['abc'], 'meter': s['meter'], 'key': s['key'],
                              'svg': ex['svg'], 'width': ex['width'], 'height': ex['height'], 'barEdges': ex['barEdges'], 'start0': ex['start0'], 'tagged': ex['tagged'],
                              'notes': [{'t': round(n['t'], 4), 'dur': round(n['dur'], 4), 'pitch': n['pitch'], 'hand': n['hand']} for n in ex['notes']]})
                tl.append({'kind': 'music', 'score': sid, 'bars': cue['play']['bars'], 'rounds': rounds, 'start': round(t, 3), 'end': round(t + rounds * dur, 3),
                           'onsets': [round(t + r * dur + n['t'], 4) for r in range(rounds) for n in ex['notes']]})
                t += rounds * dur + POST_MUSIC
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
    music_gain = (rms(sp) * 10 ** (-3 / 20) / rms(mu)) if rms(mu) and rms(sp) else (0.92 if plan.get('dry') else 1.0)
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
    rep = {'dry': bool(plan.get('dry')), 'plan': plan, 'timeline': tl, 'duration_s': round(n / SR, 3), 'music_gain': round(music_gain, 3), 'peak_before_limit': round(peak, 3),
           'vo_wav_sha256': hashlib.sha256((out / 'vo.wav').read_bytes()).hexdigest(), 'words': len(KW),
           'tagged_notes': {m['score']: m['tagged'] for m in MUSIC}, 'notes': {m['score']: len(m['notes']) for m in MUSIC}}
    (out / 'timeline.json').write_text(json.dumps(rep, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({k: v for k, v in rep.items() if k not in ('plan', 'timeline')}))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
