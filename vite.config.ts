import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/0Bleak/',
  build: {
    outDir: 'dist'  // Change back to dist
  }
})