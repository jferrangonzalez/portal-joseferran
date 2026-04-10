import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/reloj-arena-emocional/' : '/',
  server: {
    host: true,
    port: 5182,
    strictPort: true,
  },
})
