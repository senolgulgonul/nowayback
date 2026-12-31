// Lets the installed game open without a connection. Online, the newest version always wins.
const CACHE = "no-way-back";
const FILES = ["./", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(e.request);
      if (r.ok || r.type === "opaque") e.waitUntil(cache.put(e.request, r.clone()));
      return r;
    } catch (err) {
      const r = await cache.match(e.request, { ignoreSearch: e.request.mode === "navigate" });
      if (r) return r;
      if (e.request.mode === "navigate") { const home = await cache.match("./"); if (home) return home; }
      throw err;
    }
  })());
});
