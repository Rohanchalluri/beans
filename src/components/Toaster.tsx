import { useEffect, useState } from 'react'

export function Toaster() {
  const [items, setItems] = useState<{ id: number; text: string }[]>([])
  useEffect(() => {
    let n = 0
    const on = (e: Event) => {
      const id = ++n
      setItems((c) => [...c.slice(-2), { id, text: (e as CustomEvent<string>).detail }])
      setTimeout(() => setItems((c) => c.filter((x) => x.id !== id)), 2800)
    }
    window.addEventListener('beans:toast', on)
    return () => window.removeEventListener('beans:toast', on)
  }, [])
  return <div className="toasts" aria-live="polite">{items.map((t) => <div key={t.id} className="toast"><span>✓</span>{t.text}</div>)}</div>
}
