import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// relative paths so it works under /beans/ on github pages
export default defineConfig({
  base: './',
  plugins: [react()],
})
