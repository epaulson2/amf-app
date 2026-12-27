// Piano Rediscovery Month 1 UI: the track-wide navigation (masthead, contents with the current location, previous/
// next), the source-faithful document renderer (vendored Markdown with mapped links, engraved scores at each
// "[Score …]" placeholder, teaching figures at their teaching points) and the score figure. Reuses the CGTS shell,
// breadcrumbs, previous/next and stylesheet; everything is server-rendered and readable without JavaScript.
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { ComponentProps, ReactNode } from 'react'
import { SectionSpy } from '@/components/cgts/SectionSpy'
import { PrevNext } from '@/components/cgts/Shell'
import { ScorePlayer } from './ScorePlayer'
import { FigureAt } from './Figures'
import { figuresAfter } from '@/lib/piano-rediscovery/figures-month1'
import { PROGRAM, R, ROADMAP, chapterTitle, lessonTitle, mapLink, practiceTitle, type Block, type LessonNo } from '@/lib/piano-rediscovery/month1'
import { barSources, describe, parts, score, type MScore } from '@/lib/piano-rediscovery/month1-scores'
import media from '@/lib/piano-rediscovery/media-month1.json'

// ---------------------------------------------------------------------------------------------------------------
// Navigation
export type Place = { path: string; label: string }
/** Reading order of the published Month 1 pages (previous/next). */
export function sequence(): Place[] {
  return [
    { path: R.hub, label: 'Track 01 home' },
    { path: R.intro, label: 'Introduction' },
    { path: R.overview, label: 'Program Overview' },
    { path: R.chapter(1), label: `Chapter 1 — ${chapterTitle(1)}` },
    { path: R.learn(1), label: `Learning 1 — ${lessonTitle(1)}` },
    { path: R.practice(1), label: 'Practice 1 — a small successful beginning' },
    { path: R.learn(2), label: `Learning 2 — ${lessonTitle(2)}` },
    { path: R.practice(2), label: practiceTitle(2) },
    { path: R.chapter(2), label: `Chapter 2 — ${chapterTitle(2)}` },
    { path: R.learn(3), label: `Learning 3 — ${lessonTitle(3)}` },
    { path: R.practice(3), label: practiceTitle(3) },
    { path: R.learn(4), label: `Learning 4 — ${lessonTitle(4)}` },
    { path: R.practice(4), label: practiceTitle(4) },
  ]
}

export function Masthead({ current }: { current: string }) {
  const links = [
    { label: 'Track 01', href: R.hub },
    { label: 'Introduction', href: R.intro },
    { label: 'Overview', href: R.overview },
    { label: 'Chapter 1', href: R.chapter(1) },
    { label: 'Chapter 2', href: R.chapter(2) },
  ]
  const inCh = (s: 1 | 2) => current === R.chapter(s) || ROADMAP[s - 1].lessons.some(n => current.startsWith(R.learn(n as LessonNo)) || current.startsWith(R.practice(n as LessonNo)))
  const on = (h: string) => current === h || (h === R.chapter(1) && inCh(1)) || (h === R.chapter(2) && inCh(2))
  return (
    <header className="cg-mast pr-mast">
      <a className="cg-skip" href="#cg-content">Skip to content</a>
      <div className="cg-mast__inner">
        <Link href={R.hub} className="cg-mast__brand">
          <span className="cg-mast__abbr">AMF</span>
          <span className="cg-mast__name">{PROGRAM}</span>
        </Link>
        <nav aria-label={`${PROGRAM} sections`}>
          <ul className="cg-mast__nav">
            {links.map(l => <li key={l.href}><Link href={l.href} aria-current={current === l.href ? 'page' : on(l.href) ? 'location' : undefined}>{l.label}</Link></li>)}
          </ul>
        </nav>
      </div>
    </header>
  )
}

