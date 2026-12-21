'use client'
// Listening station for Learning lessons: synthesized demonstrations (Web Audio), ported from the canonical Lesson 1
// review export (AMF day-01-textbook/render.py). Server-rendered with disabled buttons and a plain-text note, so the
// written comparison stays complete without JavaScript; buttons enable once the browser can play audio.
import { useEffect, useRef, useState } from 'react'
import type { Station } from '@/lib/cgts/learning'
import { positionLabel, schedulePattern } from '@/lib/cgts/synth'

export { freqOf } from '@/lib/cgts/synth'

// Only one station sounds at a time: starting any station stops the one already playing (on this page).
let stopOther: { owner: string; halt: () => void } | null = null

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
    if (stopOther?.owner === id) stopOther = null
    if (r) { cancelAnimationFrame(r.raf); r.ctx.close().catch(() => {}) }
    setPlaying(null); setPos({ value: 0, label: 'Ready' }); setStatus(msg)
  }


  async function play(key: string, label: string) {
    stop(NOTE)
    if (stopOther && stopOther.owner !== id) stopOther.halt()
    stopOther = { owner: id, halt: () => { if (run.current) stop(`Stopped because another example started. ${NOTE}`) } }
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
      const start = ctx.currentTime + 0.15
      const total = schedulePattern(ctx, out, c, tempo, start).total
      setPlaying(key); setStatus(`Playing ${label} · ${NOTE}`)
      const frame = () => {
        if (run.current !== r) return
        const elapsed = (ctx.currentTime - start) / spb
        if (elapsed >= total + 0.04) { stop(`Finished. ${NOTE}`); return }
        const b = Math.max(0, elapsed)
        setPos({ value: Math.min(1, b / total), label: elapsed < 0 ? 'Ready' : positionLabel(c, b) })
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
