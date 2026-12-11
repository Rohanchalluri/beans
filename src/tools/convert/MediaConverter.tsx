import { useEffect, useRef, useState } from 'react'
import { ErrorNote, Field, FileDrop } from '../../components/ui'
import { baseName, download, formatBytes } from '../../lib/files'
import { getFFmpeg } from '../../lib/ffmpeg'

export type Mode = 'video' | 'audio' | 'extract' | 'gif'

const VIDEO: Record<string, { label: string; args: string[]; mime: string }> = {
  mp4: { label: 'MP4 (H.264)', args: ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart'], mime: 'video/mp4' },
  webm: { label: 'WebM (VP8)', args: ['-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '8', '-b:v', '1500k', '-c:a', 'libvorbis'], mime: 'video/webm' },
  mov: { label: 'MOV', args: ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '26', '-pix_fmt', 'yuv420p', '-c:a', 'aac'], mime: 'video/quicktime' },
  mkv: { label: 'MKV', args: ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '26', '-c:a', 'aac'], mime: 'video/x-matroska' },
  avi: { label: 'AVI', args: ['-c:v', 'mpeg4', '-q:v', '5', '-c:a', 'libmp3lame', '-q:a', '4'], mime: 'video/x-msvideo' },
}
const AUDIO: Record<string, { label: string; args: (kbps: number) => string[]; mime: string; lossless?: boolean }> = {
  mp3: { label: 'MP3', args: (k) => ['-c:a', 'libmp3lame', '-b:a', `${k}k`], mime: 'audio/mpeg' },
  wav: { label: 'WAV', args: () => ['-c:a', 'pcm_s16le'], mime: 'audio/wav', lossless: true },
  m4a: { label: 'M4A (AAC)', args: (k) => ['-c:a', 'aac', '-b:a', `${k}k`], mime: 'audio/mp4' },
  ogg: { label: 'OGG (Vorbis)', args: (k) => ['-c:a', 'libvorbis', '-b:a', `${k}k`], mime: 'audio/ogg' },
  opus: { label: 'Opus', args: (k) => ['-c:a', 'libopus', '-b:a', `${Math.min(k, 256)}k`], mime: 'audio/opus' },
  flac: { label: 'FLAC', args: () => ['-c:a', 'flac'], mime: 'audio/flac', lossless: true },
}

export default function MediaConverter({ mode = 'video' }: { mode?: Mode }) {
  const isAudioOut = mode === 'audio' || mode === 'extract'
  const [file, setFile] = useState<File | null>(null)
  const [vfmt, setVfmt] = useState('mp4')
  const [afmt, setAfmt] = useState('mp3')
  const [kbps, setKbps] = useState(192)
  const [height, setHeight] = useState(0)
  const [gif, setGif] = useState({ fps: 12, width: 480, start: 0, duration: 5 })
  const [progress, setProgress] = useState(-1)
  const [status, setStatus] = useState('')
  const [result, setResult] = useState<{ blob: Blob; name: string; url: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const log = useRef<string[]>([])

  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url) }, [result])

  const run = async () => {
    if (!file) return
    setError(null); setResult(null); setProgress(0); log.current = []
    try {
      setStatus('Loading the converter (first time takes a moment)…')
      const ff = await getFFmpeg()
      const onProgress = ({ progress: p }: { progress: number }) => setProgress(Math.max(0, Math.min(1, p)))
      const onLog = ({ message }: { message: string }) => { log.current.push(message); if (log.current.length > 30) log.current.shift() }
      ff.on('progress', onProgress); ff.on('log', onLog)

      const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : 'bin'
      const input = `input.${ext}`
      let outExt: string, args: string[], mime: string
      if (mode === 'gif') {
        outExt = 'gif'; mime = 'image/gif'
        args = ['-ss', String(gif.start), '-t', String(gif.duration), '-i', input, '-vf', `fps=${gif.fps},scale=${gif.width}:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse`, '-loop', '0']
      } else if (isAudioOut) {
        const a = AUDIO[afmt]
        outExt = afmt; mime = a.mime
        args = ['-i', input, '-vn', ...a.args(kbps)]
      } else {
        const v = VIDEO[vfmt]
        outExt = vfmt; mime = v.mime
        args = ['-i', input, ...(height ? ['-vf', `scale=-2:${height}`] : []), ...v.args]
      }
      const output = `output.${outExt}`
      setStatus('Converting…')
      await ff.writeFile(input, new Uint8Array(await file.arrayBuffer()))
      const code = await ff.exec([...args, output])
      ff.off('progress', onProgress); ff.off('log', onLog)
      if (code !== 0) throw new Error('conversion failed')
      const data = await ff.readFile(output)
      await ff.deleteFile(input).catch(() => {}); await ff.deleteFile(output).catch(() => {})
      const blob = new Blob([data as BlobPart], { type: mime })
      setResult({ blob, name: `${baseName(file.name)}.${outExt}`, url: URL.createObjectURL(blob) })
    } catch {
      const hint = log.current.slice(-4).join(' ').match(/(Invalid data found[^.]*|does not contain any stream|Output file .* does not contain any stream|Unknown encoder[^ ]*)/)?.[0]
      setError(`Conversion failed.${hint ? ` (${hint})` : ''} The file may use a format the browser converter can't read.`)
    }
    setProgress(-1); setStatus('')
  }

  const busy = progress >= 0
  const accept = mode === 'audio' ? 'audio/*,video/*' : 'video/*'
  return (
    <>
      {file
        ? <div className="row spread output-box"><span><b>{file.name}</b> <span className="muted">· {formatBytes(file.size)}</span></span>{!busy && <button className="btn small" onClick={() => { setFile(null); setResult(null) }}>Choose another</button>}</div>
        : <FileDrop accept={accept} onFiles={([f]) => setFile(f)} label={mode === 'audio' ? 'Drop an audio file' : 'Drop a video file'} hint="Converted on this device. Large videos can take a while." />}

      <div className="row" style={{ alignItems: 'flex-end' }}>
        {mode === 'video' && <>
          <Field label="Convert to"><select value={vfmt} onChange={(e) => setVfmt(e.target.value)}>{Object.entries(VIDEO).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Field>
          <Field label="Resolution"><select value={height} onChange={(e) => setHeight(+e.target.value)}><option value={0}>Keep original</option>{[1080, 720, 480, 360].map((h) => <option key={h} value={h}>{h}p</option>)}</select></Field>
        </>}
        {isAudioOut && <>
          <Field label="Convert to"><select value={afmt} onChange={(e) => setAfmt(e.target.value)}>{Object.entries(AUDIO).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></Field>
          {!AUDIO[afmt].lossless && <Field label="Quality"><select value={kbps} onChange={(e) => setKbps(+e.target.value)}>{[96, 128, 192, 256, 320].map((k) => <option key={k} value={k}>{k} kbps</option>)}</select></Field>}
        </>}
        {mode === 'gif' && <>
          <Field label="Start (sec)"><input type="number" min={0} step={0.5} value={gif.start} onChange={(e) => setGif({ ...gif, start: Math.max(0, +e.target.value) })} style={{ width: 90 }} /></Field>
          <Field label="Length (sec)"><input type="number" min={0.5} max={60} step={0.5} value={gif.duration} onChange={(e) => setGif({ ...gif, duration: Math.max(0.5, Math.min(60, +e.target.value)) })} style={{ width: 90 }} /></Field>
          <Field label="Width"><select value={gif.width} onChange={(e) => setGif({ ...gif, width: +e.target.value })}>{[240, 320, 480, 640, 800].map((w) => <option key={w} value={w}>{w}px</option>)}</select></Field>
          <Field label="Frame rate"><select value={gif.fps} onChange={(e) => setGif({ ...gif, fps: +e.target.value })}>{[8, 10, 12, 15, 20, 25].map((f) => <option key={f} value={f}>{f} fps</option>)}</select></Field>
        </>}
        <button className="btn primary" disabled={!file || busy} onClick={run}>{busy ? 'Working…' : 'Convert'}</button>
      </div>

      {busy && (
        <div className="output-box">
          <div className="muted" style={{ marginBottom: 6 }}>{status} {progress > 0 && `${Math.round(progress * 100)}%`}</div>
          <div style={{ height: 8, background: 'var(--line)', borderRadius: 4, overflow: 'hidden' }}><div style={{ height: '100%', width: `${Math.max(3, progress * 100)}%`, background: 'var(--accent)', transition: 'width .3s' }} /></div>
        </div>
      )}
      <ErrorNote error={error} />
      {result && (
        <div className="output-box" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {mode === 'gif' ? <img src={result.url} alt="" className="preview" style={{ maxHeight: 300 }} />
            : isAudioOut ? <audio src={result.url} controls style={{ width: '100%' }} />
            : <video src={result.url} controls style={{ maxWidth: '100%', maxHeight: 360, borderRadius: 8 }} />}
          <div className="row spread">
            <span>{result.name} · <b>{formatBytes(result.blob.size)}</b></span>
            <button className="btn primary" onClick={() => download(result.blob, result.name)}>Download</button>
          </div>
        </div>
      )}
    </>
  )
}
