/* Versão 1.2.1: cache estático e atualização somente com confirmação. */
const VERSION = "1.2.2";
const CACHE_NAME = `rollbacknow-${VERSION}`;
const APP_FILES = [
    "./", "./index.html", "./main.html", "./manifest.json",
    "./css/style.css", "./css/theme.css",
    "./script/script.js", "./script/config.js", "./script/auth.js",
    "./script/main.js", "./script/theme.js",
    "./images/logo.png", "./images/icon-192.png", "./images/icon-512.png"
];

// Instala a nova versão sem forçar a substituição durante uma sessão ativa.
self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)));
});

// Apaga apenas caches antigos do próprio RollbackNOW.
self.addEventListener("activate", (event) => {
    event.waitUntil(caches.keys().then((names) => Promise.all(
        names.filter((name) => name.startsWith("rollbacknow-") && name !== CACHE_NAME)
            .map((name) => caches.delete(name))
    )).then(() => self.clients.claim()));
});

self.addEventListener("message", (event) => {
    if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

// Cache somente de arquivos estáticos. Nunca cachear respostas de autenticação/API.
self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== "GET" || url.origin !== self.location.origin) return;
    const staticFile = APP_FILES.some((file) => new URL(file, self.registration.scope).pathname === url.pathname);
    if (!staticFile) return;
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
