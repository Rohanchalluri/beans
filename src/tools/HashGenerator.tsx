import { useEffect, useState } from 'react'
import { CopyButton, FileDrop } from '../components/ui'

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')

export default function HashGenerator() {
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [hashes, setHashes] = useState<Record<string, string>>({})
  const [upper, setUpper] = useState(false)

  useEffect(() => {
    let live = true
    ;(async () => {
      const data = file ? await file.arrayBuffer() : new TextEncoder().encode(text)
      const out: Record<string, string> = {}
      for (const a of ALGOS) out[a] = hex(await crypto.subtle.digest(a, data))
      if (live) setHashes(out)
    })()
    return () => { live = false }
  }, [text, file])

  return (
    <>
      {file
        ? <div className="row spread output-box"><span>Hashing file: <b>{file.name}</b></span><button className="btn small" onClick={() => setFile(null)}>Use text instead</button></div>
        : <textarea placeholder="Type text to hash…" value={text} onChange={(e) => setText(e.target.value)} style={{ minHeight: 120 }} />}
      {!file && <FileDrop label="Or drop a file to hash it" onFiles={([f]) => setFile(f)} />}
      <label className="check"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />Uppercase</label>
      <ul className="file-list">
        {ALGOS.map((a) => {
          const h = upper ? (hashes[a] ?? '').toUpperCase() : hashes[a] ?? ''
          return <li key={a}><b style={{ width: 72 }}>{a}</b><span className="name mono">{h}</span><CopyButton text={h} /></li>
        })}
      </ul>
    </>
  )
}