type OnPage = { id: string; label: string }
function Toc({ current, onPage, sfx }: { current: string; onPage: OnPage[]; sfx: string }) {
  const item = (href: string, label: string, extra?: string) => {
    const on = href === current
    return (
      <li key={href} className={`${on ? 'is-current' : ''}${extra ? ` ${extra}` : ''}`.trim() || undefined}>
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
    <div className="cg-toc pr-toc" id={`pr-toc${sfx}`}>
      <ul>
        {item(R.hub, 'Track 01 home')}
        {item(R.intro, 'Introduction — from reading music to making music')}
        {item(R.overview, 'Program Overview — your three-month journey')}
      </ul>
      {([1, 2] as const).map(s => (
        <div key={s}>
          <p className="cg-toc__group">{`Month 1 · Chapter ${s} · ${ROADMAP[s - 1].weeks}`}</p>
          <ul>{item(R.chapter(s), `Chapter ${s} — ${chapterTitle(s)}`)}</ul>
          <ol className="cg-toc__days" aria-label={`Chapter ${s} lessons`}>
            {ROADMAP[s - 1].lessons.flatMap(n => [
              item(R.learn(n as LessonNo), `Learning ${n} — ${lessonTitle(n as LessonNo)}`),
              item(R.practice(n as LessonNo), `Practice ${n}`, 'pr-toc__practice'),
              ...(n === 1 ? [item(R.workbook1, 'Practice 1 workbook (print view)', 'pr-toc__practice')] : []),
            ])}
          </ol>
        </div>
      ))}
      <p className="cg-toc__group">Months 2–3 · Chapters 3–6</p>
      <ul className="pr-toc__forthcoming">
        {ROADMAP.slice(2).map(r => <li key={r.s} className="cg-toc__pending">{`Chapter ${r.s} — ${r.title} (forthcoming)`}</li>)}
      </ul>
    </div>
  )
}

export function Frame({ current, onPage = [], children }: { current: string; onPage?: OnPage[]; children: ReactNode }) {
  return (
    <div className="cg-frame">
      <nav className="cg-frame__side" aria-label="Track 01 contents">
        <p className="cg-frame__side-title">Track 01 contents</p>
        <Toc current={current} onPage={onPage} sfx="-side" />
      </nav>
      <div className="cg-frame__main">
        <details className="cg-frame__mobile-toc">
          <summary>Track 01 contents</summary>
          <nav aria-label="Track 01 contents (compact)"><Toc current={current} onPage={onPage} sfx="-compact" /></nav>
        </details>
        {children}
      </div>
      {onPage.length > 0 && <SectionSpy ids={onPage.map(s => s.id)} />}
    </div>
  )
}

export function Crumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="cg-crumbs">
      <ol>
        <li><Link href="/curriculum">Curriculum</Link></li>
        {trail.map((c, i) => <li key={i}>{c.href && i < trail.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>)}
      </ol>
    </nav>
  )
}

export function Pager({ current }: { current: string }) {
  const seq = sequence()
  const i = seq.findIndex(p => p.path === current)
  if (i < 0) throw new Error(`Piano Rediscovery: ${current} is not in the reading order`)
  const prev = i > 0 ? { href: seq[i - 1].path, label: seq[i - 1].label } : undefined
  const next = i + 1 < seq.length ? { href: seq[i + 1].path, label: seq[i + 1].label } : undefined
  return <PrevNext prev={prev} next={next} nextWord={next ? 'Next' : undefined} />
}

/** Learning ↔ Practice switch for one lesson (CGTS pattern). */
export function Stream({ n, on }: { n: LessonNo; on: 'learning' | 'practice' }) {
  return (
    <nav className="cg-stream" aria-label={`Lesson ${n}: Learning or Practice`}>
      <Link href={R.learn(n)} aria-current={on === 'learning' ? 'page' : undefined} className={on === 'learning' ? 'is-on' : undefined}>
        <span className="cg-stream__k">{`Learning ${n}`}</span><span className="cg-stream__v">textbook: what, why and how</span>
      </Link>
      <Link href={R.practice(n)} aria-current={on === 'practice' ? 'page' : undefined} className={on === 'practice' ? 'is-on' : undefined}>
        <span className="cg-stream__k">{`Practice ${n}`}</span><span className="cg-stream__v">at the piano · printable pages</span>
      </Link>
    </nav>
  )
}

