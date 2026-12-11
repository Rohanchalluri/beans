import { useCallback, useEffect, useState } from 'react'
import { CopyButton, Field } from '../components/ui'

const SETS = { lower: 'abcdefghijkmnopqrstuvwxyz', upper: 'ABCDEFGHJKLMNPQRSTUVWXYZ', digits: '23456789', symbols: '!@#$%^&*()-_=+[]{};:,.?' }
const AMBIG = { lower: 'l', upper: 'IO', digits: '01', symbols: '' }
const WORDS = 'able acid aged also area army away baby back ball band bank base bath bean bear beat bell belt best bird blow blue boat body bone book boot born boss both bowl bulk burn bush busy cafe cake calm came camp card care cart case cash cast cell chat chip city clay clip club coal coat code coin cold come cook cool cope copy cord core corn cost crew crop dark data date dawn deal dear deep deer desk dial diet dirt dish dock door dose down draw drop drum duck dust duty each earn east easy edge else even ever exit face fact fair fall farm fast fear feel file film find fine fire firm fish five flag flat flow folk food foot fork form fort four free frog fuel full fund gain game gate gear gift girl give glad glow goal gold golf good grab gray grid grow gulf hair half hall hand hang hard harm hat have head heat help herb hero hide high hill hint hold hole home hope horn host hour huge hunt idea inch iron item jazz join joke jump jury keen keep kick kind king kite knee knot lady lake lamp land lane last late lawn lead leaf lean left lens life lift lime line link lion list live load loan lock loft long look loop lord lose loud love luck lung made mail main make mall many mark mask mass meal meat menu mild milk mind mine mint miss mode mood moon more moss most move much mule must nail name navy near neat neck need nest news next nice nine node noon norm nose note oath odds oven over pace pack page pain pair palm park part past path peak pear pick pile pine pink pipe plan play plot plug plus poem pole pond pool port pose post pour pull pump pure push quiz race rack rail rain rank rare rate read real rear reef rent rest rice rich ride ring rise risk road rock role roll roof room root rope rose ruby rule rush safe sail salt same sand save seal seat seed self sell send ship shoe shop shot show side sign silk sing sink site size skin slow snow soap sock soft soil song soon sort soup spin spot star stay step stem stop such suit sure swim tail take tale talk tall tank tape task taxi team tell tent term test text than then tide tile time tiny tone tool town tree trip true tube tune turn twin type unit upon used vast verb very view vote wage wait wake walk wall want warm wash wave weak wear week well west what when wide wife wild will wind wine wing wire wise wish wolf wood wool word work yard year yoga zero zone'.split(' ')

function rand(n: number) {
  // Unbiased random integer in [0, n).
  const max = Math.floor(0x1_0000_0000 / n) * n
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf); while (buf[0] >= max)
  return buf[0] % n
}

export default function PasswordGenerator() {
  const [mode, setMode] = useState<'password' | 'passphrase'>('password')
  const [len, setLen] = useState(20)
  const [words, setWords] = useState(5)
  const [opts, setOpts] = useState({ lower: true, upper: true, digits: true, symbols: true, avoidAmbiguous: true })
  const [count, setCount] = useState(5)
  const [out, setOut] = useState<string[]>([])

  const gen = useCallback(() => {
    const one = () => {
      if (mode === 'passphrase') return Array.from({ length: words }, () => WORDS[rand(WORDS.length)]).join('-') + '-' + rand(100)
      const keys = (['lower', 'upper', 'digits', 'symbols'] as const).filter((k) => opts[k])
      if (!keys.length) return ''
      const pools = keys.map((k) => opts.avoidAmbiguous ? SETS[k] : SETS[k] + AMBIG[k])
      const all = pools.join('')
      const chars = pools.map((p) => p[rand(p.length)]) // at least one of each chosen set
      while (chars.length < len) chars.push(all[rand(all.length)])
      for (let i = chars.length - 1; i > 0; i--) { const j = rand(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]] }
      return chars.slice(0, len).join('')
    }
    setOut(Array.from({ length: count }, one))
  }, [mode, len, words, opts, count])
  useEffect(gen, [gen])

  const pool = (['lower', 'upper', 'digits', 'symbols'] as const).filter((k) => opts[k]).reduce((n, k) => n + SETS[k].length + (opts.avoidAmbiguous ? 0 : AMBIG[k].length), 0)
  const bits = mode === 'password' ? Math.round(len * Math.log2(pool || 1)) : Math.round(words * Math.log2(WORDS.length) + Math.log2(100))
  const strength = bits >= 100 ? 'Excellent' : bits >= 75 ? 'Strong' : bits >= 50 ? 'Fair' : 'Weak'

  return (
    <>
      <div className="row">
        <button className={'btn' + (mode === 'password' ? ' primary' : '')} onClick={() => setMode('password')}>Password</button>
        <button className={'btn' + (mode === 'passphrase' ? ' primary' : '')} onClick={() => setMode('passphrase')}>Passphrase</button>
      </div>
      {mode === 'password' ? (
        <>
          <Field label={`Length: ${len}`}><input type="range" min={6} max={128} value={len} onChange={(e) => setLen(+e.target.value)} /></Field>
          <div className="row">
            {([['lower', 'a-z'], ['upper', 'A-Z'], ['digits', '0-9'], ['symbols', '!@#'], ['avoidAmbiguous', 'Avoid look-alikes (0 O l 1)']] as const).map(([k, l]) => (
              <label key={k} className="check"><input type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} />{l}</label>
            ))}
          </div>
        </>
      ) : (
        <Field label={`Words: ${words}`}><input type="range" min={3} max={12} value={words} onChange={(e) => setWords(+e.target.value)} /></Field>
      )}
      <div className="row spread">
        <span className="muted">Strength: <b>{strength}</b> (~{bits} bits)</span>
        <div className="row">
          <select value={count} onChange={(e) => setCount(+e.target.value)}>{[1, 5, 10, 25].map((n) => <option key={n} value={n}>{n} at a time</option>)}</select>
          <button className="btn primary" onClick={gen}>Generate</button>
        </div>
      </div>
      <ul className="file-list">
        {out.map((p, i) => <li key={i}><span className="name mono">{p}</span><CopyButton text={p} /></li>)}
      </ul>
    </>
  )
}
