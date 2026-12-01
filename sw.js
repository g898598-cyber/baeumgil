/* 삼둥올백: 최신 화면을 우선하고, 오프라인에서는 저장된 자료를 엽니다. */
const CACHE = "samdung-olbaek-v17";
const PREFIX = "samdung-olbaek-";
const ASSETS = [
  "./", "./index.html", "./manifest.json",
  "./assets/css/app.css", "./assets/css/refresh.css?v=20261201-2", "./assets/css/app.css?v=20261201-2",
  "./assets/css/design.css?v=20261201-2", "./assets/fonts/PretendardVariable.woff2",
  "./assets/js/data.js?v=20261201-2", "./assets/js/quiz.js?v=20261201-2", "./assets/js/tutor.js?v=20261201-2", "./assets/js/app.js?v=20261201-2", "./assets/og-share.png?v=3",
  "./assets/images/study-mascots-v1.png", "./assets/images/study-icon-v1.png"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") await cache.put(request, response.clone());
      return response;
    } catch (error) {
      const saved = await cache.match(request);
      if (saved) return saved;
      if (request.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
      return Response.error();
    }
  })());
});
