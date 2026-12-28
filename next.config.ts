import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: process.cwd(),
  serverExternalPackages: ['gray-matter'],
  images: { qualities: [75, 90] },
  // Program films: content-versioned file names (the master's SHA-256 prefix), so they can be cached for good.
  async headers() {
    return [
      { source: '/piano-rediscovery/films/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/stg/t01-p01-s01/:file(.*\\.musicxml)', headers: [{ key: 'Content-Type', value: 'application/vnd.recordare.musicxml+xml' }] },
    ]
  },
}

export default nextConfig
