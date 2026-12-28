import '../classical-guitar-trance/cgts.css'
import './stg.css'

// Symphonic Trance Guitar channel shell: the CGTS textbook/workbook treatment. All STG routes are statically prerendered.
export default function StgLayout({ children }: { children: React.ReactNode }) {
  return <div className="cg-root stg-root">{children}</div>
}
