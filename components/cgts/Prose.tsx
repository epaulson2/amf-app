// Server-rendered textbook prose for CGTS. Markdown runs are rendered as plain Markdown (not MDX) with GFM
// tables; headings, native <details> readings, figures and syllabus excerpts are rendered here so that ids are
// stable and no JavaScript is needed to read anything.
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { ComponentProps } from 'react'
import { mapHref } from '@/lib/cgts/registry'
import type { Block } from '@/lib/cgts/source'
import { FIGURE_BY_ID, inlineFigureId, STATUS_LABEL } from '@/lib/cgts/figures'
import { FigureView } from './Figure'
import { ListenStation } from './Listen'
import { lessonFigureSrc, lessonMeta } from '@/lib/cgts/learning'

function SourceLink({ href = '', children }: ComponentProps<'a'>) {
  const m = mapHref(href)
  if (m.kind === 'private') {
    return (
      <span className="cg-cite">{children}<span className="cg-cite__note"> ({m.note})</span></span>
    )
  }
  if (m.kind === 'external') {
    return <a href={m.href} rel="noopener noreferrer" className="cg-ext">{children}<span className="cg-sr"> (external site)</span></a>
  }
  return <Link href={m.href}>{children}</Link>
}

function Table(props: ComponentProps<'table'>) {
  return (
    <div className="cg-table" role="region" aria-label="Table" tabIndex={0}>
      <table {...props} />
    </div>
  )
}

/** Markdown images (guide v2.2 workshop figures CGX; daily manual v3.1 notation CGN): mapped to the locally bundled
 * SVG, with a full-size link. Rendered inside the source paragraph, so only phrasing elements (spans) are used. */
function SourceImage({ src = '', alt = '', idPrefix = '' }: ComponentProps<'img'> & { idPrefix?: string }) {
  const m = mapHref(typeof src === 'string' ? src : '')
  if (m.kind === 'private') throw new Error(`CGTS: image source is not publishable: ${src}`)
  const id = inlineFigureId(m.href)
  const f = id ? FIGURE_BY_ID.get(id) : undefined
  if (!f) throw new Error(`CGTS: inline image is not a registered figure: ${src}`)
  const notation = f.status === 'notation'
  return (
    <span className={`cg-inline-fig${notation ? ' cg-inline-fig--notation' : ''}`} id={`${idPrefix}fig-${f.id}`}>
      <span className="cg-inline-fig__media" tabIndex={0} role="region" aria-label={`${f.id}: ${f.title} — scrolls sideways on narrow screens`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.href} alt={alt} width={f.width} height={f.height} loading="lazy" decoding="async" />
      </span>
      <span className="cg-inline-fig__meta">
        <span className={`cg-badge ${notation ? 'cg-badge--core' : 'cg-badge--supplemental'}`}>{notation ? `${STATUS_LABEL.notation} · ${f.id}` : STATUS_LABEL.workshop.replace(' (optional)', '')}</span>
        {notation && <span className="cg-inline-fig__title">{f.title}</span>}
        <a href={m.href}>Open the full-size image</a>
        <span className="cg-inline-fig__hint" aria-hidden="true">Swipe sideways to see the whole figure.</span>
      </span>
    </span>
  )
}

export function Md({ text, idPrefix = '' }: { text: string; idPrefix?: string }) {
  const Img = (props: ComponentProps<'img'>) => <SourceImage {...props} idPrefix={idPrefix} />
  // In-page anchors follow the page's id namespace (e.g. the lesson inside the complete manual uses l1-).
  const A = (props: ComponentProps<'a'>) => <SourceLink {...props} href={props.href?.startsWith('#') ? `#${idPrefix}${props.href.slice(1)}` : props.href} />
  return (
    <MDXRemote
      source={text}
      components={{ a: A, table: Table, img: Img }}
      options={{ mdxOptions: { format: 'md', remarkPlugins: [remarkGfm] } }}
    />
  )
}

function H({ level, id, children }: { level: number; id: string; children: React.ReactNode }) {
  const l = Math.min(6, Math.max(2, level))
  const Tag = `h${l}` as 'h2'
  return <Tag id={id} className={`cg-h cg-h${l}`}>{children}</Tag>
}

/**
 * Render blocks. `offset` maps source heading levels to page levels (source ### → page h(3 + offset)).
 * Readings and excerpts nest one or two levels deeper. `openAll` opens every reading (full manual / print).
 */
