import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backendPort = env.VITE_BACKEND_PORT || 3000
  const backendUrl = env.VITE_BACKEND_URL || `http://localhost:${backendPort}`
  const frontendPort = Number(env.VITE_PORT || 5173)

  return {
    plugins: [react()],
    server: {
      port: frontendPort,
      open: false,
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
        },
        // Images uploaded from the admin panel are served by the backend.
        '/uploads': {
          target: backendUrl,
          changeOrigin: true,
        },
      },
    },
  }
})
