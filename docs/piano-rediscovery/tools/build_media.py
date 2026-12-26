"""Build the PR-01-L01 static media from the canonical score manifest — one musical source for every format.

    python -I docs/piano-rediscovery/tools/build_media.py scores
    python -I docs/piano-rediscovery/tools/build_media.py pdf   --base http://127.0.0.1:3393
    python -I docs/piano-rediscovery/tools/build_media.py video --work <scratch dir>

Run with a Python that has Playwright (headless Chromium) and numpy; ffmpeg (with libflite) must be on PATH.

* scores — engraves every manifest ABC with abcjs (the app's own node_modules copy) into static SVGs, used where
  JavaScript is off, in print and as "full size" links.
* pdf — prints the workbook route of a running local production build to a two-page US Letter PDF.
* video — renders the instructional video: 1280×720 frames of the same engravings with note highlights derived from
  abcjs's parse of the ABC; piano audio rendered by lib/piano-rediscovery/synth.ts in an OfflineAudioContext (the
  same code the website plays); narration by ffmpeg's libflite (a clearly synthesized placeholder voice), never
  overlapping the music; WebVTT captions; transcript. Writes MP4, VTT, poster and lib/piano-rediscovery/media.json.
"""
import argparse, base64, hashlib, json, re, shutil, subprocess, tempfile, wave
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright

APP = Path(__file__).resolve().parents[3]
TOOLS = Path(__file__).resolve().parent
OUT = APP / 'public/piano-rediscovery/pr-01-l01'
MEDIA_JSON = APP / 'lib/piano-rediscovery/media.json'
MANIFEST = json.loads((APP / 'lib/piano-rediscovery/source/score-manifest.json').read_text())
SCORES = {s['id']: s for s in MANIFEST['scores']}
SR = 44100
sha = lambda b: hashlib.sha256(b).hexdigest()


def media():
    return json.loads(MEDIA_JSON.read_text()) if MEDIA_JSON.exists() else {}


def save_media(m):
    m.pop('note', None)
    MEDIA_JSON.write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')


def ts_module(path: Path) -> str:
    """lib/piano-rediscovery/*.ts with types stripped by Node (no bundler, no new dependency)."""
    code = subprocess.run(['node', '-e', 'const m=require("node:module");process.stdout.write(m.stripTypeScriptTypes(require("fs").readFileSync(process.argv[1],"utf8")))', str(path)],
                          check=True, capture_output=True, text=True).stdout
    return code


def open_stage(p, work: Path):
    stage = work / 'stage'
    stage.mkdir(parents=True, exist_ok=True)
    shutil.copy(TOOLS / 'stage.html', stage / 'stage.html')
    shutil.copy(APP / 'node_modules/abcjs/dist/abcjs-basic-min.js', stage / 'abcjs-basic-min.js')
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errors, remote = [], []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('request', lambda r: remote.append(r.url) if not r.url.startswith(('file:', 'data:', 'blob:')) else None)
    pg.goto((stage / 'stage.html').as_uri())
    lib = ts_module(APP / 'lib/piano-rediscovery/score.ts') + '\n' + ts_module(APP / 'lib/piano-rediscovery/synth.ts')
    lib = lib.replace('export ', '')
    pg.add_script_tag(content=lib + '\nwindow.PR = { notesOf, barRange, timed, barWholes, secondsPerWhole, timedItems, scaleSvg, scheduleNotes };')
    pg.add_script_tag(path=str(TOOLS / 'stage.js'))
    pg.wait_for_function('window.STAGE && window.PR')
    return b, pg, errors, remote


def untitled(abc):
    return re.sub(r'^T:.*\n', '', abc, count=1, flags=re.M)


