import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    // The Content-Security-Policy blocks data: URLs and fetch, so inline nothing.
    assetsInlineLimit: 0,
    modulePreload: { polyfill: false },
  },
})
