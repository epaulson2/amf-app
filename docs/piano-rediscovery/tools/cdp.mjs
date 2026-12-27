// Minimal Chrome DevTools Protocol driver for Piano Rediscovery QA (no dependencies: Node 22 WebSocket + the local
// headless Chromium binary). Used by qa_month1.mjs for screenshots, DOM checks and print-to-PDF.
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import path from 'node:path'

export const CHROME = process.env.CHROME ?? path.join(homedir(), '.cache/ms-playwright/chromium-1243/chrome-linux64/chrome')

export async function launch({ port = 9333, js = true } = {}) {
  const proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--no-first-run', '--hide-scrollbars', '--mute-audio',
    `--remote-debugging-port=${port}`, '--user-data-dir=/tmp/pr-cdp-' + port, 'about:blank'], { stdio: 'ignore' })
  let ver
  for (let i = 0; i < 60 && !ver; i++) {
    try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json() } catch { await new Promise(r => setTimeout(r, 250)) }
  }
  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
  const page = targets.find(t => t.type === 'page')
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise(r => ws.addEventListener('open', r, { once: true }))
  let id = 0
  const pending = new Map(), listeners = []
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data)
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); if (m.error) p.rej(new Error(JSON.stringify(m.error))); else p.res(m.result) }
    else if (m.method) listeners.forEach(l => l(m))
  })
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })) })
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable')
  if (!js) await send('Emulation.setScriptExecutionDisabled', { value: true })
  const errors = [], requests = []
  listeners.push(m => {
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description ?? ''))
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console: ' + m.params.args.map(a => a.value ?? a.description).join(' '))
    if (m.method === 'Network.responseReceived') requests.push({ url: m.params.response.url, status: m.params.response.status })
  })
  const page_ = {
    send, errors, requests,
    async viewport(width, height, scale = 1, mobile = false) {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile })
    },
    async goto(url, settle = 1500) {
      const loaded = new Promise(r => listeners.push(m => { if (m.method === 'Page.loadEventFired') r() }))
      await send('Page.navigate', { url }); await loaded
      await new Promise(r => setTimeout(r, settle))
    },
    async eval(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ' ' + (r.exceptionDetails.exception?.description ?? ''))
      return r.result.value
    },
    async shot(file, clip) {
      const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, ...(clip ? { clip: { ...clip, scale: 1 } } : {}) })
      const fs = await import('node:fs'); fs.writeFileSync(file, Buffer.from(r.data, 'base64'))
    },
    /** Screenshot one element (by selector) with a margin. */
    async shotEl(file, selector, pad = 12) {
      const box = await this.eval(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null; e.scrollIntoView({block:'start'}); const r = e.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } })()`)
      if (!box) throw new Error('no element ' + selector)
      await new Promise(r => setTimeout(r, 400))
      await this.shot(file, { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.w + 2 * pad, height: Math.min(box.h + 2 * pad, 6000) })
    },
    async pdf(file) {
      const r = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: false, paperWidth: 8.5, paperHeight: 11, marginTop: 0.5, marginBottom: 0.5, marginLeft: 0.75, marginRight: 0.5 })
      const fs = await import('node:fs'); fs.writeFileSync(file, Buffer.from(r.data, 'base64'))
    },
    async close() { try { await send('Browser.close') } catch { /* closing */ } ws.close(); proc.kill() },
  }
  return page_
}
