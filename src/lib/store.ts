import { useSyncExternalStore } from 'react'

type Key = 'beans.favorites' | 'beans.recent'
const listeners = new Set<() => void>()
const cache = new Map<Key, string[]>()

function read(key: Key): string[] {
  if (!cache.has(key)) {
    try { cache.set(key, JSON.parse(localStorage.getItem(key) ?? '[]')) } catch { cache.set(key, []) }
  }
  return cache.get(key)!
}
function write(key: Key, value: string[]) {
  cache.set(key, value)
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full or blocked */ }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }

export const useList = (key: Key) => useSyncExternalStore(subscribe, () => read(key))

export function toggleFavorite(id: string) {
  const f = read('beans.favorites')
  write('beans.favorites', f.includes(id) ? f.filter((x) => x !== id) : [...f, id])
}
export function pushRecent(id: string) {
  write('beans.recent', [id, ...read('beans.recent').filter((x) => x !== id)].slice(0, 12))
}
export function clearRecent() { write('beans.recent', []) }
