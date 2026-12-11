import { useEffect, useState } from 'react'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { Toaster } from './components/Toaster'
import { CommandPalette } from './components/CommandPalette'
import { Home } from './components/Home'
import { About, CategoryPage, Favorites, NotFound, ToolPage } from './components/Pages'
import { useRoute } from './lib/router'

export default function App() {
  const route = useRoute()
  const [search, setSearch] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch((s) => !s) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => { window.scrollTo(0, 0); setSearch(false) }, [route])

  const [kind, arg] = route.split('/')
  let page
  if (!kind) page = <Home />
  else if (kind === 'tool') page = <ToolPage key={arg} id={arg} />
  else if (kind === 'category') page = <CategoryPage key={arg} id={arg} />
  else if (kind === 'favorites' || kind === 'recent') page = <Favorites />
  else if (kind === 'about') page = <About />
  else page = <NotFound />

  return (
    <>
      <Navbar route={route} onSearch={() => setSearch(true)} />
      <main key={route} className="fade-in">{page}</main>
      <Footer />
      <CommandPalette open={search} onClose={() => setSearch(false)} />
      <Toaster />
    </>
  )
}
