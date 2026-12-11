import { useEffect, useState } from 'react'
import Papa from 'papaparse'
import { CopyButton, ErrorNote, Field, FileDrop } from '../../components/ui'
import { baseName, download } from '../../lib/files'

export type Format = 'csv' | 'tsv' | 'json' | 'yaml' | 'xml' | 'xlsx'
const LABEL: Record<Format, string> = { csv: 'CSV', tsv: 'TSV', json: 'JSON', yaml: 'YAML', xml: 'XML', xlsx: 'Excel (.xlsx)' }
const MIME: Record<Format, string> = { csv: 'text/csv', tsv: 'text/tab-separated-values', json: 'application/json', yaml: 'application/yaml', xml: 'application/xml', xlsx: '' }
const ACCEPT: Record<Format, string> = { csv: '.csv,text/csv', tsv: '.tsv,.txt', json: '.json,application/json', yaml: '.yaml,.yml', xml: '.xml,text/xml,application/xml', xlsx: '.xlsx' }
const isTable = (f: Format) => f === 'csv' || f === 'tsv' || f === 'xlsx'

type Row = Record<string, unknown>

function flatten(obj: unknown, prefix = '', out: Row = {}): Row {
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out)
  } else if (Array.isArray(obj)) {
    out[prefix] = obj.every((x) => x === null || typeof x !== 'object') ? obj.join('; ') : JSON.stringify(obj)
  } else out[prefix || 'value'] = obj
  return out
}

// Find the list of records inside whatever was parsed, e.g. {"users":[...]} -> [...]
function toRecords(v: unknown): Row[] {
  if (Array.isArray(v)) return v.map((x) => flatten(x))
  if (v && typeof v === 'object') {
    const vals = Object.values(v)
    if (vals.length === 1) return toRecords(vals[0])
    const arr = vals.find(Array.isArray)
    if (arr) return toRecords(arr)
    return [flatten(v)]
  }
  return [{ value: v }]
}

function toGrid(records: Row[]): unknown[][] {
  const cols: string[] = []
  for (const r of records) for (const k of Object.keys(r)) if (!cols.includes(k)) cols.push(k)
  return [cols, ...records.map((r) => cols.map((c) => r[c] ?? ''))]
}

function gridToRecords(grid: unknown[][]): Row[] {
  const [head = [], ...rest] = grid
  const keys = head.map((h, i) => (h === null || h === '' ? `column${i + 1}` : String(h)))
  return rest.filter((r) => r.some((c) => c !== null && c !== '')).map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? null])))
}

async function parse(from: Format, text: string, file: File | null): Promise<unknown> {
  switch (from) {
    case 'json': return JSON.parse(text)
    case 'yaml': return (await import('js-yaml')).load(text)
    case 'xml': {
      const { XMLParser, XMLValidator } = await import('fast-xml-parser')
      const ok = XMLValidator.validate(text)
      if (ok !== true) throw new Error(`Line ${ok.err.line}: ${ok.err.msg}`)
      return new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', parseTagValue: true }).parse(text)
    }
    case 'csv': case 'tsv': {
      const r = Papa.parse<Row>(text.trim(), { header: true, dynamicTyping: true, skipEmptyLines: true, delimiter: from === 'tsv' ? '\t' : '' })
      return r.data
    }
    case 'xlsx': {
      if (!file) throw new Error('Choose an .xlsx file')
      const { default: readXlsxFile } = await import('read-excel-file/browser')
      const sheets = await readXlsxFile(file)
      if (sheets.length === 1) return gridToRecords(sheets[0].data as unknown[][])
      return Object.fromEntries(sheets.map((s) => [s.sheet, gridToRecords(s.data as unknown[][])]))
    }
  }
}

