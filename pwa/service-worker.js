/* Cache de arquivos estáticos, atualizado por versão. */
const VERSION = "1.1.0";
const CACHE_NAME = `rollbacknow-${VERSION}`;
const APP_FILES = ["./", "./index.html", "./main.html", "./css/style.css", "./script/script.js", "./script/config.js", "./script/auth.js", "./script/main.js"];
self.addEventListener("install", event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES))));
self.addEventListener("activate", event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("rollbacknow-") && k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("message", event => { if (event.data?.type === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", event => { if (event.request.method !== "GET") return; const u = new URL(event.request.url); if (u.origin !== self.location.origin) return; if (APP_FILES.some(f => new URL(f, self.registration.scope).pathname === u.pathname)) event.respondWith(caches.match(event.request).then(r => r || fetch(event.request))); });