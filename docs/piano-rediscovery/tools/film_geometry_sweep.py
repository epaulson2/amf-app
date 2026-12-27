# geom-sweep.py <project index.html> <out.json> : seek the composition every 0.5 s; report visible-text collisions,
# text outside the safe perimeter and any element in the CC band (y > 896). Visible = effective opacity > 0.5.
import json, sys
from playwright.sync_api import sync_playwright
idx, out = sys.argv[1:]
JS = """(t) => { const tl = window.__timelines.main; tl.seek(t, false);
  const R = document.getElementById('root').getBoundingClientRect(), eff = (e) => { let o = 1; for (let n = e; n && n.id !== 'root'; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
  const T = [...document.querySelectorAll('.kicker,.lab,.tag,.note,.h2,.pill')].filter((e) => eff(e) > 0.5).map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 30), x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; }).filter((g) => g.w > 0);
  const hits = []; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = T[i], c = T[j];
    if (a.x < c.x + c.w - 2 && c.x < a.x + a.w - 2 && a.y < c.y + c.h - 2 && c.y < a.y + a.h - 2) hits.push([a.t, c.t]); }
  const moving = [...document.querySelectorAll('.scene')].some((e) => Math.abs(gsap.getProperty(e, 'scale') - 1) > 1e-3 && +getComputedStyle(e).opacity > 0.01);
  const out = T.filter((g) => moving ? (g.x < 48 || g.y < 48 || g.x + g.w > 1872) : (g.x < 110 || g.y < 94 || g.x + g.w > 1810)).map((g) => (moving ? 'camera-margin: ' : '') + g.t);
  const cc = [...document.querySelectorAll('.card,.lab,.tag,.note,.h2,.pill,.abs')].filter((e) => eff(e) > 0.5).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.bottom - R.top > 896.5).length;
  return { hits, out, cc, moving }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=["--allow-file-access-from-files"]); pg = b.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto("file://" + idx); pg.wait_for_function("window.__report", timeout=30000)
    dur = pg.evaluate("window.__report.DUR"); bad = []
    t = 0.0
    while t < dur:
        r = pg.evaluate(JS, t)
        if r["hits"] or r["out"] or r["cc"]: bad.append({"t": round(t, 1), **r})
        t += 0.5
    b.close()
json.dump({"samples_every_s": 0.5, "duration": dur, "problems": bad}, open(out, "w"), indent=1)
print("samples", int(dur / 0.5), "problem samples", len(bad)); [print(x) for x in bad[:12]]
