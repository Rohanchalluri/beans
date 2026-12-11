import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { ErrorNote, Field, FileDrop } from '../../components/ui'
import { canvasToBlob, download, formatBytes, loadImage } from '../../lib/files'
import { pdfBlob } from '../../lib/pdf'

const SIZES = { fit: null, a4: [595.28, 841.89], letter: [612, 792] } as const
type Size = keyof typeof SIZES

export default function ImagesToPdf() {
  const [files, setFiles] = useState<File[]>([])
  const [size, setSize] = useState<Size>('a4')
  const [margin, setMargin] = useState(24)
  const [landscape, setLandscape] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const move = (i: number, d: number) => setFiles((f) => {
    const n = [...f]; const j = i + d
    if (j < 0 || j >= n.length) return f
    ;[n[i], n[j]] = [n[j], n[i]]
    return n
  })

  const build = async () => {
    setBusy(true); setError(null)
    try {
      const doc = await PDFDocument.create()
      for (const f of files) {
        // jpg/png embed directly, everything else goes through a canvas first
        let img
        if (f.type === 'image/jpeg') img = await doc.embedJpg(await f.arrayBuffer())
        else if (f.type === 'image/png') img = await doc.embedPng(await f.arrayBuffer())
        else {
          const el = await loadImage(f)
          const c = document.createElement('canvas')
          c.width = el.naturalWidth; c.height = el.naturalHeight
          const ctx = c.getContext('2d')!
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
          ctx.drawImage(el, 0, 0)
          img = await doc.embedJpg(await (await canvasToBlob(c, 'image/jpeg', 0.92)).arrayBuffer())
        }
        const preset = SIZES[size]
        let [pw, ph] = preset ? [preset[0], preset[1]] : [img.width + margin * 2, img.height + margin * 2]
        if (preset && landscape) [pw, ph] = [ph, pw]
        const k = Math.min((pw - margin * 2) / img.width, (ph - margin * 2) / img.height, preset ? Infinity : 1)
        const w = img.width * k, h = img.height * k
        doc.addPage([pw, ph]).drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h })
      }
      download(pdfBlob(await doc.save()), files.length === 1 ? files[0].name.replace(/\.[^.]+$/, '.pdf') : 'images.pdf')
    } catch (e) { setError((e as Error).message || 'Could not build the PDF.') }
    setBusy(false)
  }

  return (
    <>
      <FileDrop accept="image/*" multiple label="Drop images here or click to choose" onFiles={(f) => setFiles((c) => [...c, ...f])} />
      {files.length > 0 && (
        <ul className="file-list">
          {files.map((f, i) => (
            <li key={i}>
              <span className="muted">{i + 1}.</span><span className="name">{f.name}</span><span className="muted">{formatBytes(f.size)}</span>
              <button className="btn small" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button className="btn small" aria-label="Move down" disabled={i === files.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button className="btn small" aria-label="Remove" onClick={() => setFiles((c) => c.filter((_, k) => k !== i))}>✕</button>
            </li>
          ))}
        </ul>
      )}
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="Page size"><select value={size} onChange={(e) => setSize(e.target.value as Size)}>
          <option value="a4">A4</option><option value="letter">US Letter</option><option value="fit">Same as image</option>
        </select></Field>
        <Field label="Margin"><select value={margin} onChange={(e) => setMargin(+e.target.value)}>
          <option value={0}>None</option><option value={24}>Small</option><option value={48}>Large</option>
        </select></Field>
        {size !== 'fit' && <label className="check"><input type="checkbox" checked={landscape} onChange={(e) => setLandscape(e.target.checked)} />Landscape</label>}
      </div>
      <ErrorNote error={error} />
      <button className="btn primary" disabled={!files.length || busy} onClick={build}>{busy ? 'Building…' : 'Create PDF'}</button>
    </>
  )
}
