// Month 1 browser QA against a running build (next start). For every Month 1 route at 1280, 390 and 320 CSS px and at
// 200% zoom (640 CSS px): HTTP status, console/JS errors, horizontal overflow, internal links, heading order, image
// alt text, figure titles/descriptions, live score engraving, no raw ABC/JSON or private text. Also: JavaScript-off
// rendering (static score SVGs), print emulation of the Practice pages to PDF (page counts), screenshots, and CGTS
// regression routes. Writes evidence (JSON + screenshots) to <out>.
//   node docs/piano-rediscovery/tools/qa_month1.mjs http://127.0.0.1:3911 <out>
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { launch } from './cdp.mjs'

const base = process.argv[2] ?? 'http://127.0.0.1:3911'
const out = path.resolve(process.argv[3] ?? '/tmp/pr-m1-qa')
mkdirSync(path.join(out, 'screens'), { recursive: true }); mkdirSync(path.join(out, 'print'), { recursive: true })
const P = '/curriculum/piano-rediscovery', T = `${P}/track-01`
const ROUTES = [P, `${T}/introduction`, `${T}/overview`, `${T}/sprint-01`, `${T}/sprint-01/learn/lesson-01`, `${T}/sprint-01/practice/lesson-01`,
  `${T}/sprint-01/practice/lesson-01/workbook`, `${T}/sprint-01/learn/lesson-02`, `${T}/sprint-01/practice/lesson-02`, `${T}/sprint-02`,
  `${T}/sprint-02/learn/lesson-03`, `${T}/sprint-02/practice/lesson-03`, `${T}/sprint-02/learn/lesson-04`, `${T}/sprint-02/practice/lesson-04`]
const CGTS = ['/curriculum/classical-guitar-trance', '/curriculum/classical-guitar-trance/track-01', '/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01',
  '/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01/learn', '/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01/practice', '/curriculum']
