import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/rio-del-duelo/' : '/',
  server: {
    host: true,
    port: 5177,
    strictPort: true,
  },
})
