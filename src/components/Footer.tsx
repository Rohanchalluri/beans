import { CATEGORIES, toolsIn } from '../registry'
import { href } from '../lib/router'
import { Logo } from './Navbar'

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <Logo />
          <p className="muted">Private, in-browser tools for everyday files. No uploads, no sign-up.</p>
        </div>
        <div>
          <h4>Tools</h4>
          {CATEGORIES.filter((c) => toolsIn(c.id).length).slice(0, 6).map((c) => <a key={c.id} href={href(`category/${c.id}`)}>{c.name}</a>)}
        </div>
        <div>
          <h4>More</h4>
          <a href={href('favorites')}>Saved tools</a>
          <a href={href('about')}>About & privacy</a>
        </div>
      </div>
    </footer>
  )
}
