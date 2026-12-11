import { Suspense, useEffect } from 'react'
import { CATEGORIES, TOOLS, categoryById, toolById, toolsIn, type CategoryId } from '../registry'
import { href } from '../lib/router'
import { clearRecent, pushRecent, toggleFavorite, useList } from '../lib/store'
import { ToolGrid } from './ToolTile'

export function Home({ onSearch }: { onSearch: () => void }) {
  const favs = useList('beans.favorites').map(toolById).filter((x) => x !== undefined)
  const recent = useList('beans.recent').map(toolById).filter((x) => x !== undefined).slice(0, 6)
  return (
    <div className="page">
      <section className="hero">
        <h1>Your everyday tools, kept on your device.</h1>
        <p className="muted">Beans converts, compresses and edits files right in your browser. Nothing is uploaded, so it is safe for private documents.</p>
        <button className="btn primary" onClick={onSearch}>Find a tool <kbd>Ctrl K</kbd></button>
      </section>
      <Section title="Most used"><ToolGrid tools={TOOLS.filter((x) => x.featured)} compact /></Section>
      <Section title="File converters" more={<a href={href('category/convert')}>All →</a>}><ToolGrid tools={toolsIn('convert')} compact /></Section>
      {favs.length > 0 && <Section title="Your favorites"><ToolGrid tools={favs} compact /></Section>}
      {recent.length > 0 && <Section title="Recently used" more={<a href={href('recent')}>All →</a>}><ToolGrid tools={recent} compact /></Section>}
      <Section title="Browse by category">
        <div className="grid compact">
          {CATEGORIES.filter((c) => toolsIn(c.id).length).map((c) => (
            <a key={c.id} className="tile tile-link" href={href(`category/${c.id}`)}>
              <span className="glyph" style={{ background: c.color }}>{c.glyph}</span>
              <span className="tile-text"><strong>{c.name}</strong><span className="muted">{toolsIn(c.id).length} {toolsIn(c.id).length === 1 ? "tool" : "tools"}</span></span>
            </a>
          ))}
        </div>
      </Section>
    </div>
  )
}

function Section({ title, more, children }: { title: string; more?: React.ReactNode; children: React.ReactNode }) {
  return <section className="section"><div className="section-head"><h2>{title}</h2>{more}</div>{children}</section>
}

export function CategoryPage({ id }: { id: string }) {
  const cat = categoryById(id)
  if (!cat) return <NotFound />
  return (
    <div className="page">
      <h1>{cat.name}</h1>
      <ToolGrid tools={toolsIn(cat.id as CategoryId)} />
    </div>
  )
}

export function ToolPage({ id }: { id: string }) {
  const tool = toolById(id)
  const favs = useList('beans.favorites')
  useEffect(() => { if (tool) { pushRecent(tool.id); document.title = `${tool.name} · Beans` } return () => { document.title = 'Beans' } }, [tool])
  if (!tool) return <NotFound />
  const cat = categoryById(tool.category)!
  const fav = favs.includes(tool.id)
  return (
    <div className="page tool-page">
      <div className="crumbs"><a href={href(`category/${cat.id}`)}>{cat.name}</a></div>
      <div className="tool-head">
        <span className="glyph lg" style={{ background: cat.color }}>{tool.glyph}</span>
        <div>
          <h1>{tool.name}</h1>
          <p className="muted">{tool.description}</p>
        </div>
        <button className={'btn star-btn' + (fav ? ' on' : '')} onClick={() => toggleFavorite(tool.id)}>{fav ? '★ Favorite' : '☆ Favorite'}</button>
      </div>
      <div className="tool-body">
        <Suspense fallback={<p className="muted">Loading…</p>}><tool.Component /></Suspense>
      </div>
      <p className="privacy-note">🔒 Runs on this device. Your files are never uploaded.</p>
    </div>
  )
}

export function Favorites() {
  const favs = useList('beans.favorites').map(toolById).filter((x) => x !== undefined)
  return (
    <div className="page">
      <h1>Favorites</h1>
      {favs.length ? <ToolGrid tools={favs} /> : <p className="muted">Tap the star on any tool to keep it here. Favorites are stored only in this browser.</p>}
    </div>
  )
}

export function Recent() {
  const recent = useList('beans.recent').map(toolById).filter((x) => x !== undefined)
  return (
    <div className="page">
      <div className="section-head"><h1>Recent</h1>{recent.length > 0 && <button className="btn" onClick={clearRecent}>Clear</button>}</div>
      {recent.length ? <ToolGrid tools={recent} /> : <p className="muted">Tools you open show up here. Only the tool names are kept, in this browser.</p>}
    </div>
  )
}

export function About() {
  return (
    <div className="page prose">
      <h1>About Beans</h1>
      <p>Beans is a personal toolbox for everyday file, text and developer jobs. Every tool runs entirely inside your browser using built-in web APIs and open-source libraries.</p>
      <h2>Privacy</h2>
      <ul>
        <li>Files you open are read and processed on your device. They are never sent to a server.</li>
        <li>There are no accounts, no analytics and no tracking.</li>
        <li>Favorites and recent tools are saved in this browser's local storage only.</li>
        <li>Once loaded, Beans keeps working offline. You can also install it as an app from your browser menu.</li>
      </ul>
      <h2>Tools</h2>
      <p>Beans currently has {TOOLS.length} tools, with more being added.</p>
    </div>
  )
}

export function NotFound() {
  return <div className="page"><h1>Not found</h1><p><a href={href('')}>Back to home</a></p></div>
}
