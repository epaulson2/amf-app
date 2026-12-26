"""PR-P01 spike, step 2: one ABC source -> engraved frames + deterministic audio + captions -> MP4, print PDF,
and an automatic audio/visual sync check. Toolchain qualification only; the fixture is not lesson material."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright

page, out = Path(sys.argv[1]).resolve(), Path(sys.argv[2])
frames = out / 'frames'; frames.mkdir(parents=True, exist_ok=True)
FPS, SR, TAIL = 25, 44100, 1.2
CAPS = [(0.0, 3.3, 'Left hand keeps a steady quarter-note C.'), (3.3, 8.0, 'The right hand chooses chord tones: C, E, then G.')]

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    errs, reqs = [], []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('request', lambda r: reqs.append(r.url))
    pg.goto(page.as_uri()); pg.wait_for_function('window.FIXTURE')
    fx = pg.evaluate('window.FIXTURE')
    fx['page_errors'] = errs; fx['non_file_requests'] = [u for u in reqs if not u.startswith('file:')]
    notes = fx['notes_audio']
    total = max(n['ms'] + n['durMs'] for n in notes) / 1000 + TAIL
    nframes = int(total * FPS)
    hl_log = []
    for i in range(nframes):
        t = i / FPS
        cap = next((c for a, z, c in CAPS if a <= t < z), '')
        hl_log.append(pg.evaluate('([t, c]) => window.showAt(t, c)', [t * 1000, cap]))
        pg.locator('#frame').screenshot(path=str(frames / f'f{i:04d}.png'))
    pg.evaluate('window.showAt(-1, "")')
    pg.pdf(path=str(out / 'print-proof.pdf'), format='Letter', prefer_css_page_size=True, print_background=False)
    b.close()

# Deterministic piano-like tone from the same note list (MIDI pitch, onset, duration).
n = int(total * SR); buf = np.zeros(n)
for nt in notes:
    f = 440 * 2 ** ((nt['pitch'] - 69) / 12)
    s0 = int(nt['ms'] / 1000 * SR); L = int((nt['durMs'] / 1000 + 0.4) * SR)
    t = np.arange(L) / SR
    env = np.minimum(t / 0.006, 1) * np.exp(-t * 3.2)
    env[int(nt['durMs'] / 1000 * SR):] *= np.exp(-np.arange(L - int(nt['durMs'] / 1000 * SR)) / SR / 0.08)
    tone = sum(a * np.sin(2 * np.pi * f * k * t) for k, a in [(1, 1), (2, .4), (3, .18), (4, .08)])
    seg = min(L, n - s0)
    buf[s0:s0 + seg] += (0.18 if nt['pitch'] < 60 else 0.22) * env[:seg] * tone[:seg]
pcm = (np.clip(buf, -1, 1) * 32767).astype('<i2')
with wave.open(str(out / 'audio.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

def ts(x): return f'{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{x % 60:06.3f}'
(out / 'captions.vtt').write_text('WEBVTT\n\n' + '\n\n'.join(f'{ts(a)} --> {ts(min(z, total))}\n{c}' for a, z, c in CAPS) + '\n')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(frames / 'f%04d.png'), '-i', str(out / 'audio.wav'),
                '-i', str(out / 'captions.vtt'), '-map', '0:v', '-map', '1:a', '-map', '2:s', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '160k', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-shortest', str(out / 'fixture.mp4')], check=True)

# Sync check: every note onset must coincide with a highlight that switches on within one frame.
onsets = sorted({nt['ms'] / 1000 for nt in notes})
hl_on = [i / FPS for i in range(1, nframes) if hl_log[i] > 0 and (hl_log[i - 1] == 0 or (i / FPS * 1000) in [nt['ms'] for nt in notes])]
frame_of = lambda s: int(np.ceil(s * FPS - 1e-9)) / FPS
errors = [round(abs(frame_of(o) - o), 4) for o in onsets]
lit_at_onset = [hl_log[int(np.ceil(o * FPS - 1e-9))] > 0 for o in onsets]
env = np.abs(buf); win = int(0.01 * SR)
energy = np.convolve(env, np.ones(win) / win, 'same')
audio_onsets = [o for o in onsets if energy[int(o * SR) + int(0.012 * SR)] > 3 * energy[max(0, int(o * SR) - int(0.03 * SR))] or o == 0]
probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(out / 'fixture.mp4')],
                                  capture_output=True, text=True, check=True).stdout)
report = {
    'fixture': {k: fx[k] for k in ('staves', 'notes', 'rests', 'qpm', 'page_errors', 'non_file_requests')},
    'frames': nframes, 'fps': FPS, 'duration_s': round(total, 3),
    'onsets_s': onsets, 'max_visual_lag_s': max(errors), 'highlight_lit_at_every_onset': all(lit_at_onset),
    'audio_onsets_detected': f'{len(audio_onsets)}/{len(onsets)}',
    'streams': [(s['codec_type'], s['codec_name'], s.get('width'), s.get('height')) for s in probe['streams']],
    'mp4_duration_s': float(probe['format']['duration']),
}
pdf = (out / 'print-proof.pdf').read_bytes()
import re
report['pdf_mediabox'] = sorted(set(re.findall(rb'/MediaBox\s*\[\s*([\d. ]+)\]', pdf)))[0].decode()
report['pdf_pages'] = len(re.findall(rb'/Type\s*/Page[^s]', pdf))
(out / 'sync-report.json').write_text(json.dumps(report, indent=1))
print(json.dumps(report, indent=1))
