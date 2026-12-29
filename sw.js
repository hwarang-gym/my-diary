/*
 * 다이어리 서비스 워커
 * - 앱 껍데기(HTML·아이콘·manifest)만 캐시한다.
 * - index.html/navigation 은 네트워크 우선(배포 직후 옛 화면이 남지 않게), 오프라인일 때만 캐시.
 * - Firebase SDK(gstatic)·Firestore·로그인 요청은 이 파일의 출처가 아니므로 건드리지 않고 그대로 지나가게 둔다.
 */
const CACHE = 'diary-shell-v1';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './assets/icon-16.png',
  './assets/icon-32.png',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      /* 하나가 실패해도 나머지는 캐시한다 */
      Promise.all(SHELL.map((url) =>
        cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
      ))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isHtmlRequest(req, url) {
  if (req.mode === 'navigate') return true;
  if (url.pathname.endsWith('/') || url.pathname.endsWith('.html')) return true;
  const accept = req.headers.get('accept') || '';
  return accept.indexOf('text/html') !== -1;
}

async function networkFirst(req) {
  const cache = await caches.open(CACHE);
  try {
    /* 브라우저 HTTP 캐시까지 건너뛰고 항상 최신 index.html을 받아 온다 */
    const netReq = new Request(req.url, { cache: 'no-store', credentials: 'same-origin' });
    const fresh = await fetch(netReq);
    if (fresh && fresh.status === 200 && !fresh.redirected) {
      try { await cache.put(req, fresh.clone()); } catch (e) {}
      try { await cache.put('./index.html', fresh.clone()); } catch (e) {}
      return fresh;
    }
    const cached = await cache.match(req, { ignoreSearch: true })
      || await cache.match('./index.html')
      || await cache.match('./');
    return cached || fresh;
  } catch (e) {
    const cached = await cache.match(req, { ignoreSearch: true })
      || await cache.match('./index.html')
      || await cache.match('./');
    return cached || Response.error();
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(req, { ignoreSearch: true });
  if (cached) return cached;
  try {
    const fresh = await fetch(req);
    if (fresh && fresh.status === 200 && fresh.type === 'basic') {
      try { await cache.put(req, fresh.clone()); } catch (e) {}
    }
    return fresh;
  } catch (e) {
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  /* 다른 출처(Firebase SDK·인증·Firestore 등)는 캐시하지 않고 그대로 통과 */
  if (url.origin !== self.location.origin) return;
  if (isHtmlRequest(req, url)) {
    event.respondWith(networkFirst(req));
  } else {
    event.respondWith(cacheFirst(req));
  }
});
