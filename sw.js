'use strict';

const CACHE_VERSION = 'family-manual-v38';
const ASSETS = [
    './',
    './index.html',
    './recorder.html',
    './card.html',
    './style.css',
    './gdrive-sync.js',
    './app.js',
    './manifest.json',
    './booknotelogo.jpeg',
    './twobookslogo.jpg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION).then(cache =>
            Promise.all(ASSETS.map(url =>
                fetch(url).then(resp => {
                    if (resp && resp.status === 200) {
                        return cache.put(url, resp);
                    }
                    console.warn('[sw] Skipping cache for missing asset:', url);
                }).catch(err => {
                    console.warn('[sw] Cache fetch failed for', url, err);
                })
            ))
        )
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    if (new URL(req.url).origin !== self.location.origin) return;

    event.respondWith(
        fetch(req).then(resp => {
            if (resp && resp.status === 200) {
                const clone = resp.clone();
                caches.open(CACHE_VERSION).then(c => c.put(req, clone));
            }
            return resp;
        }).catch(async () => {
            const cached = await caches.match(req);
            if (cached) return cached;

            if (req.mode === 'navigate' || req.destination === 'document') {
                return (await caches.match('./index.html')) || new Response('Offline', { status: 503 });
            }

            return new Response('Offline', { status: 504, statusText: 'Gateway Timeout' });
        })
    );
});
```[cite: 25]

Commit `sw.js` and let me know when you're ready to test.
