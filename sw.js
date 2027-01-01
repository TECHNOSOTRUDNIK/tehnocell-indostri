/* TEHNOCELL asset cache: never serve stale application code or HTML. */
const TC_CACHE = "tc-static-v3";
const TC_ASSET = /\.(?:svg|png|jpe?g|webp|avif|ico|woff2?|ttf)$/i;

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("tc-static-") && key !== TC_CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function trimCache(cache) {
  const keys = await cache.keys();
  if (keys.length > 80) await Promise.all(keys.slice(0, keys.length - 80).map(key => cache.delete(key)));
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || /\.(?:mp4|webm|mp3|m4a|aac|ogg|pdf|zip|apk)$/i.test(url.pathname)) return;

  // HTML, JavaScript and CSS always come from the network. This prevents
  // stale login/auth code from surviving a GitHub Pages deployment.
  if (request.mode === "navigate" || /\.(?:css|js|mjs)$/i.test(url.pathname)) return;

  if (!TC_ASSET.test(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(TC_CACHE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response && response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
      await trimCache(cache);
    }
    return response;
  })());
});