# ---------------------------------------------------------------------------------------------------------------
def build_scores(work: Path):
    (OUT / 'scores').mkdir(parents=True, exist_ok=True)
    m = media(); m['scores'] = {}
    with sync_playwright() as p:
        b, pg, errors, remote = open_stage(p, work)
        for sid, s in SCORES.items():
            bars = len(s['events_per_bar']['rh'])
            svg = pg.evaluate('([a, w]) => STAGE.staticSvg(a, w)', [untitled(s['abc']), 900 if bars <= 2 else 1100])
            assert '<script' not in svg and 'href="http' not in svg
            data = svg.encode()
            (OUT / 'scores' / f'{sid}.svg').write_bytes(data)
            w, h = (int(float(x)) for x in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg).groups())
            m['scores'][sid] = {'width': w, 'height': h, 'sha256': sha(data), 'abc_sha256': sha(s['abc'].encode())}
        b.close()
    assert not errors and not remote, (errors, remote)
    save_media(m)
    print('scores', {k: (v['width'], v['height']) for k, v in m['scores'].items()})


# ---------------------------------------------------------------------------------------------------------------
def build_pdf(base: str, work: Path):
    out = OUT / 'PR-01-L01-practice-workbook.pdf'
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1100, 'height': 1400})
        errors = []
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.goto(base + '/curriculum/piano-rediscovery/track-01/sprint-01/practice/lesson-01/workbook', wait_until='networkidle')
        pg.wait_for_function("document.querySelectorAll('.wb-score svg').length >= 4")
        pg.emulate_media(media='print')
        pg.pdf(path=str(out), prefer_css_page_size=True, print_background=True)
        # Proof images of the print layout at 2x (the PDF's own geometry is checked from its page boxes).
        for i, el in enumerate(pg.query_selector_all('.wb-page')):
            el.screenshot(path=str(work / f'workbook-print-p{i + 1}.png'))
        b.close()
    assert not errors, errors
    data = out.read_bytes()
    boxes = re.findall(rb'/MediaBox\s*\[\s*([\d. ]+)\]', data)
    pages = len(re.findall(rb'/Type\s*/Page[^s]', data))
    m = media()
    m['workbook'] = {'pages': pages, 'bytes': len(data), 'sha256': sha(data), 'mediabox': sorted({x.decode() for x in boxes})}
    save_media(m)
    print('pdf', m['workbook'])