const WIDTHS = [[1280, 'desktop'], [390, 'mobile'], [320, 'narrow'], [640, 'zoom200']]
const name = r => (r.replace(P, 'pr').replace(/\//g, '_') || 'pr')

const CHECK = `(() => {
  const r = {}
  r.overflow = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth
  // Elements wider than the viewport that are not inside a deliberate horizontal scroller.
  r.wide = [...document.querySelectorAll('body *')].filter(e => { const b = e.getBoundingClientRect(); if (b.right <= innerWidth + 1 || b.width === 0) return false
    for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowX === 'auto' || s.overflowX === 'scroll' || s.overflowX === 'hidden') return false } return true }).slice(0, 5).map(e => e.tagName + '.' + e.className)
  r.h1 = document.querySelectorAll('h1').length
  const hs = [...document.querySelectorAll('#cg-content h1, #cg-content h2, #cg-content h3, #cg-content h4')].map(h => +h.tagName[1])
  r.headingSkips = hs.filter((l, i) => i > 0 && l > hs[i - 1] + 1).length
  r.imgNoAlt = [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length
  r.svgFigures = document.querySelectorAll('svg.pr-fig__svg').length
  r.svgNoTitle = [...document.querySelectorAll('svg.pr-fig__svg')].filter(s => !s.querySelector('title') || !s.querySelector('desc')).length
  r.scores = document.querySelectorAll('figure.pr-score').length
  r.liveScores = document.querySelectorAll('.pr-player[data-live="true"] .pr-live svg').length
  r.staticScores = document.querySelectorAll('figure.pr-score img.pr-static').length
  const text = document.getElementById('cg-content')?.innerText ?? document.body.innerText
  r.rawAbc = /\\nX:\\d|\\[V:RH\\]|\\bK:C#m\\b/.test(text)
  r.rawJson = /score-manifest\\.json|"expected"|compact-expected/.test(text)
  r.private = /marilyn|master-learning-track-plan|passage-map\\.md/i.test(text)
  r.links = [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => h.startsWith('/') || h.startsWith('#')))]
  r.anchorsMissing = r.links.filter(h => h.startsWith('#') && h.length > 1 && !document.getElementById(decodeURIComponent(h.slice(1))))
  r.current = [...document.querySelectorAll('[aria-current="page"]')].map(e => e.textContent.trim()).slice(0, 4)
  r.title = document.title
  r.words = text.split(/\\s+/).length
  return r
})()`

const report = { base, routes: {}, cgts: {}, nojs: {}, print: {}, links: {} }
const p = await launch({ port: 9334 })
const allLinks = new Set()
for (const r of ROUTES) {
  report.routes[r] = {}
  for (const [w, label] of WIDTHS) {
    await p.viewport(w, 900)
    p.errors.length = 0; p.requests.length = 0
    await p.goto(base + r, 2600)
    const c = await p.eval(CHECK)
    const status = p.requests.find(x => x.url === base + r)?.status
    const bad = p.requests.filter(x => x.status >= 400).map(x => `${x.status} ${x.url}`)
    report.routes[r][label] = { status, errors: [...p.errors], badRequests: bad, ...c, links: undefined, linkCount: c.links.length }
    c.links.filter(h => h.startsWith('/')).forEach(h => allLinks.add(h.split('#')[0]))
    if (label !== 'zoom200') await p.shot(path.join(out, 'screens', `${name(r)}-${w}.png`), { x: 0, y: 0, width: w, height: 1400 })
    else await p.shot(path.join(out, 'screens', `${name(r)}-zoom200.png`), { x: 0, y: 0, width: w, height: 1100 })
  }
}
// Every internal link target answers 200.
for (const h of allLinks) {
  const res = await fetch(base + h, { redirect: 'manual' })
  report.links[h] = res.status
}
// Representative figure and score crops (desktop and narrow).
const crops = [[`${T}/introduction`, '#fig-prf-01'], [`${T}/overview`, '#fig-prf-02'], [`${T}/sprint-01/learn/lesson-01`, '#fig-prf-03'], [`${T}/sprint-01/learn/lesson-01`, '#fig-prf-04'],
  [`${T}/sprint-01/learn/lesson-01`, '#fig-prf-05'], [`${T}/sprint-01/learn/lesson-02`, '#fig-prf-06'], [`${T}/sprint-01/learn/lesson-02`, '#fig-prf-07'], [`${T}/sprint-01/learn/lesson-02`, '#fig-prf-08'],
  [`${T}/sprint-02/learn/lesson-03`, '#fig-prf-09'], [`${T}/sprint-02/learn/lesson-03`, '#fig-prf-10'], [`${T}/sprint-02/learn/lesson-03`, '#fig-prf-11'], [`${T}/sprint-02/learn/lesson-04`, '#fig-prf-12'],
  [`${T}/sprint-02/learn/lesson-04`, '#fig-prf-13'], [`${T}/sprint-02/learn/lesson-04`, '#fig-prf-14'], [`${T}/sprint-01/learn/lesson-02`, '#score-e03'], [`${T}/sprint-01/learn/lesson-02`, '#score-e06'],
  [`${T}/sprint-02/learn/lesson-03`, '#score-e04'], [`${T}/sprint-02/learn/lesson-04`, '#score-e06'], [`${T}/sprint-02/learn/lesson-04`, '#score-e09'], [`${T}/sprint-02/practice/lesson-04`, '#p-score-e07']]
for (const w of [1280, 320]) {
  await p.viewport(w, 900)
  let last = ''
  for (const [r, sel] of crops) {
    if (r !== last) { await p.goto(base + r, 2600); last = r }
    await p.shotEl(path.join(out, 'screens', `crop-${sel.slice(1)}-${name(r).split('_').pop()}-${w}.png`), sel, 8)
  }
}
// Print: Practice pages and chapter pages to PDF (US Letter); page counts.
await p.viewport(1280, 900)
for (const r of [`${T}/sprint-01/practice/lesson-02`, `${T}/sprint-02/practice/lesson-03`, `${T}/sprint-02/practice/lesson-04`, `${T}/sprint-01/practice/lesson-01/workbook`]) {
  await p.goto(base + r, 3000)
  const f = path.join(out, 'print', `${name(r)}.pdf`)
  await p.pdf(f)
  const pdf = readFileSync(f).toString('latin1')
  report.print[r] = { pages: (pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length, bytes: pdf.length }
  await p.send('Emulation.setEmulatedMedia', { media: 'print' })
  await p.viewport(816, 1056)
  await p.shot(path.join(out, 'print', `${name(r)}-print-p1.png`), { x: 0, y: 0, width: 816, height: 1056 })
  await p.send('Emulation.setEmulatedMedia', { media: '' })
  await p.viewport(1280, 900)
}
// CGTS regression (desktop + narrow).
for (const r of CGTS) {
  report.cgts[r] = {}
  for (const w of [1280, 320]) {
    await p.viewport(w, 900); p.errors.length = 0; p.requests.length = 0
    await p.goto(base + r, 2000)
    const c = await p.eval(CHECK)
    report.cgts[r][w] = { status: p.requests.find(x => x.url === base + r)?.status, errors: [...p.errors], overflow: c.overflow, h1: c.h1, imgNoAlt: c.imgNoAlt }
  }
}
await p.close()
// JavaScript off: text and static score engravings still present.
const q = await launch({ port: 9335, js: false })
await q.viewport(390, 900)
for (const r of [`${T}/sprint-01/learn/lesson-02`, `${T}/sprint-02/learn/lesson-04`, `${T}/sprint-02/practice/lesson-04`]) {
  await q.goto(base + r, 1500)
  const html = (await q.send('DOM.getOuterHTML', { nodeId: (await q.send('DOM.getDocument')).root.nodeId })).outerHTML
  report.nojs[r] = { staticScores: (html.match(/class="pr-static"/g) ?? []).length, figures: (html.match(/class="pr-fig__svg"/g) ?? []).length, words: html.replace(/<[^>]+>/g, ' ').split(/\s+/).length }
  await q.shot(path.join(out, 'screens', `nojs-${name(r)}-390.png`), { x: 0, y: 0, width: 390, height: 1400 })
}
await q.close()
writeFileSync(path.join(out, 'qa-month1.json'), JSON.stringify(report, null, 1))
// Summary
const fails = []
for (const [r, v] of Object.entries(report.routes)) for (const [w, c] of Object.entries(v)) {
  if (c.status !== 200) fails.push(`${r} ${w} status ${c.status}`)
  if (c.errors.length) fails.push(`${r} ${w} errors ${c.errors.join(' | ').slice(0, 200)}`)
  if (c.badRequests.length) fails.push(`${r} ${w} bad ${c.badRequests.slice(0, 3)}`)
  if (c.overflow > 1) fails.push(`${r} ${w} overflow ${c.overflow} ${c.wide}`)
  if (c.h1 !== 1 && !r.endsWith('workbook')) fails.push(`${r} ${w} h1=${c.h1}`)
  if (c.headingSkips) fails.push(`${r} ${w} heading skips ${c.headingSkips}`)
  if (c.imgNoAlt || c.svgNoTitle) fails.push(`${r} ${w} alt/title missing`)
  if (c.rawAbc || c.rawJson || c.private) fails.push(`${r} ${w} raw/private text`)
  if (c.anchorsMissing.length) fails.push(`${r} ${w} missing anchors ${c.anchorsMissing}`)
  if (c.scores !== c.liveScores) fails.push(`${r} ${w} live ${c.liveScores}/${c.scores}`)
}
for (const [h, s] of Object.entries(report.links)) if (s !== 200) fails.push(`link ${h} ${s}`)
for (const [r, v] of Object.entries(report.cgts)) for (const [w, c] of Object.entries(v)) if (c.status !== 200 || c.errors.length || c.overflow > 1) fails.push(`CGTS ${r} ${w} ${JSON.stringify(c)}`)
console.log(JSON.stringify({ routes: ROUTES.length, links: Object.keys(report.links).length, print: report.print, nojs: report.nojs, fails }, null, 1))