export function Blocks({ blocks, offset, openAll = false, figurePrefix = '', daily = false, lesson }: { blocks: Block[]; offset: number; openAll?: boolean; figurePrefix?: string; daily?: boolean; lesson?: number }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading': {
            const optional = lesson && b.level === 2 && lessonMeta(lesson).path?.optional?.some(o => figurePrefix + o === b.id)
            return (
              <H key={i} level={b.level + offset} id={b.id}>
                {b.text}{optional && <span className="cg-badge cg-badge--optional cg-h__badge">Optional excursion</span>}
              </H>
            )
          }
          case 'md':
            return <Md key={i} text={b.text} idPrefix={figurePrefix} />
          case 'details': {
            // In a Learning lesson a disclosure is either an optional "Deeper study: …" reading or an understanding
            // check (question as summary, answer inside). In Practice every disclosure is a deeper reading.
            const deeper = /^Deeper study\b/.test(b.summary)
            const check = !!lesson && !deeper
            const title = deeper ? b.summary.replace(/^Deeper study:\s*/, '') : b.summary
            return (
              <details key={i} id={b.id} className={`cg-deeper${check ? ' cg-deeper--check' : ''}`} open={openAll || undefined}>
                <summary><span className="cg-deeper__kicker">{check ? 'Check · answer inside' : 'Deeper study · optional'}</span><span className="cg-deeper__title">{title}</span></summary>
                <div className="cg-deeper__body">
                  <Blocks blocks={b.blocks} offset={offset + 1} openAll={openAll} figurePrefix={figurePrefix} daily={daily} lesson={lesson} />
                </div>
              </details>
            )
          }
          case 'recall':
            return (
              <aside key={i} id={b.id} className="cg-recall" aria-labelledby={`${b.id}-h`}>
                <p className="cg-recall__kicker">Recall card</p>
                <p className="cg-recall__title" id={`${b.id}-h`}>{b.title}</p>
                <Md text={b.text} idPrefix={figurePrefix} />
              </aside>
            )
          case 'figure':
            return <FigureView key={i} id={b.figure} anchorPrefix={figurePrefix} daily={daily} />
          case 'pointer': {
            const f = FIGURE_BY_ID.get(b.figure)!
            return (
              <p key={i} className="cg-pointer">
                <span className="cg-pointer__label">See also</span>{' '}
                <Link href={pointerHref(b.figure, f.chapters)}>{`${f.id} — ${f.title}`}</Link>. {b.text}
              </p>
            )
          }
          case 'listen': {
            if (!lesson) throw new Error('CGTS: listening station outside a Learning lesson')
            const st = lessonMeta(lesson).stations[b.example]
            if (!st) throw new Error(`CGTS: Lesson ${lesson} has no listening station ${b.example}`)
            return <ListenStation key={i} id={`${figurePrefix}listen-${b.example}`} station={st} />
          }
          case 'lfig': {
            if (!lesson) throw new Error('CGTS: lesson figure outside a Learning lesson')
            const f = lessonMeta(lesson).figures[b.key]
            if (!f) throw new Error(`CGTS: Lesson ${lesson} has no figure ${b.key}`)
            const src = lessonFigureSrc(lesson, b.src)
            return (
              <figure key={i} id={b.id} className="cg-lfig">
                <div className="cg-lfig__media" tabIndex={0} role="region" aria-label={`${f.title} — scrolls sideways on narrow screens`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={b.alt} width={f.width} height={f.height} loading="lazy" decoding="async" />
                </div>
                <p className="cg-lfig__hint" aria-hidden="true">Wide figure: swipe sideways to see all of it, or open it full size.</p>
                <figcaption>
                  <span className="cg-lfig__title">{f.title}.</span> {f.caption}{' '}
                  <a href={src} className="cg-lfig__full">Open the full-size image</a>
                </figcaption>
              </figure>
            )
          }
          case 'excerpt':
            return (
              <aside key={i} className="cg-excerpt" aria-labelledby={b.id}>
                <p className="cg-excerpt__label" id={b.id}>{b.label}</p>
                <Blocks blocks={b.blocks} offset={offset + 2} openAll={openAll} figurePrefix={figurePrefix} daily={daily} lesson={lesson} />
              </aside>
            )
        }
      })}
    </>
  )
}

function pointerHref(id: string, chapters: string[]): string {
  const base = '/curriculum/classical-guitar-trance/track-01/phase-01/sprint-01'
  return chapters.length ? `${base}/${chapters[0]}#fig-${id}` : `${base}/reference#fig-${id}`
}
