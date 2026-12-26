'use client'
// Fixed-size engraving for the printed workbook (and its PDF). abcjs engraves the canonical ABC at a set print
// size (scale 1 ≈ 2 mm staff spacing); optional labels are placed above the exact horizontal span of each bar.
// Without JavaScript the static engraving passed as children is shown instead.
import { useEffect, useRef, useState } from 'react'
import { untitled } from './ScorePlayer'
import { scaleSvg } from '@/lib/piano-rediscovery/score'

export function PrintScore({ abc, width, scale = 1, labels, children, label }: {
  abc: string; width: number; scale?: number; labels?: { text: string; tone?: 'home' | 'explore' | 'model' }[]; children: React.ReactNode; label: string
}) {
  const host = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)
  const [marks, setMarks] = useState<{ x: number; w: number; text: string; tone?: string }[]>([])
  useEffect(() => {
    let off = false
    ;(async () => {
      const { default: abcjs } = await import('abcjs')
      const el = host.current
      if (off || !el) return
      abcjs.renderAbc(el, untitled(abc), { staffwidth: Math.floor(width / scale) - 12, add_classes: true, paddingleft: 0, paddingright: 0, paddingtop: labels ? 0 : 2, paddingbottom: 2 })
      const svg = el.querySelector('svg')
      if (svg) scaleSvg(svg, scale)
      if (labels) {
        const box = el.getBoundingClientRect()
        const xs = [...el.querySelectorAll('.abcjs-bar.abcjs-l0.abcjs-v0')].map(b => b.getBoundingClientRect().right - box.left)
        // Bar 1 starts just before the earliest note or rest in either staff (a whole-bar rest is centred, so the
        // right-hand voice alone would place the label too far right).
        const lefts = [...el.querySelectorAll('.abcjs-note.abcjs-l0.abcjs-m0, .abcjs-rest.abcjs-l0.abcjs-m0')].map(n => n.getBoundingClientRect().left - box.left)
        const x0 = lefts.length ? Math.min(...lefts) - 10 : 0
        const edges = [x0, ...xs]
        setMarks(labels.map((l, i) => ({ x: edges[i] ?? 0, w: (edges[i + 1] ?? edges[i]) - (edges[i] ?? 0), text: l.text, tone: l.tone })))
      }
      setLive(true)
    })()
    return () => { off = true }
  }, [abc, width, scale, labels])
  return (
    <div className="wb-score" style={{ width }} role="img" aria-label={label}>
      {labels && live && (
        <div className="wb-score__labels" aria-hidden="true">
          {marks.map((m, i) => <span key={i} className={`wb-mark wb-mark--${m.tone ?? 'home'}`} style={{ left: m.x, width: m.w }}>{m.text}</span>)}
        </div>
      )}
      {!live && children}
      <div ref={host} />
    </div>
  )
}
