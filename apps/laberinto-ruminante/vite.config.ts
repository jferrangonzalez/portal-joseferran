import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/laberinto-ruminante/' : '/',
  server: {
    host: true,
    port: 5178,
    strictPort: true,
  },
})
