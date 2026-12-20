'use client'
// Listening station for Learning lessons: synthesized demonstrations (Web Audio), ported from the canonical Lesson 1
// review export (AMF day-01-textbook/render.py). Server-rendered with disabled buttons and a plain-text note, so the
// written comparison stays complete without JavaScript; buttons enable once the browser can play audio.
import { useEffect, useRef, useState } from 'react'
import type { Station } from '@/lib/cgts/learning'

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
/** Equal-tempered frequency of a sounding pitch name such as "E2", "F#4" or "F♯4" (A4 = 440 Hz). */
export function freqOf(p: string): number {
  const m = /^([A-G])(#|♯|b|♭)?(\d)$/.exec(p)
  if (!m) throw new Error(`CGTS: bad pitch ${p}`)
  const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === '#' || m[2] === '♯' ? 1 : m[2] ? -1 : 0)
  return 440 * Math.pow(2, (midi - 69) / 12)
}
function tone(ctx: AudioContext, out: AudioNode, t: number, level: number, duration: number, freq: number, timbre: 'pluck' | 'tone') {
  // 'pluck': harmonic-rich decaying tone (plucked-string-like); 'tone': plainer short reading tone (Lesson 1 export).
  const harmonics = timbre === 'pluck' ? [1, 0.52, 0.3, 0.14, 0.09, 0.055] : [1, 0.24, 0.11]
  const norm = harmonics.reduce((a, b) => a + b, 0)
  const env = ctx.createGain()
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(Math.max(0.001, level * 0.48), t + 0.008)
  env.gain.exponentialRampToValueAtTime(Math.max(0.00015, level * 0.012), t + duration - 0.035)
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  env.connect(out)
  harmonics.forEach((h, i) => {
    const osc = ctx.createOscillator(), g = ctx.createGain()
    osc.type = 'sine'; osc.frequency.value = freq * (i + 1); g.gain.value = h / norm
    osc.connect(g); g.connect(env); osc.start(t); osc.stop(t + duration + 0.01)
  })
}

function tick(ctx: AudioContext, out: AudioNode, t: number, beat: number) {
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = 'sine'; o.frequency.value = beat % 4 === 0 ? 1320 : 1040
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.095, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065)
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.07)
}

export function ListenStation({ id, station }: { id: string; station: Station }) {
  const tempo = station.tempo ?? 60
  const NOTE = `${tempo} quarter beats/min · synthesized demonstration, not a guitar recording`
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState<string | null>(null)
  const [status, setStatus] = useState('Audio needs JavaScript and Web Audio; the written comparison above is complete without it.')
  const [pos, setPos] = useState({ value: 0, label: 'Ready' })
  const run = useRef<{ ctx: AudioContext; raf: number } | null>(null)

  useEffect(() => {
    const ok = typeof window !== 'undefined' && !!(window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext)
    setReady(ok)
    setStatus(ok ? NOTE : 'Audio playback is not supported in this browser. Use the written comparison.')
    return () => { if (run.current) { cancelAnimationFrame(run.current.raf); run.current.ctx.close().catch(() => {}) } }
  }, [])

  function stop(msg = `Stopped. ${NOTE}`) {
    const r = run.current
    run.current = null
    if (r) { cancelAnimationFrame(r.raf); r.ctx.close().catch(() => {}) }
    setPlaying(null); setPos({ value: 0, label: 'Ready' }); setStatus(msg)
  }

  async function play(key: string, label: string) {
    stop(NOTE)
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const c = station.patterns.find(p => p.key === key)!
    const spb = 60 / tempo
    const ctx = new AC(), out = ctx.createGain()
    out.gain.value = 0.65; out.connect(ctx.destination)
    const r = { ctx, raf: 0 }
    run.current = r
    try {
      await ctx.resume()
      if (run.current !== r) return
      const start = ctx.currentTime + 0.15, total = c.bars * 4
      for (const [b, dur, pitch, level] of c.events) tone(ctx, out, start + b * spb, level, Math.max(0.06, dur * spb), freqOf(pitch), c.timbre ?? 'pluck')
      if (c.click) for (let b = 0; b < total; b++) tick(ctx, out, start + b * spb, b)
      setPlaying(key); setStatus(`Playing ${label} · ${NOTE}`)
      const frame = () => {
        if (run.current !== r) return
        const elapsed = (ctx.currentTime - start) / spb
        if (elapsed >= total + 0.04) { stop(`Finished. ${NOTE}`); return }
        const b = Math.max(0, elapsed)
        setPos({ value: Math.min(1, b / total), label: elapsed < 0 ? 'Ready' : `Bar ${Math.min(c.bars, Math.floor(b / 4) + 1)} · beat ${(Math.floor(b) % 4) + 1}` })
        r.raf = requestAnimationFrame(frame)
      }
      frame()
    } catch {
      if (run.current === r) stop('Audio could not start. Use the written comparison.')
    }
  }

  return (
    <section className="cg-listen" aria-labelledby={`${id}-h`} id={id}>
      <p className="cg-listen__kicker">Listen</p>
      <p className="cg-listen__title" id={`${id}-h`}>{station.title}</p>
      <p className="cg-listen__desc">{station.desc}</p>
      <div className="cg-listen__controls">
        {station.patterns.map(p => (
          <button key={p.key} type="button" disabled={!ready} aria-pressed={playing === p.key} onClick={() => play(p.key, p.label)}>{p.label}</button>
        ))}
        <button type="button" className="cg-listen__stop" disabled={!playing} onClick={() => stop()}>Stop</button>
      </div>
      <div className="cg-listen__foot" aria-hidden="true">
        <progress max={1} value={pos.value} />
        <span>{pos.label}</span>
      </div>
      <p className="cg-listen__status" role="status">{status}</p>
    </section>
  )
}
