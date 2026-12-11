import { useCallback, useEffect, useState } from 'react'
import { CopyButton, Field } from '../components/ui'

export default function UuidGenerator() {
  const [count, setCount] = useState(10)
  const [upper, setUpper] = useState(false)
  const [dashes, setDashes] = useState(true)
  const [list, setList] = useState<string[]>([])
  const gen = useCallback(() => setList(Array.from({ length: count }, () => crypto.randomUUID())), [count])
  useEffect(gen, [gen])
  const shown = list.map((u) => (dashes ? u : u.replace(/-/g, ''))).map((u) => (upper ? u.toUpperCase() : u))
  return (
    <>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="How many"><input type="number" min={1} max={1000} value={count} onChange={(e) => setCount(Math.min(1000, Math.max(1, +e.target.value || 1)))} /></Field>
        <label className="check"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />Uppercase</label>
        <label className="check"><input type="checkbox" checked={dashes} onChange={(e) => setDashes(e.target.checked)} />Dashes</label>
        <button className="btn primary" onClick={gen}>Regenerate</button>
        <CopyButton text={shown.join('\n')} label="Copy all" />
      </div>
      <textarea readOnly value={shown.join('\n')} />
    </>
  )
}
