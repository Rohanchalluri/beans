import { useState } from 'react'
import { CopyButton, ErrorNote } from '../components/ui'

export default function UrlEncoder() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const run = (fn: (s: string) => string) => { try { setOutput(fn(input)); setError(null) } catch { setError('Could not decode: the text has a broken % sequence.') } }

  let params: [string, string][] = []
  try { if (input.includes('?') || input.includes('=')) params = [...new URL(input, 'https://x.invalid').searchParams.entries()] } catch { /* not a url */ }

  return (
    <>
      <textarea placeholder="Paste a URL or text…" value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} style={{ minHeight: 120 }} />
      <div className="row">
        <button className="btn primary" onClick={() => run(encodeURIComponent)}>Encode component</button>
        <button className="btn" onClick={() => run(encodeURI)}>Encode full URL</button>
        <button className="btn" onClick={() => run((s) => decodeURIComponent(s.replace(/\+/g, ' ')))}>Decode</button>
      </div>
      <ErrorNote error={error} />
      <textarea readOnly placeholder="Result" value={output} spellCheck={false} style={{ minHeight: 120 }} />
      <div className="row"><CopyButton text={output} /></div>
      {params.length > 0 && (
        <div className="table-wrap"><table><thead><tr><th>Parameter</th><th>Value</th></tr></thead><tbody>
          {params.map(([k, v], i) => <tr key={i}><td className="mono">{k}</td><td className="mono">{v}</td></tr>)}
        </tbody></table></div>
      )}
    </>
  )
}
