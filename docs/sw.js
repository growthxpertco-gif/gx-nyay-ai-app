// Serve the app from the phone first, so it opens with no network.
// The web copy only updates when this name changes: change it in every release.
const CACHE = "nyay-phone-1.7.0";
const FILES = ["./", "index.html", "style.css", "words.js", "words2.js", "words3.js", "glossary.js", "laws.js", "official.js", "pdf.js", "update.js", "app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
