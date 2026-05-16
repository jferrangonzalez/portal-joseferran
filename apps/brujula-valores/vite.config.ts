import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/herramientas/brujula-de-valores/' : '/',
  server: {
    host: true,
    port: 5176,
    strictPort: true,
  },
})
