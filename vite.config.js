import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // base: '/' is correct for all deployments since HashRouter handles subdirectory routing
  // without needing the server or Vite to know the deployment path.
  base: '/',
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

