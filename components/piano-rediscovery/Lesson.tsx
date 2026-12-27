// Piano Rediscovery UI. Reuses the qualified CGTS teaching shell and stylesheet (cg-*: masthead, sidebar and compact
// contents, prose, Learn/Practice switch, buttons, skip link, print) with a few track rules in pr.css. Text and
// static score engravings are server-rendered, so every page reads completely without JavaScript.
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { ComponentProps } from 'react'
import { SectionSpy } from '@/components/cgts/SectionSpy'
import { ScorePlayer } from './ScorePlayer'
import {
  BASE, E05_ROLES, LEARN, LESSON_ID, MEDIA, PRACTICE, PROGRAM, ROADMAP, SCORE_CAPTIONS, SCORE_PARTS, TRACK_TITLE, WORKBOOK,
  mapLink, scoreById, type Block,
} from '@/lib/piano-rediscovery/lesson'
import { describeScore } from '@/lib/piano-rediscovery/score'
import media from '@/lib/piano-rediscovery/media.json'

type Key = 'track' | 'learn' | 'practice' | 'workbook'

export function Masthead({ current }: { current?: Key }) {
  const links = [
    { key: 'track', label: 'Track 01', href: BASE },
    { key: 'learn', label: 'Lesson 1 · Learn', href: LEARN },
    { key: 'practice', label: 'Lesson 1 · Practice', href: PRACTICE },
  ]
  return (
    <header className="cg-mast pr-mast">
      <a className="cg-skip" href="#cg-content">Skip to content</a>
      <div className="cg-mast__inner">
        <Link href={BASE} className="cg-mast__brand">
          <span className="cg-mast__abbr">AMF</span>
          <span className="cg-mast__name">{PROGRAM}</span>
        </Link>
        <nav aria-label={PROGRAM}>
          <ul className="cg-mast__nav">
            {links.map(l => <li key={l.key}><Link href={l.href} aria-current={current === l.key ? 'page' : undefined}>{l.label}</Link></li>)}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function Breadcrumbs({ trail }: { trail: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="cg-crumbs">
      <ol>
        <li><Link href="/curriculum">Curriculum</Link></li>
        {trail.map((c, i) => <li key={i}>{c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>)}
      </ol>
    </nav>
  )
}

type OnPage = { id: string; label: string }
function Toc({ current, onPage, idSuffix }: { current: Key; onPage: OnPage[]; idSuffix: string }) {
  const item = (key: Key, label: string, href: string) => {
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
    <div className="cg-toc" id={`pr-toc${idSuffix}`}>
      <ul>{item('track', 'Track 01 overview and roadmap', BASE)}</ul>
      <p className="cg-toc__group">Sprint 01 · Making an atmosphere</p>
      <p className="cg-toc__stream" id={`pr-toc-l${idSuffix}`}>Learning <span>textbook</span></p>
      <ol className="cg-toc__days" aria-labelledby={`pr-toc-l${idSuffix}`}>
        {item('learn', `Lesson 1 — ${TRACK_TITLE}`, LEARN)}
        <li className="cg-toc__pending">Later lessons: not yet published</li>
      </ol>
      <p className="cg-toc__stream" id={`pr-toc-p${idSuffix}`}>Practice <span>workbook</span></p>
      <ol className="cg-toc__days" aria-labelledby={`pr-toc-p${idSuffix}`}>
        {item('practice', 'Practice 1 — a small successful beginning', PRACTICE)}
        {item('workbook', 'Practice 1 workbook (print view)', WORKBOOK)}
      </ol>
    </div>
  )
}

export function Frame({ current, onPage = [], children }: { current: Key; onPage?: OnPage[]; children: React.ReactNode }) {
  return (
    <div className="cg-frame">
      <nav className="cg-frame__side" aria-label="Track 01 contents">
        <p className="cg-frame__side-title">Track 01 contents</p>
        <Toc current={current} onPage={onPage} idSuffix="-side" />
      </nav>
      <div className="cg-frame__main">
        <details className="cg-frame__mobile-toc">
          <summary>Track 01 contents</summary>
          <nav aria-label="Track 01 contents (compact)"><Toc current={current} onPage={onPage} idSuffix="-compact" /></nav>
        </details>
        {children}
      </div>
      {onPage.length > 0 && <SectionSpy ids={onPage.map(s => s.id)} />}
    </div>
  )
}

export function Content({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div id="cg-content" tabIndex={-1} className={`cg-content cg-prose pr-content ${className}`}>{children}</div>
}

function A({ href = '', children }: ComponentProps<'a'>) {
  const t = mapLink(href)
  if (t.kind === 'private') return <span className="cg-cite">{children}<span className="cg-cite__note"> ({t.note})</span></span>
  return <a href={t.href} rel="noopener">{children}</a>
}

export function Md({ text }: { text: string }) {
  return <MDXRemote source={text} components={{ a: A }} options={{ mdxOptions: { format: 'md', remarkPlugins: [remarkGfm] } }} />
}

/** Learning ↔ Practice switch for Lesson 1 (CGTS pattern). */
export function StreamSwitch({ stream }: { stream: 'learning' | 'practice' }) {
  return (
    <nav className="cg-stream" aria-label="Lesson 1: Learning or Practice">
      <Link href={LEARN} aria-current={stream === 'learning' ? 'page' : undefined} className={stream === 'learning' ? 'is-on' : undefined}>
        <span className="cg-stream__k">Learning</span><span className="cg-stream__v">Lesson 1 textbook</span>
      </Link>
      <Link href={PRACTICE} aria-current={stream === 'practice' ? 'page' : undefined} className={stream === 'practice' ? 'is-on' : undefined}>
        <span className="cg-stream__k">Practice</span><span className="cg-stream__v">Practice 1 and printable workbook</span>
      </Link>
    </nav>
  )
}

/** One engraved score: static engraving (works without JavaScript and in print), live engraving and listening
 * buttons in the browser, caption, a plain-language reading of the notes, and a full-size link. */
export function ScoreFigure({ id, prefix = '' }: { id: string; prefix?: string }) {
  const s = scoreById(id)
  const fid = `${prefix}score-${id.toLowerCase()}`
  const bars = s.events_per_bar.rh.length
  const name = id === 'REF01' ? 'Reference' : `Score ${id}`
  const st = (media.scores as Record<string, { width: number; height: number }>)[id]
  return (
    <figure id={fid} className="pr-score" aria-labelledby={`${fid}-cap`}>
      <p className="pr-score__title" id={`${fid}-cap`}><span className="pr-score__id">{name}</span> {s.title}</p>
      <ScorePlayer id={fid} abc={s.abc} meter={s.meter} bars={bars} qpm={s.tempo_quarter_bpm} parts={SCORE_PARTS[id]} label={`${name}, ${s.title}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pr-static" src={MEDIA.score(id)} alt={describeScore(s)} width={st.width} height={st.height} loading="lazy" decoding="async" />
      </ScorePlayer>
      <p className="cg-sr" id={`${fid}-desc`}>{describeScore(s)}</p>
      {id === 'E05' && (
        <ol className="pr-roles" aria-label="The five bars of the loop">
          {E05_ROLES.map((r, i) => <li key={i} className={r.startsWith('Explore') ? 'is-explore' : undefined}><span>{`Bar ${i + 1}`}</span>{r}</li>)}
        </ol>
      )}
      <figcaption>
        <p>{SCORE_CAPTIONS[id]}</p>
        <p className="pr-score__links"><a href={MEDIA.score(id)}>{`Open ${name} full size`}</a>
          <span aria-hidden="true"> · </span><span>{`Meter ${s.meter} · ${s.key} · source: ${s.source === 'original' ? 'original AMF teaching exercise' : 'public-domain 1802 first edition'}`}</span></p>
      </figcaption>
    </figure>
  )
}

export function Blocks({ blocks, prefix = '' }: { blocks: Block[]; prefix?: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'heading': return <h2 key={i} id={prefix + b.id} className="cg-h cg-h2">{b.text}</h2>
          case 'md': return <Md key={i} text={b.text} />
          case 'exercise': return <div key={i} id={prefix + b.id} className="pr-ex"><Md text={b.text} /></div>
          case 'score': return <ScoreFigure key={i} id={b.id} prefix={prefix} />
        }
      })}
    </>
  )
}

/** The lesson video: real MP4 with English captions, no auto-play, poster, download and transcript. */
export function VideoBlock({ id = 'video' }: { id?: string }) {
  const v = media.video
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
  return (
    <section className="pr-video" aria-labelledby={`${id}-h`} id={id}>
      <h2 id={`${id}-h`} className="cg-h cg-h2">Watch: Lesson 1 in {mmss(v.duration_s)}</h2>
      <p>The lesson&apos;s ideas in about three minutes, with the same scores: each note lights on the staff and the keyboard as it sounds. The text and the practice pages are complete without it.</p>
      <video className="pr-video__player" controls preload="none" poster={MEDIA.poster} width={1920} height={1080} playsInline>
        <source src={MEDIA.mp4} type="video/mp4" />
        <track kind="captions" src={MEDIA.vtt} srcLang="en" label="English (with music descriptions)" />
        Your browser cannot play this video. <a href={MEDIA.mp4}>Download the MP4</a>.
      </video>
      <p className="pr-video__meta">
        <a href={MEDIA.mp4} download>{`Download the video (MP4, ${mmss(v.duration_s)}, ${(v.bytes / 1e6).toFixed(1)} MB)`}</a>
        <span aria-hidden="true"> · </span><a href={MEDIA.vtt} download>Captions (WebVTT)</a>
      </p>
      <p className="cg-note">Every spoken word appears on screen as it is said; turn on captions (CC) to add descriptions of the piano examples. The narration is an AI-generated voice (ElevenLabs). The piano examples are synthesized from the lesson&apos;s scores: there is no recorded performance and no filmed hands.</p>
      <details className="pr-transcript">
        <summary>Read the video transcript</summary>
        <ol>
          {v.transcript.map((c, i) => <li key={i} className={c.kind === 'music' ? 'is-music' : undefined}><span className="pr-transcript__t">{mmss(c.t)}</span> {c.text}</li>)}
        </ol>
      </details>
    </section>
  )
}

export function Downloads() {
  return (
    <ul className="pr-downloads">
      <li><a href={MEDIA.pdf} download>{`Practice 1 workbook — PDF, ${media.workbook.pages} US Letter pages, spiral-ready margins (${Math.round(media.workbook.bytes / 1000)} KB)`}</a></li>
      <li><Link href={WORKBOOK}>Workbook print view (web)</Link></li>
      <li><a href={MEDIA.mp4} download>Lesson 1 video (MP4)</a></li>
    </ul>
  )
}

export function Roadmap() {
  return (
    <div className="cg-table pr-roadmap" role="region" aria-label="Track 01 roadmap" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Sprint</th><th scope="col">Weeks</th><th scope="col">Musical focus</th><th scope="col">Status</th></tr></thead>
        <tbody>
          {ROADMAP.map(r => (
            <tr key={r.sprint}>
              <th scope="row">{`${r.sprint} · ${r.title}`}</th><td>{r.weeks}</td><td>{r.focus}</td>
              <td>{r.sprint === 'S01' ? <><Link href={LEARN}>Lesson 1</Link> available; later lessons not yet published</> : 'Planned — not yet published'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const ID_LINE = `${PROGRAM} · Track 01 · Sprint 01 · Lesson 1 · ${LESSON_ID}`
