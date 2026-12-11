import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { CATEGORIES, TOOLS, categoryById, searchTools, toolById, toolsIn, type CategoryId, type Tool } from '../registry'
import { href, navigate } from '../lib/router'
import { setPending } from '../lib/pending'
import { useList } from '../lib/store'
import { formatBytes } from '../lib/files'
import { ToolGrid } from './ToolTile'

const VERBS = ['convert', 'compress', 'merge', 'edit', 'split', 'format']

function suggestFor(file: File): string[] {
  const n = file.name.toLowerCase()
  const t = file.type
  if (t === 'application/pdf' || n.endsWith('.pdf')) return ['compress-pdf', 'merge-pdf', 'split-pdf', 'pdf-to-images', 'pdf-to-text']
  if (n.endsWith('.heic') || n.endsWith('.heif')) return ['heic-to-jpg']
  if (t === 'image/svg+xml' || n.endsWith('.svg')) return ['svg-to-png', 'image-to-ico', 'image-converter']
  if (t.startsWith('image/')) return ['photo-editor', 'image-compressor', 'image-converter', 'images-to-pdf', 'image-to-ico']
  if (t.startsWith('video/')) return ['video-converter', 'video-to-audio', 'video-to-gif']
  if (t.startsWith('audio/')) return ['audio-converter']
  if (n.endsWith('.csv') || n.endsWith('.tsv')) return ['csv-studio', 'csv-to-json', 'csv-to-excel']
  if (n.endsWith('.xlsx')) return ['excel-to-csv', 'excel-to-json']
  if (n.endsWith('.json')) return ['json-formatter', 'json-to-csv', 'json-to-yaml', 'json-to-xml', 'json-to-excel']
  if (n.endsWith('.yaml') || n.endsWith('.yml')) return ['yaml-to-json']
  if (n.endsWith('.xml')) return ['xml-to-json']
  if (n.endsWith('.docx')) return ['word-to-html']
  if (n.endsWith('.md') || n.endsWith('.markdown')) return ['markdown-to-html', 'text-to-pdf']
  if (n.endsWith('.html') || n.endsWith('.htm')) return ['html-to-markdown']
  if (n.endsWith('.zip')) return ['zip-creator']
  if (t.startsWith('text/') || n.endsWith('.txt')) return ['text-to-pdf', 'word-counter', 'case-converter']
  return ['zip-creator', 'hash-generator', 'base64']
}

function RotatingWord() {
  const [i, setI] = useState(0)
  useEffect(() => { const id = setInterval(() => setI((n) => (n + 1) % VERBS.length), 2200); return () => clearInterval(id) }, [])
  return <span className="rotator"><span key={i} className="rotator-word">{VERBS[i]}</span></span>
}

function HeroSearch() {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const results = useMemo(() => (q.trim() ? searchTools(q).slice(0, 6) : []), [q])
  useEffect(() => setI(0), [q])
  return (
    <div className="hero-search">
      <span className="hero-search-icon">⌕</span>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search tools, e.g. “pdf to jpg”"
        aria-label="Search tools"
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(n + 1, results.length - 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(n - 1, 0)) }
          else if (e.key === 'Enter' && results[i]) navigate(`tool/${results[i].id}`)
          else if (e.key === 'Escape') setQ('')
        }}
      />
      {q.trim() && (
        <ul className="hero-results">
          {results.map((r, n) => {
            const c = categoryById(r.category)!
            return (
              <li key={r.id} className={n === i ? 'active' : ''} onMouseEnter={() => setI(n)} onMouseDown={() => navigate(`tool/${r.id}`)}>
                <span className="glyph sm" style={{ background: c.color, color: c.accent }}>{r.glyph}</span>
                <span><strong>{r.name}</strong> <span className="muted">· {r.description}</span></span>
              </li>
            )
          })}
          {!results.length && <li className="muted">Nothing matches “{q}” yet.</li>}
        </ul>
      )}
    </div>
  )
}

