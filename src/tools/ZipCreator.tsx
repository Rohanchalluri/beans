import { useState } from 'react'
import JSZip from 'jszip'
import { ErrorNote, Field, FileDrop } from '../components/ui'
import { download, formatBytes } from '../lib/files'

interface Entry { name: string; size: number; file: JSZip.JSZipObject }

export default function ZipCreator() {
  const [tab, setTab] = useState<'create' | 'extract'>('create')
  const [files, setFiles] = useState<File[]>([])
  const [zipName, setZipName] = useState('archive')
  const [level, setLevel] = useState(6)
  const [busy, setBusy] = useState(false)
  const [entries, setEntries] = useState<Entry[]>([])
  const [error, setError] = useState<string | null>(null)

  const create = async () => {
    setBusy(true)
    const zip = new JSZip()
    files.forEach((f) => zip.file(f.webkitRelativePath || f.name, f))
    const blob = await zip.generateAsync({ type: 'blob', compression: level ? 'DEFLATE' : 'STORE', compressionOptions: { level: level || 1 } })
    download(blob, `${zipName || 'archive'}.zip`)
    setBusy(false)
  }

  const open = async (f: File) => {
    setError(null); setEntries([])
    try {
      const zip = await JSZip.loadAsync(f)
      const list: Entry[] = []
      zip.forEach((path, file) => {
        if (!file.dir) list.push({ name: path, size: (file as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0, file })
      })
      setEntries(list)
    } catch { setError("That doesn't look like a valid ZIP file.") }
  }

  return (
    <>
      <div className="row">
        <button className={'btn' + (tab === 'create' ? ' primary' : '')} onClick={() => setTab('create')}>Create ZIP</button>
        <button className={'btn' + (tab === 'extract' ? ' primary' : '')} onClick={() => setTab('extract')}>Open / extract ZIP</button>
      </div>
      {tab === 'create' ? (
        <>
          <FileDrop multiple onFiles={(f) => setFiles((c) => [...c, ...f])} />
          {files.length > 0 && (
            <ul className="file-list">
              {files.map((f, i) => (
                <li key={i}><span className="name">{f.name}</span><span className="muted">{formatBytes(f.size)}</span>
                  <button className="btn small" aria-label="Remove" onClick={() => setFiles((c) => c.filter((_, k) => k !== i))}>✕</button></li>
              ))}
            </ul>
          )}
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <Field label="ZIP name"><input type="text" value={zipName} onChange={(e) => setZipName(e.target.value)} /></Field>
            <Field label="Compression"><select value={level} onChange={(e) => setLevel(+e.target.value)}>
              <option value={0}>None (fastest)</option><option value={3}>Fast</option><option value={6}>Normal</option><option value={9}>Maximum</option>
            </select></Field>
            <button className="btn primary" disabled={!files.length || busy} onClick={create}>{busy ? 'Zipping…' : `Create ZIP (${files.length} files)`}</button>
          </div>
        </>
      ) : (
        <>
          <FileDrop accept=".zip,application/zip" label="Drop a ZIP file here or click to choose" onFiles={([f]) => open(f)} />
          <ErrorNote error={error} />
          {entries.length > 0 && (
            <>
              <ul className="file-list">
                {entries.map((e) => (
                  <li key={e.name}><span className="name">{e.name}</span>{e.size > 0 && <span className="muted">{formatBytes(e.size)}</span>}
                    <button className="btn small" onClick={async () => download(await e.file.async('blob'), e.name.split('/').pop()!)}>Download</button></li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </>
  )
}
