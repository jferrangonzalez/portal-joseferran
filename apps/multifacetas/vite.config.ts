import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/herramientas/multifacetas/' : '/',
  server: {
    host: true,
    port: 5174,
    strictPort: true,
  },
})
