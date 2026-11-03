/* Portfolio Desk service worker.
   The app is one self-contained HTML file — fonts, React and the component
   runtime are all inlined — so caching that one document is a complete
   offline install. No portfolio data passes through here: that lives in
   IndexedDB, which the worker never touches. */

const CACHE = 'portfolio-desk-shell-v1';
const offline = () => new Response('Portfolio Desk is offline and has no cached copy yet.', { status: 504, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      /* One miss must not fail the whole install. */
      .then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  /* Navigations go to the network first so a re-upload shows up on the next
     launch, with the cached copy as the offline fallback. */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true })
          .then((hit) => hit || caches.match('./', { ignoreSearch: true }))
          .then((hit) => hit || offline()))
    );
    return;
  }

  /* Everything else: cache first, fill on miss. A miss with no network must
     still resolve — a rejected respondWith surfaces as a network error in the
     page rather than a clean failure. */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) =>
      hit || fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(offline)
    )
  );
});

/* Lets the page ask a waiting worker to take over immediately. */
self.addEventListener('message', (e) => {
  if (e.data === 'pd-skip-waiting') self.skipWaiting();
});
