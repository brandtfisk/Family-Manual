'use strict';

const CACHE_VERSION = 'family-manual-v37';
const ASSETS = [
    './',
    './index.html',
    './home.css',
    './home.js',
    './gdrive-sync.js',
    './recorder.html',
    './game.html',
    './game.js',
    './style.css',
    './app.js',
    './card.html',
    './manifest.json',
    './booknotelogo.png',
    './booknotelogo2.png',
    './twobookslogo.png',
    './Reel Rolls Logo.png'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION).then(cache => {
            return Promise.all(ASSETS.map(url => {
                return fetch(url).then(resp => {
                    if (resp && resp.status === 200) {
                        return cache.put(url, resp);
                    }
                    console.warn('[sw] Skipping cache for missing asset:', url);
                }).catch(err => {
                    console.warn('[sw] Cache fetch failed for', url, err);
                });
            }));
        })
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
        }).catch(() =>
            caches.match(req).then(cached => cached || caches.match('./index.html'))
        )
    );
});
