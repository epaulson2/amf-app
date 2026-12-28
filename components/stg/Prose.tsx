// Server-rendered STG source pages. The authored Markdown is rendered as written (plain Markdown, GFM tables) in the
// CGTS textbook/workbook treatment; authored relative links are mapped to site routes or served assets, unpublished
// records become citations, images become legible scrollable figures, and each study's listening paragraph is
// followed by the native audio panel for its combined and isolated synthesized examples.
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { ComponentProps } from 'react'
import { Slugger } from '@/lib/cgts/source'
import { asset, mapHref, studyAudio } from '@/lib/stg/registry'
import { StudyAudio } from './StudyAudio'

type From = 'sprint' | 'master'

export type Block =
  | { kind: 'heading'; level: number; text: string; id: string }
  | { kind: 'md'; text: string }
  | { kind: 'listen'; study: string; grid: boolean }

const LISTEN_RE = /\[Synthesized listening example\]\(assets\/([a-z0-9-]+)\.mp3\)/

/** Split authored Markdown into headings (GitHub-compatible ids) and Markdown runs; add the listening panels. */
export function parseBlocks(body: string, slugger = new Slugger('')): Block[] {
  const out: Block[] = []
  let buf: string[] = []
  const flush = () => {
    const text = buf.join('\n').trim()
    buf = []
    if (!text) return
    // Paragraph-level split so a listening panel follows exactly the paragraph that links the study's audio.
    let run: string[] = []
    for (const para of text.split(/\n{2,}/)) {
      const m = LISTEN_RE.exec(para)
      run.push(para)
      if (m) {
        out.push({ kind: 'md', text: run.join('\n\n') }); run = []
        // The Practice pages show the study grid just above; Learning pages only link it, so the panel includes it.
        out.push({ kind: 'listen', study: m[1], grid: !new RegExp(`!\\[[^\\]]*\\]\\(assets/${m[1]}\\.svg\\)`).test(body) })
      }
    }
    if (run.length) out.push({ kind: 'md', text: run.join('\n\n') })
  }
  for (const line of body.split('\n')) {
    const h = /^(#{2,4}) (.+)$/.exec(line)
    if (h) { flush(); out.push({ kind: 'heading', level: h[1].length, text: h[2].trim(), id: slugger.make(h[2].trim()) }); continue }
    buf.push(line)
  }
  flush()
  return out
}

export const sectionsOf = (blocks: Block[]) => blocks.flatMap(b => (b.kind === 'heading' && b.level === 2 ? [{ id: b.id, label: b.text }] : []))

function SourceLink({ href = '', children, from }: ComponentProps<'a'> & { from: From }) {
  const m = mapHref(href, from)
  if (m.kind === 'private') return <span className="cg-cite">{children}<span className="cg-cite__note"> ({m.note})</span></span>
  if (m.kind === 'external') return <a href={m.href} rel="noopener noreferrer" className="cg-ext">{children}<span className="cg-sr"> (external site)</span></a>
  if (m.kind === 'asset') return <a href={m.href}>{children}</a>
  return <Link href={m.href}>{children}</Link>
}

function Table(props: ComponentProps<'table'>) {
  return (
    <div className="cg-table" role="region" aria-label="Table" tabIndex={0}>
      <table {...props} />
    </div>
  )
}

/** An authored image: one of the served original SVGs (TAB/duration grid or concept diagram), scrollable on phones. */
function SourceImage({ src = '', alt = '', from }: ComponentProps<'img'> & { from: From }) {
  const m = mapHref(typeof src === 'string' ? src : '', from)
  if (m.kind !== 'asset' || !m.href.endsWith('.svg')) throw new Error(`STG: image source is not a served SVG: ${src}`)
  const a = asset(m.href.split('/').pop()!)
  const grid = !a.file.startsWith('concept-')
  return (
    <span className={`cg-inline-fig stg-fig${grid ? ' cg-inline-fig--notation stg-fig--grid' : ' stg-fig--concept'}`}>
      <span className="cg-inline-fig__media" tabIndex={0} role="region" aria-label={`${alt} — scrolls sideways on narrow screens`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.href} alt={alt} width={a.width} height={a.height} loading="lazy" decoding="async" />
      </span>
      <span className="cg-inline-fig__meta">
        <span className={`cg-badge ${grid ? 'cg-badge--core' : 'cg-badge--supplemental'}`}>{grid ? 'TAB and duration grid' : 'Concept diagram'}</span>
        <a href={m.href}>Open the full-size image</a>
        <span className="cg-inline-fig__hint" aria-hidden="true">Swipe sideways to see the whole figure.</span>
      </span>
    </span>
  )
}

export function Md({ text, from = 'sprint' }: { text: string; from?: From }) {
  return (
    <MDXRemote
      source={text}
      components={{
        a: (p: ComponentProps<'a'>) => <SourceLink {...p} from={from} />,
        table: Table,
        img: (p: ComponentProps<'img'>) => <SourceImage {...p} from={from} />,
      }}
      options={{ mdxOptions: { format: 'md', remarkPlugins: [remarkGfm] } }}
    />
  )
}

function H({ level, id, children }: { level: number; id: string; children: React.ReactNode }) {
  const Tag = `h${Math.min(6, Math.max(2, level))}` as 'h2'
  return <Tag id={id} className={`cg-h cg-h${Math.min(6, Math.max(2, level))}`}>{children}</Tag>
}

export function Blocks({ blocks, from = 'sprint' }: { blocks: Block[]; from?: From }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.kind === 'heading') return <H key={i} level={b.level} id={b.id}>{b.text}</H>
        if (b.kind === 'listen') return <StudyAudio key={i} audio={studyAudio(b.study)} grid={b.grid ? asset(`${b.study}.svg`) : undefined} />
        return <Md key={i} text={b.text} from={from} />
      })}
    </>
  )
}
