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
  build: {
    rollupOptions: {
      output: {
        experimentalMinChunkSize: 12000,
        manualChunks: { streaming: ['hls.js'] },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      devOptions: {
        // A dev service worker caches modules and swallows Vite hot updates.
        enabled: false,
      },
      // Only precache the app shell (JS/CSS/HTML/icons). Never cache /live, /vod,
      // /authenticate, /profile, /search, or proxied streams — those must always
      // hit the network so live channels, tokens, and playback stay correct.
      workbox: {
        skipWaiting: false,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        // Fetch the streaming engine on first playback, not during app installation.
        globIgnores: ['assets/streaming-*.js'],
        // Provider images use the HTTP cache. Opaque responses incur storage padding.
        importScripts: ['/retire-posters.js'],
        runtimeCaching: [
          {
            urlPattern: /\/assets\/streaming-[\w-]+\.js$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'streaming-engine',
              expiration: { maxEntries: 2 },
            },
          },
          {
            urlPattern: ({ request, url }) =>
              request.destination === 'image' && url.origin === 'https://image.tmdb.org' &&
              /^\/t\/p\/(w780|w1280|original)\//.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'tmdb-backdrops',
              expiration: { maxEntries: 24, maxAgeSeconds: 604800, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
          {
            urlPattern: ({ request, url }) =>
              request.destination === 'image' && url.origin === 'https://image.tmdb.org' &&
              url.pathname.startsWith('/t/p/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'tmdb-thumbnails',
              expiration: { maxEntries: 240, maxAgeSeconds: 1209600, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
      includeAssets: [
        "manifest.webmanifest", "icon-*.png", "icons/*.png",
        "apple-touch-icon.png", "favicon.ico", "favicon-*.png",
      ],
      manifest: false,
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
