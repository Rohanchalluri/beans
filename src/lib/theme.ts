import { useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark'
const media = window.matchMedia('(prefers-color-scheme: dark)')
const listeners = new Set<() => void>()

function current(): Theme {
  const saved = localStorage.getItem('beans.theme')
  return saved === 'light' || saved === 'dark' ? saved : media.matches ? 'dark' : 'light'
}
function apply() { document.documentElement.dataset.theme = current(); listeners.forEach((l) => l()) }
media.addEventListener('change', apply)
apply()

export const useTheme = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, current)
export function toggleTheme() { localStorage.setItem('beans.theme', current() === 'dark' ? 'light' : 'dark'); apply() }
