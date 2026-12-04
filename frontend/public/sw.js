// A very small service worker: it keeps the app shell (our own pages and files) for offline use.
// It never touches the backend API, because the API lives on another address.
const CACHE = "bazaarhub-shell-v2";
const SHELL = ["/", "/login", "/manifest.json", "/logo.svg", "/icon-192.png", "/icon-512.png"];

// When installed: save the main pages and icons
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

// When activated: delete old caches from earlier versions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

// For every request to our own site: try the network first, keep a copy,
// and if the network fails (offline) use the saved copy or the home page.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((saved) => saved || caches.match("/")))
  );
});
