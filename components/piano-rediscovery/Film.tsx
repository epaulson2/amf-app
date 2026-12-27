// Program films (Track 01): the owner-approved masters, served natively from public/piano-rediscovery/films with
// content-versioned names. Same conventions as the Lesson 1 VideoBlock: native controls (fullscreen, keyboard), no
// auto-play, poster, selectable English captions, download links and a full transcript. Nothing is burned in.
import Link from 'next/link'
import films from '@/lib/piano-rediscovery/films.json'
import { R } from '@/lib/piano-rediscovery/month1'

type Key = keyof typeof films
const ORDER: { key: Key; where: string; href: string }[] = [
  { key: 'welcome', where: 'Program Overview', href: `${R.overview}#film` },
  { key: 'musicYouKnow', where: 'Program Introduction', href: `${R.intro}#film` },
]
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

export const filmMeta = (key: Key) => films[key]

/** The recommended viewing order, for the hub ("Watch first"). */
export function FilmOrder() {
  return (
    <ol className="pr-filmorder">
      {ORDER.map(({ key, where, href }, i) => {
        const f = films[key]
        return <li key={key}><span className="pr-filmorder__n">{`Film ${i + 1}`}</span> <Link href={href}>{f.title}</Link>{` · ${mmss(f.duration_s)} · on the ${where}`}</li>
      })}
    </ol>
  )
}

export function FilmBlock({ film, id = 'film' }: { film: Key; id?: string }) {
  const f = films[film]
  const i = ORDER.findIndex(o => o.key === film), prev = ORDER[i - 1], next = ORDER[i + 1]
  return (
    <section className="pr-video pr-film" aria-labelledby={`${id}-h`} id={id}>
      <h2 id={`${id}-h`} className="cg-h cg-h2">{`Watch: ${f.title} (${mmss(f.duration_s)})`}</h2>
      <p className="pr-part__k">{`Film ${i + 1} of ${ORDER.length}${i === 0 ? ' · watch first' : ''}`}</p>
      <p>{f.description}</p>
      <video className="pr-video__player" controls preload="none" poster={f.poster} width={1920} height={1080} playsInline aria-describedby={`${id}-note`}>
        <source src={f.mp4} type="video/mp4" />
        <track kind="captions" src={f.vtt} srcLang="en" label="English (spoken words and piano descriptions)" />
        Your browser cannot play this video. <a href={f.mp4}>Download the MP4</a>.
      </video>
      <p className="pr-video__meta">
        <a href={f.mp4} download>{`Download the film (MP4, ${mmss(f.duration_s)}, ${(f.bytes / 1e6).toFixed(1)} MB)`}</a>
        <span aria-hidden="true"> · </span><a href={f.vtt} download>Captions (WebVTT)</a>
      </p>
      <p className="cg-note" id={`${id}-note`}>Turn on captions (CC) for every spoken word and short descriptions of the piano examples. The narration is an AI-generated voice (ElevenLabs). The piano examples are synthesized from the lesson&apos;s scores — Beethoven&apos;s bars from the public-domain first edition (Vienna: Cappi, 1802), every other example an original AMF study. There is no recorded performance and no filmed hands.</p>
      <details className="pr-transcript">
        <summary>Read the film transcript</summary>
        <ol>
          {f.transcript.map((c, k) => <li key={k} className={c.kind === 'music' ? 'is-music' : undefined}><span className="pr-transcript__t">{mmss(c.t)}</span> {c.text}</li>)}
        </ol>
      </details>
      {(prev || next) && (
        <p className="pr-film__nav">
          {prev && <>Previous film: <Link href={prev.href}>{`Film ${i} — ${films[prev.key].title}`}</Link></>}
          {next && <>Next film: <Link href={next.href}>{`Film ${i + 2} — ${films[next.key].title}`}</Link>{` (${next.where})`}</>}
        </p>
      )}
    </section>
  )
}
