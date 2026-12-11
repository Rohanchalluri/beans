import { useState } from 'react'
import imageCompression from 'browser-image-compression'
import JSZip from 'jszip'
import { Field, FileDrop } from '../components/ui'
import { baseName, canvasToBlob, download, formatBytes, loadImage } from '../lib/files'

interface Item { file: File; out?: Blob; status: 'waiting' | 'working' | 'done' | 'error' }
const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

async function lossy(file: File, type: string, quality: number, maxSide: number) {
  const img = await loadImage(file)
  const k = maxSide ? Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight)) : 1
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * k)
  c.height = Math.round(img.naturalHeight * k)
  const ctx = c.getContext('2d')!
  if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height) }
  ctx.drawImage(img, 0, 0, c.width, c.height)
  URL.revokeObjectURL(img.src)
  return canvasToBlob(c, type, quality)
}

function change(a: number, b: number) {
  const pct = Math.round((1 - b / a) * 100)
  return pct >= 0 ? `${pct}% smaller` : `${-pct}% larger, try another format`
}

export default function ImageCompressor() {
  const [items, setItems] = useState<Item[]>([])
  const [quality, setQuality] = useState(0.75)
  const [maxSide, setMaxSide] = useState(0)
  const [format, setFormat] = useState('same')
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    const next = items.map((i) => ({ ...i, status: 'waiting' as const, out: undefined }))
    setItems(next)
    for (let n = 0; n < next.length; n++) {
      setItems((cur) => cur.map((x, i) => (i === n ? { ...x, status: 'working' } : x)))
      try {
        const src = next[n].file
        const type = format === 'same' ? src.type : format
        let out: Blob
        if (type === 'image/png') {
          // canvas can't do lossy PNG, the library quantizes colors instead
          out = await imageCompression(src, { initialQuality: quality, maxWidthOrHeight: maxSide || undefined, fileType: type, useWebWorker: false, alwaysKeepResolution: !maxSide })
        } else {
          out = await lossy(src, type, quality, maxSide)
        }
        if (out.size >= src.size && type === src.type) out = src
        setItems((cur) => cur.map((x, i) => (i === n ? { ...x, status: 'done', out } : x)))
      } catch {
        setItems((cur) => cur.map((x, i) => (i === n ? { ...x, status: 'error' } : x)))
      }
    }
    setBusy(false)
  }
  const outName = (i: Item) => `${baseName(i.file.name)}-small.${EXT[i.out?.type ?? i.file.type] ?? 'img'}`
  const done = items.filter((i) => i.out)
  const before = done.reduce((s, i) => s + i.file.size, 0)
  const after = done.reduce((s, i) => s + (i.out?.size ?? 0), 0)

  const zipAll = async () => {
    const zip = new JSZip()
    done.forEach((i) => zip.file(outName(i), i.out!))
    download(await zip.generateAsync({ type: 'blob' }), 'compressed-images.zip')
  }

  return (
    <>
      <FileDrop accept="image/jpeg,image/png,image/webp" multiple onFiles={(f) => setItems((cur) => [...cur, ...f.map((file) => ({ file, status: 'waiting' as const }))])} />
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label={`Quality: ${Math.round(quality * 100)}%`}><input type="range" min={0.1} max={1} step={0.05} value={quality} onChange={(e) => setQuality(+e.target.value)} /></Field>
        <Field label="Max width/height"><select value={maxSide} onChange={(e) => setMaxSide(+e.target.value)}>
          <option value={0}>Keep original</option>{[3840, 2560, 1920, 1280, 1024, 800, 512].map((n) => <option key={n} value={n}>{n}px</option>)}
        </select></Field>
        <Field label="Output format"><select value={format} onChange={(e) => setFormat(e.target.value)}>
          <option value="same">Same as input</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option>
        </select></Field>
        <button className="btn primary" disabled={!items.length || busy} onClick={run}>{busy ? 'Compressing…' : 'Compress'}</button>
      </div>
      {items.length > 0 && (
        <ul className="file-list">
          {items.map((i, n) => (
            <li key={n}>
              <span className="name">{i.file.name}</span>
              <span className="muted">{formatBytes(i.file.size)}{i.out && <> → <b>{formatBytes(i.out.size)}</b> ({change(i.file.size, i.out.size)})</>}</span>
              {i.status === 'working' && <span className="muted">working…</span>}
              {i.status === 'error' && <span className="error">failed</span>}
              {i.out && <button className="btn small" onClick={() => download(i.out!, outName(i))}>Download</button>}
              {!busy && <button className="btn small" aria-label="Remove" onClick={() => setItems((cur) => cur.filter((_, k) => k !== n))}>✕</button>}
            </li>
          ))}
        </ul>
      )}
      {done.length > 1 && (
        <div className="row spread output-box">
          <span>Total: {formatBytes(before)} → <b>{formatBytes(after)}</b> ({change(before, after)})</span>
          <button className="btn primary" onClick={zipAll}>Download all (ZIP)</button>
        </div>
      )}
    </>
  )
}