# ---------------------------------------------------------------------------------------------------------------
LBL = {
    'E01': [('Model A', 'home'), ('Model B (optional)', 'home')],
    'E02': [('C', 'explore'), ('E', 'explore')],
    'E03': [('Home: C–E', 'home'), ('Variation: C–G', 'explore')],
    'E05': [('Home A', 'home'), ('Explore B1', 'explore'), ('Return A', 'home'), ('Explore B2', 'explore'), ('Return A', 'home')],
    'REF01': [],
}
# Narration is quoted verbatim from production-contract.md v1.0 (AMF blob d4a1ef1), scene by scene; music cues name
# the score and bars the contract directs. Nothing else is spoken.
SCENES = [
    {'kicker': 'Piano Rediscovery · Track 01 · Lesson 1', 'title': 'Making Music Without a Script', 'big': True, 'keyline': '',
     'cues': [('say', "You already know how to read music. Today, let's use a written phrase as a place to begin, not a limit on what you can play. We will make one small musical choice, then find our way home.")]},
    {'kicker': 'Pulse and ostinato', 'title': 'E01 · The steady foundation', 'score': 'E01', 'keyline': 'Pulse: a steady beat · Ostinato: a short repeated pattern',
     'cues': [('say', 'A pulse is a steady beat. An ostinato is a short pattern that repeats. First, hear four steady C notes.'), ('play', 0, 1),
              ('say', 'Now the same pulse, a little more movement. Use only the single C if this is more comfortable.'), ('play', 1, 2)]},
    {'kicker': 'Three notes, many choices', 'title': 'E02 · One choice at a time', 'score': 'E02', 'keyline': 'C-major chord tones: C · E · G',
     'cues': [('say', 'Our C-major chord tones are C, E and G. Listen to the same left hand with a different upper note. Only that note changes.'), ('play', 0, 2),
              ('say', 'Which sound do you prefer? Try one yourself, or leave space.')]},
    {'kicker': 'A tiny phrase', 'title': 'E03 · One change makes a variation', 'score': 'E03', 'keyline': 'Same beginning · new ending',
     'cues': [('say', 'The first phrase begins on C and ends on E. The next begins the same way but ends on G. That is a variation. You have kept enough of the idea to recognize it.'), ('play', 0, 2)]},
    {'kicker': 'The central habit', 'title': 'E05 · Home → Explore → Return', 'score': 'E05', 'keyline': 'Home · Explore · Return',
     'cues': [('say', 'Home is the part we know. Explore is a small space to choose. Return is where we recognize the original again. In this example, one visit changes an ending; the next leaves the ending quiet. Listen to the entire musical loop.'), ('play', 0, 5),
              ('say', 'Now pause and replace one of those choices with one of your own. You can stop briefly and find the start of Home again. The goal is musical choice, not a perfect performance.')]},
    {'kicker': 'A bridge to Beethoven', 'title': 'Moonlight Sonata, first movement, measure 1', 'score': 'REF01',
     'attrib': 'Beethoven, Op. 27 No. 2 · first edition, Vienna: Cappi, 1802 (public domain) · 2/2 time · slow demonstration pace',
     'keyline': 'A familiar foundation makes room for more music',
     'cues': [('say', 'Beethoven establishes a musical atmosphere at the very start of the Moonlight Sonata: a sustained lower C-sharp octave and a repeating C-sharp-minor figure. This is more intricate than the pattern we used, but the principle is similar. A familiar foundation makes room for more music.'), ('play', 0, 1),
              ('say', "You don't need to master this original texture today.")]},
    {'kicker': 'Practice 1', 'title': 'Try one small loop', 'big': True, 'keyline': '',
     'cues': [('say', 'Try one small loop at your own pace. What did you choose? What did you hear? What would you try next? Finish with something you enjoyed.')]},
]
MUSIC_TEXT = {
    ('E01', 0, 1): 'Piano: E01 Model A — four steady low Cs.',
    ('E01', 1, 2): 'Piano: E01 Model B — low C, upper C, G, upper C.',
    ('E02', 0, 2): 'Piano: E02 — the same left hand with right-hand C, then E.',
    ('E03', 0, 2): 'Piano: E03 — C–E, then the variation C–G.',
    ('E05', 0, 5): 'Piano: E05 — Home, Explore B1, Return, Explore B2, Return.',
    ('REF01', 0, 1): 'Piano: Beethoven, measure 1 — low C-sharp octave under the repeating triplet figure.',
}
GAP_AFTER_SPEECH, PRE_MUSIC, POST_MUSIC, SCENE_IN, SCENE_OUT = 0.5, 0.7, 1.1, 0.8, 0.9
FPS = 30
MUSIC_GAIN = 2.4


def flite(text: str, work: Path, i: int) -> np.ndarray:
    tf = work / f'say{i:02d}.txt'
    tf.write_text(text.replace('→', 'to'))
    wav = work / f'say{i:02d}.wav'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', f'flite=textfile={tf}:voice=slt',
                    '-af', 'atempo=0.93,highpass=f=70,aresample=44100', '-ac', '1', str(wav)], check=True)
    with wave.open(str(wav)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768
    # trim flite's leading/trailing silence, normalise speech to a comfortable peak
    nz = np.nonzero(np.abs(x) > 0.01)[0]
    x = x[max(0, nz[0] - 400): nz[-1] + 2000] if len(nz) else x
    return x / max(1e-9, np.abs(x).max()) * 0.55


def vtt_time(t):
    return f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}'


def split_caption(text, max_len=84):
    words, lines, cur = text.split(), [], ''
    for w in words:
        if len(cur) + len(w) + 1 > max_len and cur:
            lines.append(cur); cur = w
        else:
            cur = f'{cur} {w}'.strip()
    lines.append(cur)
    # two lines per cue at most
    return [' \n'.join(lines[i:i + 2]).replace(' \n', '\n') for i in range(0, len(lines), 2)]


