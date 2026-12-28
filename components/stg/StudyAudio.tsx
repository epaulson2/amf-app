'use client'
// Listening panel for one original STG study: the authored synthesized MP3s (combined, then each isolated part) in
// native audio players — standard controls with seeking and keyboard support, nothing loads or plays until asked.
// Starting one example pauses any other on the page, so combined and isolated parts can be compared cleanly.
import { useRef } from 'react'
import type { Asset, StudyAudio as Audio } from '@/lib/stg/registry'

const ASSETS = '/stg/t01-p01-s01'
let current: HTMLAudioElement | null = null

export function StudyAudio({ audio, grid }: { audio: Audio; grid?: Asset }) {
  const id = `listen-${audio.study}`
  const items = [
    { f: audio.combined, label: audio.isolated.length ? `Combined — ${audio.combined.parts.join(' + ')}` : audio.combined.parts.join(' + ') },
    ...audio.isolated.map((f, k) => ({ f, label: `Part ${k + 1} alone — ${f.parts.join(' + ')}` })),
  ]
  return (
    <section className="cg-listen stg-listen" aria-labelledby={`${id}-h`} id={id}>
      <p className="cg-listen__kicker">Listen</p>
      <p className="cg-listen__title" id={`${id}-h`}>{audio.isolated.length ? 'Synthesized listening example and isolated parts' : 'Synthesized listening example'}</p>
      <p className="cg-listen__desc">
        {`${audio.combined.duration_seconds_ideal_grid} s at 60 BPM on the ideal grid.`}
        {audio.isolated.length ? ' Each part file uses the same timeline as the combined example.' : ''} Synthesized plucks for pitch and timing, not a guitar recording.
      </p>
      {grid && (
        <figure className="cg-lfig stg-listen__grid">
          <div className="cg-lfig__media" tabIndex={0} role="region" aria-label="TAB and duration grid — scrolls sideways on narrow screens">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${ASSETS}/${grid.file}`} alt={`TAB and duration grid for this study`} width={grid.width} height={grid.height} loading="lazy" decoding="async" />
          </div>
          <figcaption><span className="cg-lfig__title">TAB and duration grid.</span> <a href={`${ASSETS}/${grid.file}`}>Open the full-size image</a><span className="cg-lfig__hint" aria-hidden="true">Swipe sideways to see the whole grid.</span></figcaption>
        </figure>
      )}
      <ul className="stg-listen__list">
        {items.map(({ f, label }) => (
          <li key={f.file}>
            <span className="stg-listen__label" id={`${id}-${f.file}`}>{label}</span>
            <Player src={`${ASSETS}/${f.file}`} labelledBy={`${id}-${f.file}`} />
            <a className="stg-listen__file" href={`${ASSETS}/${f.file}`} download>MP3</a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Player({ src, labelledBy }: { src: string; labelledBy: string }) {
  const ref = useRef<HTMLAudioElement>(null)
  return (
    <audio
      ref={ref}
      controls
      preload="none"
      src={src}
      aria-labelledby={labelledBy}
      onPlay={() => {
        if (current && current !== ref.current) current.pause()
        current = ref.current
      }}
    >
      <a href={src}>Download the MP3</a>
    </audio>
  )
}
