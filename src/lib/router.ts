import { useSyncExternalStore } from 'react'

const get = () => window.location.hash.replace(/^#\/?/, '')
const subscribe = (l: () => void) => { window.addEventListener('hashchange', l); return () => window.removeEventListener('hashchange', l) }
export const useRoute = () => useSyncExternalStore(subscribe, get)
export const navigate = (path: string) => { window.location.hash = '/' + path }
export const href = (path: string) => '#/' + path
