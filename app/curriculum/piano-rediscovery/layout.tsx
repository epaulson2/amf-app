import '../classical-guitar-trance/cgts.css'
import './pr.css'

// AMF Piano Rediscovery: Track 01 "Making Music Without a Script". All routes are statically prerendered and reuse the
// CGTS teaching stylesheet (scoped under .cg-root) plus a few track-specific rules (pr.css, scoped under .pr-root).
export default function PianoRediscoveryLayout({ children }: { children: React.ReactNode }) {
  return <div className="cg-root pr-root">{children}</div>
}
