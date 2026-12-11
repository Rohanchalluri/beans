import { useState } from 'react'
import { CopyButton, ErrorNote, FileDrop } from '../components/ui'

const enc = (s: string) => { const b = new TextEncoder().encode(s); let bin = ''; b.forEach((x) => (bin += String.fromCharCode(x))); return btoa(bin) }
const dec = (s: string) => {
  const clean = s.trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '')
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(clean), (c) => c.charCodeAt(0)))
}

export default function Base64Tool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [urlSafe, setUrlSafe] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const run = (fn: () => string) => { try { setOutput(fn()); setError(null) } catch { setError('That input is not valid Base64 (or not UTF-8 text).'); setOutput('') } }
  const safe = (s: string) => (urlSafe ? s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : s)
  return (
    <>
      <textarea placeholder="Text or Base64…" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} style={{ minHeight: 140 }} />
      <div className="row">
        <button className="btn primary" onClick={() => run(() => safe(enc(input)))}>Encode</button>
        <button className="btn" onClick={() => run(() => dec(input))}>Decode</button>
        <label className="check"><input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />URL-safe</label>
      </div>
      <ErrorNote error={error} />
      <textarea readOnly placeholder="Result" value={output} spellCheck={false} style={{ minHeight: 140 }} />
      <div className="row"><CopyButton text={output} /></div>
      <FileDrop label="Or drop a file to get it as a data URL" onFiles={([f]) => {
        const r = new FileReader()
        r.onload = () => { setOutput(String(r.result)); setError(null) }
        r.readAsDataURL(f)
      }} />
    </>
  )
}
