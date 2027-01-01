/* THRIVE v24 — High-Speed Auto-Updating Service Worker
   Stale-While-Revalidate for HTML/CSS/JS so launches are instant (<80ms)
   while silently fetching fresh updates in the background.
   Cache-first for icons, images, and static assets.
*/
const CACHE_NAME = 'thrive-v52';

self.addEventListener('message', (e) => {
    if (!e.data) return;
    if (e.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    } else if (e.data.type === 'GET_VERSION' && e.ports && e.ports[0]) {
        e.ports[0].postMessage({ version: CACHE_NAME.replace('thrive-', ''), cache: CACHE_NAME });
    } else if (e.data.type === 'PURGE_ALL') {
        e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))));
    }
});

const STATIC_ASSETS = [
    '/manifest.json',
    '/manifest-tablet.json',
    '/manifest-utkarsh.json',
    '/icons/icon-192.png',
    '/icons/icon-512.png'
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(STATIC_ASSETS).catch(() => {})));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys().then(keys =>
        Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ));
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET') return;
    const url = new URL(e.request.url);
    if (url.origin !== self.location.origin) return;
    if (url.pathname.startsWith('/api/')) return;
    // Never cache sw.js or pwa_install.js inside CacheStorage
    if (url.pathname === '/sw.js' || url.pathname === '/js/pwa_install.js') return;

    // App shell (HTML / CSS / JS) — STALE-WHILE-REVALIDATE for instant startup
    const isAppAsset =
        url.pathname === '/' ||
        url.pathname === '/tablet' ||
        url.pathname === '/desk' ||
        url.pathname === '/utkarsh' ||
        url.pathname === '/squad' ||
        url.pathname.endsWith('.html') ||
        url.pathname.endsWith('.js') ||
        url.pathname.endsWith('.css');

    if (isAppAsset) {
        e.respondWith(
            caches.open(CACHE_NAME).then(async (cache) => {
                const cached = await cache.match(e.request);
                const networkPromise = fetch(e.request).then((res) => {
                    if (res && res.status === 200) {
                        cache.put(e.request, res.clone());
                    }
                    return res;
                }).catch(() => null);

                // Serve cached copy immediately; refresh cache silently in background
                if (cached) {
                    e.waitUntil(networkPromise);
                    return cached;
                }
                const fresh = await networkPromise;
                if (fresh) return fresh;
                if (e.request.mode === 'navigate') {
                    return (await cache.match('/tablet.html')) || (await cache.match('/index.html'));
                }
                return Response.error();
            })
        );
        return;
    }

    // Images, icons, static assets — CACHE-FIRST
    e.respondWith(
        caches.match(e.request).then((cached) => {
            if (cached) return cached;
            return fetch(e.request).then((r) => {
                if (r && r.status === 200) {
                    const copy = r.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(e.request, copy));
                }
                return r;
            }).catch(() => e.request.mode === 'navigate' ? caches.match('/index.html') : Response.error());
        })
    );
});

self.addEventListener('notificationclick', (e) => {
    e.notification.close();
    e.waitUntil(self.clients.matchAll({ type: 'window' }).then(c => {
        if (c.length > 0) return c[0].focus();
        return self.clients.openWindow('/');
    }));
});

self.addEventListener('push', function(event) {
    let payload = { title: 'Thrive Reminder', body: 'Check your tasks and finances!' };
    if (event.data) {
        try { payload = event.data.json(); } catch (e) { payload.body = event.data.text(); }
    }
    event.waitUntil(self.registration.showNotification(payload.title, {
        body: payload.body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        vibrate: [200, 100, 200]
    }));
});

self.addEventListener('sync', function(event) {
    if (event.tag === 'sync-thrive-data') {
        event.waitUntil(Promise.resolve());
    }
});
