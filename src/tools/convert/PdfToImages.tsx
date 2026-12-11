import { useState } from 'react'
import JSZip from 'jszip'
import { ErrorNote, Field, FileDrop } from '../../components/ui'
import { baseName, canvasToBlob, download } from '../../lib/files'
import { pdfjs } from '../../lib/pdfjs'

export default function PdfToImages() {
  const [file, setFile] = useState<File | null>(null)
  const [fmt, setFmt] = useState<'image/png' | 'image/jpeg'>('image/png')
  const [dpi, setDpi] = useState(150)
  const [results, setResults] = useState<{ name: string; blob: Blob; url: string }[]>([])
  const [busy, setBusy] = useState('')
  const [error, setError] = useState<string | null>(null)

  const run = async () => {
    if (!file) return
    setError(null)
    results.forEach((r) => URL.revokeObjectURL(r.url))
    setResults([])
    try {
      const task = pdfjs.getDocument({ data: await file.arrayBuffer() })
      const doc = await task.promise
      const ext = fmt === 'image/png' ? 'png' : 'jpg'
      const out = []
      for (let i = 1; i <= doc.numPages; i++) {
        setBusy(`Page ${i} of ${doc.numPages}…`)
        const page = await doc.getPage(i)
        const vp = page.getViewport({ scale: dpi / 72 })
        const c = document.createElement('canvas')
        c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height)
        const ctx = c.getContext('2d')!
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
        await page.render({ canvas: c, viewport: vp }).promise
        const blob = await canvasToBlob(c, fmt, 0.9)
        out.push({ name: `${baseName(file.name)}-${i}.${ext}`, blob, url: URL.createObjectURL(blob) })
      }
      task.destroy()
      setResults(out)
    } catch { setError("Couldn't read that PDF. It may be damaged or password protected.") }
    setBusy('')
  }

  return (
    <>
      {file
        ? <div className="row spread output-box"><b>{file.name}</b><button className="btn small" onClick={() => { setFile(null); setResults([]) }}>Choose another</button></div>
        : <FileDrop accept="application/pdf" onFiles={([f]) => setFile(f)} />}
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="Format"><select value={fmt} onChange={(e) => setFmt(e.target.value as typeof fmt)}><option value="image/png">PNG</option><option value="image/jpeg">JPG</option></select></Field>
        <Field label="Resolution"><select value={dpi} onChange={(e) => setDpi(+e.target.value)}>
          <option value={72}>72 dpi (screen)</option><option value={150}>150 dpi</option><option value={300}>300 dpi (print)</option>
        </select></Field>
        <button className="btn primary" disabled={!file || !!busy} onClick={run}>{busy || 'Convert to images'}</button>
      </div>
      <ErrorNote error={error} />
      {results.length > 0 && (
        <>
          <button className="btn primary" onClick={async () => {
            if (results.length === 1) return download(results[0].blob, results[0].name)
            const zip = new JSZip(); results.forEach((r) => zip.file(r.name, r.blob))
            download(await zip.generateAsync({ type: 'blob' }), `${baseName(file!.name)}-images.zip`)
          }}>{results.length === 1 ? 'Download image' : `Download all ${results.length} (ZIP)`}</button>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
            {results.map((r) => (
              <button key={r.name} className="btn" style={{ flexDirection: 'column', padding: 6 }} onClick={() => download(r.blob, r.name)}>
                <img src={r.url} alt={r.name} style={{ width: '100%', borderRadius: 6 }} /><span className="muted" style={{ fontSize: '.8rem' }}>{r.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