def build_video(work: Path):
    work.mkdir(parents=True, exist_ok=True)
    frames = work / 'frames'
    shutil.rmtree(frames, ignore_errors=True); frames.mkdir()
    timeline, audio_parts, captions, transcript = [], [], [], []
    states = []  # (t_start, state dict)
    t = 0.0
    with sync_playwright() as p:
        b, pg, errors, remote = open_stage(p, work)
        say_i = 0
        for si, sc in enumerate(SCENES):
            spec = {k: sc.get(k) for k in ('kicker', 'title', 'attrib', 'keyline')}
            spec['big'] = None
            if sc.get('big'):
                spec['big'] = ('<div>Making Music Without a Script<small>Home → Explore → Return</small>'
                               '<div id="flow"><span>Home</span><i>→</i><span class="explore">Explore</span><i>→</i><span>Return</span></div></div>') if si == 0 else \
                              ('<div>Home → Explore → Return<small>What did I choose? · What did I hear? · What might I like to try next?</small>'
                               '<div id="flow"><span>Practice 1 · workbook pages 1–2</span></div></div>')
                spec['title'] = sc['title'] if si else ''
            if sc.get('score'):
                s = SCORES[sc['score']]
                spec['abc'] = untitled(s['abc']); spec['meter'] = s['meter']; spec['bars'] = len(s['events_per_bar']['rh'])
                spec['labels'] = [{'text': a, 'tone': b_} for a, b_ in LBL[sc['score']]]
            pg.evaluate('s => STAGE.scene(s)', spec)
            states.append((t, {'scene': si, 'w': None, 'key': False, 'spec': spec}))
            t += SCENE_IN
            first_say = True
            for cue in sc['cues']:
                if cue[0] == 'say':
                    x = flite(cue[1], work, say_i); say_i += 1
                    d = len(x) / SR
                    audio_parts.append((t, x, 'speech'))
                    if first_say and spec.get('keyline'):
                        states.append((t + min(1.5, d / 3), {'scene': si, 'w': None, 'key': True, 'spec': spec})); first_say = False
                    chunks = split_caption(cue[1])
                    total_chars = sum(len(c) for c in chunks); ct = t
                    for c in chunks:
                        cd = d * len(c) / total_chars
                        captions.append((ct, ct + cd, c)); ct += cd
                    transcript.append({'t': round(t, 2), 'kind': 'speech', 'text': cue[1]})
                    timeline.append({'kind': 'speech', 'scene': si + 1, 'start': round(t, 3), 'end': round(t + d, 3)})
                    t += d + GAP_AFTER_SPEECH
                else:
                    _, a, z = cue
                    s = SCORES[sc['score']]
                    qpm = s['tempo_quarter_bpm']
                    t += PRE_MUSIC - GAP_AFTER_SPEECH
                    res = pg.evaluate('([abc, meter, a, z, qpm]) => STAGE.music(abc, meter, a, z, qpm)', [s['abc'], s['meter'], a, z, qpm])
                    # Same synth as the website; in the video the examples are lifted to sit about 3 dB under the voice.
                    x = np.frombuffer(base64.b64decode(res['pcm']), dtype='<f4').astype(np.float64) * MUSIC_GAIN
                    audio_parts.append((t, x, 'music'))
                    L = res['barWholes']; spw = res['secondsPerWhole']
                    dur = (z - a) * L * spw
                    # highlight states at every note on/off boundary (whole-note positions from the same parse)
                    bounds = sorted({0.0, dur, *[n['t'] for n in res['notes']], *[min(dur, n['t'] + n['dur']) for n in res['notes']]})
                    for k in range(len(bounds) - 1):
                        mid = (bounds[k] + bounds[k + 1]) / 2
                        states.append((t + bounds[k], {'scene': si, 'w': a * L + mid / spw, 'key': True, 'spec': spec}))
                    states.append((t + dur, {'scene': si, 'w': None, 'key': True, 'spec': spec}))
                    text = MUSIC_TEXT[(sc['score'], a, z)]
                    captions.append((t, t + dur, f'[{text}]'))
                    transcript.append({'t': round(t, 2), 'kind': 'music', 'text': f'[{text}]'})
                    timeline.append({'kind': 'music', 'scene': si + 1, 'score': sc['score'], 'bars': [a + 1, z], 'start': round(t, 3), 'end': round(t + dur, 3),
                                     'onsets': [round(t + n['t'], 4) for n in res['notes']]})
                    t += dur + POST_MUSIC
            t += SCENE_OUT - GAP_AFTER_SPEECH
        total = t
        # render each distinct state once
        imgs = []
        for k, (st, s) in enumerate(states):
            if k == 0 or s['scene'] != states[k - 1][1]['scene']:
                pg.evaluate('s => STAGE.scene(s)', s['spec'])
            pg.evaluate('([w, key]) => STAGE.state(w, key)', [s['w'], s['key']])
            f = frames / f's{k:04d}.png'
            pg.locator('#stage').screenshot(path=str(f))
            imgs.append((st, f))
        b.close()
    assert not errors and not remote, (errors, remote)
    # overlap check: speech never overlaps music
    for x in timeline:
        for y in timeline:
            if x is not y and x['kind'] != y['kind']:
                assert x['end'] <= y['start'] or y['end'] <= x['start'], (x, y)
    # mix
    n = int(total * SR) + SR
    mix = np.zeros(n)
    for st, x, kind in audio_parts:
        i = int(round(st * SR)); mix[i:i + len(x)] += x[:max(0, n - i)]
    peak = float(np.abs(mix).max())
    assert peak < 0.98, f'clipping risk: peak {peak}'
    wav = work / 'mix.wav'
    with wave.open(str(wav), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
    # concat list with exact durations (quantised to the 30 fps output grid)
    lst = work / 'frames.txt'
    with lst.open('w') as fh:
        for k, (st, f) in enumerate(imgs):
            nxt = imgs[k + 1][0] if k + 1 < len(imgs) else total
            fh.write(f"file '{f}'\nduration {max(1 / FPS, nxt - st):.6f}\n")
        fh.write(f"file '{imgs[-1][1]}'\n")
    vtt = OUT / 'PR-01-L01-video.en.vtt'
    vtt.write_text('WEBVTT\n\n' + '\n\n'.join(f'{i + 1}\n{vtt_time(a)} --> {vtt_time(z)} line:88%\n{c}' for i, (a, z, c) in enumerate(captions)) + '\n')
    mp4 = OUT / 'PR-01-L01-video.mp4'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-i', str(wav), '-i', str(vtt),
                    '-map', '0:v', '-map', '1:a', '-map', '2:s', '-vf', f'fps={FPS},format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-tune', 'stillimage',
                    '-c:a', 'aac', '-b:a', '128k', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-metadata', 'title=Making Music Without a Script — Piano Rediscovery Lesson 1',
                    '-movflags', '+faststart', '-t', f'{total:.3f}', str(mp4)], check=True)
    shutil.copy(imgs[0][1], OUT / 'PR-01-L01-video-poster.png')
    probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(mp4)], capture_output=True, text=True, check=True).stdout)
    data = mp4.read_bytes()
    m = media()
    m['video'] = {'duration_s': round(float(probe['format']['duration']), 2), 'bytes': len(data), 'sha256': sha(data),
                  'vtt_sha256': sha(vtt.read_bytes()), 'poster_sha256': sha((OUT / 'PR-01-L01-video-poster.png').read_bytes()),
                  'streams': [{'type': s['codec_type'], 'codec': s['codec_name'], **({'width': s['width'], 'height': s['height']} if s['codec_type'] == 'video' else {})} for s in probe['streams']],
                  'fps': FPS, 'audio_peak': round(peak, 3), 'music_gain': MUSIC_GAIN, 'narration': 'ffmpeg libflite voice "slt" (synthesized placeholder), tempo 0.93',
                  'transcript': transcript, 'timeline': timeline}
    save_media(m)
    (work / 'video-report.json').write_text(json.dumps({'states': len(imgs), 'total_s': total, 'peak': peak, 'captions': len(captions)}, indent=1))
    print('video', m['video']['duration_s'], 's', len(imgs), 'states', 'peak', round(peak, 3))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('stage', choices=['scores', 'pdf', 'video'])
    ap.add_argument('--base', default='http://127.0.0.1:3393')
    ap.add_argument('--work', default=None)
    a = ap.parse_args()
    work = Path(a.work) if a.work else Path(tempfile.mkdtemp(prefix='pr01-media-'))
    work.mkdir(parents=True, exist_ok=True)
    {'scores': lambda: build_scores(work), 'pdf': lambda: build_pdf(a.base, work), 'video': lambda: build_video(work)}[a.stage]()
