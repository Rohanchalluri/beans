import { useEffect, useRef, useState } from 'react'
import { Field, FileDrop } from '../components/ui'
import { baseName, canvasToBlob, download, loadImage } from '../lib/files'

const DEFAULTS = { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, sepia: 0, blur: 0, hue: 0 }
type Adjust = typeof DEFAULTS
const PRESETS: Record<string, Partial<Adjust>> = {
  Original: {}, Vivid: { saturate: 150, contrast: 115 }, Mono: { grayscale: 100, contrast: 110 },
  Warm: { sepia: 30, saturate: 120 }, Cool: { hue: 190, saturate: 90 }, Fade: { contrast: 80, brightness: 110, saturate: 80 },
}

export default function PhotoEditor() {
  const [file, setFile] = useState<File | null>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [adj, setAdj] = useState<Adjust>(DEFAULTS)
  const [rot, setRot] = useState(0)
  const [flip, setFlip] = useState({ x: false, y: false })
  const [scale, setScale] = useState(100)
  const [fmt, setFmt] = useState('image/jpeg')
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!file) return
    loadImage(file).then((i) => { setImg(i); setAdj(DEFAULTS); setRot(0); setFlip({ x: false, y: false }); setScale(100) })
  }, [file])

  const filter = `brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturate}%) grayscale(${adj.grayscale}%) sepia(${adj.sepia}%) blur(${adj.blur}px) hue-rotate(${adj.hue}deg)`

  const draw = (c: HTMLCanvasElement, factor: number) => {
    if (!img) return
    const w = Math.round(img.naturalWidth * factor), h = Math.round(img.naturalHeight * factor)
    const side = rot % 180 !== 0
    c.width = side ? h : w; c.height = side ? w : h
    const ctx = c.getContext('2d')!
    ctx.filter = filter
    ctx.translate(c.width / 2, c.height / 2)
    ctx.rotate((rot * Math.PI) / 180)
    ctx.scale(flip.x ? -1 : 1, flip.y ? -1 : 1)
    ctx.drawImage(img, -w / 2, -h / 2, w, h)
  }

  useEffect(() => {
    if (!img || !canvas.current) return
    draw(canvas.current, Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)))
  })

  const save = async () => {
    const c = document.createElement('canvas')
    draw(c, scale / 100)
    download(await canvasToBlob(c, fmt, 0.92), `${baseName(file!.name)}-edited.${fmt === 'image/png' ? 'png' : fmt === 'image/webp' ? 'webp' : 'jpg'}`)
  }

  if (!img) return <FileDrop accept="image/*" onFiles={([f]) => setFile(f)} />

  const slider = (k: keyof Adjust, label: string, min: number, max: number, unit = '%') => (
    <Field key={k} label={`${label}: ${adj[k]}${unit}`}><input type="range" min={min} max={max} value={adj[k]} onChange={(e) => setAdj({ ...adj, [k]: +e.target.value })} /></Field>
  )

  return (
    <>
      <canvas ref={canvas} className="preview" />
      <div className="row">{Object.entries(PRESETS).map(([n, p]) => <button key={n} className="btn small" onClick={() => setAdj({ ...DEFAULTS, ...p })}>{n}</button>)}</div>
      <div className="stats">
        {slider('brightness', 'Brightness', 0, 200)}{slider('contrast', 'Contrast', 0, 200)}{slider('saturate', 'Saturation', 0, 300)}
        {slider('grayscale', 'Grayscale', 0, 100)}{slider('sepia', 'Sepia', 0, 100)}{slider('hue', 'Hue', 0, 360, '°')}{slider('blur', 'Blur', 0, 20, 'px')}
      </div>
      <div className="row">
        <button className="btn" onClick={() => setRot((r) => (r + 270) % 360)}>⟲ Rotate left</button>
        <button className="btn" onClick={() => setRot((r) => (r + 90) % 360)}>⟳ Rotate right</button>
        <button className="btn" onClick={() => setFlip((f) => ({ ...f, x: !f.x }))}>⇋ Flip horizontal</button>
        <button className="btn" onClick={() => setFlip((f) => ({ ...f, y: !f.y }))}>⇵ Flip vertical</button>
      </div>
      <div className="row spread" style={{ alignItems: 'flex-end' }}>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <Field label={`Size: ${scale}% (${Math.round(img.naturalWidth * scale / 100)}×${Math.round(img.naturalHeight * scale / 100)})`}>
            <input type="range" min={5} max={200} value={scale} onChange={(e) => setScale(+e.target.value)} />
          </Field>
          <Field label="Format"><select value={fmt} onChange={(e) => setFmt(e.target.value)}><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></Field>
        </div>
        <div className="row">
          <button className="btn" onClick={() => { setImg(null); setFile(null) }}>New photo</button>
          <button className="btn primary" onClick={save}>Download</button>
        </div>
      </div>
    </>
  )
}
