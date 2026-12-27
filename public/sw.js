/* Zekâ AI service worker — app-shell cache for offline launch (PRD §7).
   Preview/dev hosts (Vite dev port 5173, Arena preview proxy *.e2b.app) bypass the
   cache entirely so the live preview always serves the newest code; production
   (real domain) keeps the offline app-shell cache. */
const CACHE = 'zeka-shell-v3';
const PREVIEW = location.port === '5173' || location.hostname.endsWith('.e2b.app');

self.addEventListener('install', (e) => {
  e.waitUntil(
    (PREVIEW
      ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      : caches.open(CACHE).then((c) => c.addAll(['/'])))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (PREVIEW) return; // never intercept preview traffic — always fresh from the dev server
  const { request } = e;
  if (request.method !== 'GET') return;
  e.respondWith(
    fetch(request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(request).then((hit) => hit || caches.match('/')))
  );
});
