import { useState } from 'react'
import { CopyButton, ErrorNote, FileDrop } from '../../components/ui'
import { baseName, download } from '../../lib/files'

type Out = 'html' | 'text' | 'markdown'

export default function WordConverter({ initial = 'html' }: { initial?: Out }) {
  const [file, setFile] = useState<File | null>(null)
  const [html, setHtml] = useState('')
  const [raw, setRaw] = useState('')
  const [md, setMd] = useState('')
  const [out, setOut] = useState<Out>(initial)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const open = async (f: File) => {
    setFile(f); setError(null); setBusy(true)
    try {
      const mammoth = (await import('mammoth')).default
      const buf = await f.arrayBuffer()
      const [h, t] = await Promise.all([mammoth.convertToHtml({ arrayBuffer: buf }), mammoth.extractRawText({ arrayBuffer: buf })])
      const TurndownService = (await import('turndown')).default
      setHtml(h.value); setRaw(t.value); setMd(new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' }).turndown(h.value))
    } catch { setError("Couldn't read that file. Only .docx is supported (not the older .doc format).") }
    setBusy(false)
  }

  const value = out === 'html' ? html : out === 'text' ? raw : md
  const ext = out === 'html' ? 'html' : out === 'text' ? 'txt' : 'md'
  const page = `<!doctype html>\n<html><head><meta charset="utf-8"><title>${file ? baseName(file.name) : ''}</title></head><body>\n${html}\n</body></html>`

  return (
    <>
      <FileDrop accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onFiles={([f]) => open(f)} label={file ? `${file.name} (drop another to replace)` : 'Drop a Word document (.docx)'} />
      {busy && <p className="muted">Reading…</p>}
      <ErrorNote error={error} />
      {html && (
        <>
          <div className="row">
            {(['html', 'markdown', 'text'] as Out[]).map((o) => <button key={o} className={'btn small' + (out === o ? ' primary' : '')} onClick={() => setOut(o)}>{o === 'html' ? 'HTML' : o === 'text' ? 'Plain text' : 'Markdown'}</button>)}
          </div>
          {out === 'html' && <iframe title="Preview" sandbox="" srcDoc={`<meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;line-height:1.55;padding:8px 16px;color:#222}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:4px 8px}</style>${html}`} style={{ width: '100%', height: 340, border: '1px solid var(--line)', borderRadius: 10, background: '#fff' }} />}
          <textarea readOnly value={value} />
          <div className="row">
            <CopyButton text={value} />
            <button className="btn primary" onClick={() => download(out === 'html' ? page : value, `${baseName(file!.name)}.${ext}`, out === 'html' ? 'text/html' : 'text/plain')}>Download .{ext}</button>
          </div>
        </>
      )}
    </>
  )
}
