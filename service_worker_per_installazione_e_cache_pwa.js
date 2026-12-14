// Service Worker per MoLInc Srls - Agenda & Interventi
// Consente l'installazione PWA su Android/iPhone e la cache di base dei file statici

const CACHE_NAME = 'molinc-agenda-v1';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './logo_2.jpg',
    './logo.jpg'
];

// Installazione: mette in cache i file principali dell'app
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return Promise.allSettled(
                ASSETS_TO_CACHE.map((url) => cache.add(url))
            );
        })
    );
    self.skipWaiting();
});

// Attivazione: ripulisce eventuali cache vecchie
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
            );
        })
    );
    self.clients.claim();
});

// Fetch: rete prima per le pagine/risorse, con fallback su cache in assenza di linea
self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        fetch(event.request)
            .then((networkResponse) => {
                if (networkResponse && networkResponse.status === 200) {
                    const cloned = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, cloned));
                }
                return networkResponse;
            })
            .catch(() => caches.match(event.request))
    );
});