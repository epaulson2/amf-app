// Server-rendered textbook prose for CGTS. Markdown runs are rendered as plain Markdown (not MDX) with GFM
// tables; headings, native <details> readings, figures and syllabus excerpts are rendered here so that ids are
// stable and no JavaScript is needed to read anything.
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { ComponentProps } from 'react'
import { mapHref } from '@/lib/cgts/registry'
import type { Block } from '@/lib/cgts/source'
import { FIGURE_BY_ID } from '@/lib/cgts/figures'
import { FigureView } from './Figure'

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

export function Md({ text }: { text: string }) {
  return (
    <MDXRemote
      source={text}
      components={{ a: SourceLink, table: Table }}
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
export function Blocks({ blocks, offset, openAll = false, figurePrefix = '' }: { blocks: Block[]; offset: number; openAll?: boolean; figurePrefix?: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading':
            return <H key={i} level={b.level + offset} id={b.id}>{b.text}</H>
          case 'md':
            return <Md key={i} text={b.text} />
          case 'details':
            return (
              <details key={i} id={b.id} className="cg-deeper" open={openAll || undefined}>
                <summary><span className="cg-deeper__kicker">Deeper study · optional</span><span className="cg-deeper__title">{b.summary}</span></summary>
                <div className="cg-deeper__body">
                  <Blocks blocks={b.blocks} offset={offset + 1} openAll={openAll} figurePrefix={figurePrefix} />
                </div>
              </details>
            )
          case 'figure':
            return <FigureView key={i} id={b.figure} anchorPrefix={figurePrefix} />
          case 'pointer': {
            const f = FIGURE_BY_ID.get(b.figure)!
            return (
              <p key={i} className="cg-pointer">
                <span className="cg-pointer__label">See also</span>{' '}
                <Link href={pointerHref(b.figure, f.chapters)}>{`${f.id} — ${f.title}`}</Link>. {b.text}
              </p>
            )
          }
          case 'excerpt':
            return (
              <aside key={i} className="cg-excerpt" aria-labelledby={b.id}>
                <p className="cg-excerpt__label" id={b.id}>{b.label}</p>
                <Blocks blocks={b.blocks} offset={offset + 2} openAll={openAll} figurePrefix={figurePrefix} />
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
