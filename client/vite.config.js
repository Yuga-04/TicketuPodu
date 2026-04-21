import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,              // 🔥 allow network access
    port: 3000,
    strictPort: false,
    allowedHosts: true,     // 🔥 allow your domain (fixes your error)
  },
})