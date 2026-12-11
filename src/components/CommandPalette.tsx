import { useEffect, useMemo, useRef, useState } from 'react'
import { categoryById, searchTools } from '../registry'
import { navigate } from '../lib/router'

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const results = useMemo(() => searchTools(q).slice(0, 30), [q])

  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => input.current?.focus(), 0) } }, [open])
  useEffect(() => setI(0), [q])
  if (!open) return null

  const go = (id: string) => { navigate(`tool/${id}`); onClose() }
  return (
    <div className="overlay" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search tools">
        <input
          ref={input}
          value={q}
          placeholder="Search tools…"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose()
            else if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(n + 1, results.length - 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(n - 1, 0)) }
            else if (e.key === 'Enter' && results[i]) go(results[i].id)
          }}
        />
        <ul>
          {results.map((r, n) => (
            <li key={r.id} className={n === i ? 'active' : ''} onMouseEnter={() => setI(n)} onClick={() => go(r.id)}>
              <span className="glyph sm" style={{ background: categoryById(r.category)!.color, color: categoryById(r.category)!.accent }}>{r.glyph}</span>
              <span><strong>{r.name}</strong><span className="muted"> · {categoryById(r.category)!.name}</span></span>
            </li>
          ))}
          {!results.length && <li className="muted">No tools match “{q}”.</li>}
        </ul>
      </div>
    </div>
  )
}
