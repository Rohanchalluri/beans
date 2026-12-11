import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { ErrorNote, Field, FileDrop } from '../components/ui'
import { baseName, canvasToBlob, download, formatBytes } from '../lib/files'
import { pdfBlob } from '../lib/pdf'
import { pdfjs } from '../lib/pdfjs'

const LEVELS = {
  light: { label: 'Light (keeps text selectable)', dpi: 0, q: 0 },
  medium: { label: 'Medium (150 dpi images)', dpi: 150, q: 0.7 },
  strong: { label: 'Strong (100 dpi, smallest)', dpi: 100, q: 0.5 },
} as const
type Level = keyof typeof LEVELS

export default function CompressPdf() {
  const [file, setFile] = useState<File | null>(null)
  const [level, setLevel] = useState<Level>('medium')
  const [busy, setBusy] = useState('')
  const [result, setResult] = useState<Blob | null>(null)
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    if (!file) return
    setError(null); setResult(null)
    try {
      const buf = await file.arrayBuffer()
      let out: Blob
      if (level === 'light') {
        setBusy('Optimizing…')
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true })
        out = pdfBlob(await doc.save({ useObjectStreams: true }))
      } else {
        // rasterize pages to jpeg - big win for scans, but text stops being selectable
        const { dpi, q } = LEVELS[level]
        const task = pdfjs.getDocument({ data: buf.slice(0) })
        const src = await task.promise
        const doc = await PDFDocument.create()
        for (let i = 1; i <= src.numPages; i++) {
          setBusy(`Page ${i} of ${src.numPages}…`)
          const page = await src.getPage(i)
          const base = page.getViewport({ scale: 1 })
          const vp = page.getViewport({ scale: dpi / 72 })
          const c = document.createElement('canvas')
          c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height)
          const ctx = c.getContext('2d')!
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
          await page.render({ canvas: c, viewport: vp }).promise
          const jpg = await doc.embedJpg(await (await canvasToBlob(c, 'image/jpeg', q)).arrayBuffer())
          doc.addPage([base.width, base.height]).drawImage(jpg, { x: 0, y: 0, width: base.width, height: base.height })
        }
        task.destroy()
        out = pdfBlob(await doc.save({ useObjectStreams: true }))
      }
      setResult(out)
    } catch { setError("Couldn't compress that PDF. It may be damaged or password protected.") }
    setBusy('')
  }

  return (
    <>
      {file
        ? <div className="row spread output-box"><span><b>{file.name}</b> <span className="muted">· {formatBytes(file.size)}</span></span><button className="btn small" onClick={() => { setFile(null); setResult(null) }}>Choose another</button></div>
        : <FileDrop accept="application/pdf" onFiles={([f]) => setFile(f)} />}
      <Field label="Compression">
        <select value={level} onChange={(e) => { setLevel(e.target.value as Level); setResult(null) }}>
          {Object.entries(LEVELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </Field>
      {level !== 'light' && <p className="muted" style={{ margin: 0 }}>Medium and strong turn pages into images, so text can no longer be selected or searched.</p>}
      <ErrorNote error={error} />
      <button className="btn primary" disabled={!file || !!busy} onClick={run}>{busy || 'Compress PDF'}</button>
      {result && file && (
        <div className="row spread output-box">
          <span>{formatBytes(file.size)} → <b>{formatBytes(result.size)}</b> {result.size < file.size
            ? `(${Math.round((1 - result.size / file.size) * 100)}% smaller)`
            : '(no smaller, try a stronger level)'}</span>
          <button className="btn primary" onClick={() => download(result, `${baseName(file.name)}-compressed.pdf`)}>Download</button>
        </div>
      )}
    </>
  )
}
