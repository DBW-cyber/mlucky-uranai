// MLucky 強運占い service worker
// 方針: HTML/ナビゲーションとスクリプト類は network-first（毎日の運勢を古いまま出さない）。
// cache-first はアイコン等の静的アセットのみ。
const CACHE = 'mlucky-uranai-v1';
const STATIC_ASSETS = [
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './favicon.png',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const isStaticAsset = url.origin === self.location.origin &&
    /\.(png|jpg|jpeg|gif|svg|webp|ico)$/.test(url.pathname);

  if (isStaticAsset) {
    // cache-first（アイコン・画像のみ）
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy));
        return res;
      }))
    );
    return;
  }

  // それ以外（HTML・JS・manifest等）は network-first。失敗時のみキャッシュにフォールバック。
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (url.origin === self.location.origin && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./')))
  );
});
