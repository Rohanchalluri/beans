import { useMemo, useState } from 'react'
import Papa from 'papaparse'
import { ErrorNote, FileDrop } from '../components/ui'
import { baseName, download } from '../lib/files'

const PAGE = 200

export default function CsvStudio() {
  const [name, setName] = useState('data')
  const [header, setHeader] = useState<string[]>([])
  const [rows, setRows] = useState<string[][]>([])
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ col: number; dir: 1 | -1 } | null>(null)
  const [page, setPage] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [paste, setPaste] = useState('')

  const load = (text: string, fileName?: string) => {
    const res = Papa.parse<string[]>(text.trim(), { skipEmptyLines: true })
    if (!res.data.length) { setError('No rows found.'); return }
    const [h, ...r] = res.data
    const width = Math.max(...res.data.map((x) => x.length))
    setHeader(Array.from({ length: width }, (_, i) => h[i] ?? `Column ${i + 1}`))
    setRows(r.map((x) => Array.from({ length: width }, (_, i) => x[i] ?? '')))
    setName(fileName ? baseName(fileName) : 'data')
    setError(res.errors.length ? `Loaded with ${res.errors.length} parsing warning(s), e.g. row ${res.errors[0].row}: ${res.errors[0].message}` : null)
    setSort(null); setQuery(''); setPage(0)
  }

  const view = useMemo(() => {
    const q = query.toLowerCase()
    let v = rows.map((r, i) => ({ r, i }))
    if (q) v = v.filter(({ r }) => r.some((c) => c.toLowerCase().includes(q)))
    if (sort) {
      const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
      v = [...v].sort((a, b) => coll.compare(a.r[sort.col], b.r[sort.col]) * sort.dir)
    }
    return v
  }, [rows, query, sort])

  const edit = (i: number, c: number, val: string) => setRows((rs) => rs.map((r, k) => (k === i ? r.map((x, j) => (j === c ? val : x)) : r)))
  const exportRows = () => [header, ...view.map((v) => v.r)]

  if (!header.length) return (
    <>
      <FileDrop accept=".csv,.tsv,.txt,text/csv" onFiles={async ([f]) => load(await f.text(), f.name)} />
      <textarea placeholder="…or paste CSV here" value={paste} onChange={(e) => setPaste(e.target.value)} style={{ minHeight: 120 }} />
      <button className="btn" disabled={!paste.trim()} onClick={() => load(paste)}>Load pasted data</button>
      <ErrorNote error={error} />
    </>
  )

  const shown = view.slice(page * PAGE, (page + 1) * PAGE)
  const pages = Math.ceil(view.length / PAGE)
  return (
    <>
      <div className="row spread">
        <input type="search" placeholder="Search all cells…" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0) }} />
        <span className="muted">{view.length} of {rows.length} rows · {header.length} columns</span>
      </div>
      <ErrorNote error={error} />
      <div className="table-wrap">
        <table>
          <thead><tr><th style={{ cursor: 'default' }}>#</th>{header.map((h, c) => (
            <th key={c} onClick={() => setSort((s) => (s?.col === c ? (s.dir === 1 ? { col: c, dir: -1 } : null) : { col: c, dir: 1 }))}>
              {h} {sort?.col === c ? (sort.dir === 1 ? '▲' : '▼') : ''}
            </th>
          ))}</tr></thead>
          <tbody>
            {shown.map(({ r, i }) => (
              <tr key={i}><td className="muted">{i + 1}</td>
                {r.map((cell, c) => <td key={c} contentEditable suppressContentEditableWarning onBlur={(e) => { const v = e.currentTarget.textContent ?? ''; if (v !== cell) edit(i, c, v) }}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="row">
          <button className="btn small" disabled={page === 0} onClick={() => setPage(page - 1)}>← Prev</button>
          <span className="muted">Page {page + 1} of {pages}</span>
          <button className="btn small" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}
      <div className="row">
        <button className="btn primary" onClick={() => download(Papa.unparse(exportRows()), `${name}.csv`, 'text/csv')}>Export CSV</button>
        <button className="btn" onClick={() => download(JSON.stringify(view.map((v) => Object.fromEntries(header.map((h, c) => [h, v.r[c]]))), null, 2), `${name}.json`, 'application/json')}>Export JSON</button>
        <button className="btn" onClick={() => download(Papa.unparse(exportRows(), { delimiter: '\t' }), `${name}.tsv`, 'text/tab-separated-values')}>Export TSV</button>
        <button className="btn" onClick={() => setRows((r) => [...r, header.map(() => '')])}>Add row</button>
        <button className="btn" onClick={() => { setHeader([]); setRows([]); setPaste('') }}>Close file</button>
      </div>
      {(query || sort) && <p className="muted" style={{ margin: 0 }}>Exports include only the rows shown, in the current order.</p>}
    </>
  )
}
