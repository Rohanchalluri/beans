import { useState } from 'react'
import JSZip from 'jszip'
import { Field, FileDrop } from '../../components/ui'
import { baseName, download, formatBytes } from '../../lib/files'

interface Item { file: File; out?: Blob; error?: boolean }

export default function HeicToJpg() {
  const [items, setItems] = useState<Item[]>([])
  const [fmt, setFmt] = useState<'image/jpeg' | 'image/png'>('image/jpeg')
  const [quality, setQuality] = useState(0.9)
  const [busy, setBusy] = useState('')
  const ext = fmt === 'image/png' ? 'png' : 'jpg'

  const run = async () => {
    const { default: heic2any } = await import('heic2any')
    const out: Item[] = []
    for (let i = 0; i < items.length; i++) {
      setBusy(`Converting ${i + 1} of ${items.length}…`)
      try {
        const r = await heic2any({ blob: items[i].file, toType: fmt, quality })
        out.push({ file: items[i].file, out: Array.isArray(r) ? r[0] : r })
      } catch { out.push({ file: items[i].file, error: true }) }
    }
    setItems(out); setBusy('')
  }
  const ready = items.filter((i) => i.out)

  return (
    <>
      <FileDrop accept=".heic,.heif,image/heic,image/heif" multiple label="Drop iPhone HEIC photos here or click to choose" onFiles={(f) => setItems((c) => [...c, ...f.map((file) => ({ file }))])} />
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="Convert to"><select value={fmt} onChange={(e) => setFmt(e.target.value as typeof fmt)}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></Field>
        {fmt === 'image/jpeg' && <Field label={`Quality: ${Math.round(quality * 100)}%`}><input type="range" min={0.3} max={1} step={0.05} value={quality} onChange={(e) => setQuality(+e.target.value)} /></Field>}
        <button className="btn primary" disabled={!items.length || !!busy} onClick={run}>{busy || 'Convert'}</button>
      </div>
      {items.length > 0 && (
        <ul className="file-list">
          {items.map((i, n) => (
            <li key={n}>
              <span className="name">{i.file.name}</span>
              <span className="muted">{formatBytes(i.file.size)}{i.out && <> → {formatBytes(i.out.size)}</>}</span>
              {i.error && <span className="error">not a readable HEIC file</span>}
              {i.out && <button className="btn small" onClick={() => download(i.out!, `${baseName(i.file.name)}.${ext}`)}>Download</button>}
              <button className="btn small" aria-label="Remove" onClick={() => setItems((c) => c.filter((_, k) => k !== n))}>✕</button>
            </li>
          ))}
        </ul>
      )}
      {ready.length > 1 && <button className="btn primary" onClick={async () => {
        const zip = new JSZip(); ready.forEach((i) => zip.file(`${baseName(i.file.name)}.${ext}`, i.out!))
        download(await zip.generateAsync({ type: 'blob' }), 'converted-photos.zip')
      }}>Download all (ZIP)</button>}
    </>
  )
}
