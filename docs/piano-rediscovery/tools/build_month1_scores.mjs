// Engrave every Month 1 score (Lessons 1–4, 27 scores) to a static SVG with abcjs — the app's own node_modules copy —
// in headless Chromium (no network, no Playwright: `chrome --headless --dump-dom`). The SVGs are the no-JavaScript and
// print fallback of each score; the live page engraves the same ABC in the browser.
//   node --experimental-strip-types --no-warnings --import ./tests/register.mjs docs/piano-rediscovery/tools/build_month1_scores.mjs <workdir>
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import path from 'node:path'
import { allScores } from '../../../lib/piano-rediscovery/month1-scores.ts'

const APP = path.resolve(import.meta.dirname, '../../..')
const work = path.resolve(process.argv[2] ?? '/tmp/pr-m1-scores')
const CHROME = process.env.CHROME ?? path.join(homedir(), '.cache/ms-playwright/chromium-1243/chrome-linux64/chrome')
const OUT = path.join(APP, 'public/piano-rediscovery/track-01/scores')
mkdirSync(work, { recursive: true }); mkdirSync(OUT, { recursive: true })
copyFileSync(path.join(APP, 'node_modules/abcjs/dist/abcjs-basic-min.js'), path.join(work, 'abcjs.js'))
const untitled = abc => abc.replace(/^T:.*\n/m, '')
// Print-first widths: at the printed text width (about 6.75 in) the staff is at least 7 mm high. Longer scores wrap.
const jobs = allScores().map(s => ({ key: s.key, abc: untitled(s.abc), width: s.bars <= 2 ? 640 : 760, wrap: s.bars >= 4 ? Math.ceil(s.bars / 2) : 0 }))
writeFileSync(path.join(work, 'stage.html'), `<!doctype html><meta charset="utf-8"><div id="host"></div><pre id="out"></pre>
<script src="abcjs.js"></script><script>
const jobs = ${JSON.stringify(jobs)}; const res = {}
for (const j of jobs) {
  const host = document.getElementById('host'); host.innerHTML = ''
  const o = { staffwidth: j.width - 24, scale: 1, paddingleft: 6, paddingright: 6, paddingtop: 6, paddingbottom: 6, stretchlast: true }
  if (j.wrap) o.wrap = { minSpacing: 1.4, maxSpacing: 2.6, preferredMeasuresPerLine: j.wrap }
  const t = ABCJS.renderAbc(host, j.abc, o)[0]
  const svg = host.querySelector('svg')
  const w = Math.ceil(parseFloat(svg.getAttribute('width'))), h = Math.ceil(parseFloat(svg.getAttribute('height')))
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
  svg.setAttribute('width', String(w)); svg.setAttribute('height', String(h))
  svg.removeAttribute('style'); svg.removeAttribute('class')
  svg.querySelectorAll('[class]').forEach(n => n.removeAttribute('class'))
  svg.querySelectorAll('[data-name], [data-index]').forEach(n => { n.removeAttribute('data-name'); n.removeAttribute('data-index') })
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); bg.setAttribute('width', '100%'); bg.setAttribute('height', '100%'); bg.setAttribute('fill', '#fffdf8')
  svg.insertBefore(bg, svg.firstChild)
  res[j.key] = { svg: '<?xml version="1.0" encoding="UTF-8"?>\\n' + new XMLSerializer().serializeToString(svg) + '\\n', warnings: t.warnings || [] }
}
document.getElementById('out').textContent = btoa(unescape(encodeURIComponent(JSON.stringify(res))))
</script>`)
const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--disable-extensions', '--virtual-time-budget=20000', '--dump-dom', 'file://' + path.join(work, 'stage.html')], { maxBuffer: 1 << 28 }).toString()
const b64 = /<pre id="out">([^<]+)<\/pre>/.exec(dom)?.[1]
if (!b64) throw new Error('stage produced no output')
const res = JSON.parse(Buffer.from(b64, 'base64').toString('utf8'))
const sha = b => createHash('sha256').update(b).digest('hex')
const media = { generator: 'docs/piano-rediscovery/tools/build_month1_scores.mjs (abcjs ' + JSON.parse(readFileSync(path.join(APP, 'node_modules/abcjs/package.json'))).version + ')', scores: {} }
for (const s of allScores()) {
  const r = res[s.key]
  if (!r) throw new Error('missing ' + s.key)
  if (r.warnings.length) throw new Error(s.key + ' warnings ' + r.warnings)
  if (/<script|href="http/.test(r.svg)) throw new Error('unsafe svg ' + s.key)
  writeFileSync(path.join(OUT, s.key + '.svg'), r.svg)
  const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(r.svg)
  media.scores[s.key] = { file: `/piano-rediscovery/track-01/scores/${s.key}.svg`, width: Math.round(+w), height: Math.round(+h), sha256: sha(r.svg), abc_sha256: sha(s.abc) }
}
writeFileSync(path.join(APP, 'lib/piano-rediscovery/media-month1.json'), JSON.stringify(media, null, 1) + '\n')
console.log(Object.keys(media.scores).length, 'scores engraved')
