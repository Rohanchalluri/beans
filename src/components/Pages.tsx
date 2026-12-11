import { Suspense, useEffect, type CSSProperties } from 'react'
import { TOOLS, categoryById, toolById, toolsIn, type CategoryId } from '../registry'
import { href } from '../lib/router'
import { clearRecent, pushRecent, toggleFavorite, useList } from '../lib/store'
import { ToolGrid } from './ToolTile'

function Banner({ soft, accent, glyph, title, sub, crumb, children }: { soft: string; accent: string; glyph: string; title: string; sub?: string; crumb?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="banner" style={{ '--soft': soft, '--accent': accent } as CSSProperties}>
      <div className="banner-inner">
        {crumb && <div className="crumbs">{crumb}</div>}
        <div className="banner-row">
          <span className="glyph lg">{glyph}</span>
          <div className="banner-text"><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
          {children}
        </div>
      </div>
    </section>
  )
}

export function CategoryPage({ id }: { id: string }) {
  const cat = categoryById(id)
  if (!cat) return <NotFound />
  const tools = toolsIn(cat.id as CategoryId)
  return (
    <>
      <Banner soft={cat.color} accent={cat.accent} glyph={cat.glyph} title={cat.name} sub={`${cat.blurb} · ${tools.length} ${tools.length === 1 ? 'tool' : 'tools'}`} crumb={<a href={href('')}>Home</a>} />
      <div className="page"><ToolGrid tools={tools} /></div>
    </>
  )
}

export function ToolPage({ id }: { id: string }) {
  const tool = toolById(id)
  const favs = useList('beans.favorites')
  useEffect(() => { if (tool) { pushRecent(tool.id); document.title = `${tool.name} · beans` } return () => { document.title = 'beans' } }, [tool])
  if (!tool) return <NotFound />
  const cat = categoryById(tool.category)!
  const fav = favs.includes(tool.id)
  const related = toolsIn(tool.category).filter((t) => t.id !== tool.id).slice(0, 4)
  return (
    <>
      <Banner soft={cat.color} accent={cat.accent} glyph={tool.glyph} title={tool.name} sub={tool.description}
        crumb={<><a href={href('')}>Home</a> / <a href={href(`category/${cat.id}`)}>{cat.name}</a></>}>
        <button className={'fav-btn' + (fav ? ' on' : '')} onClick={() => toggleFavorite(tool.id)}>{fav ? '♥ Saved' : '♡ Save'}</button>
      </Banner>
      <div className="page tool-page" style={{ '--accent': cat.accent, '--soft': cat.color } as CSSProperties}>
        <div className="tool-body">
          <Suspense fallback={<div className="loading"><span /><span /><span /></div>}><tool.Component /></Suspense>
        </div>
        <p className="privacy-note">🔒 Runs on your device. Your files are never uploaded.</p>
        {related.length > 0 && (
          <section className="section">
            <div className="section-head"><h2>More {cat.name.toLowerCase()} tools</h2><a href={href(`category/${cat.id}`)}>See all →</a></div>
            <ToolGrid tools={related} />
          </section>
        )}
      </div>
    </>
  )
}

export function Favorites() {
  const favs = useList('beans.favorites').map(toolById).filter((x) => x !== undefined)
  const recent = useList('beans.recent').map(toolById).filter((x) => x !== undefined)
  return (
    <>
      <Banner soft="#ffe0ec" accent="#e0477a" glyph="♥" title="Your tools" sub="Saved tools and recent history live only in this browser." />
      <div className="page">
        <section className="section">
          <div className="section-head"><h2>Saved</h2></div>
          {favs.length ? <ToolGrid tools={favs} /> : <div className="empty">Tap the ♡ on any tool to save it here.</div>}
        </section>
        <section className="section">
          <div className="section-head"><h2>Recently used</h2>{recent.length > 0 && <button className="btn small" onClick={clearRecent}>Clear</button>}</div>
          {recent.length ? <ToolGrid tools={recent} /> : <div className="empty">Tools you open will show up here.</div>}
        </section>
      </div>
    </>
  )
}

export function About() {
  return (
    <>
      <Banner soft="#e6dcff" accent="#6c4cf5" glyph="?" title="About beans" sub="Everyday file tools that respect your privacy." />
      <div className="page prose">
        <p>beans is a toolbox for the small jobs that come up every day: merging PDFs, shrinking photos, converting a spreadsheet, pulling the audio out of a video. Every tool runs entirely inside your browser.</p>
        <h2>Privacy</h2>
        <ul>
          <li>Files you open are processed on your device. They are never sent to a server.</li>
          <li>No accounts, no analytics, no tracking.</li>
          <li>Saved tools and history are kept in this browser's local storage only.</li>
          <li>Once loaded, beans keeps working offline. You can install it as an app from your browser menu.</li>
        </ul>
        <h2>What's inside</h2>
        <p>{TOOLS.length} tools across PDFs, images, data, documents, audio and video.</p>
      </div>
    </>
  )
}

export function NotFound() {
  return <div className="page empty-page"><h1>Page not found</h1><p><a className="btn primary" href={href('')}>Back to home</a></p></div>
}
