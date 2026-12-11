import { useState } from 'react'
import { CopyButton, ErrorNote } from '../components/ui'
import { download } from '../lib/files'

function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys)
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]))
  return v
}

export default function JsonFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [indent, setIndent] = useState('2')
  const [error, setError] = useState<string | null>(null)

  const run = (fn: (v: unknown) => string) => {
    try { setOutput(fn(JSON.parse(input))); setError(null) }
    catch (e) {
      const msg = (e as Error).message
      const pos = Number(/position (\d+)/.exec(msg)?.[1])
      if (!Number.isNaN(pos)) {
        const before = input.slice(0, pos)
        setError(`Invalid JSON at line ${before.split('\n').length}, column ${pos - before.lastIndexOf('\n')}: ${msg}`)
      } else setError(`Invalid JSON: ${msg}`)
      setOutput('')
    }
  }
  const ind = indent === 'tab' ? '\t' : Number(indent)
  return (
    <>
      <div className="row">
        <button className="btn primary" onClick={() => run((v) => JSON.stringify(v, null, ind))}>Format</button>
        <button className="btn" onClick={() => run((v) => JSON.stringify(v))}>Minify</button>
        <button className="btn" onClick={() => run((v) => JSON.stringify(sortKeys(v), null, ind))}>Sort keys</button>
        <button className="btn" onClick={() => run(() => '✓ Valid JSON')}>Validate</button>
        <select value={indent} onChange={(e) => setIndent(e.target.value)}>
          <option value="2">2 spaces</option><option value="4">4 spaces</option><option value="tab">Tabs</option>
        </select>
      </div>
      <ErrorNote error={error} />
      <div className="two-col">
        <textarea placeholder='Paste JSON here, e.g. {"name":"beans"}' value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} />
        <textarea readOnly placeholder="Result" value={output} spellCheck={false} />
      </div>
      <div className="row">
        <CopyButton text={output} />
        <button className="btn" disabled={!output} onClick={() => download(output, 'formatted.json', 'application/json')}>Download</button>
      </div>
    </>
  )
}
