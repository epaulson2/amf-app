// Printable practice sheets, rendered only from lib/cgts/music.ts (which tests verify against the syllabus).
import {
  BASS, CLAVE, durationRow, MIDDLE, MOTIF, QUARTER_PULSE, RHYTHMS, SEED_GRID, SLOT_LABELS, STILL_CURRENT, stops, cyclicGaps,
  TUNING, WEEK1_ROUTE, type RhythmId,
} from '@/lib/cgts/music'

function GridHead({ first, bars = 1 }: { first: string; bars?: number }) {
  return (
    <thead>
      <tr>
        <th scope="col">{first}</th>
        {Array.from({ length: bars }).flatMap((_, b) => SLOT_LABELS.map((l, i) => <th scope="col" key={`${b}-${i}`}>{l}</th>))}
      </tr>
    </thead>
  )
}

function Tbl({ label, children, grid = false }: { label: string; children: React.ReactNode; grid?: boolean }) {
  return (
    <div className="cg-table" role="region" aria-label={label} tabIndex={0}>
      <table className={grid ? 'cg-grid8' : undefined}>{children}</table>
    </div>
  )
}

export function PracticeSheets() {
  return (
    <>
      <div className="cg-sheet">
        <h3 className="cg-h cg-h3" id="sheet-anchor">Sheet 1 — Anchor and layer</h3>
        <p>Standard tuning, sounding pitches, strings 6→1: {TUNING.map(t => `${t.string} ${t.open}`).join(' · ')}. Zone 1 = open to fret 4. Core pitches: E, B, G, F♯.</p>
        <Tbl label="Bass family B0 and B1">
          <thead><tr><th scope="col">Bass (p)</th><th scope="col">Beat 1</th><th scope="col">Beat 2</th><th scope="col">Beat 3</th><th scope="col">Beat 4</th></tr></thead>
          <tbody>
            {(['B0', 'B1'] as const).map(k => (
              <tr key={k}><th scope="row">{k}{k === 'B1' ? ' (optional with melody)' : ' (core)'}</th>{BASS[k].map((n, i) => <td key={i}>{`${n.pitch} (${n.string}/${n.fret})`}</td>)}</tr>
            ))}
          </tbody>
        </Tbl>
        <Tbl label="Melody M and M-home">
          <thead><tr><th scope="col">Melody (m, string 1)</th><th scope="col">Note 1</th><th scope="col">Note 2</th><th scope="col">Note 3</th></tr></thead>
          <tbody>
            {(['M', 'M-home'] as const).map(k => (
              <tr key={k}><th scope="row">{k}</th>{MOTIF[k].map((n, i) => <td key={i}>{`${n.pitch} (${n.string}/${n.fret})`}</td>)}</tr>
            ))}
            <tr><th scope="row">Optional middle</th><td colSpan={3}>{`${MIDDLE.pitch} (${MIDDLE.string}/${MIDDLE.fret}) with ${MIDDLE.rh}, attack on & of 1, release at & of 4`}</td></tr>
          </tbody>
        </Tbl>
      </div>

      <div className="cg-sheet">
        <h3 className="cg-h cg-h3" id="sheet-rhythm">Sheet 2 — Rhythm: placements, seed and clave</h3>
        <p>A = attack · H = hold (the note keeps ringing; not a new attack). Every melody note nominally holds to the next attack, across the bar seam.</p>
        <Tbl label="R0 to R3 duration grid" grid>
          <GridHead first="Rhythm (slots · gaps)" />
          <tbody>
            <tr><th scope="row">Quarter pulse</th>{Array.from({ length: 8 }, (_, i) => <td key={i}>{(QUARTER_PULSE as readonly number[]).includes(i) ? '●' : '·'}</td>)}</tr>
            {(Object.keys(RHYTHMS) as RhythmId[]).map(k => (
              <tr key={k}>
                <th scope="row">{`${k} ${RHYTHMS[k].status === 'core' ? '(core)' : '(explore)'} · ${RHYTHMS[k].slots.join(',')} · ${cyclicGaps(RHYTHMS[k].slots).join('+')}`}</th>
                {durationRow(RHYTHMS[k].slots).map((c, i) => <td key={i}>{c}</td>)}
              </tr>
            ))}
          </tbody>
        </Tbl>
        <p>Stops (attack with no new attack in the next slot, across the seam): {(Object.keys(RHYTHMS) as RhythmId[]).map(k => `${k} ${stops(RHYTHMS[k].slots).map(s => SLOT_LABELS[s] === '&' ? `&${s / 2 + 0.5}` : SLOT_LABELS[s]).join(', ')}`).join(' · ')} — every attack in these rows is a stop.</p>
        <Tbl label="Combined seed B0 plus M on R1 with optional B3" grid>
          <GridHead first="Voice" />
          <tbody>
            <tr><th scope="row">Upper (m)</th>{SEED_GRID.upper.map((c, i) => <td key={i}>{c}</td>)}</tr>
            <tr><th scope="row">Middle (i, optional)</th>{SEED_GRID.middle.map((c, i) => <td key={i}>{c}</td>)}</tr>
            <tr><th scope="row">Bass (p)</th>{SEED_GRID.bass.map((c, i) => <td key={i}>{c}</td>)}</tr>
          </tbody>
        </Tbl>
        <p>R = intended rest. p+m together on 1 and 4; p alone on 2 and 3; m alone on & of 2; i on & of 1 only when the two-voice version is comfortable.</p>
        <Tbl label="Son clave, both orientations" grid>
          <GridHead first="Son clave" bars={2} />
          <tbody>
            {(Object.keys(CLAVE) as (keyof typeof CLAVE)[]).map(k => (
              <tr key={k}>
                <th scope="row">{k}</th>
                {CLAVE[k].flatMap((bar, b) => Array.from({ length: 8 }, (_, i) => <td key={`${b}-${i}`}>{(bar as readonly number[]).includes(i) ? '●' : '·'}</td>))}
              </tr>
            ))}
          </tbody>
        </Tbl>
        <p>● = attack, · = no new attack. Tap the quarter pulse; clap or vocalize before playing on one open string.</p>
      </div>

      <div className="cg-sheet">
        <h3 className="cg-h cg-h3" id="sheet-routes">Sheet 3 — The two pieces</h3>
        <Tbl label="Week 1 four-bar miniature">
          <thead><tr><th scope="col">Week 1 bar</th><th scope="col">Bass</th><th scope="col">Melody / rhythm</th></tr></thead>
          <tbody>{WEEK1_ROUTE.map(r => <tr key={r.bars}><td>{r.bars}</td><td>{r.bass}</td><td>{r.melody}</td></tr>)}</tbody>
        </Tbl>
        <Tbl label="Week 2 Still Current">
          <thead><tr><th scope="col">Still Current bars</th><th scope="col">Bass</th><th scope="col">Melody</th><th scope="col">Middle</th><th scope="col">Purpose</th></tr></thead>
          <tbody>{STILL_CURRENT.map(r => <tr key={r.bars}><td>{r.bars}</td><td>{r.bass}</td><td>{r.melody}</td><td>{r.middle}</td><td>{r.purpose}</td></tr>)}</tbody>
        </Tbl>
        <p>If you lose the pulse while the bass is absent, mark beat 1 of each bar with E2. Home fallback: open E2 on each quarter. Loop ending: M (F♯) continues to the next E; closing ending: M-home with E2 and E4 on the final beat.</p>
        <p className="cg-meta">Fingerings and nominal holds are paper-checked proposals, not physically tested. Stop any painful movement and use the simpler version.</p>
      </div>
    </>
  )
}
