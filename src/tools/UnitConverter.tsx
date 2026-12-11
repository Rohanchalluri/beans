import { useState } from 'react'
import { Field } from '../components/ui'

type Linear = Record<string, number>
const UNITS: Record<string, Linear | 'temp'> = {
  Length: { Millimeter: 0.001, Centimeter: 0.01, Meter: 1, Kilometer: 1000, Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344, 'Nautical mile': 1852 },
  Weight: { Milligram: 1e-6, Gram: 0.001, Kilogram: 1, Tonne: 1000, Ounce: 0.028349523125, Pound: 0.45359237, Stone: 6.35029318 },
  Temperature: 'temp',
  Area: { 'Sq meter': 1, 'Sq kilometer': 1e6, 'Sq foot': 0.09290304, 'Sq yard': 0.83612736, Acre: 4046.8564224, Hectare: 10000, 'Sq mile': 2589988.110336 },
  Volume: { Milliliter: 0.001, Liter: 1, 'Cubic meter': 1000, Teaspoon: 0.00492892, Tablespoon: 0.0147868, Cup: 0.24, 'Fluid ounce (US)': 0.0295735, 'Gallon (US)': 3.78541, 'Gallon (UK)': 4.54609 },
  Speed: { 'm/s': 1, 'km/h': 1 / 3.6, mph: 0.44704, Knot: 0.514444, 'ft/s': 0.3048 },
  Data: { Byte: 1, Kilobyte: 1e3, Megabyte: 1e6, Gigabyte: 1e9, Terabyte: 1e12, Kibibyte: 1024, Mebibyte: 1024 ** 2, Gibibyte: 1024 ** 3, Bit: 1 / 8 },
  Time: { Second: 1, Minute: 60, Hour: 3600, Day: 86400, Week: 604800, Month: 2629746, Year: 31556952, Millisecond: 0.001 },
}
const TEMPS = ['Celsius', 'Fahrenheit', 'Kelvin']
const toC = (v: number, u: string) => (u === 'Fahrenheit' ? ((v - 32) * 5) / 9 : u === 'Kelvin' ? v - 273.15 : v)
const fromC = (c: number, u: string) => (u === 'Fahrenheit' ? (c * 9) / 5 + 32 : u === 'Kelvin' ? c + 273.15 : c)
const fmt = (n: number) => (Number.isFinite(n) ? (Math.abs(n) >= 1e-6 && Math.abs(n) < 1e15 ? +n.toPrecision(10) + '' : n.toExponential(6)) : '')

export default function UnitConverter() {
  const [kind, setKind] = useState('Length')
  const names = UNITS[kind] === 'temp' ? TEMPS : Object.keys(UNITS[kind])
  const [from, setFrom] = useState(names[2] ?? names[0])
  const [to, setTo] = useState(names[0])
  const [value, setValue] = useState('1')

  const pick = (k: string) => {
    setKind(k)
    const n = UNITS[k] === 'temp' ? TEMPS : Object.keys(UNITS[k])
    setFrom(n[0]); setTo(n[1])
  }
  const convert = (v: number, a: string, b: string) => {
    const u = UNITS[kind]
    return u === 'temp' ? fromC(toC(v, a), b) : (v * u[a]) / u[b]
  }
  const v = parseFloat(value)
  return (
    <>
      <div className="row">{Object.keys(UNITS).map((k) => <button key={k} className={'btn small' + (k === kind ? ' primary' : '')} onClick={() => pick(k)}>{k}</button>)}</div>
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <Field label="Value"><input type="number" value={value} onChange={(e) => setValue(e.target.value)} /></Field>
        <Field label="From"><select value={from} onChange={(e) => setFrom(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select></Field>
        <button className="btn" aria-label="Swap" onClick={() => { setFrom(to); setTo(from) }}>⇄</button>
        <Field label="To"><select value={to} onChange={(e) => setTo(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select></Field>
      </div>
      <div className="output-box"><span className="muted">{value || 0} {from} =</span><div style={{ fontSize: '1.6rem', fontWeight: 600 }}>{Number.isNaN(v) ? '—' : fmt(convert(v, from, to))} {to}</div></div>
      {!Number.isNaN(v) && (
        <div className="table-wrap"><table><tbody>
          {names.filter((n) => n !== from).map((n) => <tr key={n}><td>{n}</td><td className="mono">{fmt(convert(v, from, n))}</td></tr>)}
        </tbody></table></div>
      )}
    </>
  )
}
