import type { Metadata } from 'next'
import { CHANNEL_NAME, routes } from './registry'

/** Page metadata from the single route registry. */
export function metaFor(path: string): Metadata {
  const r = routes().find(x => x.path === path)
  if (!r) throw new Error(`CGTS: no route metadata for ${path}`)
  const title = r.title === CHANNEL_NAME ? `${CHANNEL_NAME} — AMF` : `${r.title} · ${CHANNEL_NAME} — AMF`
  return { title, description: r.description }
}
