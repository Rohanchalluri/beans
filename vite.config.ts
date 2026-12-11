import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// relative paths so it works under /beans/ on github pages
export default defineConfig({
  base: './',
  plugins: [react()],
  // ffmpeg spins up its own worker, which breaks if vite pre-bundles it
  optimizeDeps: { exclude: ['@ffmpeg/ffmpeg'] },
})
