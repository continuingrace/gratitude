// 오늘의 감사 — 오프라인 캐시
const CACHE = "gratitude-v1.2.0";
const APP = self.registration.scope + "index.html";
const OPTIONAL = ["manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.add(new Request(APP, {cache:"reload"}));
    await Promise.allSettled(OPTIONAL.map(path => cache.add(new Request(
      self.registration.scope + path, {cache:"reload"}
    ))));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("gratitude-v") && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope)) return;
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req, {cache:"no-cache"});
        if (res.ok) return res;
        return (await cache.match(APP)) || res;
      } catch {
        return (await cache.match(APP)) || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(req)) || fetch(req);
  })());
});
