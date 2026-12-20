// Only retire the old provider image cache. Keep the app shell and readable TMDB images.
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.delete('posters'))
})
