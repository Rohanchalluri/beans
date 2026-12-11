import { useEffect, useState } from 'react'
import { CopyButton, Field } from '../components/ui'

const pad = (n: number) => String(n).padStart(2, '0')
const toLocalInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`

function relative(ms: number) {
  const diff = (ms - Date.now()) / 1000
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [[60, 'second'], [60, 'minute'], [24, 'hour'], [30, 'day'], [12, 'month'], [Infinity, 'year']]
  let v = diff
  for (const [n, unit] of steps) { if (Math.abs(v) < n) return rtf.format(Math.round(v), unit); v /= n }
  return ''
}

export default function TimestampConverter() {
  const [now, setNow] = useState(Date.now())
  const [ts, setTs] = useState(String(Math.floor(Date.now() / 1000)))
  const [local, setLocal] = useState(toLocalInput(new Date()))
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [])

  const n = Number(ts.trim())
  const ms = ts.trim().length > 11 ? n : n * 1000
  const d = new Date(ms)
  const ok = ts.trim() !== '' && !Number.isNaN(d.getTime())
  const back = new Date(local)

  return (
    <>
      <div className="output-box row spread"><span>Current Unix time: <b className="mono">{Math.floor(now / 1000)}</b></span><CopyButton text={String(Math.floor(now / 1000))} /></div>
      <div className="two-col">
        <div className="output-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Field label="Timestamp (seconds or milliseconds)"><input type="text" value={ts} onChange={(e) => setTs(e.target.value)} className="mono" /></Field>
          {ok ? (
            <div>
              <div><span className="muted">Local:</span> {d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' })}</div>
              <div><span className="muted">UTC:</span> {d.toUTCString()}</div>
              <div><span className="muted">ISO:</span> <span className="mono">{d.toISOString()}</span></div>
              <div><span className="muted">Relative:</span> {relative(ms)}</div>
            </div>
          ) : <p className="muted">Enter a number.</p>}
        </div>
        <div className="output-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Field label="Date and time (your time zone)"><input type="datetime-local" step={1} value={local} onChange={(e) => setLocal(e.target.value)} /></Field>
          {!Number.isNaN(back.getTime()) && (
            <div>
              <div className="row"><span className="muted">Seconds:</span> <span className="mono">{Math.floor(back.getTime() / 1000)}</span><CopyButton text={String(Math.floor(back.getTime() / 1000))} /></div>
              <div className="row"><span className="muted">Milliseconds:</span> <span className="mono">{back.getTime()}</span></div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
