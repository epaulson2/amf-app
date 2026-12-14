import { DAILY_NOTES, FIGURE_BY_ID, STATUS_LABEL } from '@/lib/cgts/figures'
import { Diagram } from './Diagrams'

/** A teaching figure: image or deterministic diagram, caption, how to read it, and what to do at the guitar. */
export function FigureView({ id, anchorPrefix = '', daily = false }: { id: string; anchorPrefix?: string; daily?: boolean }) {
  const f = FIGURE_BY_ID.get(id)
  if (!f) throw new Error(`CGTS: unknown figure ${id}`)
  const domId = `${anchorPrefix}fig-${f.id}`
  // CGX-04 is an optional workshop figure in its original workshop, but a core visual of the Day 8 lesson.
  const status = daily && f.id === 'CGX-04' ? 'core' : f.status
  const wide = (f.width ?? 0) >= 1000 || !!f.diagram
  const dense = !!f.diagram || !!f.src?.endsWith('.svg')
  return (
    <figure id={domId} className={`cg-fig cg-fig--${status}${wide ? ' cg-fig--wide' : ''}${dense ? ' cg-fig--dense' : ''}`} aria-labelledby={`${domId}-cap`}>
      {/* Dense figures keep a legible minimum width on phones and scroll inside this region instead. */}
      <div className="cg-fig__media" {...(dense ? { tabIndex: 0, role: 'region', 'aria-label': `${f.title} — scrolls sideways on narrow screens` } : {})}>
        {f.diagram ? (
          <Diagram kind={f.diagram} id={`${domId}-svg`} alt={f.alt} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={f.src} alt={f.alt} width={f.width} height={f.height} loading="lazy" decoding="async" />
        )}
      </div>
      <figcaption id={`${domId}-cap`} className="cg-fig__cap">
        <span className={`cg-badge cg-badge--${status}`}>{STATUS_LABEL[status]}</span>
        <span className="cg-fig__title">{f.id.startsWith('CG-') ? `${f.id} · ` : ''}{f.title}.</span> {f.caption}
      </figcaption>
      <div className="cg-fig__notes">
        {daily ? (
          <p><strong>In today’s lesson.</strong> {DAILY_NOTES[f.id] ?? f.caption}</p>
        ) : (
          <>
            <p><strong>How to read this figure.</strong> {f.howToRead}</p>
            {f.atGuitar && <p><strong>At the guitar.</strong> {f.atGuitar}</p>}
          </>
        )}
        {f.correction && <p className="cg-fig__fix"><strong>Adapted for Sprint 01.</strong> {f.correction}</p>}
        {f.src && <p className="cg-fig__open"><a href={f.src}>Open the full-size image</a></p>}
      </div>
    </figure>
  )
}
