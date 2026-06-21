// Service Worker - SE2026
// Handles offline caching for Asisten Lapangan SE2026

const CACHE_NAME = 'se2026-v2.0';
const CACHE_URLS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './db.js',
  './ui.js',
  './utils.js',
  './export.js',
  './pwa.js',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
];

const CDN_URLS = [
  'https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];

// Install event - cache app shell
self.addEventListener('install', event => {
  console.log('[SW] Installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Caching app shell');
        return cache.addAll(CACHE_URLS);
      })
      .then(() => self.skipWaiting())
      .catch(err => console.error('[SW] Cache failed:', err))
  );
});

// Activate event - clean old caches
self.addEventListener('activate', event => {
  console.log('[SW] Activating...');
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => {
            console.log('[SW] Deleting old cache:', key);
            return caches.delete(key);
          })
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;
  
  // Skip chrome extensions
  if (url.protocol === 'chrome-extension:') return;
  
  event.respondWith(
    caches.match(event.request)
      .then(cachedResponse => {
        // Return cached version if available
        if (cachedResponse) {
          return cachedResponse;
        }
        
        // Network request + cache for CDN resources
        return fetch(event.request)
          .then(networkResponse => {
            // Cache CDN resources
            if (CDN_URLS.some(cdnUrl => event.request.url.includes(cdnUrl.split('/').pop()))) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME).then(cache => {
                cache.put(event.request, responseClone);
              });
            }
            return networkResponse;
          })
          .catch(() => {
            // Offline fallback for navigation
            if (event.request.destination === 'document') {
              return caches.match('./index.html');
            }
            return new Response('Offline - Resource not available', {
              status: 503,
              statusText: 'Service Unavailable'
            });
          });
      })
  );
});

// Background sync (future use)
self.addEventListener('sync', event => {
  console.log('[SW] Sync event:', event.tag);
});

// Push notifications (future use)
self.addEventListener('push', event => {
  console.log('[SW] Push event');
});
