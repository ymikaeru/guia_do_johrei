const CACHE_NAME = 'guia-johrei-v5-storage';

// Assets that MUST be cached immediately for the app to start
const CORE_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/images/pwa-icon.svg',
    './style.css',
    './css/tag-browser.css',
    './js/main.js',
    './js/state.js',
    './js/mobile.js',
    './js/filters.js',
    './js/modal.js',
    './js/search-modal.js',
    './js/search-engine.js',
    './js/apostila.js',
    './js/utils.js',
    './js/supabase-config.js',
    './js/core.js'
];

// Install Event: Cache Core Assets
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Install');
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('[Service Worker] Caching Core Assets');
            return cache.addAll(CORE_ASSETS);
        })
    );
    self.skipWaiting();
});

// Activate Event: Clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Activate');
    event.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(keyList.map((key) => {
                if (key !== CACHE_NAME) {
                    console.log('[Service Worker] Removing old cache', key);
                    return caches.delete(key);
                }
            }));
        })
    );
    self.clients.claim();
});

// Fetch Event: Strategies
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Só trata leitura (GET) da própria origem; o resto segue direto pela rede.
    if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;

    // 0. SUPABASE STORAGE: Network-Only (bypass cache completely)
    // Conteúdo editável via admin — usuário precisa ver mudanças na hora.
    // Sem cache, sem fallback offline pra esses arquivos.
    if (url.hostname.endsWith('.supabase.co') && url.pathname.startsWith('/storage/v1/')) {
        return; // deixa o browser fazer fetch nativo, sem o SW interferir
    }

    // 1. IMAGES & DATA: Network First (Safe Mode)
    // /data/ ainda existe pra usuários de versão antiga do SW (mantém compatibilidade
    // durante a transição). Após todos atualizarem, o /data/ deixa de ser usado.
    if (url.pathname.includes('/assets/images/') || url.pathname.includes('/data/')) {
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    // Update cache with new version
                    if (response.status === 200) {
                        const responseClone = response.clone();
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, responseClone);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Fallback to cache
                    return caches.match(event.request);
                })
        );
        return;
    }

    // 2. CORE FILES: Stale-While-Revalidate
    // Serve from cache specifically for speed, but update in background.
    event.respondWith(
        caches.match(event.request).then((cachedResponse) => {
            const networkFetch = fetch(event.request).then((response) => {
                // Só guarda resposta boa e da própria origem: nunca 404/500
                // nem resposta opaca de outro domínio.
                if (response && response.ok && response.type === 'basic') {
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return response;
            }).catch(() => cachedResponse);   // sem rede: fica com o que há no cache

            // Return cached response if available, else wait for network
            return cachedResponse || networkFetch;
        })
    );
});
