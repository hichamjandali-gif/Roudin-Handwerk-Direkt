'use strict';

const CACHE_NAME = 'roudin-shell-v3-2-unified-20261207';
const PUBLIC_DATA_CACHE = 'roudin-public-data-v2';
const MAP_CACHE = 'roudin-map-tiles-v1';
const SHELL_FILES = [
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png'
];
const APP_SCOPE = new URL(self.registration.scope);
const INDEX_URL = new URL('./index.html', APP_SCOPE).href;

async function trimCache(cacheName, maxItems) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxItems) {
    await Promise.all(keys.slice(0, keys.length - maxItems).map(key => cache.delete(key)));
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL_FILES.map(path => new Request(new URL(path, APP_SCOPE).href, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('roudin-shell-') && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Previously viewed OpenStreetMap tiles remain available offline. No tile prefetching is performed.
  if (url.hostname === 'tile.openstreetmap.org' && url.pathname.endsWith('.png')) {
    event.respondWith((async () => {
      const cache = await caches.open(MAP_CACHE);
      const cached = await cache.match(request);
      const network = fetch(request).then(async response => {
        if (response && response.ok) {
          await cache.put(request, response.clone());
          await trimCache(MAP_CACHE, 400);
        }
        return response;
      });
      if (cached) { event.waitUntil(network.catch(() => {})); return cached; }
      try { return await network; }
      catch (_) { return new Response('', { status: 503, statusText: 'Map tile not cached yet' }); }
    })());
    return;
  }

  // Leaflet assets are cached after the first online load.
  if (url.hostname === 'unpkg.com' && url.pathname.startsWith('/leaflet@1.9.4/')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response && (response.ok || response.type === 'opaque')) await cache.put(request, response.clone());
      return response;
    })());
    return;
  }

  // Only public marketplace catalogue, reviews, badges and public ad photos are cached.
  // Private profiles, verification documents, conversations, messages, favorites and bookings are never cached.
  if (url.hostname.endsWith('.supabase.co') && (
      url.pathname.startsWith('/rest/v1/roudin_ads') ||
      url.pathname.startsWith('/rest/v1/roudin_ad_photos') ||
      url.pathname.startsWith('/rest/v1/roudin_reviews') ||
      url.pathname.startsWith('/storage/v1/object/public/roudin-ad-images/')
  )) {
    event.respondWith((async () => {
      const cache = await caches.open(PUBLIC_DATA_CACHE);
      const cached = await cache.match(request);
      const network = fetch(request).then(async response => {
        if (response && response.ok) await cache.put(request, response.clone());
        return response;
      });
      if (cached) { event.waitUntil(network.catch(() => {})); return cached; }
      try { return await network; }
      catch (_) { return new Response('This public Roudin content is not cached yet. Connect once to refresh it.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
    })());
    return;
  }

  // Cache the Supabase browser SDK after the first successful online load.
  if (url.origin === 'https://cdn.jsdelivr.net' && url.pathname.includes('/@supabase/supabase-js@')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) await cache.put(request, response.clone());
        return response;
      } catch (_) {
        return new Response('Supabase library is not cached yet. Connect once to load account and messaging features.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response && response.ok) await cache.put(INDEX_URL, response.clone());
        return response;
      } catch (_) {
        const cached = await cache.match(INDEX_URL);
        return cached || new Response('Roudin is not available offline yet. Open the app once while connected to the internet.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }

  if (url.pathname.endsWith('/manifest.webmanifest') || /\/icons\/icon-(192|512)(-maskable)?\.png$/.test(url.pathname) || url.pathname.endsWith('/index.html')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response && response.ok) await cache.put(request, response.clone());
      return response;
    })());
  }
});
