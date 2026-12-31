/* 삼둥올백: 최신 화면을 우선하고, 오프라인에서는 저장된 자료를 엽니다. */
const CACHE = "samdung-olbaek-v253";
const PREFIX = "samdung-olbaek-";
const ASSETS = [
  "./", "./index.html", "./manifest.json",
  "./assets/css/app.css", "./assets/css/refresh.css?v=20261202-4", "./assets/css/app.css?v=20261202-1",
  "./assets/css/design.css?v=20261202-1",
  "./assets/css/upgrade.css?v=20261223-1", "./assets/css/v11.css?v=20261224-1", "./assets/fonts/PretendardVariable.woff2",
  "./assets/js/v11/curriculum.js?v=20261221-1", "./assets/js/v11/mathgen.js?v=20261202-2",
  "./assets/js/v11/content.js?v=20261202-2", "./assets/js/v11/characters.js?v=20261202-5",
  "./assets/js/v11/news-data.js?v=20261231-2", "./assets/js/v11/books-data.js?v=20261202-2",
  "./assets/js/v11/app.js?v=20261229-de3", "./assets/js/v11/speech.js?v=20261226-3", "./assets/js/v11/audio-continuity.js?v=20261229-lib2",
  "./assets/images/v11/icon-math.svg", "./assets/images/v11/icon-flag.svg", "./assets/images/v11/icon-soc.svg", "./assets/images/v11/icon-blog.svg",
  "./assets/js/data.js?v=20261202-1", "./assets/js/quiz.js?v=20261202-1", "./assets/js/tutor.js?v=20261202-1", "./assets/js/share.js?v=5", "./assets/js/app.js?v=20261227-back1",
  "./assets/js/media.js?v=20261222-1", "./assets/js/prints2.js?v=20261202-1",
  "./assets/js/home.js?v=20261203-1", "./assets/js/english.js?v=20261221-1",
  "./assets/js/learn.js?v=20261202-1", "./assets/js/roadmap.js?v=20261224-1", "./assets/js/exam.js?v=20261202-1", "./assets/og-share.png?v=4",
  "./assets/images/study-mascots-v1.png", "./assets/images/study-icon-v1.png?v=4", "./assets/images/study-icon-maskable-512.png?v=4",
  "./assets/images/bot-teacher.png", "./assets/images/bot-teacher-round.png", "./assets/images/v11/trio_cheer.png", "./assets/images/v11/trio_love.png", "./assets/images/v11/baram_best.png", "./assets/images/v11/baram_wow.png", "./assets/images/v11/him_good.png", "./assets/images/v11/him_laugh.png", "./assets/images/v11/him_oh.png", "./assets/images/v11/him_best.png", "./assets/images/v11/him_eat.png", "./assets/images/v11/him_sleep.png", "./assets/images/v11/him_study.png", "./assets/images/v11/him_run.png", "./assets/images/v11/him_love.png", "./assets/images/v11/him_what.png", "./assets/images/v11/him_aha.png", "./assets/images/v11/him_cry.png", "./assets/images/v11/him_cheer.png", "./assets/images/v11/him_thanks.png", "./assets/images/v11/him_sorry.png", "./assets/images/v11/him_bye.png", "./assets/images/v11/him_song.png", "./assets/images/v11/him_rain.png", "./assets/images/v11/him_angry.png", "./assets/images/v11/him_puppy.png", "./assets/images/v11/him_idea.png",
  "./assets/audio/bgm-01-frosty-window-jazz.mp3",
  "./assets/audio/bgm-02-snowfall-cafe.mp3",
  "./assets/audio/bgm-03-christmas-lights.mp3",
  "./assets/audio/bgm-04-slow-christmas-morning.mp3",
  "./assets/audio/bgm-05-warm-socks-morning.mp3",
  "./assets/audio/hanlib/hr-yu-gwansun.mp3",
  "./assets/css/library.css?v=20261231-lib3", "./assets/css/enlevel.css?v=20261224-1", "./assets/css/v11home.css?v=20261229-2",
  "./assets/css/hanja.css?v=20261216-6",
  "./assets/js/v11/hanja/hanja-data.js?v=20261209-1",
  "./assets/js/v11/hanja/hanja.js?v=20261224-1",
  "./assets/js/v11/enlib/en1.js?v=20261209-1",
  "./assets/js/v11/enlib/en2.js?v=20261209-1",
  "./assets/js/v11/enlib/en3.js?v=20261209-2",
  "./assets/js/v11/enlib/en4.js?v=20261209-2",
  "./assets/css/enbook.css?v=20261229-lib2",
  "./assets/js/v11/enlib/enbook_lp_data.js?v=20261218-1",
  "./assets/js/v11/enlib/enbook_more_data.js?v=20261221-1",
  "./assets/js/v11/enlib/enbook_more2_data.js?v=20261221-1",
  "./assets/js/v11/enlib/enbook_more3_data.js?v=20261221-1",
  "./assets/js/v11/enlib/enbook_more4_data.js?v=20261221-1",
  "./assets/js/v11/enlib/enbook_more5_data.js?v=20261221-1",
  "./assets/js/v11/enlib/enbook_more6_data.js?v=20261221-1",
  "./assets/js/v11/enlib/enbook_more7_data.js?v=20261221-1",
  "./assets/js/v11/enlib/enbook_more8_data.js?v=20261222-1",
  "./assets/js/v11/enlib/enbook_more9_data.js?v=20261222-1",
  "./assets/js/v11/enlib/enbook_more10_data.js?v=20261222-1",
  "./assets/js/v11/enlib/enbook_more11_data.js?v=20261222-1",
  "./assets/js/v11/enlib/enbook_more12_data.js?v=20261222-1",
  "./assets/js/v11/enlib/enbook_more13_data.js?v=20261222-1",
  "./assets/js/v11/enlib/enbook_more14_data.js?v=20261222-2",
  "./assets/js/v11/enlib/enbook.js?v=20261229-lib2",
  "./assets/js/v11/enlib/enlib.js?v=20261229-lib2",
  "./assets/js/v11/enlib/enlevel.js?v=20261226-3",
  "./assets/audio/enlevel/q04.mp3",
  "./assets/audio/enlevel/q08.mp3",
  "./assets/css/mathlab.css?v=20261205-10",
  "./assets/css/englab.css?v=20261205-3",
  "./assets/css/kslab.css?v=20261206-2",
  "./assets/css/videos.css?v=20261226-1",
  "./assets/css/concept.css?v=20261207-1",
  "./assets/css/notes.css?v=20261223-1",
  "./assets/css/v12lab.css?v=20261226-6",
  "./assets/js/v12/index.js?v=20261226-6",
  "./assets/css/unit-reports.css?v=1", "./assets/js/v11/unit-reports.js?v=3",
  "./assets/js/v11/v12lab.js?v=20261226-report1",
  "./assets/css/wordbook.css?v=20261224-1",
  "./assets/js/v11/wordbook/wordbook.js?v=20261224-1",
  "./assets/js/v11/wordbook/wb-elem.js?v=20261223-1",
  "./assets/js/v11/wordbook/wb-mid.js?v=20261223-1",
  "./assets/js/v11/wordbook/wb-high.js?v=20261223-1",
  "./assets/css/world.css?v=20261224-1",
  "./assets/js/v11/world/world-data.js?v=20261231-2",
  "./assets/js/v11/world/quiz-data.js?v=20261223-1",
  "./assets/js/v11/world/world.js?v=20261224-1",
  "./assets/js/v11/botdrag.js?v=20261223-1",
  "./assets/js/concept-data.js?v=20261206-2",
  "./assets/js/concept-bundles.js?v=20261207-6",
  "./assets/js/concept.js?v=20261224-1",
  "./assets/js/v11/notes-data.js?v=20261226-6",
  "./assets/js/v11/notes-diagrams.js?v=20261219-2",
  "./assets/js/v11/notes-figs.js?v=20261223-1",
  "./assets/js/v11/notes-rich.js?v=20261221-4",
  "./assets/js/v11/notes.js?v=20261223-1",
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
  "./assets/concept/e3_kor@2x.webp",
  "./assets/concept/e3_kor_2.webp",
  "./assets/concept/e3_kor_2@2x.webp",
  "./assets/concept/e3_kor_3.webp",
  "./assets/concept/e3_kor_3@2x.webp",
  "./assets/concept/e3_kor_4.webp",
  "./assets/concept/e3_kor_4@2x.webp",
  "./assets/concept/e3_math.webp",
  "./assets/concept/e3_math@2x.webp",
  "./assets/concept/e3_math_2.webp",
  "./assets/concept/e3_math_2@2x.webp",
  "./assets/concept/e3_math_3.webp",
  "./assets/concept/e3_math_3@2x.webp",
  "./assets/concept/e3_math_4.webp",
  "./assets/concept/e3_math_4@2x.webp",
  "./assets/concept/e3_eng.webp",
  "./assets/concept/e3_eng@2x.webp",
  "./assets/concept/e3_eng_2.webp",
  "./assets/concept/e3_eng_2@2x.webp",
  "./assets/concept/e3_soc.webp",
  "./assets/concept/e3_soc@2x.webp",
  "./assets/concept/e3_soc_2.webp",
  "./assets/concept/e3_soc_2@2x.webp",
  "./assets/concept/e3_sci.webp",
  "./assets/concept/e3_sci@2x.webp",
  "./assets/concept/e3_sci_2.webp",
  "./assets/concept/e3_sci_2@2x.webp",
  "./assets/concept/e4_kor.webp",
  "./assets/concept/e4_kor@2x.webp",
  "./assets/concept/e4_kor_2.webp",
  "./assets/concept/e4_kor_2@2x.webp",
  "./assets/concept/e4_kor_3.webp",
  "./assets/concept/e4_kor_3@2x.webp",
  "./assets/concept/e4_kor_4.webp",
  "./assets/concept/e4_kor_4@2x.webp",
  "./assets/concept/e4_math.webp",
  "./assets/concept/e4_math@2x.webp",
  "./assets/concept/e4_math_2.webp",
  "./assets/concept/e4_math_2@2x.webp",
  "./assets/concept/e4_math_3.webp",
  "./assets/concept/e4_math_3@2x.webp",
  "./assets/concept/e4_math_4.webp",
  "./assets/concept/e4_math_4@2x.webp",
  "./assets/concept/e4_soc.webp",
  "./assets/concept/e4_soc@2x.webp",
  "./assets/concept/e4_soc_2.webp",
  "./assets/concept/e4_soc_2@2x.webp",
  "./assets/concept/e4_sci.webp",
  "./assets/concept/e4_sci@2x.webp",
  "./assets/concept/e4_sci_2.webp",
  "./assets/concept/e4_sci_2@2x.webp",
  "./assets/concept/e4_eng.webp",
  "./assets/concept/e4_eng@2x.webp",
  "./assets/concept/e4_eng_2.webp",
  "./assets/concept/e4_eng_2@2x.webp",
  "./assets/concept/e5_kor_1a.webp",
  "./assets/concept/e5_kor_1a@2x.webp",
  "./assets/concept/e5_kor_1b.webp",
  "./assets/concept/e5_kor_1b@2x.webp",
  "./assets/concept/e5_kor_2a.webp",
  "./assets/concept/e5_kor_2a@2x.webp",
  "./assets/concept/e5_kor_2b.webp",
  "./assets/concept/e5_kor_2b@2x.webp",
  "./assets/concept/e5_math_1a.webp",
  "./assets/concept/e5_math_1a@2x.webp",
  "./assets/concept/e5_math_1b.webp",
  "./assets/concept/e5_math_1b@2x.webp",
  "./assets/concept/e5_math_2a.webp",
  "./assets/concept/e5_math_2a@2x.webp",
  "./assets/concept/e5_math_2b.webp",
  "./assets/concept/e5_math_2b@2x.webp",
  "./assets/concept/e5_soc_1.webp",
  "./assets/concept/e5_soc_1@2x.webp",
  "./assets/concept/e5_soc_2.webp",
  "./assets/concept/e5_soc_2@2x.webp",
  "./assets/concept/e5_sci_1.webp",
  "./assets/concept/e5_sci_1@2x.webp",
  "./assets/concept/e5_sci_2.webp",
  "./assets/concept/e5_sci_2@2x.webp",
  "./assets/concept/e5_eng_1.webp",
  "./assets/concept/e5_eng_1@2x.webp",
  "./assets/concept/e5_eng_2.webp",
  "./assets/concept/e5_eng_2@2x.webp",
  "./assets/concept/e6_kor_1a.webp",
  "./assets/concept/e6_kor_1a@2x.webp",
  "./assets/concept/e6_kor_1b.webp",
  "./assets/concept/e6_kor_1b@2x.webp",
  "./assets/concept/e6_kor_2a.webp",
  "./assets/concept/e6_kor_2a@2x.webp",
  "./assets/concept/e6_kor_2b.webp",
  "./assets/concept/e6_kor_2b@2x.webp",
  "./assets/concept/e6_math_1a.webp",
  "./assets/concept/e6_math_1a@2x.webp",
  "./assets/concept/e6_math_1b.webp",
  "./assets/concept/e6_math_1b@2x.webp",
  "./assets/concept/e6_math_2a.webp",
  "./assets/concept/e6_math_2a@2x.webp",
  "./assets/concept/e6_math_2b.webp",
  "./assets/concept/e6_math_2b@2x.webp",
  "./assets/concept/e6_soc_1.webp",
  "./assets/concept/e6_soc_1@2x.webp",
  "./assets/concept/e6_soc_2.webp",
  "./assets/concept/e6_soc_2@2x.webp",
  "./assets/concept/e6_sci_1.webp",
  "./assets/concept/e6_sci_1@2x.webp",
  "./assets/concept/e6_sci_2.webp",
  "./assets/concept/e6_sci_2@2x.webp",
  "./assets/concept/e6_eng_1.webp",
  "./assets/concept/e6_eng_1@2x.webp",
  "./assets/concept/e6_eng_2.webp",
  "./assets/concept/e6_eng_2@2x.webp",
  "./assets/images/lib/art/hi-french-revolution.jpg",
  "./assets/images/lib/cover/cl-three-kingdoms.jpg",
  "./assets/js/v11/learn-videos.js?v=20261205-1",
  "./assets/js/v11/unit-videos.js?v=20261226-6",
  "./assets/js/v11/videos.js?v=20261226-junior2",
  "./assets/js/v11/botsearch.js?v=20261226-6",
  "./assets/js/v11/mathbank.js?v=20261205-4",
  "./assets/js/v11/mathlab.js?v=20261205-9",
  "./assets/js/v11/engbank.js?v=20261205-4",
  "./assets/js/v11/englab.js?v=20261205-9",
  "./assets/js/v11/ksbank.js?v=20261205-2",
  "./assets/js/v11/kslab.js?v=20261206-2",
  "./assets/js/v11/library/cover-manifest.js?v=20261231-2",
  "./assets/js/v11/library/covers.js?v=20261216-3",
  "./assets/js/v11/library/media.js?v=20261206-1",
  "./assets/js/v11/library/ui.js?v=20261231-lib3",
  "./assets/js/v11/library/data/yellowumbrella.js?v=20261231-2",
  "./assets/js/v11/library/data/redribbon.js?v=20261231-1",
  "./assets/js/v11/library/data/classic.js?v=20261216-2",
  "./assets/images/lib/cover/cr-yellow-umbrella.jpg",
  "./assets/images/lib/book/cr-yellow-umbrella/p1.webp",
  "./assets/images/lib/book/cr-yellow-umbrella/p2.webp",
  "./assets/images/lib/book/cr-yellow-umbrella/p3.webp",
  "./assets/images/lib/book/cr-yellow-umbrella/p4.webp",
  "./assets/images/lib/book/cr-yellow-umbrella/p5.webp",
  "./assets/images/lib/book/cr-yellow-umbrella/p6.webp",
  "./assets/images/lib/cover/cr-red-ribbon.jpg",
  "./assets/images/lib/book/cr-red-ribbon/p1.webp",
  "./assets/images/lib/book/cr-red-ribbon/p2.webp",
  "./assets/images/lib/book/cr-red-ribbon/p3.webp",
  "./assets/images/lib/book/cr-red-ribbon/p4.webp",
  "./assets/images/lib/book/cr-red-ribbon/p5.webp",
  "./assets/images/lib/book/cr-red-ribbon/p6.webp",
  "./assets/js/v11/library/data/world.js?v=20261216-5",
  "./assets/js/v11/library/data/create.js?v=20261223-1",
  "./assets/js/v11/library/data/fairy.js?v=20261223-1",
  "./assets/js/v11/library/data/hero.js?v=20261221-2",
  "./assets/js/v11/library/data/korean.js?v=20261216-2",
  "./assets/js/v11/library/data/history.js?v=20261216-3",
  "./assets/js/v11/library/data/science.js?v=20261216-3",
  "./assets/js/v11/library/data/human.js?v=20261216-4",
  "./assets/js/v11/library/data/essay.js?v=20261216-4",
  "./assets/js/v11/library/data/school.js?v=20261216-2",
  "./assets/js/v11/library/data/plus.js?v=20261216-3",
  "./assets/js/v11/library/data/upgrade1.js?v=20261221-2",
  "./assets/js/v11/library/data/upgrade2.js?v=20261221-1",
  "./assets/js/v11/library/data/upgrade3.js?v=20261221-1",
  "./assets/js/v11/library/data/upgrade4.js?v=20261221-1",
  "./assets/js/v11/library/data/upgrade5.js?v=20261221-1",
  "./assets/js/v11/library/data/upgrade6.js?v=20261221-1",
  "./assets/js/v11/library/data/upgrade7.js?v=20261223-1",
  "./assets/js/v11/library/data/upgrade8.js?v=20261223-1",
  "./assets/js/v11/library/data/upgrade9.js?v=20261223-1",
  "./assets/js/v11/library/data/upgrade10.js?v=20261222-1",
  "./assets/js/v11/library/data/upgrade11.js?v=20261222-1",
  "./assets/js/v11/library/data/upgrade12.js?v=20261222-1",
  "./assets/js/v11/library/data/upgrade13.js?v=20261222-1",
  "./assets/js/v11/library/data/upgrade14.js?v=20261222-2",
  "./assets/js/v11/library/data/upgrade15.js?v=20261222-3",
  "./assets/images/lib/trio-cheer.png",
  "./assets/images/lib/boy-best.png",
  "./assets/images/lib/girl-study.png",
  "./assets/images/lib/girl-idea.png",
  "./assets/images/lib/girl-love.png",
  "./assets/images/lib/girl-thanks.png"
];
self.addEventListener("install", event => {
  /* 2026-12-21 2차 — cache.addAll 은 한 파일이라도 실패(일시 503·중복 등)하면 설치 전체가 무산되어
     서비스 워커가 사라졌습니다. 파일별로 담고, 실패한 파일은 건너뛰어 설치가 늘 되게 합니다. */
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(ASSETS.map(async a => {
      try {
        const res = await fetch(a, { cache: "reload" });
        if (res && res.ok) await cache.put(a, res.clone());
      } catch (e) { }
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  /* 2026-12-29 — 도서관 낭독 음성(TTS) 중계: 구글 음성은 다른 사이트 주소(Referer)가 붙으면 404 로 거절하므로
     서비스워커가 Referer 없이 받아 그대로 오디오로 돌려줍니다 (빛든말씀 성경 음성 중계와 같은 방식).
     도서관 <audio id="libAudio"> 가 170자 이하 음성 조각을 이 중계(tts?q=)로 받아 이어 재생합니다. */
  if (url.pathname.endsWith("/tts")) {
    const q = url.searchParams.get("q") || "";
    event.respondWith((async () => {
      const target = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ko&q=" + encodeURIComponent(q);
      try {
        const res = await fetch(target, { mode: "no-cors", referrerPolicy: "no-referrer", cache: "no-store" });
        if (res && (res.ok || res.type === "opaque")) return res;
      } catch (e) { }
      return new Response("", { status: 502 });
    })());
    return;
  }
  if (request.headers.has("range") || request.destination === "audio" || /\.(mp3|m4a|ogg|wav)$/i.test(url.pathname)) return;
  /* 2026-12-23 v221 — 자동 최신 반영:
     · 화면(navigate · index.html)과 .js · .css 는 네트워크 우선(fetch(req, {cache:'no-store'})),
       오프라인·실패 시에만 저장해 둔 캐시로 폴백
     · 이미지·폰트 등 나머지는 캐시 우선(빠르고 오프라인에서도 그대로) */
  const isHTML = request.mode === "navigate" || /\/index\.html$/i.test(url.pathname) || url.pathname === new URL(self.registration.scope).pathname || url.pathname.endsWith("/");
  const isCode = /\.(js|css)$/i.test(url.pathname);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isHTML || isCode) {
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response && response.status === 200 && response.type === "basic") {
          try { await cache.put(request, response.clone()); } catch (e) { }
        }
        return response;
      } catch (error) {
        const saved = (await cache.match(request)) || (await cache.match(request, { ignoreSearch: true }));
        if (saved) return saved;
        if (isHTML) return (await cache.match("./index.html")) || (await cache.match("./")) || Response.error();
        return Response.error();
      }
    }
    const hit = (await cache.match(request)) || (await cache.match(request, { ignoreSearch: true }));
    if (hit) return hit;
    try {
      const response = await fetch(request);
      if (response && response.status === 200 && response.type === "basic") {
        try { await cache.put(request, response.clone()); } catch (e) { }
      }
      return response;
    } catch (error) {
      return Response.error();
    }
  })());
});
