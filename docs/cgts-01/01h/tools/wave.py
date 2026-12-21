"""Render every listening-station pattern offline with a synth bundle and record a 10 ms RMS envelope (dBFS) + PCM hash.
    python wave.py <synth bundle.js> <dir with learning-NN.meta.json> <out.json> [lessons...]"""
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
bundle, srcdir, out = sys.argv[1], Path(sys.argv[2]), sys.argv[3]
only = [int(x) for x in sys.argv[4:]]
JS = """async ([p, tempo]) => {
  const x = await window.cgtsSynth.renderOffline(p, tempo, 22050)
  const win = 220, env = []
  let peak = 0
  for (let i = 0; i < x.length; i += win) {
    let s = 0; const e = Math.min(x.length, i + win)
    for (let j = i; j < e; j++) { s += x[j] * x[j]; peak = Math.max(peak, Math.abs(x[j])) }
    env.push(Math.round(10 * 10 * Math.log10(Math.max(1e-12, s / (e - i)))) / 10)
  }
  const u = new Uint32Array(x.buffer); let h1 = 0x811c9dc5, h2 = 0x01000193
  for (let i = 0; i < u.length; i++) { h1 = Math.imul(h1 ^ u[i], 16777619) >>> 0; h2 = Math.imul(h2 ^ u[i], 2246822519) >>> 0 }
  return { env, peak, n: x.length, sha: h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0') }
}"""
res = {}
with sync_playwright() as pw:
    br = pw.chromium.launch()
    pg = br.new_page()
    pg.goto('about:blank')
    pg.add_script_tag(content=Path(bundle).read_text())
    for f in sorted(srcdir.glob('learning-*.meta.json')):
        m = json.loads(f.read_text())
        if only and m['lesson'] not in only: continue
        for k, st in m['stations'].items():
            for p in st['patterns']:
                r = pg.evaluate(JS, [p, st.get('tempo', 60)])
                res[f"{m['lesson']}/{k}/{p['key']}"] = r
    br.close()
Path(out).write_text(json.dumps(res))
print(len(res), 'patterns rendered')
