import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2018',
    modulePreload: { polyfill: false },
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: 4096,
  },
})
