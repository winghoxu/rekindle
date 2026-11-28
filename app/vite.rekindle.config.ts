import { renameSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'rekindle-entry',
    closeBundle() {
      renameSync('dist-rekindle/rekindle.html', 'dist-rekindle/index.html')
    },
  }],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { outDir: 'dist-rekindle', rollupOptions: { input: 'rekindle.html' } },
})
