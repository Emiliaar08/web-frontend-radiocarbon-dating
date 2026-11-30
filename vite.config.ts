import { defineConfig } from 'vite'
import type { ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

const backend = process.env.REMAINS_API_TARGET || 'http://127.0.0.1:8000'
const storage = process.env.REMAINS_MINIO_TARGET || 'http://127.0.0.1:9000'

export default defineConfig(({ mode }) => {
  const base = mode === 'pages' ? '/web-frontend-radiocarbon-dating/' : '/'
  const https = mode === 'https' ? {
    key: readFileSync(new URL('./.certs/cert.key', import.meta.url)),
    cert: readFileSync(new URL('./.certs/cert.crt', import.meta.url)),
  } : undefined
  const proxy: Record<string, ProxyOptions> = {
    '/api': { target: backend, changeOrigin: true },
    '/static/remains/': { target: backend, changeOrigin: true },
    '/minio/': {
      target: storage,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/minio/, ''),
      configure: (server) => {
        server.on('proxyReq', (request) => request.removeHeader('cookie'))
      },
    },
  }

  return {
    base,
    plugins: [react(), VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        id: base,
        name: 'Радиоуглеродное датирование останков',
        short_name: 'Останки C-14',
        lang: 'ru',
        description: 'Каталог органических останков для радиоуглеродного датирования',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#111927',
        icons: [
          { src: 'remains/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'remains/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,jpg,webp,svg,ttf,mp4}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api(?:\/|$)/, /^\/minio\//, /^\/static\//],
        cleanupOutdatedCaches: true,
      },
    })],
    server: {
      https,
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.certs/**', '**/*.key'],
      },
      watch: {
        usePolling: true,
      },
      proxy,
    },
    preview: { host: '0.0.0.0', port: 3000, strictPort: true, https, proxy },
  }
})