function FileFinder() {
  const [file, setFile] = useState<File[] | null>(null)
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const tools = file ? suggestFor(file[0]).map(toolById).filter((x): x is Tool => !!x) : []
  const open = (id: string) => { if (file) setPending(file); navigate(`tool/${id}`) }

  return (
    <section
      className={'finder' + (over ? ' over' : '') + (file ? ' has-file' : '')}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files.length) setFile(Array.from(e.dataTransfer.files)) }}
    >
      <input ref={input} type="file" hidden multiple onChange={(e) => { if (e.target.files?.length) setFile(Array.from(e.target.files)); e.target.value = '' }} />
      {!file ? (
        <div className="finder-empty" onClick={() => input.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}>
          <div className="finder-stack" aria-hidden>
            <span style={{ '--r': '-12deg', '--c': '#ff6b6b' } as CSSProperties}>PDF</span>
            <span style={{ '--r': '4deg', '--c': '#3da5ff' } as CSSProperties}>JPG</span>
            <span style={{ '--r': '16deg', '--c': '#22c3a6' } as CSSProperties}>MP4</span>
          </div>
          <div>
            <h3>Not sure which tool? Drop any file here.</h3>
            <p className="muted">We'll show you everything you can do with it. The file stays on your device.</p>
          </div>
          <span className="btn primary">Choose a file</span>
        </div>
      ) : (
        <div className="finder-result">
          <div className="row spread">
            <div><span className="muted">You dropped</span> <b>{file[0].name}</b>{file.length > 1 && <span className="muted"> + {file.length - 1} more</span>} <span className="muted">· {formatBytes(file[0].size)}</span></div>
            <button className="btn small" onClick={() => setFile(null)}>Try another</button>
          </div>
          <p className="finder-q">What do you want to do?</p>
          <div className="finder-options">
            {tools.map((t, n) => {
              const c = categoryById(t.category)!
              return (
                <button key={t.id} className="finder-option" style={{ '--soft': c.color, '--accent': c.accent, animationDelay: `${n * 60}ms` } as CSSProperties} onClick={() => open(t.id)}>
                  <span className="glyph">{t.glyph}</span>
                  <span><strong>{t.name}</strong><span className="muted">{t.description}</span></span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}

function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let raf = 0
    const start = performance.now()
    const tick = (t: number) => { const k = Math.min(1, (t - start) / 900); setN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{n}</>
}

export function Home() {
  const [cat, setCat] = useState<CategoryId | 'popular' | 'all'>('popular')
  const favs = useList('beans.favorites').map(toolById).filter((x): x is Tool => !!x)
  const recent = useList('beans.recent').map(toolById).filter((x): x is Tool => !!x).slice(0, 4)
  const shown = cat === 'popular' ? TOOLS.filter((t) => t.featured) : cat === 'all' ? TOOLS : toolsIn(cat)
  const cats = CATEGORIES.filter((c) => toolsIn(c.id).length)

  return (
    <div className="home">
      <section className="hero">
        <div className="blobs" aria-hidden><i className="b1" /><i className="b2" /><i className="b3" /></div>
        <div className="floaties" aria-hidden>
          {['PDF', 'PNG', 'CSV', 'MP3', 'ZIP', 'JSON'].map((x, i) => <span key={x} className={`floaty f${i}`}>{x}</span>)}
        </div>
        <div className="hero-inner">
          <span className="badge">🔒 100% private · nothing gets uploaded</span>
          <h1>The easiest way to <RotatingWord /><br />your files.</h1>
          <p className="hero-sub">{TOOLS.length} free tools for PDFs, images, data, audio and video. They run right in your browser, so your files never leave your device.</p>
          <HeroSearch />
          <div className="hero-quick">
            <span className="muted">Popular:</span>
            {['merge-pdf', 'image-compressor', 'heic-to-jpg', 'video-to-audio', 'csv-to-excel'].map((id) => { const t = toolById(id)!; return <a key={id} href={href(`tool/${id}`)}>{t.name}</a> })}
          </div>
        </div>
      </section>

      <div className="page">
        <FileFinder />

        {(favs.length > 0 || recent.length > 0) && (
          <section className="section">
            <div className="section-head"><h2>Pick up where you left off</h2></div>
            <ToolGrid tools={[...favs, ...recent.filter((r) => !favs.includes(r))].slice(0, 8)} />
          </section>
        )}

        <section className="section">
          <div className="section-head"><h2>Explore the tools</h2><span className="muted">{shown.length} tools</span></div>
          <div className="chips">
            <button className={'chip' + (cat === 'popular' ? ' on' : '')} onClick={() => setCat('popular')}>★ Popular</button>
            {cats.map((c) => (
              <button key={c.id} className={'chip' + (cat === c.id ? ' on' : '')} style={{ '--accent': c.accent, '--soft': c.color } as CSSProperties} onClick={() => setCat(c.id)}>
                <span className="dot" style={{ background: c.accent }} />{c.name}
              </button>
            ))}
            <button className={'chip' + (cat === 'all' ? ' on' : '')} onClick={() => setCat('all')}>All</button>
          </div>
          <div key={cat}><ToolGrid tools={shown} /></div>
        </section>

        <section className="stats-band">
          <div><b><CountUp to={TOOLS.length} /></b><span>free tools</span></div>
          <div><b><CountUp to={0} /></b><span>files uploaded, ever</span></div>
          <div><b><CountUp to={30} />+</b><span>file formats</span></div>
          <div><b>∞</b><span>uses, no sign-up</span></div>
        </section>

        <section className="how">
          <h2>How it works</h2>
          <div className="how-grid">
            <div className="how-card"><span className="how-num">1</span><h3>Pick a tool</h3><p className="muted">Search, browse, or just drop a file and we'll suggest one.</p></div>
            <div className="how-card"><span className="how-num">2</span><h3>Add your file</h3><p className="muted">It's read by your browser. Nothing is sent over the internet.</p></div>
            <div className="how-card"><span className="how-num">3</span><h3>Download the result</h3><p className="muted">Done in seconds. Works offline too, once the page has loaded.</p></div>
          </div>
        </section>

        <section className="section">
          <div className="section-head"><h2>Browse by category</h2></div>
          <div className="cat-grid">
            {cats.map((c, i) => (
              <a key={c.id} href={href(`category/${c.id}`)} className="cat-card" style={{ '--soft': c.color, '--accent': c.accent, animationDelay: `${i * 40}ms` } as CSSProperties}>
                <span className="glyph">{c.glyph}</span>
                <strong>{c.name}</strong>
                <span className="muted">{c.blurb}</span>
                <span className="cat-count">{toolsIn(c.id).length} {toolsIn(c.id).length === 1 ? 'tool' : 'tools'} →</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
