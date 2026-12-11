import { CATEGORIES, toolsIn } from '../registry'
import { href } from '../lib/router'

export function Sidebar({ route, onSearch, open, onNavigate }: { route: string; onSearch: () => void; open: boolean; onNavigate: () => void }) {
  const link = (path: string, label: string, extra?: React.ReactNode) => (
    <a href={href(path)} className={'nav' + (route === path ? ' active' : '')} onClick={onNavigate}>
      <span>{label}</span>{extra}
    </a>
  )
  return (
    <aside className={'sidebar' + (open ? ' open' : '')}>
      <a className="brand" href={href('')} onClick={onNavigate}><img src="./favicon.svg" alt="" /> Beans</a>
      <button className="search-btn" onClick={onSearch}><span>Search tools</span><kbd>Ctrl K</kbd></button>
      <nav>
        {link('', 'Home')}
        {link('favorites', 'Favorites')}
        {link('recent', 'Recent')}
        {link('about', 'About')}
        <div className="nav-head">Tools</div>
        {CATEGORIES.map((c) => {
          const n = toolsIn(c.id).length
          if (!n) return null
          return link(`category/${c.id}`, c.name, <span className="count">{n}</span>)
        })}
      </nav>
      <p className="side-foot muted">Everything runs in your browser. No uploads, no accounts.</p>
    </aside>
  )
}
