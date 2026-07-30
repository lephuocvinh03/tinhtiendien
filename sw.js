const CACHE_NAME = 'tien-dien-cache-v2';
const FILES_TO_CACHE = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// HTML (trang chinh): uu tien lay ban MOI tu mang truoc, chi dung cache khi mat mang.
// File tinh khac (icon, manifest): uu tien cache cho nhanh, co mang thi van am tham cap nhat cache.
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');

  if (isHTML) {
    event.respondWith(
      fetch(req)
        .then((response) => {
          caches.open(CACHE_NAME).then((cache) => cache.put(req, response.clone()));
          return response;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((response) => {
        if (req.method === 'GET' && response.status === 200) {
          caches.open(CACHE_NAME).then((cache) => cache.put(req, response.clone()));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