export function Content({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div id="cg-content" tabIndex={-1} className={`cg-content cg-prose pr-content ${className}`}>{children}</div>
}

// ---------------------------------------------------------------------------------------------------------------
// Documents
const plain = (c: ReactNode): string => (typeof c === 'string' ? c : Array.isArray(c) ? c.map(plain).join('') : '')

export function Md({ text, from }: { text: string; from: string }) {
  function A({ href = '', children }: ComponentProps<'a'>) {
    const label = plain(children)
    const t = mapLink(href, from, label)
    if (t.kind === 'route') return <Link href={t.href}>{children}</Link>
    if (t.kind === 'external') return <a href={t.href} rel="noopener">{children}</a>
    // Unpublished targets are named as text, never linked. Raw file names become words.
    const shown = label === 'score-manifest.json' ? 'the lesson’s canonical scores' : children
    return <span className="cg-cite">{shown}{t.note && <span className="cg-cite__note">{` (${t.note})`}</span>}</span>
  }
  function Table(props: ComponentProps<'table'>) {
    return <div className="cg-table" role="region" aria-label="Table" tabIndex={0}><table {...props} /></div>
  }
  return <MDXRemote source={text} components={{ a: A, table: Table }} options={{ mdxOptions: { format: 'md', remarkPlugins: [remarkGfm] } }} />
}

/** Render a parsed document's blocks. Teaching figures registered for a heading appear after that heading's first
 * paragraph. Scores appear exactly where the source places them. */
export function DocBlocks({ blocks, from, prefix = '', scorePrefix = '' }: { blocks: Block[]; from: string; prefix?: string; scorePrefix?: string }) {
  const root: ReactNode[] = []
  let out = root
  let pending: string[] = []
  // An exercise statement and everything up to and including its score form one group that never splits across a
  // printed page (print contract: no mid-exercise page turn).
  let group: ReactNode[] | null = null
  const close = () => { if (group) { root.push(<div key={`g${root.length}`} className="pr-exgroup">{group}</div>); group = null; out = root } }
  const emitFigures = () => { for (const f of pending) out.push(<FigureAt key={`fig-${f}`} id={f} />); pending = [] }
  blocks.forEach((b, i) => {
    if (b.kind === 'heading' || b.kind === 'exercise' || b.kind === 'footer') close()
    if (b.kind === 'exercise') { group = []; out = group }
    switch (b.kind) {
      case 'heading': {
        emitFigures()
        const H = (`h${b.level}`) as 'h2' | 'h3' | 'h4'
        out.push(<H key={i} id={prefix + b.id} className={`cg-h cg-${H}`}>{b.text}</H>)
        pending = figuresAfter(from, b.text)
        break
      }
      case 'md': out.push(<Md key={i} text={b.text} from={from} />); emitFigures(); break
      case 'exercise': out.push(<div key={i} id={prefix + b.id} className="pr-ex"><Md text={b.text} from={from} /></div>); break
      case 'score': out.push(<MScoreFigure key={i} s={score(b.lesson, b.id)} prefix={scorePrefix} />); close(); break
      case 'footer': out.push(<p key={i} className="pr-pagefoot">{b.text}</p>); break
    }
  })
  close()
  emitFigures()
  return <>{root}</>
}

export const headingsOf = (blocks: Block[], prefix = '', levels: number[] = [2]) =>
  blocks.flatMap(b => (b.kind === 'heading' && levels.includes(b.level) ? [{ id: prefix + b.id, label: b.text.replace(/^\d+(\.\d+)?\.? /, '') }] : []))

// ---------------------------------------------------------------------------------------------------------------
// Score figure
const ROLE: Record<string, string> = {
  'original-study': 'original study', model: 'worked model', variation: 'comparison', insert: 'Home → insert → onward',
  'choice-template': 'your choice (write-in)', reference: 'reference', reduction: 'reduction',
}

/** Display form of manifest text: typographic arrows and sharps in note names (the manifest keeps ASCII). */
const nice = (t: string) => t.replace(/->/g, '→').replace(/\b([A-G])#/g, '$1♯')

export function MScoreFigure({ s, prefix = '' }: { s: MScore; prefix?: string }) {
  const fid = `${prefix}score-${s.id.toLowerCase()}`
  const st = (media.scores as Record<string, { width: number; height: number; file: string }>)[s.key]
  const prov = barSources(s)
  const name = s.id.startsWith('REF') ? 'Reference' : `Score ${s.id}`
  const label = `Lesson ${s.lesson}, ${name}: ${s.title}`
  const text = describe(s)
  return (
    <figure id={fid} className={`pr-score pr-score--${s.role}`} aria-labelledby={`${fid}-cap`}>
      <p className="pr-score__title" id={`${fid}-cap`}><span className="pr-score__id">{name}</span> {nice(s.title)}
        <span className="pr-score__role">{ROLE[s.role] ?? s.role}</span></p>
      <ol className="pr-bars" aria-label="What each bar is" style={{ gridTemplateColumns: `repeat(${Math.min(s.bars, 6)}, minmax(0, 1fr))` }}>
        {prov.map((p, i) => (
          <li key={i} className={`is-${p.kind}`}>
            <span className="pr-bars__n">{`Bar ${i + 1}`}</span>
            {s.labels[i] && <span className="pr-bars__l">{nice(s.labels[i])}</span>}
            <span className="pr-bars__s">{p.text}</span>
          </li>
        ))}
      </ol>
      <ScorePlayer id={fid} abc={s.abc} meter={s.meter} bars={s.bars} qpm={s.qpm} parts={parts(s)} label={label} hands={s.hands}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pr-static" src={st.file} alt={text} width={st.width} height={st.height} loading="lazy" decoding="async" />
      </ScorePlayer>
      <p className="cg-sr" id={`${fid}-desc`}>{text}</p>
      <figcaption>
        <p>{nice(s.description)}</p>
        <details className="pr-score__read">
          <summary>Read the notes bar by bar</summary>
          <p>{text}</p>
        </details>
        <p className="pr-score__links"><a href={st.file}>{`Open ${name} full size`}</a>
          <span aria-hidden="true"> · </span><span>{`${s.lessonId}-${s.id} · ${s.meter} · ${s.keySig}`}</span></p>
      </figcaption>
    </figure>
  )
}
