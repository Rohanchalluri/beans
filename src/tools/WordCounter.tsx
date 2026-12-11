import { useMemo, useState } from 'react'

export default function WordCounter() {
  const [text, setText] = useState('')
  const s = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0
    const sentences = (text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? []).length || (text.trim() ? 1 : 0)
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim()).length
    const freq = new Map<string, number>()
    for (const w of text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []) if (w.length > 3) freq.set(w, (freq.get(w) ?? 0) + 1)
    const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)
    return {
      words, sentences, paragraphs, top,
      chars: [...text].length,
      noSpace: [...text.replace(/\s/g, '')].length,
      lines: text ? text.split('\n').length : 0,
      read: Math.max(words ? 1 : 0, Math.round(words / 230)),
      speak: Math.max(words ? 1 : 0, Math.round(words / 140)),
    }
  }, [text])
  const stat = (v: number | string, l: string) => <div className="stat"><b>{v}</b><span>{l}</span></div>
  return (
    <>
      <div className="stats">
        {stat(s.words, 'Words')}{stat(s.chars, 'Characters')}{stat(s.noSpace, 'Without spaces')}{stat(s.sentences, 'Sentences')}
        {stat(s.paragraphs, 'Paragraphs')}{stat(s.lines, 'Lines')}{stat(`${s.read} min`, 'Reading time')}{stat(`${s.speak} min`, 'Speaking time')}
      </div>
      <textarea className="prose-input" placeholder="Type or paste your text here…" value={text} onChange={(e) => setText(e.target.value)} autoFocus />
      {s.top.length > 0 && <p className="muted">Top words: {s.top.map(([w, n]) => `${w} (${n})`).join(', ')}</p>}
    </>
  )
}
