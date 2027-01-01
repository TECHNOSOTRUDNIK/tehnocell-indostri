/* TEHNOCELL cache policy: never cache application data or static assets.
   GitHub Pages serves versioned app files; browser HTTP caching handles them.
   This worker only removes legacy TEHNOCELL caches and stays out of requests. */
self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("tc-static-") || key.startsWith("tehnocell-")).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
