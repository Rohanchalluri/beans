import { useState } from 'react'
import { CopyButton } from '../components/ui'

const words = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[^\p{L}\p{N}]+/u).filter(Boolean)
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
const SMALL = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'via'])

const CASES: [string, (s: string) => string][] = [
  ['UPPER CASE', (s) => s.toUpperCase()],
  ['lower case', (s) => s.toLowerCase()],
  ['Title Case', (s) => s.toLowerCase().replace(/[\p{L}']+/gu, (w, i) => (i > 0 && SMALL.has(w) ? w : cap(w)))],
  ['Sentence case', (s) => s.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase())],
  ['camelCase', (s) => words(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join('')],
  ['PascalCase', (s) => words(s).map(cap).join('')],
  ['snake_case', (s) => words(s).map((w) => w.toLowerCase()).join('_')],
  ['CONSTANT_CASE', (s) => words(s).map((w) => w.toUpperCase()).join('_')],
  ['kebab-case', (s) => words(s).map((w) => w.toLowerCase()).join('-')],
  ['dot.case', (s) => words(s).map((w) => w.toLowerCase()).join('.')],
  ['aLtErNaTiNg', (s) => [...s].map((c, i) => (i % 2 ? c.toUpperCase() : c.toLowerCase())).join('')],
  ['Reverse', (s) => [...s].reverse().join('')],
]

export default function CaseConverter() {
  const [text, setText] = useState('')
  return (
    <>
      <textarea className="prose-input" style={{ minHeight: 160 }} placeholder="Type or paste text…" value={text} onChange={(e) => setText(e.target.value)} />
      <div className="row">{CASES.map(([name, fn]) => <button key={name} className="btn small" onClick={() => setText(fn(text))}>{name}</button>)}</div>
      <div className="row"><CopyButton text={text} /><button className="btn" onClick={() => setText('')}>Clear</button></div>
    </>
  )
}
