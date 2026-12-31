/* Atualize VERSION a cada publicação para gerar um novo cache e avisar o usuário. */
const VERSION = "1.0.0";
const CACHE_NAME = `rollbacknow-${VERSION}`;
const APP_FILES = [
    "./",
    "./index.html",
    "./main.html",
    "./css/style.css",
    "./script/script.js",
    "./manifest.json",
    "./images/logo.png",
    "./images/icon-192.png",
    "./images/icon-512.png"
];

// Salva somente arquivos estáticos da interface para uso offline.
self.addEventListener("install", (event) => {
    event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)));
});

// Remove caches de versões anteriores quando a nova versão é ativada.
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((names) => Promise.all(
            names.filter((name) => name.startsWith("rollbacknow-") && name !== CACHE_NAME)
                .map((name) => caches.delete(name))
        )).then(() => self.clients.claim())
    );
});

// O usuário confirma a atualização antes de ativar a nova versão.
self.addEventListener("message", (event) => {
    if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

// Cache-first apenas para arquivos locais GET; chamadas à API não são armazenadas.
self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== "GET" || url.origin !== self.location.origin ||
        !["http:", "https:"].includes(url.protocol)) return;
    const pathname = url.pathname;
    const isStatic = APP_FILES.some((file) => {
        const asset = new URL(file, self.registration.scope);
        return asset.pathname === pathname;
    });
    if (!isStatic) return;
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
});
