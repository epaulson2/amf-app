// Thirds-Chain Workshop UI. Reuses the qualified CGTS teaching components and styles (cg-*: masthead, sidebar /
// compact contents, prose, scrollable tables and figures, native <details> panels, prev/next, skip link, print)
// so the companion reads like the rest of AMF's illustrated teaching. Everything is server-rendered; no
// JavaScript is needed to read any content or answer.
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { ComponentProps } from 'react'
import { SectionSpy } from '@/components/cgts/SectionSpy'
import { BASE, NAME, mapLink, pageBySlug, sections, type Answer, type Block, type Figure } from '@/lib/thirds-chain/workshop'

export function Masthead({ current }: { current?: 'overview' | 'answer-key' | 'reference' | 'provenance' }) {
  const links = [
    { key: 'overview', label: 'Overview', href: BASE },
    { key: 'answer-key', label: 'Answer key', href: `${BASE}/answer-key` },
    { key: 'reference', label: 'Reference', href: `${BASE}/reference` },
    { key: 'provenance', label: 'Provenance', href: `${BASE}/provenance` },
  ]
  return (
    <header className="cg-mast tcw-mast">
      <a className="cg-skip" href="#cg-content">Skip to content</a>
      <div className="cg-mast__inner">
        <Link href={BASE} className="cg-mast__brand">
          <span className="cg-mast__abbr">AMF</span>
          <span className="cg-mast__name">{NAME}</span>
        </Link>
        <nav aria-label={NAME}>
          <ul className="cg-mast__nav">
            {links.map(l => <li key={l.key}><Link href={l.href} aria-current={current === l.key ? 'page' : undefined}>{l.label}</Link></li>)}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function Breadcrumbs({ here }: { here?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="cg-crumbs">
      <ol>
        <li><Link href="/curriculum">Curriculum</Link></li>
        {here ? <><li><Link href={BASE}>{NAME}</Link></li><li><span aria-current="page">{here}</span></li></>
          : <li><span aria-current="page">{NAME}</span></li>}
      </ol>
    </nav>
  )
}

type OnPage = { id: string; label: string }

function Toc({ current, onPage, idSuffix }: { current: string; onPage: OnPage[]; idSuffix: string }) {
  const item = (key: string, label: string, href: string) => {
    const on = key === current
    return (
      <li key={key} className={on ? 'is-current' : undefined}>
        <Link href={href} aria-current={on ? 'page' : undefined}>{label}</Link>
        {on && onPage.length > 0 && (
          <ul className="cg-toc__sections" aria-label="On this page">
            {onPage.map(s => <li key={s.id}><a href={`#${s.id}`} data-spy={s.id}>{s.label}</a></li>)}
          </ul>
        )}
      </li>
    )
  }
  return (
    <div className="cg-toc" id={`tcw-toc${idSuffix}`}>
      <ul>{item('overview', 'Overview: understanding the model', BASE)}</ul>
      <p className="cg-toc__group">Sections</p>
      <ol className="cg-toc__days">{sections().map(s => item(s.slug, `${s.n} · ${s.title}`, s.href))}</ol>
      <p className="cg-toc__group">Answers and reference</p>
      <ul>
        {(['answer-key', 'reference', 'provenance'] as const).map(k => item(k, pageBySlug(k)!.title, `${BASE}/${k}`))}
        {item('read-all', 'Complete workshop on one page', `${BASE}/read-all`)}
      </ul>
    </div>
  )
}

/** Sidebar contents on wide screens; a native collapsible contents list on narrow ones (CGTS pattern). */
export function Frame({ current, onPage = [], children }: { current: string; onPage?: OnPage[]; children: React.ReactNode }) {
  return (
    <div className="cg-frame">
      <nav className="cg-frame__side" aria-label="Workshop contents">
        <p className="cg-frame__side-title">Workshop contents</p>
        <Toc current={current} onPage={onPage} idSuffix="-side" />
      </nav>
      <div className="cg-frame__main">
        <details className="cg-frame__mobile-toc">
          <summary>Workshop contents</summary>
          <nav aria-label="Workshop contents (compact)"><Toc current={current} onPage={onPage} idSuffix="-compact" /></nav>
        </details>
        {children}
      </div>
      {onPage.length > 0 && <SectionSpy ids={onPage.map(s => s.id)} />}
    </div>
  )
}

export function Content({ children }: { children: React.ReactNode }) {
  return <div id="cg-content" tabIndex={-1} className="cg-content cg-prose tcw-content">{children}</div>
}

function A({ href = '', children }: ComponentProps<'a'>) {
  const t = mapLink(href)
  if (t.kind === 'private') return <span className="cg-cite">{children}<span className="cg-cite__note"> ({t.note})</span></span>
  return <Link href={t.href}>{children}</Link>
}

function Table(props: ComponentProps<'table'>) {
  return <div className="cg-table" role="region" aria-label="Table" tabIndex={0}><table {...props} /></div>
}

/** Text-heavy tables (mean body-cell length > 30 characters) are marked to stack on narrow screens as labelled
 * rows: each column header is copied onto its body cells (data-label). Compact reference grids stay tables.
 * Text-only; no change to the table's content. */
type HNode = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HNode[] }
const textOf = (n: HNode): string => (n.type === 'text' ? n.value ?? '' : (n.children ?? []).map(textOf).join(''))
const els = (n: HNode, tag: string): HNode[] => (n.children ?? []).flatMap(c => (c.type === 'element' && c.tagName === tag ? [c] : []))
function rehypeCellLabels() {
  const walk = (n: HNode) => {
    if (n.type === 'element' && n.tagName === 'table') {
      const head = els(n, 'thead')[0], body = els(n, 'tbody')[0]
      const labels = head ? els(els(head, 'tr')[0] ?? { type: 'x' }, 'th').map(th => textOf(th).trim()) : []
      const cells = body ? els(body, 'tr').flatMap(tr => els(tr, 'td')) : []
      const mean = cells.reduce((t, c) => t + textOf(c).trim().length, 0) / (cells.length || 1)
      if (body && labels.length && mean > 30) {
        n.properties = { ...n.properties, className: ['tcw-stack'] }
        for (const tr of els(body, 'tr')) els(tr, 'td').forEach((td, i) => { if (labels[i]) td.properties = { ...td.properties, dataLabel: labels[i] } })
      }
    }
    n.children?.forEach(walk)
  }
  return (tree: HNode) => walk(tree)
}

export function Md({ text }: { text: string }) {
  return <MDXRemote source={text} components={{ a: A, table: Table }} options={{ mdxOptions: { format: 'md', remarkPlugins: [remarkGfm], rehypePlugins: [rehypeCellLabels] } }} />
}

/** A workshop diagram: legible minimum width on phones (scrolls inside its own keyboard-focusable region),
 * whole figure on desktop, caption from the source, accessible text, and a full-size link. */
export function FigureView({ f, id }: { f: Figure; id: string }) {
  return (
    <figure id={id} className="cg-lfig tcw-fig" aria-labelledby={`${id}-cap`}>
      <div className="cg-lfig__media" tabIndex={0} role="region" aria-label={`Figure ${f.n}: ${f.title} — scrolls sideways on narrow screens`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={f.src} alt={f.alt} width={f.width} height={f.height} loading="lazy" decoding="async" />
      </div>
      <p className="cg-lfig__hint" aria-hidden="true">Wide figure: swipe sideways to see all of it, or open it full size.</p>
      <figcaption id={`${id}-cap`}>
        <Md text={f.caption} />
        <a href={f.src} className="cg-lfig__full">Open Figure {f.n} full size</a>
      </figcaption>
    </figure>
  )
}

export function AnswerPanel({ a, id, open }: { a: Answer; id: string; open?: boolean }) {
  return (
    <details id={id} className="cg-deeper cg-deeper--check tcw-answer" open={open || undefined}>
      <summary><span className="cg-deeper__kicker">Answer and listening key · try first</span><span className="cg-deeper__title">{`${a.exercise} — reveal the expected answers`}</span></summary>
      <div className="cg-deeper__body">
        <dl className="tcw-answer__dl">
          <dt>Theory check</dt><dd><Md text={a.theory} /></dd>
          <dt>Musical check</dt><dd><Md text={a.musical} /></dd>
        </dl>
        {a.note && <Md text={a.note} />}
        <p className="tcw-answer__more"><Link href={`${BASE}/answer-key#answer-${a.exercise.toLowerCase()}`}>All exercise answers</Link></p>
      </div>
    </details>
  )
}

/** Render parsed blocks. `prefix` namespaces ids (used when several sections share one page). */
export function Blocks({ blocks, prefix = '', openAnswers = false, level = 2 }: { blocks: Block[]; prefix?: string; openAnswers?: boolean; level?: 2 | 3 }) {
  const Tag = `h${level}` as 'h2'
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading': return <Tag key={i} id={prefix + b.id} className={`cg-h cg-h${level}${b.exercise ? ' tcw-try' : ''}`}>{b.text}</Tag>
          case 'md': return <Md key={i} text={b.text} />
          case 'cards': return <ul key={i} className="tcw-cards">{b.items.map((t, j) => <li key={j}><Md text={t} /></li>)}</ul>
          case 'figure': return <FigureView key={i} f={b.figure} id={`${prefix}figure-${b.figure.n}`} />
          case 'answer': return <AnswerPanel key={i} a={b.answer} id={`${prefix}answer-${b.answer.exercise.toLowerCase()}`} open={openAnswers} />
        }
      })}
    </>
  )
}

