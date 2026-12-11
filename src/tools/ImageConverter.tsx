import { useState } from 'react'
import JSZip from 'jszip'
import { Field, FileDrop } from '../components/ui'
import { baseName, canvasToBlob, download, formatBytes, loadImage } from '../lib/files'

const FORMATS = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' } as const
type Fmt = keyof typeof FORMATS
interface Item { file: File; out?: Blob; error?: string }

export default function ImageConverter() {
  const [items, setItems] = useState<Item[]>([])
  const [fmt, setFmt] = useState<Fmt>('image/png')
  const [quality, setQuality] = useState(0.92)
  const [bg, setBg] = useState('#ffffff')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    const out: Item[] = []
    for (const it of items) {
      try {
        const img = await loadImage(it.file)
        const c = document.createElement('canvas')
        c.width = img.naturalWidth; c.height = img.naturalHeight
        const ctx = c.getContext('2d')!
        if (fmt === 'image/jpeg') { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height) }
        ctx.drawImage(img, 0, 0)
        URL.revokeObjectURL(img.src)
        out.push({ file: it.file, out: await canvasToBlob(c, fmt, quality) })
      } catch (e) { out.push({ file: it.file, error: (e as Error).message }) }
    }
    setItems(out)
    setBusy(false)
  }
  const name = (i: Item) => `${baseName(i.file.name)}.${FORMATS[fmt]}`
  const ready = items.filter((i) => i.out)

  return (
    <>
      <FileDrop accept="image/*" multiple hint="PNG, JPG, WebP, GIF, BMP, SVG and anything else your browser can open." onFiles={(f) => setItems((c) => [...c, ...f.map((file) => ({ file }))])} />
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="Convert to"><select value={fmt} onChange={(e) => setFmt(e.target.value as Fmt)}>
          <option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option>
        </select></Field>
        {fmt !== 'image/png' && <Field label={`Quality: ${Math.round(quality * 100)}%`}><input type="range" min={0.1} max={1} step={0.01} value={quality} onChange={(e) => setQuality(+e.target.value)} /></Field>}
        {fmt === 'image/jpeg' && <Field label="Fill transparent areas"><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></Field>}
        <button className="btn primary" disabled={!items.length || busy} onClick={run}>{busy ? 'Converting…' : 'Convert'}</button>
      </div>
      {items.length > 0 && (
        <ul className="file-list">
          {items.map((i, n) => (
            <li key={n}>
              <span className="name">{i.file.name}</span>
              <span className="muted">{formatBytes(i.file.size)}{i.out && <> → {formatBytes(i.out.size)}</>}</span>
              {i.error && <span className="error">{i.error}</span>}
              {i.out && <button className="btn small" onClick={() => download(i.out!, name(i))}>Download</button>}
              <button className="btn small" aria-label="Remove" onClick={() => setItems((c) => c.filter((_, k) => k !== n))}>✕</button>
            </li>
          ))}
        </ul>
      )}
      {ready.length > 1 && <button className="btn primary" onClick={async () => {
        const zip = new JSZip(); ready.forEach((i) => zip.file(name(i), i.out!))
        download(await zip.generateAsync({ type: 'blob' }), 'converted-images.zip')
      }}>Download all (ZIP)</button>}
    </>
  )
}
