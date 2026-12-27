'use client'
// Engraved, playable score for Piano Rediscovery. The server renders a static SVG engraving (generated from the
// same ABC) so the music is readable without JavaScript and in print; in the browser the ABC is engraved live by
// abcjs at a size that suits the screen, and the listening buttons play the notes abcjs parses from that same ABC
// while the sounding notes are highlighted for exactly their written length. No auto-play.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { barRange, barWholes, notesOf, scaleSvg, secondsPerWhole, timed, timedItems, type TimedItem, type Visual } from '@/lib/piano-rediscovery/score'
import { scheduleNotes } from '@/lib/piano-rediscovery/synth'

type Part = [string, number, number]

// Only one example sounds at a time across the page: starting one halts the other.
let active: { owner: string; halt: () => void } | null = null
/** Take the page's audio for `owner`, halting any other example that is playing. */
function claimAudio(owner: string, halt: () => void) {
  if (active && active.owner !== owner) active.halt()
  active = { owner, halt }
}
function releaseAudio(owner: string) { if (active?.owner === owner) active = null }
const noSubscribe = () => () => {}
const audioSupport = () => (window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext ? 'yes' : 'no')

/** The ABC with its title line removed: the title is shown in the figure caption instead (notes unchanged). */
export const untitled = (abc: string) => abc.replace(/^T:.*\n/m, '')

