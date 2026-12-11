import { useState } from 'react'
import { CopyButton, ErrorNote, FileDrop } from '../../components/ui'
import { baseName, download } from '../../lib/files'
import { pdfjs } from '../../lib/pdfjs'

interface Item { str: string; hasEOL?: boolean }

export default function PdfToText() {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState<string | null>(null)

  const open = async (f: File) => {
    setFile(f); setText(''); setError(null)
    try {
      const task = pdfjs.getDocument({ data: await f.arrayBuffer() })
      const doc = await task.promise
      const pages: string[] = []
      for (let i = 1; i <= doc.numPages; i++) {
        setBusy(`Reading page ${i} of ${doc.numPages}…`)
        const content = await (await doc.getPage(i)).getTextContent()
        pages.push((content.items as Item[]).map((it) => it.str + (it.hasEOL ? '\n' : '')).join(''))
      }
      task.destroy()
      const all = pages.map((p, i) => `--- Page ${i + 1} ---\n${p.trim()}`).join('\n\n')
      setText(all)
      if (!pages.join('').trim()) setError('No text found. This PDF is probably scanned images, which would need OCR.')
    } catch { setError("Couldn't read that PDF. It may be damaged or password protected.") }
    setBusy('')
  }

  return (
    <>
      <FileDrop accept="application/pdf" onFiles={([f]) => open(f)} label={file ? `${file.name} (drop another to replace)` : undefined} />
      {busy && <p className="muted">{busy}</p>}
      <ErrorNote error={error} />
      {text && (
        <>
          <textarea readOnly value={text} style={{ minHeight: 320 }} />
          <div className="row">
            <CopyButton text={text} />
            <button className="btn primary" onClick={() => download(text, `${baseName(file!.name)}.txt`)}>Download .txt</button>
          </div>
        </>
      )}
    </>
  )
}
