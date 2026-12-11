import { useState } from 'react'
import { PDFDocument, StandardFonts, type PDFFont } from 'pdf-lib'
import { ErrorNote, Field, FileDrop } from '../../components/ui'
import { download } from '../../lib/files'
import { pdfBlob } from '../../lib/pdf'

const FONTS = { Helvetica: StandardFonts.Helvetica, Times: StandardFonts.TimesRoman, Courier: StandardFonts.Courier }

function wrap(line: string, font: PDFFont, size: number, max: number) {
  if (!line) return ['']
  const out: string[] = []
  let cur = ''
  for (const word of line.split(/(\s+)/)) {
    const next = cur + word
    if (font.widthOfTextAtSize(next, size) <= max) { cur = next; continue }
    if (cur.trim()) out.push(cur.trimEnd())
    cur = word.trimStart()
    while (font.widthOfTextAtSize(cur, size) > max) {
      let n = cur.length
      while (n > 1 && font.widthOfTextAtSize(cur.slice(0, n), size) > max) n--
      out.push(cur.slice(0, n)); cur = cur.slice(n)
    }
  }
  out.push(cur)
  return out
}

export default function TextToPdf() {
  const [text, setText] = useState('')
  const [font, setFont] = useState<keyof typeof FONTS>('Helvetica')
  const [size, setSize] = useState(11)
  const [error, setError] = useState<string | null>(null)

  const build = async () => {
    setError(null)
    const doc = await PDFDocument.create()
    const f = await doc.embedFont(FONTS[font])
    const [W, H, M] = [595.28, 841.89, 56]
    const lh = size * 1.4
    // standard fonts are WinAnsi only, so swap anything they can't draw
    const safe = (s: string) => [...s.replace(/\t/g, '    ')].map((ch) => { try { f.encodeText(ch); return ch } catch { return '?' } }).join('')
    let page = doc.addPage([W, H]); let y = H - M
    let replaced = false
    for (const raw of text.split('\n')) {
      const line = safe(raw)
      if (line !== raw.replace(/\t/g, '    ')) replaced = true
      for (const l of wrap(line, f, size, W - M * 2)) {
        if (y < M) { page = doc.addPage([W, H]); y = H - M }
        page.drawText(l, { x: M, y: y - size, size, font: f })
        y -= lh
      }
    }
    download(pdfBlob(await doc.save()), 'document.pdf')
    if (replaced) setError('Some characters (like emoji or non-Latin scripts) are not supported by the built-in PDF fonts and were replaced with "?".')
  }

  return (
    <>
      <FileDrop accept=".txt,.md,.csv,.log,.json,text/*" label="Drop a text file, or type below" onFiles={async ([f]) => setText(await f.text())} />
      <textarea className={font === 'Courier' ? '' : 'prose-input'} placeholder="Type or paste text…" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: 260 }} />
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="Font"><select value={font} onChange={(e) => setFont(e.target.value as keyof typeof FONTS)}>{Object.keys(FONTS).map((k) => <option key={k}>{k}</option>)}</select></Field>
        <Field label="Size"><select value={size} onChange={(e) => setSize(+e.target.value)}>{[9, 10, 11, 12, 14, 16].map((n) => <option key={n} value={n}>{n} pt</option>)}</select></Field>
        <button className="btn primary" disabled={!text.trim()} onClick={build}>Create PDF</button>
      </div>
      <ErrorNote error={error} />
    </>
  )
}
