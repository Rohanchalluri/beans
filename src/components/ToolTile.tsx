import type { CSSProperties } from 'react'
import { categoryById, type Tool } from '../registry'
import { href } from '../lib/router'
import { toggleFavorite, useList } from '../lib/store'

export function ToolTile({ tool, index = 0 }: { tool: Tool; index?: number }) {
  const favs = useList('beans.favorites')
  const fav = favs.includes(tool.id)
  const cat = categoryById(tool.category)!
  const style = { '--soft': cat.color, '--accent': cat.accent, animationDelay: `${Math.min(index, 20) * 25}ms` } as CSSProperties
  return (
    <div className="tile" style={style}>
      <a href={href(`tool/${tool.id}`)} className="tile-link">
        <span className="glyph">{tool.glyph}</span>
        <span className="tile-text">
          <strong>{tool.name}</strong>
          <span className="muted">{tool.description}</span>
        </span>
        <span className="tile-arrow" aria-hidden>→</span>
      </a>
      <button className={'heart' + (fav ? ' on' : '')} aria-label={fav ? 'Remove from favorites' : 'Add to favorites'} onClick={() => toggleFavorite(tool.id)}>
        {fav ? '♥' : '♡'}
      </button>
    </div>
  )
}

export function ToolGrid({ tools }: { tools: Tool[] }) {
  return <div className="grid">{tools.map((x, i) => <ToolTile key={x.id} tool={x} index={i} />)}</div>
}
