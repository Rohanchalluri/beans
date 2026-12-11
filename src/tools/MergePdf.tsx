import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { ErrorNote, FileDrop } from '../components/ui'
import { download, formatBytes } from '../lib/files'
import { pdfBlob } from '../lib/pdf'

export default function MergePdf() {
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const move = (i: number, d: number) => setFiles((f) => {
    const n = [...f]; const j = i + d
    if (j < 0 || j >= n.length) return f
    ;[n[i], n[j]] = [n[j], n[i]]
    return n
  })

  const merge = async () => {
    setBusy(true); setError(null)
    try {
      const out = await PDFDocument.create()
      for (const f of files) {
        let src
        try { src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true }) }
        catch { throw new Error(`Couldn't open ${f.name}. It may be damaged or password protected.`) }
        const pages = await out.copyPages(src, src.getPageIndices())
        pages.forEach((p) => out.addPage(p))
      }
      download(pdfBlob(await out.save()), 'merged.pdf')
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }

  return (
    <>
      <FileDrop accept="application/pdf" multiple label="Drop PDFs here or click to choose" onFiles={(f) => setFiles((c) => [...c, ...f])} />
      {files.length > 0 && (
        <ul className="file-list">
          {files.map((f, i) => (
            <li key={i}>
              <span className="muted">{i + 1}.</span>
              <span className="name">{f.name}</span>
              <span className="muted">{formatBytes(f.size)}</span>
              <button className="btn small" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button className="btn small" aria-label="Move down" disabled={i === files.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button className="btn small" aria-label="Remove" onClick={() => setFiles((c) => c.filter((_, k) => k !== i))}>✕</button>
            </li>
          ))}
        </ul>
      )}
      <ErrorNote error={error} />
      <div className="row">
        <button className="btn primary" disabled={files.length < 2 || busy} onClick={merge}>{busy ? 'Merging…' : `Merge ${files.length || ''} PDFs`}</button>
        {files.length === 1 && <span className="muted">Add at least one more PDF.</span>}
      </div>
    </>
  )
}
