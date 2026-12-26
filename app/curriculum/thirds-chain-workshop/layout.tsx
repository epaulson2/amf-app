import '../classical-guitar-trance/cgts.css'
import './tcw.css'

// AMF Thirds-Chain Workshop: a supplementary harmonic navigation companion. All routes are statically prerendered
// and reuse the CGTS teaching stylesheet (scoped under .cg-root) plus a few workshop-specific rules.
export default function ThirdsChainLayout({ children }: { children: React.ReactNode }) {
  return <div className="cg-root tcw-root">{children}</div>
}
