import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    svgr()
  ],
  base: '/',
  server: {
    // Native filesystem events are unreliable in this environment, so poll for
    // changes to keep hot-reload working consistently.
    watch: {
      usePolling: true,
      interval: 300,
    },
  },
})
