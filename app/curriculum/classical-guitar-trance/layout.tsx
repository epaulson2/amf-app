import './cgts.css'

// Classical Guitar Trance Studies channel shell. All CGTS routes are statically prerendered.
export default function CgtsLayout({ children }: { children: React.ReactNode }) {
  return <div className="cg-root">{children}</div>
}
