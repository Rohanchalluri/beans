import { useEffect, useState } from 'react'
import { Sidebar } from './components/Sidebar'
import { CommandPalette } from './components/CommandPalette'
import { About, CategoryPage, Favorites, Home, NotFound, Recent, ToolPage } from './components/Pages'
import { useRoute } from './lib/router'

export default function App() {
  const route = useRoute()
  const [search, setSearch] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch((s) => !s) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => { window.scrollTo(0, 0); setMenu(false); setSearch(false) }, [route])

  const [kind, arg] = route.split('/')
  let page
  if (!kind) page = <Home onSearch={() => setSearch(true)} />
  else if (kind === 'tool') page = <ToolPage key={arg} id={arg} />
  else if (kind === 'category') page = <CategoryPage id={arg} />
  else if (kind === 'favorites') page = <Favorites />
  else if (kind === 'recent') page = <Recent />
  else if (kind === 'about') page = <About />
  else page = <NotFound />

  return (
    <div className="layout">
      <header className="topbar">
        <button className="btn icon" aria-label="Menu" onClick={() => setMenu((m) => !m)}>☰</button>
        <a href="#/" className="brand"><img src="./favicon.svg" alt="" /> Beans</a>
        <button className="btn icon" aria-label="Search" onClick={() => setSearch(true)}>⌕</button>
      </header>
      <Sidebar route={route} onSearch={() => setSearch(true)} open={menu} onNavigate={() => setMenu(false)} />
      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
      <main>{page}</main>
      <CommandPalette open={search} onClose={() => setSearch(false)} />
    </div>
  )
}
