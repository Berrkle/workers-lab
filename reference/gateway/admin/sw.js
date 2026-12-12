/* Service Worker for /admin/ PWA: caches app shell, keeps API calls live & safe. */
'use strict';

const CACHE_NAME = 'workers-lab-admin-v1';
const SHELL_ASSETS = [
  '/admin/',
  '/admin/index.html',
  '/admin/admin.css?v=38',
  '/admin/admin.js?v=38',
  '/admin/icon.svg',
  '/admin/manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Never cache dynamic API endpoints
  if (
    url.pathname.startsWith('/admin/rules') ||
    url.pathname.startsWith('/admin/tg/') ||
    url.pathname.startsWith('/crawl/') ||
    url.pathname.startsWith('/agent/')
  ) {
    return;
  }

  // Network-first for /admin/ shell so Access auth & updates stay fresh, with offline fallback
  if (url.pathname.startsWith('/admin')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('/admin/'))),
    );
  }
});
