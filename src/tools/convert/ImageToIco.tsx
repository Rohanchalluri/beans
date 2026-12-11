import { useEffect, useState } from 'react'
import { FileDrop } from '../../components/ui'
import { baseName, canvasToBlob, download, loadImage } from '../../lib/files'

const ALL = [16, 24, 32, 48, 64, 128, 256]

// ICO = small header + directory + PNG blobs (supported since Vista)
async function buildIco(img: HTMLImageElement, sizes: number[]) {
  const pngs: Uint8Array[] = []
  for (const s of sizes) {
    const c = document.createElement('canvas')
    c.width = c.height = s
    const ctx = c.getContext('2d')!
    const k = Math.min(s / img.naturalWidth, s / img.naturalHeight)
    const w = img.naturalWidth * k, h = img.naturalHeight * k
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, (s - w) / 2, (s - h) / 2, w, h)
    pngs.push(new Uint8Array(await (await canvasToBlob(c, 'image/png')).arrayBuffer()))
  }
  const head = 6 + 16 * sizes.length
  const total = head + pngs.reduce((n, p) => n + p.length, 0)
  const buf = new Uint8Array(total)
  const v = new DataView(buf.buffer)
  v.setUint16(2, 1, true)
  v.setUint16(4, sizes.length, true)
  let offset = head
  sizes.forEach((s, i) => {
    const e = 6 + i * 16
    v.setUint8(e, s >= 256 ? 0 : s)
    v.setUint8(e + 1, s >= 256 ? 0 : s)
    v.setUint16(e + 4, 1, true)
    v.setUint16(e + 6, 32, true)
    v.setUint32(e + 8, pngs[i].length, true)
    v.setUint32(e + 12, offset, true)
    buf.set(pngs[i], offset)
    offset += pngs[i].length
  })
  return new Blob([buf], { type: 'image/x-icon' })
}

export default function ImageToIco() {
  const [file, setFile] = useState<File | null>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [sizes, setSizes] = useState([16, 32, 48, 256])
  useEffect(() => { if (file) loadImage(file).then(setImg) }, [file])

  return (
    <>
      <FileDrop accept="image/*" onFiles={([f]) => setFile(f)} label={file ? `${file.name} (drop another to replace)` : 'Drop a PNG, JPG or SVG (square works best)'} />
      {img && <img src={img.src} alt="" className="preview" style={{ maxHeight: 160 }} />}
      <div className="row">
        <span className="muted">Sizes:</span>
        {ALL.map((s) => (
          <label key={s} className="check"><input type="checkbox" checked={sizes.includes(s)} onChange={(e) => setSizes((c) => (e.target.checked ? [...c, s].sort((a, b) => a - b) : c.filter((x) => x !== s)))} />{s}</label>
        ))}
      </div>
      <button className="btn primary" disabled={!img || !sizes.length} onClick={async () => download(await buildIco(img!, sizes), `${baseName(file!.name)}.ico`)}>Download .ico</button>
    </>
  )
}