async function serialize(to: Format, value: unknown, pretty: boolean): Promise<string | Blob> {
  switch (to) {
    case 'json': return JSON.stringify(value, (_k, v) => (v instanceof Date ? v.toISOString() : v), pretty ? 2 : undefined)
    case 'yaml': return (await import('js-yaml')).dump(value, { lineWidth: 120 })
    case 'xml': {
      const { XMLBuilder } = await import('fast-xml-parser')
      const root = Array.isArray(value) ? { root: { item: value } } : value && typeof value === 'object' && Object.keys(value).length === 1 ? value : { root: value }
      return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLBuilder({ ignoreAttributes: false, attributeNamePrefix: '@', format: pretty, indentBy: '  ' }).build(root)
    }
    case 'csv': case 'tsv': return Papa.unparse(toGrid(toRecords(value)), { delimiter: to === 'tsv' ? '\t' : ',' })
    case 'xlsx': return (await import('../../lib/xlsx')).writeXlsx(toGrid(toRecords(value)))
  }
}

export default function DataConverter({ from: f0 = 'csv', to: t0 = 'json' }: { from?: Format; to?: Format }) {
  const [from, setFrom] = useState<Format>(f0)
  const [to, setTo] = useState<Format>(t0)
  const [text, setText] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [name, setName] = useState('data')
  const [pretty, setPretty] = useState(true)
  const [output, setOutput] = useState<string | Blob>('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    if (!text.trim() && !file) { setOutput(''); setError(null); return }
    const t = setTimeout(async () => {
      try {
        const out = await serialize(to, await parse(from, text, file), pretty)
        if (live) { setOutput(out); setError(null) }
      } catch (e) { if (live) { setOutput(''); setError(`Couldn't read that as ${LABEL[from]}. ${(e as Error).message}`) } }
    }, 250)
    return () => { live = false; clearTimeout(t) }
  }, [from, to, text, file, pretty])

  const load = async (f: File) => {
    setName(baseName(f.name))
    if (from === 'xlsx') { setFile(f); setText('') } else { setFile(null); setText(await f.text()) }
  }
  const swap = () => { if (to === 'xlsx' || from === 'xlsx') { setFile(null); setText('') } else if (typeof output === 'string') setText(output); setFrom(to); setTo(from) }
  const formats = Object.keys(LABEL) as Format[]

  return (
    <>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="From"><select value={from} onChange={(e) => { setFrom(e.target.value as Format); setFile(null) }}>{formats.map((f) => <option key={f} value={f}>{LABEL[f]}</option>)}</select></Field>
        <button className="btn" aria-label="Swap" onClick={swap}>⇄</button>
        <Field label="To"><select value={to} onChange={(e) => setTo(e.target.value as Format)}>{formats.filter((f) => f !== from).map((f) => <option key={f} value={f}>{LABEL[f]}</option>)}</select></Field>
        {(to === 'json' || to === 'xml') && <label className="check"><input type="checkbox" checked={pretty} onChange={(e) => setPretty(e.target.checked)} />Pretty print</label>}
      </div>
      <FileDrop accept={ACCEPT[from]} onFiles={([f]) => load(f)} label={file ? `${file.name} (drop another to replace)` : `Drop a ${LABEL[from]} file${from === 'xlsx' ? '' : ', or paste below'}`} />
      {from !== 'xlsx' && <textarea placeholder={`Paste ${LABEL[from]} here…`} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />}
      <ErrorNote error={error} />
      {typeof output === 'string' && output && <textarea readOnly value={output} spellCheck={false} />}
      {output instanceof Blob && <p className="output-box">Your Excel file is ready.</p>}
      <div className="row">
        {typeof output === 'string' && <CopyButton text={output} />}
        <button className="btn primary" disabled={!output} onClick={() => download(output instanceof Blob ? output : new Blob([output], { type: MIME[to] }), `${name}.${to}`)}>Download .{to}</button>
      </div>
      {isTable(to) && !isTable(from) && <p className="muted" style={{ margin: 0 }}>Nested objects become dotted column names, like <code>address.city</code>.</p>}
    </>
  )
}
