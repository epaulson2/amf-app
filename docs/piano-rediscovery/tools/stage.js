// Stage logic for build_media.py (runs in headless Chromium). Uses window.PR — lib/piano-rediscovery/score.ts and
// synth.ts with types stripped — so the video's notes, highlights and sound come from the same code as the website.
(function () {
  let items = [], marks = [], spec = null

  function staticSvg(abc, width) {
    const host = document.getElementById('static')
    host.innerHTML = ''
    ABCJS.renderAbc(host, abc, { staffwidth: width - 24, scale: 1, paddingleft: 6, paddingright: 6, paddingtop: 6, paddingbottom: 6 })
    const svg = host.querySelector('svg')
    const w = Math.ceil(parseFloat(svg.getAttribute('width'))), h = Math.ceil(parseFloat(svg.getAttribute('height')))
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    svg.setAttribute('width', String(w)); svg.setAttribute('height', String(h))
    svg.removeAttribute('style'); svg.removeAttribute('class')
    svg.querySelectorAll('[class]').forEach(n => n.removeAttribute('class'))
    svg.querySelectorAll('[data-name], [data-index]').forEach(n => { n.removeAttribute('data-name'); n.removeAttribute('data-index') })
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    style.setAttribute('width', '100%'); style.setAttribute('height', '100%'); style.setAttribute('fill', '#fffdf8')
    svg.insertBefore(style, svg.firstChild)
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svg) + '\n'
  }

  function scene(s) {
    spec = s
    document.getElementById('kicker').textContent = s.kicker || ''
    document.getElementById('title').textContent = s.title || ''
    document.getElementById('attrib').textContent = s.attrib || ''
    document.getElementById('big').innerHTML = s.big || ''
    const kl = document.getElementById('keyline'); kl.textContent = s.keyline || ''; kl.classList.remove('on')
    const score = document.getElementById('score'), labels = document.getElementById('labels')
    score.innerHTML = ''; labels.innerHTML = ''; items = []; marks = []
    document.getElementById('scorebox').style.display = s.abc ? 'flex' : 'none'
    if (!s.abc) return
    const scale = s.bars > 2 ? 1.62 : 2.0
    const width = s.bars > 2 ? 1136 : 920
    const visual = ABCJS.renderAbc(score, s.abc, { staffwidth: Math.floor(width / scale) - 20, add_classes: true, paddingleft: 0, paddingright: 0, paddingtop: 0, paddingbottom: 0 })[0]
    const svg0 = score.querySelector('svg')
    const k = Math.min(scale, 1136 / parseFloat(svg0.getAttribute('width')), 330 / parseFloat(svg0.getAttribute('height')))
    PR.scaleSvg(svg0, k)
    items = PR.timedItems(visual, s.meter, s.bars)
    labels.style.width = score.querySelector('svg').getBoundingClientRect().width + 'px'
    const box = score.getBoundingClientRect()
    const xs = [...score.querySelectorAll('.abcjs-bar.abcjs-l0.abcjs-v0')].map(b => b.getBoundingClientRect().right - box.left)
    const lefts = [...score.querySelectorAll('.abcjs-note.abcjs-l0.abcjs-m0, .abcjs-rest.abcjs-l0.abcjs-m0')].map(n => n.getBoundingClientRect().left - box.left)
    const edges = [lefts.length ? Math.min(...lefts) - 14 : 0, ...xs]
    ;(s.labels || []).forEach((l, i) => {
      const m = document.createElement('span')
      m.className = 'mark' + (l.tone === 'explore' ? ' explore' : '')
      m.textContent = l.text
      m.style.left = (edges[i] + 3) + 'px'; m.style.width = (edges[i + 1] - edges[i] - 6) + 'px'
      labels.appendChild(m); marks.push(m)
    })
  }

  function state(w, key) {
    document.getElementById('keyline').classList.toggle('on', !!key)
    for (const it of items) {
      const on = w !== null && !it.rest && w >= it.start - 1e-6 && w < it.end - 1e-6
      it.els.forEach(e => e.classList.toggle('pr-on', on))
    }
    const L = spec && spec.meter ? PR.barWholes(spec.meter) : 1
    marks.forEach((m, i) => m.classList.toggle('now', w !== null && Math.floor(w / L + 1e-9) === i))
  }

  async function music(abc, meter, a, z, qpm) {
    const tune = ABCJS.parseOnly(abc)[0]
    const notes = PR.timed(PR.barRange(PR.notesOf(tune), meter, a, z), qpm)
    const L = PR.barWholes(meter), spw = PR.secondsPerWhole(qpm)
    const dur = (z - a) * L * spw
    const sr = 44100
    const ctx = new OfflineAudioContext(1, Math.ceil((dur + 1.0) * sr), sr)
    const out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination)
    PR.scheduleNotes(ctx, out, notes, 0)
    const buf = await ctx.startRendering()
    const f = buf.getChannelData(0)
    const bytes = new Uint8Array(f.buffer.slice(0))
    let bin = ''
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000))
    return { pcm: btoa(bin), notes, barWholes: L, secondsPerWhole: spw }
  }

  // Film export (PR-P02V): the canonical engraving with every sounding note tagged by its own written on/off time (seconds
  // from the segment start, from abcjs's parse of the manifest ABC) and its hand, plus the note list for the keyboard.
  function exportScore(abc, meter, a, z, qpm, staffwidth, bars) {
    const host = document.getElementById('static'); host.innerHTML = ''
    const visual = ABCJS.renderAbc(host, abc, { staffwidth, add_classes: true, paddingleft: 4, paddingright: 4, paddingtop: 4, paddingbottom: 4, format: { stretchlast: true } })[0]
    const L = PR.barWholes(meter), spw = PR.secondsPerWhole(qpm)
    const items = PR.timedItems(visual, meter, bars)
    let k = 0
    for (const it of items) {
      if (it.rest || it.start < a * L - 1e-6 || it.start >= z * L - 1e-6) continue
      const on = (it.start - a * L) * spw, off = (Math.min(it.end, z * L) - a * L) * spw
      for (const e of it.els) { e.setAttribute('data-on', on.toFixed(4)); e.setAttribute('data-off', off.toFixed(4)); e.setAttribute('data-n', String(k)) }
      k++
    }
    const edges = [...host.querySelectorAll('.abcjs-bar.abcjs-l0.abcjs-v0')].map(b => { const r = b.getBBox(); return +(r.x + r.width).toFixed(1) })
    const firsts = [...host.querySelectorAll('.abcjs-note.abcjs-m0, .abcjs-rest.abcjs-m0')].map(e => e.getBBox().x)
    const start0 = firsts.length ? +(Math.min(...firsts) - 14).toFixed(1) : 0
    const svg = host.querySelector('svg')
    const w = parseFloat(svg.getAttribute('width')), h = parseFloat(svg.getAttribute('height'))
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    svg.removeAttribute('style'); svg.querySelectorAll('title').forEach(t => t.remove())
    const notes = PR.timed(PR.barRange(PR.notesOf(ABCJS.parseOnly(abc)[0]), meter, a, z), qpm)
    return { svg: new XMLSerializer().serializeToString(svg), width: w, height: h, tagged: k, barEdges: edges, start0, notes }
  }

  window.STAGE = { staticSvg, scene, state, music, exportScore }
})()
