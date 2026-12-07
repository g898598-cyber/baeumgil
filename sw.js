/* 삼둥올백: 최신 화면을 우선하고, 오프라인에서는 저장된 자료를 엽니다. */
const CACHE = "samdung-olbaek-v79";
const PREFIX = "samdung-olbaek-";
const ASSETS = [
  "./", "./index.html", "./manifest.json",
  "./assets/css/app.css", "./assets/css/refresh.css?v=20261202-4", "./assets/css/app.css?v=20261202-1",
  "./assets/css/design.css?v=20261202-1",
  "./assets/css/upgrade.css?v=20261203-1", "./assets/css/v11.css?v=20261203-1", "./assets/fonts/PretendardVariable.woff2",
  "./assets/js/v11/curriculum.js?v=20261202-5", "./assets/js/v11/mathgen.js?v=20261202-2",
  "./assets/js/v11/content.js?v=20261202-2", "./assets/js/v11/characters.js?v=20261202-5",
  "./assets/js/v11/news-data.js?v=20261202-2", "./assets/js/v11/books-data.js?v=20261202-2",
  "./assets/js/v11/app.js?v=20261207-1", "./assets/js/v11/games.js?v=20261202-8", "./assets/js/v11/speech.js?v=20261202-8",
  "./assets/js/data.js?v=20261202-1", "./assets/js/quiz.js?v=20261202-1", "./assets/js/tutor.js?v=20261202-1", "./assets/js/app.js?v=20261207-1",
  "./assets/js/media.js?v=20261203-1", "./assets/js/prints2.js?v=20261202-1",
  "./assets/js/home.js?v=20261203-1", "./assets/js/english.js?v=20261202-8",
  "./assets/js/learn.js?v=20261202-1", "./assets/js/roadmap.js?v=20261202-1", "./assets/js/exam.js?v=20261202-1", "./assets/og-share.png?v=3",
  "./assets/images/study-mascots-v1.png", "./assets/images/study-icon-v1.png",
  "./assets/images/bot-teacher.png", "./assets/images/bot-teacher-round.png", "./assets/images/v11/trio_cheer.png", "./assets/images/v11/trio_love.png", "./assets/images/v11/baram_best.png", "./assets/images/v11/baram_wow.png", "./assets/images/v11/him_good.png", "./assets/images/v11/him_laugh.png", "./assets/images/v11/him_oh.png", "./assets/images/v11/him_best.png", "./assets/images/v11/him_eat.png", "./assets/images/v11/him_sleep.png", "./assets/images/v11/him_study.png", "./assets/images/v11/him_run.png", "./assets/images/v11/him_love.png", "./assets/images/v11/him_what.png", "./assets/images/v11/him_aha.png", "./assets/images/v11/him_cry.png", "./assets/images/v11/him_cheer.png", "./assets/images/v11/him_thanks.png", "./assets/images/v11/him_sorry.png", "./assets/images/v11/him_bye.png", "./assets/images/v11/him_song.png", "./assets/images/v11/him_rain.png", "./assets/images/v11/him_angry.png", "./assets/images/v11/him_puppy.png", "./assets/images/v11/him_idea.png",
  "./assets/audio/bgm-01-frosty-window-jazz.mp3",
  "./assets/audio/bgm-02-snowfall-cafe.mp3",
  "./assets/audio/bgm-03-christmas-lights.mp3",
  "./assets/audio/bgm-04-slow-christmas-morning.mp3",
  "./assets/audio/bgm-05-warm-socks-morning.mp3",
  "./assets/css/library.css?v=20261207-2", "./assets/css/v11home.css?v=20261202-8",
  "./assets/css/mathlab.css?v=20261205-10",
  "./assets/css/englab.css?v=20261205-3",
  "./assets/css/kslab.css?v=20261206-2",
  "./assets/css/videos.css?v=20261205-1",
  "./assets/css/concept.css?v=20261207-1",
  "./assets/css/v12lab.css?v=20261206-6",
  "./assets/js/v12/index.js?v=20261206-1",
  "./assets/js/v11/v12lab.js?v=20261206-6",
  "./assets/js/concept-data.js?v=20261206-2",
  "./assets/js/concept-bundles.js?v=20261207-2",
  "./assets/js/concept.js?v=20261207-1",
  "./assets/concept/e1_kor.webp",
  "./assets/concept/e1_kor@2x.webp",
  "./assets/concept/e1_kor_2.webp",
  "./assets/concept/e1_kor_2@2x.webp",
  "./assets/concept/e1_kor_3.webp",
  "./assets/concept/e1_kor_3@2x.webp",
  "./assets/concept/e1_kor_4.webp",
  "./assets/concept/e1_kor_4@2x.webp",
  "./assets/concept/e1_math.webp",
  "./assets/concept/e1_math@2x.webp",
  "./assets/concept/e1_math_2.webp",
  "./assets/concept/e1_math_2@2x.webp",
  "./assets/concept/e1_int.webp",
  "./assets/concept/e1_int@2x.webp",
  "./assets/concept/e1_eng.webp",
  "./assets/concept/e2_kor.webp",
  "./assets/concept/e2_kor@2x.webp",
  "./assets/concept/e2_kor_2.webp",
  "./assets/concept/e2_kor_2@2x.webp",
  "./assets/concept/e2_kor_3.webp",
  "./assets/concept/e2_kor_3@2x.webp",
  "./assets/concept/e2_kor_4.webp",
  "./assets/concept/e2_kor_4@2x.webp",
  "./assets/concept/e2_math.webp",
  "./assets/concept/e2_math@2x.webp",
  "./assets/concept/e2_math_2.webp",
  "./assets/concept/e2_math_2@2x.webp",
  "./assets/concept/e2_math_3.webp",
  "./assets/concept/e2_math_3@2x.webp",
  "./assets/concept/e2_math_4.webp",
  "./assets/concept/e2_math_4@2x.webp",
  "./assets/concept/e2_int.webp",
  "./assets/concept/e2_int@2x.webp",
  "./assets/concept/e2_eng.webp",
  "./assets/concept/e3_kor.webp",
  "./assets/concept/e3_math.webp",
  "./assets/concept/e3_eng.webp",
  "./assets/concept/e3_soc.webp",
  "./assets/concept/e3_sci.webp",
  "./assets/concept/e4_kor.webp",
  "./assets/concept/e4_math.webp",
  "./assets/concept/e4_eng.webp",
  "./assets/concept/e4_soc.webp",
  "./assets/concept/e4_sci.webp",
  "./assets/images/lib/art/hi-french-revolution.jpg",
  "./assets/images/lib/cover/cl-three-kingdoms.jpg",
  "./assets/js/v11/learn-videos.js?v=20261205-1",
  "./assets/js/v11/videos.js?v=20261205-1",
  "./assets/js/v11/mathbank.js?v=20261205-4",
  "./assets/js/v11/mathlab.js?v=20261205-9",
  "./assets/js/v11/engbank.js?v=20261205-4",
  "./assets/js/v11/englab.js?v=20261205-9",
  "./assets/js/v11/ksbank.js?v=20261205-2",
  "./assets/js/v11/kslab.js?v=20261206-2",
  "./assets/js/v11/library/cover-manifest.js?v=20261207-1",
  "./assets/js/v11/library/covers.js?v=20261207-1",
  "./assets/js/v11/library/media.js?v=20261206-1",
  "./assets/js/v11/library/ui.js?v=20261206-6",
  "./assets/js/v11/library/data/classic.js?v=20261206-1",
  "./assets/js/v11/library/data/world.js?v=20261206-1",
  "./assets/js/v11/library/data/create.js?v=20261206-1",
  "./assets/js/v11/library/data/fairy.js?v=20261206-1",
  "./assets/js/v11/library/data/hero.js?v=20261206-1",
  "./assets/js/v11/library/data/korean.js?v=20261206-1",
  "./assets/js/v11/library/data/history.js?v=20261206-3",
  "./assets/js/v11/library/data/science.js?v=20261206-2",
  "./assets/js/v11/library/data/human.js?v=20261206-1",
  "./assets/js/v11/library/data/essay.js?v=20261206-1",
  "./assets/js/v11/library/data/school.js?v=20261206-1",
  "./assets/js/v11/library/data/plus.js?v=20261206-2",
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
