"""Publish the PR-P02V film into the native lesson: web MP4, WebVTT captions, transcript, poster, media.json.

    python -I docs/piano-rediscovery/tools/film_publish.py <skill render .mp4> <film_assets out dir> [--poster-at 121]

* Captions and the transcript come only from the actual ElevenLabs alignment (words.js, built by film_assets.py from
  each clip's own alignment) plus a bracketed description of each canonical piano example. No flite or typed times.
* The MP4 is the skill's HyperFrames render, re-encoded for the web (H.264 crf 24, tune animation, aq-mode 3 — chosen so a
  finished note highlight leaves no colour ghost; AAC; +faststart) with the same captions
  embedded as a mov_text track. Picture and sound are not otherwise altered.
* media.json "video" keeps the fields the unit tests read (timeline with onsets, transcript, hashes, streams).
"""
import argparse, hashlib, json, re, subprocess
from pathlib import Path

APP = Path(__file__).resolve().parents[3]
OUT = APP / 'public/piano-rediscovery/pr-01-l01'
MEDIA_JSON = APP / 'lib/piano-rediscovery/media.json'
MUSIC_TEXT = {
    ('E01', 1, 1): 'Piano: E01 Model A — four steady low Cs.',
    ('E01', 2, 2): 'Piano: E01 Model B — low C, upper C, G, upper C.',
    ('E02', 1, 2): 'Piano: E02 — the same left hand with right-hand C, then E.',
    ('E03', 1, 2): 'Piano: E03 — C–E, then the variation C–G.',
    ('E05', 1, 5): 'Piano: E05 — Home, Explore B1, Return, Explore B2, Return.',
    ('REF01', 1, 1): 'Piano: Beethoven, measure 1 — low C-sharp octave under the repeating triplet figure.',
}
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()


def vtt_time(t):
    return f'{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{t % 60:06.3f}'


def caption_cues(words, max_chars=84):
    """Group a line's words into cues of at most two lines, timed from the words' own alignment."""
    cues, cur = [], []
    def flush():
        if not cur: return
        lines, ln = [], ''
        for w in cur:
            if ln and len(ln) + 1 + len(w[0]) > max_chars: lines.append(ln); ln = w[0]
            else: ln = f'{ln} {w[0]}'.strip()
        lines.append(ln)
        cues.append((cur[0][1], cur[-1][2], '\n'.join(lines)))
    for w in words:
        if cur and len(' '.join(x[0] for x in cur + [w])) > 2 * max_chars - 8: flush(); cur.clear()
        cur.append(w)
        if re.search(r'[.?!]$', w[0]) and len(' '.join(x[0] for x in cur)) > 60: flush(); cur.clear()
    flush()
    return cues


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('render'); ap.add_argument('assets'); ap.add_argument('--poster-at', type=float, default=121.0)
    a = ap.parse_args()
    assets = Path(a.assets)
    KW = json.loads((assets / 'words.js').read_text()[len('window.KW = '):].rstrip().rstrip(';'))
    rep = json.loads((assets / 'timeline.json').read_text())
    tl = rep['timeline']
    # per-line words: a speech segment's words are those inside its span
    cues, transcript = [], []
    for seg in tl:
        if seg['kind'] == 'speech':
            ws = [w for w in KW if w[1] >= seg['start'] - 1e-6 and w[2] <= seg['end'] + 0.05]
            assert ' '.join(w[0] for w in ws) == seg['text'].replace('  ', ' '), ('alignment words do not rebuild the line', seg['text'])
            cues += caption_cues(ws)
            transcript.append({'t': round(seg['start'], 2), 'kind': 'speech', 'text': seg['text']})
        else:
            text = MUSIC_TEXT[(seg['score'], seg['bars'][0], seg['bars'][1])]
            cues.append((seg['start'], seg['end'], f'[{text}]'))
            transcript.append({'t': round(seg['start'], 2), 'kind': 'music', 'text': f'[{text}]'})
    cues.sort(key=lambda c: c[0])
    vtt = OUT / 'PR-01-L01-video.en.vtt'
    vtt.write_text('WEBVTT\n\n' + '\n\n'.join(f'{i + 1}\n{vtt_time(s)} --> {vtt_time(e)} line:88%\n{t}' for i, (s, e, t) in enumerate(cues)) + '\n')
    mp4 = OUT / 'PR-01-L01-video.mp4'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', a.render, '-i', str(vtt), '-map', '0:v', '-map', '0:a', '-map', '1:s',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-tune', 'animation', '-x264-params', 'aq-mode=3', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k',
                    '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-metadata', 'title=Making Music Without a Script — Piano Rediscovery Lesson 1',
                    '-movflags', '+faststart', str(mp4)], check=True)
    poster = OUT / 'PR-01-L01-video-poster.png'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(a.poster_at), '-i', a.render, '-frames:v', '1', str(poster)], check=True)
    probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(mp4)], capture_output=True, text=True, check=True).stdout)
    vol = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(mp4), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', vol)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', vol)[-1])
    m = json.loads(MEDIA_JSON.read_text())
    m['video'] = {
        'duration_s': round(float(probe['format']['duration']), 2), 'bytes': mp4.stat().st_size, 'sha256': sha(mp4),
        'vtt_sha256': sha(vtt), 'poster_sha256': sha(poster), 'render_sha256': sha(a.render),
        'streams': [{'type': s['codec_type'], 'codec': s['codec_name'], **({'width': s['width'], 'height': s['height']} if s['codec_type'] == 'video' else {})} for s in probe['streams']],
        'fps': 30, 'audio_peak': round(10 ** (tp / 20), 3), 'loudness_lufs': lufs, 'true_peak_dbfs': tp,
        'narration': 'ElevenLabs, voice Eldrin — Crisp British Baritone (6WwXjDDEMyNmFG95zycZ), model eleven_multilingual_v2, stability 0.55, similarity 0.75; AI-generated',
        'piano': 'synthesized from the lesson scores (lib/piano-rediscovery/synth.ts)',
        'visual': 'Viral Explainer Pack 0.4, look 25 Cream Steps (licensed, private 16:9 adaptation), rendered with HyperFrames 0.9.104',
        'captions': 'spoken words open-captioned in the picture; WebVTT/mov_text from the ElevenLabs alignment plus bracketed music descriptions',
        'vo_wav_sha256': rep['vo_wav_sha256'], 'music_gain': rep['music_gain'],
        'transcript': transcript, 'timeline': tl,
    }
    MEDIA_JSON.write_text(json.dumps(m, indent=1, ensure_ascii=False) + '\n')
    print(json.dumps({k: v for k, v in m['video'].items() if k not in ('transcript', 'timeline')}, indent=1, ensure_ascii=False), len(cues), 'cues')


if __name__ == '__main__':
    main()
