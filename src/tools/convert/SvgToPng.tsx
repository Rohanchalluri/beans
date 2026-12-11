import { useEffect, useState } from 'react'
import { Field, FileDrop } from '../../components/ui'
import { baseName, canvasToBlob, download } from '../../lib/files'

export default function SvgToPng() {
  const [name, setName] = useState('image')
  const [svg, setSvg] = useState('')
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [width, setWidth] = useState(1024)
  const [fmt, setFmt] = useState('image/png')
  const [bg, setBg] = useState('#ffffff')
  const [transparent, setTransparent] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!svg.trim()) { setImg(null); return }
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    const i = new Image()
    i.onload = () => { setImg(i); setError('') }
    i.onerror = () => { setImg(null); setError('That SVG could not be read.') }
    i.src = url
    return () => URL.revokeObjectURL(url)
  }, [svg])

  const ratio = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1
  const save = async () => {
    const c = document.createElement('canvas')
    c.width = width; c.height = Math.round(width * ratio)
    const ctx = c.getContext('2d')!
    if (!transparent || fmt === 'image/jpeg') { ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height) }
    ctx.drawImage(img!, 0, 0, c.width, c.height)
    download(await canvasToBlob(c, fmt, 0.92), `${name}.${fmt === 'image/png' ? 'png' : fmt === 'image/webp' ? 'webp' : 'jpg'}`)
  }

  return (
    <>
      <FileDrop accept=".svg,image/svg+xml" label="Drop an SVG file, or paste SVG code below" onFiles={async ([f]) => { setName(baseName(f.name)); setSvg(await f.text()) }} />
      <textarea placeholder="<svg …>…</svg>" value={svg} onChange={(e) => setSvg(e.target.value)} spellCheck={false} style={{ minHeight: 120 }} />
      {error && <p className="error">{error}</p>}
      {img && <img src={img.src} alt="" className="preview" style={{ maxHeight: 220 }} />}
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="Width (px)"><input type="number" min={1} max={8192} value={width} onChange={(e) => setWidth(Math.max(1, Math.min(8192, +e.target.value || 1)))} /></Field>
        <span className="muted">Height: {Math.round(width * ratio)}px</span>
        <Field label="Format"><select value={fmt} onChange={(e) => setFmt(e.target.value)}><option value="image/png">PNG</option><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option></select></Field>
        {fmt !== 'image/jpeg' && <label className="check"><input type="checkbox" checked={transparent} onChange={(e) => setTransparent(e.target.checked)} />Transparent</label>}
        {(fmt === 'image/jpeg' || !transparent) && <Field label="Background"><input type="color" value={bg} onChange={(e) => setBg(e.target.value)} /></Field>}
        <button className="btn primary" disabled={!img} onClick={save}>Download</button>
      </div>
    </>
  )
}
