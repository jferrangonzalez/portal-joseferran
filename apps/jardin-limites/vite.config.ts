import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.NODE_ENV === 'production' ? '/jardin-limites/' : '/',
  server: {
    host: true,
    port: 5181,
    strictPort: true,
  },
})
