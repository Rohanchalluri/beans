import { useEffect, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import JSZip from 'jszip'
import { ErrorNote, Field, FileDrop } from '../components/ui'
import { baseName, download } from '../lib/files'
import { parseRanges, pdfBlob } from '../lib/pdf'
import { renderThumb } from '../lib/pdfjs'

type Mode = 'ranges' | 'every' | 'pick'

export default function SplitPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [src, setSrc] = useState<PDFDocument | null>(null)
  const [thumbs, setThumbs] = useState<string[]>([])
  const [picked, setPicked] = useState<Set<number>>(new Set())
  const [mode, setMode] = useState<Mode>('ranges')
  const [ranges, setRanges] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!file) return
    let live = true
    ;(async () => {
      try {
        const buf = await file.arrayBuffer()
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true })
        if (!live) return
        setSrc(doc); setRanges(`1-${doc.getPageCount()}`); setError(null)
        const n = Math.min(doc.getPageCount(), 60)
        const t: string[] = []
        for (let i = 1; i <= n && live; i++) { t.push(await renderThumb(buf, i, 110)); setThumbs([...t]) }
      } catch { setError("Couldn't open that PDF. It may be damaged or password protected.") }
    })()
    return () => { live = false }
  }, [file])

  const build = async (pages: number[]) => {
    const out = await PDFDocument.create()
    ;(await out.copyPages(src!, pages)).forEach((p) => out.addPage(p))
    return pdfBlob(await out.save())
  }

  const run = async () => {
    if (!src || !file) return
    setBusy(true); setError(null)
    try {
      const total = src.getPageCount()
      const name = baseName(file.name)
      let groups: number[][]
      if (mode === 'every') groups = Array.from({ length: total }, (_, i) => [i])
      else if (mode === 'pick') {
        if (!picked.size) throw new Error('Click pages to select them first')
        groups = [[...picked].sort((a, b) => a - b)]
      } else groups = parseRanges(ranges, total)

      if (groups.length === 1) download(await build(groups[0]), `${name}-pages.pdf`)
      else {
        const zip = new JSZip()
        for (const g of groups) {
          const label = g.length === 1 ? `${g[0] + 1}` : `${g[0] + 1}-${g[g.length - 1] + 1}`
          zip.file(`${name}-${label}.pdf`, await build(g))
        }
        download(await zip.generateAsync({ type: 'blob' }), `${name}-split.zip`)
      }
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }

  if (!file) return <FileDrop accept="application/pdf" onFiles={([f]) => setFile(f)} />

  return (
    <>
      <div className="row spread"><span><b>{file.name}</b> {src && <span className="muted">· {src.getPageCount()} pages</span>}</span>
        <button className="btn small" onClick={() => { setFile(null); setSrc(null); setThumbs([]); setPicked(new Set()) }}>Choose another</button></div>
      <div className="row">
        {(['ranges', 'every', 'pick'] as Mode[]).map((m) => (
          <button key={m} className={'btn small' + (mode === m ? ' primary' : '')} onClick={() => setMode(m)}>
            {m === 'ranges' ? 'By page ranges' : m === 'every' ? 'Every page' : 'Select pages'}
          </button>
        ))}
      </div>
      {mode === 'ranges' && <Field label="Ranges (each becomes its own PDF), e.g. 1-3, 5, 8-"><input type="text" value={ranges} onChange={(e) => setRanges(e.target.value)} /></Field>}
      {mode === 'pick' && <p className="muted">Click pages to include them. {picked.size} selected.</p>}
      {thumbs.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 10 }}>
          {thumbs.map((t, i) => (
            <button key={i} onClick={() => mode === 'pick' && setPicked((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n })}
              style={{ border: `2px solid ${picked.has(i) && mode === 'pick' ? 'var(--accent)' : 'var(--line)'}`, borderRadius: 8, padding: 4, background: 'var(--bg)', cursor: mode === 'pick' ? 'pointer' : 'default' }}>
              <img src={t} alt={`Page ${i + 1}`} style={{ width: '100%', display: 'block' }} />
              <span className="muted" style={{ fontSize: '.8rem' }}>{i + 1}</span>
            </button>
          ))}
        </div>
      )}
      <ErrorNote error={error} />
      <button className="btn primary" disabled={!src || busy} onClick={run}>{busy ? 'Splitting…' : 'Split PDF'}</button>
    </>
  )
}
