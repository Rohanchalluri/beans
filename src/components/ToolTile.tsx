import { categoryById, type Tool } from '../registry'
import { href } from '../lib/router'
import { toggleFavorite, useList } from '../lib/store'

export function ToolTile({ tool, compact }: { tool: Tool; compact?: boolean }) {
  const favs = useList('beans.favorites')
  const fav = favs.includes(tool.id)
  const cat = categoryById(tool.category)!
  return (
    <div className={'tile' + (compact ? ' compact' : '')}>
      <a href={href(`tool/${tool.id}`)} className="tile-link">
        <span className="glyph" style={{ background: cat.color }}>{tool.glyph}</span>
        <span className="tile-text">
          <strong>{tool.name}</strong>
          {!compact && <span className="muted">{tool.description}</span>}
        </span>
      </a>
      <button className={'star' + (fav ? ' on' : '')} aria-label={fav ? 'Remove from favorites' : 'Add to favorites'} onClick={() => toggleFavorite(tool.id)}>
        {fav ? '★' : '☆'}
      </button>
    </div>
  )
}

export function ToolGrid({ tools, compact }: { tools: Tool[]; compact?: boolean }) {
  return <div className={compact ? 'grid compact' : 'grid'}>{tools.map((x) => <ToolTile key={x.id} tool={x} compact={compact} />)}</div>
}
