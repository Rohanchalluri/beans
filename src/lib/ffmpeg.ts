import { FFmpeg } from '@ffmpeg/ffmpeg'
import coreURL from '@ffmpeg/core?url'
import wasmURL from '@ffmpeg/core/wasm?url'

let instance: Promise<FFmpeg> | null = null

// ~30 MB wasm, so only load it when someone actually converts media
export function getFFmpeg() {
  if (!instance) {
    instance = (async () => {
      const ff = new FFmpeg()
      await ff.load({ coreURL, wasmURL })
      return ff
    })()
    instance.catch(() => { instance = null })
  }
  return instance
}
