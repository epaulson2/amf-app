import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { FLIPBOOK_BUILD, FLIPBOOK_EARLIER_BUILDS, FLIPBOOK_HREF, FLIPBOOK_PREFIX } from '@/lib/cgts2/flipbook'

export const dynamic = 'force-dynamic'

// Installed read-only by the host (see lib/cgts2/flipbook.ts); the override exists for local previews only.
const CONTENT = process.env.AMF_CGTS2_CH01_CONTENT ?? '/srv/amf-site/content/cgts2-chapter-01'
const FLIPBOOK_ROOT = process.env.AMF_CGTS2_CH01_DIR ?? path.join(/*turbopackIgnore: true*/ CONTENT, FLIPBOOK_BUILD)

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
}
// Page images and PDFs are fixed for a build; the reader shell and book data revalidate so a new build is picked up.
const LONG_LIVED = new Set(['.webp', '.pdf'])
const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/

function notFound() {
  return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}

async function serve(request: Request, segments: string[] | undefined, head: boolean) {
  let base = FLIPBOOK_ROOT
  const earlier = segments?.[0] && Object.hasOwn(FLIPBOOK_EARLIER_BUILDS, segments[0]) ? segments[0] : null
  if (earlier) {
    segments = segments!.slice(1)
    if (segments.length === 0) return new Response(null, { status: 308, headers: { Location: `${FLIPBOOK_PREFIX}/${earlier}/index.html` } })
    base = path.join(/*turbopackIgnore: true*/ CONTENT, FLIPBOOK_EARLIER_BUILDS[earlier])
  }
  // Relative Location: behind the reverse proxy request.url carries the internal host.
  if (!segments || segments.length === 0) return new Response(null, { status: 308, headers: { Location: FLIPBOOK_HREF } })
  if (segments.length > 3 || !segments.every(s => SEGMENT.test(s) && !s.includes('..'))) return notFound()
  const type = TYPES[path.extname(segments[segments.length - 1]).toLowerCase()]
  if (!type) return notFound()
  const root = path.resolve(/*turbopackIgnore: true*/ base)
  const file = path.resolve(/*turbopackIgnore: true*/ root, ...segments)
  if (!file.startsWith(root + path.sep)) return notFound()
  let info
  try {
    info = await stat(file)
  } catch {
    return notFound()
  }
  if (!info.isFile()) return notFound()

  const etag = `"${path.basename(root)}-${info.size.toString(36)}-${Math.floor(info.mtimeMs).toString(36)}"`
  const headers = new Headers({
    'Content-Type': type,
    'Cache-Control': LONG_LIVED.has(path.extname(file)) ? 'public, max-age=86400' : 'public, max-age=0, must-revalidate',
    ETag: etag,
    'Last-Modified': info.mtime.toUTCString(),
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  })
  if (file.endsWith('.html')) headers.set('X-Robots-Tag', 'noindex, nofollow')
  if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers })

  let start = 0
  let end = info.size - 1
  let status = 200
  const range = request.headers.get('range')
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim())
    if (m && (m[1] || m[2])) {
      if (m[1]) {
        start = Number(m[1])
        end = m[2] ? Math.min(Number(m[2]), info.size - 1) : info.size - 1
      } else {
        start = Math.max(0, info.size - Number(m[2]))
      }
      if (start > end || start >= info.size) {
        headers.set('Content-Range', `bytes */${info.size}`)
        return new Response(null, { status: 416, headers })
      }
      status = 206
      headers.set('Content-Range', `bytes ${start}-${end}/${info.size}`)
    }
  }
  headers.set('Content-Length', String(end - start + 1))
  if (head) return new Response(null, { status, headers })
  const body = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream
  return new Response(body, { status, headers })
}

export async function GET(request: Request, ctx: { params: Promise<{ path?: string[] }> }) {
  return serve(request, (await ctx.params).path, false)
}

export async function HEAD(request: Request, ctx: { params: Promise<{ path?: string[] }> }) {
  return serve(request, (await ctx.params).path, true)
}
