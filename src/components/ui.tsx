import { useEffect, useRef, useState, type ReactNode } from 'react'
import { copyText } from '../lib/files'
import { takePending } from '../lib/pending'

export function FileDrop({ accept, multiple, onFiles, label, hint }: {
  accept?: string; multiple?: boolean; onFiles: (files: File[]) => void; label?: string; hint?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const take = (list: FileList | null) => { if (list && list.length) onFiles(Array.from(list)) }
  useEffect(() => {
    const f = takePending(accept)
    if (f) onFiles(multiple ? f : f.slice(0, 1))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div
      className={'drop' + (over ? ' over' : '')}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files) }}
      onClick={() => input.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') input.current?.click() }}
    >
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { take(e.target.files); e.target.value = '' }} />
      <span className="drop-icon" aria-hidden>⬆</span>
      <strong>{label ?? (multiple ? 'Drop files here or click to choose' : 'Drop a file here or click to choose')}</strong>
      <span className="muted">{hint ?? 'Files are processed on this device and never uploaded.'}</span>
    </div>
  )
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button className="btn" disabled={!text} onClick={async () => { if (await copyText(text)) { setDone(true); setTimeout(() => setDone(false), 1200) } }}>
      {done ? 'Copied' : label}
    </button>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>
}

export function ErrorNote({ error }: { error: string | null }) {
  return error ? <p className="error" role="alert">{error}</p> : null
}
