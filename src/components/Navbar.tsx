import { useState } from 'react'
import { CATEGORIES, toolsIn } from '../registry'
import { href } from '../lib/router'
import { toggleTheme, useTheme } from '../lib/theme'

export function Logo() {
  return (
    <a className="logo" href={href('')}>
      <svg viewBox="0 0 40 40" aria-hidden>
        <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff7a59" /><stop offset="1" stopColor="#6c4cf5" /></linearGradient></defs>
        <ellipse cx="20" cy="20" rx="12" ry="17" transform="rotate(-28 20 20)" fill="url(#lg)" />
        <path d="M14 31c5-5 8-15 13-22" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" opacity=".9" />
      </svg>
      <span>beans</span>
    </a>
  )
}

export function Navbar({ route, onSearch }: { route: string; onSearch: () => void }) {
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const link = (path: string, label: string) => (
    <a href={href(path)} className={route === path ? 'active' : ''} onClick={close}>{label}</a>
  )
  return (
    <header className="nav">
      <div className="nav-inner">
        <Logo />
        <nav className={'nav-links' + (open ? ' open' : '')}>
          {link('', 'Home')}
          <span className="desktop-only">{link('category/convert', 'Converters')}</span>
          <div className="nav-drop">
            <button className="nav-drop-btn">Tools ▾</button>
            <div className="nav-menu">
              {CATEGORIES.filter((c) => toolsIn(c.id).length).map((c) => (
                <a key={c.id} href={href(`category/${c.id}`)} onClick={close}>
                  <span className="dot" style={{ background: c.accent }} />{c.name}<span className="count">{toolsIn(c.id).length}</span>
                </a>
              ))}
            </div>
          </div>
          {link('favorites', 'Favorites')}
          {link('about', 'About')}
        </nav>
        <div className="nav-actions">
          <button className="search-pill" onClick={onSearch}><span>⌕</span><span className="label">Search tools</span><kbd>Ctrl K</kbd></button>
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle dark mode">{theme === 'dark' ? '☀' : '☾'}</button>
          <button className="icon-btn menu-btn" onClick={() => setOpen((o) => !o)} aria-label="Menu">{open ? '✕' : '☰'}</button>
        </div>
      </div>
    </header>
  )
}