/** Deep-linkable local contents for a chapter, placed near the top of the page (also visible without the sidebar). */
export function LocalContents({ label, items, after }: { label: string; items: { id: string; title: string }[]; after?: React.ReactNode }) {
  const hid = `${slugifyLabel(label)}-h`
  return (
    <nav className="tcw-local" aria-labelledby={hid}>
      <p id={hid} className="tcw-local__title">{label}</p>
      <ol>{items.map(x => <li key={x.id}><a href={`#${x.id}`}>{x.title}</a></li>)}</ol>
      {after && <p className="tcw-local__after">{after}</p>}
    </nav>
  )
}
const slugifyLabel = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const onPageOf = (blocks: Block[], prefix = ''): OnPage[] =>
  blocks.flatMap(b => (b.kind === 'heading' ? [{ id: prefix + b.id, label: b.text }] : []))

export function PrevNext({ prev, next }: { prev?: { label: string; href: string }; next?: { label: string; href: string } }) {
  return (
    <nav aria-label="Previous and next" className="cg-prevnext">
      {prev ? <Link href={prev.href} rel="prev" className="cg-prevnext__prev"><span>Previous</span>{prev.label}</Link> : <span />}
      {next ? <Link href={next.href} rel="next" className="cg-prevnext__next"><span>Next</span>{next.label}</Link> : <span />}
    </nav>
  )
}
