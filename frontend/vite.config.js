import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const API_TARGET = 'http://127.0.0.1:3152'

// /live and /vod are both React pages and API routes. Browser navigations
// should stay on the Vite dev server; fetches and stream proxies go to Express.
function bypassSpa(req) {
  if (req.method === 'GET' && (req.headers.accept || '').includes('text/html')) {
    return '/index.html'
  }
}

function apiProxy(spaFallback = false) {
  return {
    target: API_TARGET,
    changeOrigin: true,
    ...(spaFallback ? { bypass: bypassSpa } : {}),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'inline',
      devOptions: {
        // A dev service worker caches modules and swallows Vite hot updates.
        enabled: false,
      },
      // Only precache the app shell (JS/CSS/HTML/icons). Never cache /live, /vod,
      // /authenticate, /profile, /search, or proxied streams — those must always
      // hit the network so live channels, tokens, and playback stay correct.
      workbox: {
        // Posters only: cached after first view so repeat visits and scrolling back are instant.
        runtimeCaching: [
          {
            urlPattern: ({ request, url }) => request.destination === 'image' && url.origin === 'https://tv.stream4k.cc',
            handler: 'CacheFirst',
            options: {
              cacheName: 'posters',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 14 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: 'Same-Server',
        short_name: 'Same-Server',
        description: 'Live TV, Movies & Series streaming',
        start_url: '/',
        display: 'standalone',
        background_color: '#07070F',
        theme_color: '#07070F',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/authenticate': apiProxy(),
      '/profile': apiProxy(),
      '/live': apiProxy(true),
      '/vod': apiProxy(true),
    },
  },
})
