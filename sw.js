/* 삼둥올백: 최신 화면을 우선하고, 오프라인에서는 저장된 자료를 엽니다. */
const CACHE = "samdung-olbaek-v24";
const PREFIX = "samdung-olbaek-";
const ASSETS = [
  "./", "./index.html", "./manifest.json",
  "./assets/css/app.css", "./assets/css/refresh.css?v=20261202-1", "./assets/css/app.css?v=20261202-1",
  "./assets/css/design.css?v=20261202-1",
  "./assets/css/upgrade.css?v=20261202-1", "./assets/css/v11.css?v=20261202-2", "./assets/fonts/PretendardVariable.woff2",
  "./assets/js/v11/curriculum.js?v=20261202-2", "./assets/js/v11/mathgen.js?v=20261202-2",
  "./assets/js/v11/content.js?v=20261202-2", "./assets/js/v11/characters.js?v=20261202-2",
  "./assets/js/v11/news-data.js?v=20261202-2", "./assets/js/v11/books-data.js?v=20261202-2",
  "./assets/js/v11/app.js?v=20261202-2",
  "./assets/js/data.js?v=20261202-1", "./assets/js/quiz.js?v=20261202-1", "./assets/js/tutor.js?v=20261202-1", "./assets/js/app.js?v=20261202-1",
  "./assets/js/media.js?v=20261202-1", "./assets/js/prints2.js?v=20261202-1",
  "./assets/js/home.js?v=20261202-1", "./assets/js/english.js?v=20261202-1",
  "./assets/js/learn.js?v=20261202-1", "./assets/js/roadmap.js?v=20261202-1", "./assets/js/exam.js?v=20261202-1", "./assets/og-share.png?v=3",
  "./assets/images/study-mascots-v1.png", "./assets/images/study-icon-v1.png",
  "./assets/images/bot-teacher.png", "./assets/images/bot-teacher-round.png", "./assets/images/v11/trio_cheer.png", "./assets/images/v11/trio_love.png", "./assets/images/v11/yul_best.png", "./assets/images/v11/yul_wow.png", "./assets/images/v11/seol_good.png", "./assets/images/v11/seol_laugh.png", "./assets/images/v11/seol_oh.png", "./assets/images/v11/seol_best.png", "./assets/images/v11/seol_eat.png", "./assets/images/v11/seol_sleep.png", "./assets/images/v11/seol_study.png", "./assets/images/v11/seol_run.png", "./assets/images/v11/seol_love.png", "./assets/images/v11/seol_what.png", "./assets/images/v11/seol_aha.png", "./assets/images/v11/seol_cry.png", "./assets/images/v11/seol_cheer.png", "./assets/images/v11/seol_thanks.png", "./assets/images/v11/seol_sorry.png", "./assets/images/v11/seol_bye.png", "./assets/images/v11/seol_song.png", "./assets/images/v11/seol_rain.png", "./assets/images/v11/seol_angry.png", "./assets/images/v11/seol_puppy.png", "./assets/images/v11/seol_idea.png",
  "./assets/audio/bgm-07-snowfall.mp3",
  "./assets/css/library.css?v=20261202-3",
  "./assets/js/v11/library/covers.js?v=20261202-3",
  "./assets/js/v11/library/ui.js?v=20261202-3",
  "./assets/js/v11/library/data/classic.js?v=20261202-3",
  "./assets/js/v11/library/data/world.js?v=20261202-3",
  "./assets/js/v11/library/data/create.js?v=20261202-3",
  "./assets/js/v11/library/data/fairy.js?v=20261202-3",
  "./assets/js/v11/library/data/hero.js?v=20261202-3",
  "./assets/js/v11/library/data/korean.js?v=20261202-3",
  "./assets/js/v11/library/data/history.js?v=20261202-3",
  "./assets/js/v11/library/data/science.js?v=20261202-3",
  "./assets/js/v11/library/data/human.js?v=20261202-3",
  "./assets/js/v11/library/data/essay.js?v=20261202-3",
  "./assets/js/v11/library/data/school.js?v=20261202-3",
  "./assets/images/lib/trio-cheer.png",
  "./assets/images/lib/boy-best.png",
  "./assets/images/lib/girl-study.png",
  "./assets/images/lib/girl-idea.png",
  "./assets/images/lib/girl-love.png",
  "./assets/images/lib/girl-thanks.png"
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