export function ScorePlayer({ id, abc, meter, bars, qpm, parts, label, hands, children }: {
  id: string; abc: string; meter: string; bars: number; qpm: number; parts: Part[]; label: string; hands?: ('rh' | 'lh')[]; children: React.ReactNode
}) {
  const host = useRef<HTMLDivElement>(null)
  const vis = useRef<{ visual: Visual; items: TimedItem[] } | null>(null)
  const run = useRef<{ ctx: AudioContext; raf: number } | null>(null)
  const [live, setLive] = useState(false)
  const support = useSyncExternalStore(noSubscribe, audioSupport, () => 'ssr')
  const ready = support === 'yes'
  const [tempo, setTempo] = useState(qpm)
  const [playing, setPlaying] = useState<string | null>(null)
  const [pos, setPos] = useState('Ready')
  const NOTE = `Quarter note = ${tempo} · synthesized demonstration, not a piano recording`
  const [message, setStatus] = useState<string | null>(null)
  const status = message ?? (support === 'yes' ? NOTE : support === 'no' ? 'Audio playback is not supported in this browser. Use the written score.'
    : 'Listening needs JavaScript and Web Audio; the written score is complete without it.')

  useEffect(() => {
    let cancelled = false, lastW = 0, timer: ReturnType<typeof setTimeout> | undefined
    const draw = async () => {
      const el = host.current
      if (!el || run.current) return
      // Measure the score region (the live host itself is hidden until the first engraving).
      const W = (el.parentElement?.clientWidth ?? 0) - 20
      if (W <= 0 || Math.abs(W - lastW) < 24) return
      lastW = W
      const { default: abcjs } = await import('abcjs')
      if (cancelled || !host.current) return
      const narrow = W < 560
      const scale = narrow ? 1.12 : 1.42
      const staffwidth = Math.floor(W / scale) - 24
      // Narrow screens: at most two bars per line so the staff stays legible (three-voice seams especially).
      const perLine = W < 560 ? Math.min(bars, 2) : bars > 3 ? (W < 860 ? 3 : 5) : bars
      const opts: Record<string, unknown> = { staffwidth, add_classes: true, paddingleft: 4, paddingright: 4, paddingtop: 4, paddingbottom: 4 }
      if (perLine < bars) opts.wrap = { minSpacing: 1.6, maxSpacing: 2.8, preferredMeasuresPerLine: perLine }
      const visual = abcjs.renderAbc(el, untitled(abc), opts)[0] as unknown as Visual
      const svg = el.querySelector('svg')
      if (svg) scaleSvg(svg, scale)
      vis.current = { visual, items: timedItems(visual, meter, bars) }
      setLive(true)
    }
    draw()
    const onResize = () => { clearTimeout(timer); timer = setTimeout(draw, 150) }
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true; window.removeEventListener('resize', onResize); clearTimeout(timer)
      if (run.current) { cancelAnimationFrame(run.current.raf); run.current.ctx.close().catch(() => {}) }
    }
  }, [abc, meter, bars])

  function light(w: number | null) {
    for (const it of vis.current?.items ?? []) {
      const on = w !== null && !it.rest && w >= it.start - 1e-6 && w < it.end - 1e-6
      it.els.forEach(e => e.classList.toggle('pr-on', on))
    }
  }

  function stop(msg = `Stopped. ${NOTE}`) {
    const r = run.current
    run.current = null
    releaseAudio(id)
    if (r) { cancelAnimationFrame(r.raf); r.ctx.close().catch(() => {}) }
    light(null); setPlaying(null); setPos('Ready'); setStatus(msg)
  }

  async function play(p: Part) {
    if (!vis.current) return
    stop(NOTE)
    claimAudio(id, () => { if (run.current) stop(`Stopped because another example started. ${NOTE}`) })
    const [name, from, to] = p
    const L = barWholes(meter)
    const notes = timed(barRange(notesOf(vis.current.visual, hands), meter, from, to), tempo)
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AC(), out = ctx.createGain()
    out.gain.value = 0.9; out.connect(ctx.destination)
    const r = { ctx, raf: 0 }
    run.current = r
    try {
      await ctx.resume()
      if (run.current !== r) return
      const start = ctx.currentTime + 0.12
      scheduleNotes(ctx, out, notes, start)
      const total = (to - from) * L * secondsPerWhole(tempo)
      setPlaying(name); setStatus(`Playing ${name} · ${NOTE}`)
      const beatsPerBar = Math.round(L * 4)
      const frame = () => {
        if (run.current !== r) return
        const s = ctx.currentTime - start
        if (s >= total + 0.05) { stop(`Finished. ${NOTE}`); return }
        if (s >= 0) {
          const w = from * L + s / secondsPerWhole(tempo)
          light(w)
          const q = Math.floor((w / L - Math.floor(w / L + 1e-9)) * beatsPerBar + 1e-6) + 1
          setPos(`Bar ${Math.floor(w / L + 1e-9) + 1} of ${bars} · beat ${q} of ${beatsPerBar}`)
        }
        r.raf = requestAnimationFrame(frame)
      }
      frame()
    } catch {
      if (run.current === r) stop('Audio could not start. Use the written score.')
    }
  }

  const tempos = [Math.round(qpm * 0.8), qpm, Math.round(qpm * 1.2)]
  return (
    <div className="pr-player" data-live={live ? 'true' : 'false'}>
      <div className="pr-score__media" tabIndex={0} role="region" aria-label={`${label} — engraved score`}>
        {/* The static engraving stays in the page: it is the no-JavaScript view and the printed score. */}
        <div className="pr-static-wrap">{children}</div>
        <div ref={host} className="pr-live" role={live ? 'img' : undefined} aria-label={live ? `${label}: engraved score` : undefined} aria-describedby={live ? `${id}-desc` : undefined} hidden={!live} id={`${id}-live`} />
      </div>
      <div className="pr-controls" role="group" aria-label={`Listen to ${label}`}>
        {parts.map(p => (
          <button key={p[0]} type="button" disabled={!ready || !live} aria-pressed={playing === p[0]} onClick={() => play(p)}>{`Play ${p[0]}`}</button>
        ))}
        <button type="button" className="pr-stop" disabled={!playing} onClick={() => stop()}>Stop</button>
        <fieldset className="pr-tempo">
          <legend>Tempo</legend>
          {tempos.map(t => (
            <label key={t}><input type="radio" name={`${id}-tempo`} value={t} checked={tempo === t} disabled={!!playing}
              onChange={() => { setTempo(t); setStatus(null) }} />{t === qpm ? `${t} (suggested)` : String(t)}</label>
          ))}
        </fieldset>
      </div>
      <p className="pr-pos" aria-hidden="true">{pos}</p>
      <p className="pr-status" role="status">{status}</p>
    </div>
  )
}
