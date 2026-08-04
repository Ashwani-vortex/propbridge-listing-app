import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // VITE_BASE_URL must be injected by Jenkins at build time:
  //   e.g. VITE_BASE_URL=/jenkins-automation/springfield-propbridge-abu-dhabi-preview-20260801-.../
  // For root-level production deployments use: VITE_BASE_URL=/
  // Defaults to '/' if not set.
  const base = env.VITE_BASE_URL || '/'

  return {
    base,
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
  }
})
