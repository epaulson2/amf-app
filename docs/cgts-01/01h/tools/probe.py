"""Pitch-specific level probes (Goertzel, 100 ms window) on offline renders of station patterns.
    python probe.py <synth bundle.js> <meta dir> <checks.json> <out.json>
checks.json: [{"id","lesson","station","pattern","pitch","beat"}...]  -> level (dBFS) of that pitch's fundamental centred
on `beat` (quarter beats from the pattern start, 60 bpm unless the station says otherwise), plus the pattern peak."""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
bundle, srcdir, checks, out = sys.argv[1], Path(sys.argv[2]), json.loads(Path(sys.argv[3]).read_text()), sys.argv[4]
JS = """async ([p, tempo, probes]) => {
  const sr = 22050, x = await window.cgtsSynth.renderOffline(p, tempo, sr)
  const SEMI = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}
  const f = q => { const m = /^([A-G])(#|b)?(\\d)$/.exec(q); const midi = 12*(+m[3]+1)+SEMI[m[1]]+(m[2]==='#'?1:m[2]?-1:0); return 440*Math.pow(2,(midi-69)/12) }
  let peak = 0; for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]))
  const out = probes.map(([pitch, beat, win]) => {
    const fr = f(pitch), N = Math.round((win || 100) / 1000 * sr), c = Math.round((0.15 + beat * 60 / tempo) * sr), s0 = Math.max(0, c - Math.floor(N / 2))
    let s1 = 0, s2 = 0; const w = 2 * Math.cos(2 * Math.PI * fr / sr)
    for (let i = 0; i < N; i++) { const hann = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)); const s = (x[s0 + i] || 0) * hann + w * s1 - s2; s2 = s1; s1 = s }
    const mag = Math.sqrt(s1 * s1 + s2 * s2 - w * s1 * s2) / (N / 4)   // ≈ sine amplitude (Hann coherent gain 0.5)
    return Math.round(200 * Math.log10(Math.max(1e-9, mag))) / 10
  })
  return { out, peakDb: Math.round(200 * Math.log10(peak)) / 10 }
}"""
metas = {json.loads(f.read_text())['lesson']: json.loads(f.read_text()) for f in srcdir.glob('learning-*.meta.json')}
res = []
with sync_playwright() as pw:
    br = pw.chromium.launch(); pg = br.new_page(); pg.goto('about:blank'); pg.add_script_tag(content=Path(bundle).read_text())
    for c in checks:
        st = metas[c['lesson']]['stations'][c['station']]
        p = next(q for q in st['patterns'] if q['key'] == c['pattern'])
        r = pg.evaluate(JS, [p, st.get('tempo', 60), [[c['pitch'], c['beat'], c.get('win', 100)]]])
        res.append({**c, 'dbfs': r['out'][0], 'peak_dbfs': r['peakDb']})
    br.close()
Path(out).write_text(json.dumps(res, indent=1))
for r in res: print(f"{r['id']:<34} {r['pattern']:<16} {r['pitch']:<4} beat {r['beat']:<5} {r['dbfs']:>7.1f} dBFS  (peak {r['peak_dbfs']})")
