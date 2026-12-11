import { useEffect, useState } from 'react'
import { CopyButton, FileDrop } from '../../components/ui'
import { baseName, download } from '../../lib/files'

type Mode = 'md2html' | 'html2md'

export default function MarkdownHtml({ initial = 'md2html' }: { initial?: Mode }) {
  const [mode, setMode] = useState<Mode>(initial)
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [name, setName] = useState('document')

  useEffect(() => {
    let live = true
    ;(async () => {
      if (!input.trim()) { setOutput(''); return }
      if (mode === 'md2html') {
        const { marked } = await import('marked')
        const html = await marked.parse(input, { gfm: true })
        if (live) setOutput(html)
      } else {
        const TurndownService = (await import('turndown')).default
        const md = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' }).turndown(input)
        if (live) setOutput(md)
      }
    })()
    return () => { live = false }
  }, [input, mode])

  const isMd = mode === 'md2html'
  return (
    <>
      <div className="row">
        <button className={'btn' + (isMd ? ' primary' : '')} onClick={() => { setMode('md2html'); setInput('') }}>Markdown → HTML</button>
        <button className={'btn' + (!isMd ? ' primary' : '')} onClick={() => { setMode('html2md'); setInput('') }}>HTML → Markdown</button>
      </div>
      <FileDrop accept={isMd ? '.md,.markdown,.txt' : '.html,.htm'} label={`Drop a ${isMd ? 'Markdown' : 'HTML'} file, or paste below`} onFiles={async ([f]) => { setName(baseName(f.name)); setInput(await f.text()) }} />
      <div className="two-col">
        <textarea placeholder={isMd ? '# Hello\n\nSome **bold** text' : '<h1>Hello</h1><p>Some <b>bold</b> text</p>'} value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
        <textarea readOnly value={output} placeholder="Result" spellCheck={false} />
      </div>
      {/* the preview never runs scripts: sandboxed iframe with no permissions */}
      {isMd && output && <iframe title="Preview" sandbox="" srcDoc={`<meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;line-height:1.55;padding:8px 16px;color:#222}pre,code{background:#f3f3f3;border-radius:4px}pre{padding:10px;overflow:auto}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:4px 8px}</style>${output}`} style={{ width: '100%', height: 300, border: '1px solid var(--line)', borderRadius: 10, background: '#fff' }} />}
      <div className="row">
        <CopyButton text={output} />
        <button className="btn primary" disabled={!output} onClick={() => download(isMd ? `<!doctype html>\n<html><head><meta charset="utf-8"><title>${name}</title></head><body>\n${output}</body></html>` : output, `${name}.${isMd ? 'html' : 'md'}`, isMd ? 'text/html' : 'text/markdown')}>Download .{isMd ? 'html' : 'md'}</button>
      </div>
    </>
  )
}
