import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://65.1.249.176',
        changeOrigin: true,
      },
      '/sanctum': {
        target: 'http://65.1.249.176',
        changeOrigin: true,
      }
    }
  }
})
