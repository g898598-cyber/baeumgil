/* ==========================================================
   삼둥올백 — 영상·음악 (media.js)
   · 유튜브 영상은 '가기' 버튼이 아니라 앱 화면 안에서 바로 재생합니다.
   · 임베드 재생이 실제로 되는 영상 ID만 넣었습니다(2026-12-01 실측).
   · 배경음악은 뮤직티가 정식 발매한 곡(mp3)을 앱에 내장했습니다.
   ========================================================== */
(function () {
  const OL = window.OL;

  /* ---------- 유튜브 영상 목록 ---------- */
  const V = (id, title, ch, dur, tag) => ({ id, title, ch, dur, tag });
  const VIDEOS = {
    phonics: [
      V("mO2tQvrqYHk", "A to Z 파닉스 스토리 (전체 모음)", "English Singsing", "57:46", "A~Z 통합"),
      V("RLEXMcdYtj0", "Phonics Song 1 (A~Z 알파벳 소리)", "English Singsing", "3:23", "노래로 소리 익히기"),
      V("mnMpjBvUopA", "ABC Phonics A to Z (26분 집중)", "English Singsing", "26:38", "집중 듣기"),
      V("4icYb-aTw9A", "Jolly Phonics Group 1 (s, a, t, i, p, n)", "Jolly Learning", "1:22", "첫소리 6개"),
      V("fScUJd9wSd0", "Jolly Phonics A~Z 소리와 동작", "Little Learners", "6:29", "42개 소리"),
      V("9C1qj06xduo", "Phonics Story A (A 소리 이야기)", "English Singsing", "5:09", "이야기로 익히기"),
      V("1xiU5bkuGnM", "Alphabet Song A~Z 모음", "English Singsing", "35:56", "알파벳 이름")
    ],
    kids: [
      V("KtXflZAwRIM", "로보카폴리와 함께 배우는 한글놀이 (자음)", "메가진 MEGAZINE", "25:42", "한글"),
      V("eiQGqnp_RhU", "처음 배우는 한글 읽기 1 (ㄱ~ㅅ)", "한글콩 이야기콩", "6:27", "한글"),
      V("Qxi-dPmsl-Q", "핑크퐁 1~10 숫자송 모음", "핑크퐁", "10:59", "수"),
      V("bmucw9XFFWg", "한자 8급송 (따라만 해도 외워져요)", "주니토니", "4:45", "한자"),
      V("pVRapRtXCGk", "한자송 모음 (연속 듣기)", "TOMTOMI", "9:03", "한자")
    ],
    elem: [
      V("Of4RaiNX3-M", "초3-2 수학 1단원 곱셈 핵심 정리", "초기공TV", "9:34", "수학"),
      V("4EkRRDHoh-A", "초3 두 자리 수 × 한 자리 수 (백점맞는수학)", "동아출판", "4:15", "수학"),
      V("CiabxMJQhWo", "초등 과학 실험·인강 (6학년 1학기)", "아꿈선 초등3분과학", "3:37", "과학"),
      V("08p26vfSiyM", "표면장력 실험 (초등 과학)", "아꿈선 초등3분과학", "5:05", "과학"),
      V("Pje4P_As74s", "파닉스 1강 · 영어 단어 읽는 법", "영어, 처음처럼", "8:45", "영어"),
      V("g1gmGncSv-o", "맛있는 초등 영어 파닉스 Day 1", "맛있는 스쿨", "6:36", "영어")
    ],
    mid: [
      V("76YZu24Seh8", "중학교 수학 5시간에 끝내기 (전체 정리)", "춘심이의 수학일기", "5:09:11", "수학"),
      V("wyB1UytmYOE", "중학 수학 혼공 로드맵 (독학의 모든 것)", "성장수학", "10:40", "수학·공부법"),
      V("cpX1_EPxGYY", "중학교 영어 문법 1학년 핵심", "와이더에듀", "3:23", "영어"),
      V("PVr5KTblSDs", "1시간에 끝내는 기초 영문법·구조 총정리", "어션영어", "1:10:32", "영어"),
      V("Ue3B9-g6BRo", "영문법 한 번에 정리 (중·고 공통)", "JK English", "24:16", "영어")
    ],
    high: [
      V("dhPgUqlqIKk", "수1 지수·로그 40분 완성", "설레는 수학", "41:13", "수학"),
      V("m8sC1hQGbaU", "수1 삼각함수 개념강의 (자이스토리)", "자이스토리", "33:04", "수학"),
      V("85p2rHDL6tk", "영어 독해를 한국어처럼 읽는 법", "빡쌤", "14:17", "영어"),
      V("Vvte0kxgl40", "영어 독해 95% 비밀 (읽기 전략)", "JK English", "35:07", "영어"),
      V("6LSFJ9wa3nw", "고등 영문법 3시간 총정리", "김희준영어TV", "3:07:46", "영어")
    ],
    hanja: [
      V("ZPzVei4jyOs", "기초 한자 50자 8급 동요 모아듣기", "신비한자", "8:10", "8급"),
      V("bmucw9XFFWg", "한자 8급송", "주니토니", "4:45", "8급"),
      V("pPnTbPylqyA", "새옹지마 (만화 고사성어)", "헉깨비", "3:45", "사자성어"),
      V("c5dJcSg5byU", "결초보은 (이야기로 배우는 사자성어)", "헉깨비", "4:33", "사자성어"),
      V("cKBakUR4uuo", "화룡점정 (만화 사자성어)", "헉깨비", "4:12", "사자성어")
    ],
    reading: [
      V("F-iL5qcVKiM", "‘OO기법’만 알면 논술이 쉬워요", "어디든학교", "11:58", "논술 기법"),
      V("a9KphytYyMQ", "집에서 하는 논술 — 글쓰기 치트키", "이지EASY 연구소", "18:40", "글쓰기"),
      V("hnrWSHnOJ2A", "초등 논술 학원, 꼭 필요한 9가지", "라온쌤 TV", "12:53", "논술 지도")
    ],
    books: [
      V("TYZGiWyuir4", "장수탕 선녀님 (백희나) 책 읽어주기", "꿀떡 선생님", "4:14", "그림책"),
      V("P9pNhcHgEDM", "산타 목욕탕 (창작동화 읽어주기)", "엄마책방", "11:54", "동화"),
      V("QjUuMbIChfA", "동화책 읽어주기 ‘엄마가 100명이라면’", "쑥유치원", "4:32", "동화")
    ],
    /* 영어도서관 — 미국식 레벨별 낭독·이야기 영상 */
    en_prek: [
      V("Q_axsM983nY", "The Very Hungry Caterpillar (Scholastic)", "Scholastic", "6:16", "그림책 낭독"),
      V("paw2RGSdwG0", "Brown Bear, Brown Bear, What Do You See?", "LolliPop", "3:04", "그림책 낭독")
    ],
    en_k: [
      V("dPUW1t9Gu4s", "The Kissing Hand (Storyline Online)", "StorylineOnline", "4:46", "그림책 낭독"),
      V("mz6o8b2bFd0", "The King of Kindergarten (Storyline)", "StorylineOnline", "6:19", "그림책 낭독")
    ],
    en_g1: [
      V("Nd2T8HnovoU", "Elephants Cannot Dance! (Mo Willems)", "Storytime Read Alouds", "5:01", "리더스"),
      V("9m1Ui-3Nt_4", "The Rooster Who Would Not Be Quiet!", "StorylineOnline", "9:15", "그림책 낭독")
    ],
    en_g2: [
      V("kMpJuwsQ4D0", "The Magician's Hat (Storyline Online)", "StorylineOnline", "8:51", "그림책 낭독"),
      V("To07TjBnrNY", "Maddi's Fridge (Storyline Online)", "StorylineOnline", "12:42", "그림책 낭독")
    ],
    en_g3: [
      V("qOLcOdHAeLA", "Magic Tree House 1 · Chapter 1", "New World English", "5:14", "챕터북"),
      V("xEnr0Jcxzek", "Memoirs of an Elf (Storyline Online)", "StorylineOnline", "10:01", "그림책 낭독")
    ],
    en_g4: [
      V("7z-J7kVB2S4", "Magic Tree House 1 전체 낭독", "Faerie Book Mama", "33:39", "챕터북"),
      V("HuEUTaacy_o", "Just SNOW Already! (Storyline Online)", "StorylineOnline", "5:16", "그림책 낭독")
    ],
    en_g5: [
      V("HWvxFFBBUMU", "Charlotte's Web · Chapter 1", "MindCandyBooks", "5:58", "고전 낭독"),
      V("SssC7pi_DQg", "Charlotte's Web · Chapter 1 (다른 낭독)", "The Letter Loft", "8:29", "고전 낭독")
    ],
    en_g6: [
      V("5mTUD6Z2-OE", "Where Should I Go — Level 3 graded reader", "English Storyland", "10:32", "단계별 읽기"),
      V("n6VxeusWfVo", "The Eldest Daughter — Level 3 story", "English Parlor", "24:27", "단계별 읽기")
    ],
    en_mid: [
      V("Wn_eBrIDUuc", "TED-Ed: Does grammar matter?", "TED-Ed", "4:39", "문법"),
      V("54prMaPn5Ls", "TED-Ed: How many verb tenses are there?", "TED-Ed", "4:28", "문법"),
      V("XakoA2D0Okw", "TED-Ed: When to use me, myself and I", "TED-Ed", "2:57", "문법")
    ],
    en_high: [
      V("XFhY4Vy3IHc", "TED-Ed: Why is English so confusing?", "TED-Ed", "5:34", "어원·어휘"),
      V("ptM7FzyjtRk", "TED-Ed: Grammar's great divide", "TED-Ed", "3:26", "문법"),
      V("65I_1sgTMLE", "TED-Ed: Why do we use 'they'?", "TED-Ed", "5:34", "문법")
    ]
  };

  /* 2026-12-01 · YouTube '아동용(Made for Kids)' 영상은 앱 안에 넣지 않고 유튜브에서 보기로 보냅니다.
     아동용 콘텐츠를 앱·웹에 삽입하면 YouTube 규정상 사이트를 '아동 대상'으로 자체 지정해야 하는데,
     이 앱은 만 13세 이상(학부모·학생) 대상이라 그 의무를 지지 않도록 임베드를 피합니다. */
  const KID_SETS = ["phonics", "kids", "hanja", "books",
                    "en_prek", "en_k", "en_g1", "en_g2", "en_g3", "en_g4", "en_g5", "en_g6"];
  Object.keys(VIDEOS).forEach((k) => {
    if (KID_SETS.indexOf(k) > -1) VIDEOS[k].forEach((v) => { v.kids = true; });
  });

  /* 알파블록스: 원본 채널이 '다른 사이트에서 재생'을 막아 두어 앱 안 재생이 되지 않습니다.
     → 앱에서는 같은 순서의 파닉스 학습을 자체 카드로 하고, 원본은 유튜브로 안내합니다. */
  const ALPHABLOCKS = [
    { lv: 1, color: "#E64A45", name: "Red Level 1", goal: "알파벳 이름과 첫소리 (s a t p i n m d)", id: "BScgKbbxObk", dur: "3:00" },
    { lv: 2, color: "#E8873A", name: "Orange Level 2", goal: "짧은 낱말 읽기 (CVC: cat, dog, sun)", id: "WMhNV50ekJ8", dur: "11:58" },
    { lv: 3, color: "#E0B22A", name: "Yellow Level 3", goal: "이중자음·이중모음 (sh, ch, ee, oa)", id: "Wp3va0hNI4w", dur: "11:58" },
    { lv: 4, color: "#3BA55D", name: "Green Level 4", goal: "네 글자 낱말과 문장 읽기", id: "_thd0hU1RiQ", dur: "20:20" },
    { lv: 5, color: "#2F7FE0", name: "Blue Level 5", goal: "긴 낱말·이야기 읽기", id: "t14EPuOcdbg", dur: "27:04" }
  ];

  /* ---------- 영상 카드 ---------- */
  const esc = OL.esc;

  function videoCard(v, extra = "") {
    const thumb = `<span class="vp-thumb" style="background-image:url('https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg')"></span>
        <span class="vp-shade"></span>
        <span class="vp-play" aria-hidden="true">${ICON_PLAY}</span>
        ${v.dur ? `<span class="vp-dur">${esc(v.dur)}</span>` : ""}
        ${v.tag ? `<span class="vp-tag">${esc(v.tag)}</span>` : ""}`;
    const poster = v.kids
      ? `<a class="vid-poster" href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(v.title)} — 유튜브에서 보기">
        ${thumb}
        <span class="vp-ext">유튜브에서 보기</span>
      </a>`
      : `<button class="vid-poster" data-act="vid-play" data-vid="${esc(v.id)}" data-title="${esc(v.title)}" aria-label="${esc(v.title)} 영상 재생">
        ${thumb}
      </button>`;
    return `<div class="vid-card ${extra}" data-vid="${v.id}">
      ${poster}
      <div class="vid-meta"><b>${esc(v.title)}</b><small>${esc(v.ch)}${v.kids ? " · 유튜브 새 창" : ""}</small></div>
    </div>`;
  }

  const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';

  function videoGrid(list, cls = "") {
    return `<div class="vid-grid ${cls}">${list.map((v) => videoCard(v)).join("")}</div>`;
  }

  function playInPlace(btn) {
    const card = btn.closest(".vid-card");
    const id = btn.dataset.vid;
    const title = btn.dataset.title || "";
    if (!card || !id) return;
    card.classList.add("is-playing");
    card.innerHTML = `<div class="vid-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0&playsinline=1&modestbranding=1" title="${esc(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe></div>
      <div class="vid-meta"><b>${esc(title)}</b><small>앱 안에서 재생 중 · 다른 영상을 누르면 이어서 바뀝니다</small></div>`;
    card.querySelector(".vid-frame iframe").addEventListener("load", () => card.classList.add("is-loaded"));
    const box = card.querySelector(".vid-frame");
    if (box && box.scrollIntoView) box.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  /* ---------- 배경음악 (뮤직티 · 정식 발매 연주곡 5곡) ----------
     2026-11-28 · 11-30 디스트로키드에 등록한 비종교 연주곡 13곡 중에서
     밝고 경쾌하면서도 차분한(요리·공부에 방해되지 않는) 5곡만 담았습니다.
     곡이 끝나면 다음 곡으로 넘어가 5곡이 계속 순환합니다. */
  const TRACKS = [
    { f: "assets/audio/bgm-01-frosty-window-jazz.mp3", t: "Frosty Window Jazz", s: "Frosty Jazz", a: "《Midnight Snow and Warm Cocoa》" },
    { f: "assets/audio/bgm-02-snowfall-cafe.mp3", t: "Snowfall on the Corner Cafe", s: "Snowfall Cafe", a: "《Christmas Lights and Coffee》" },
    { f: "assets/audio/bgm-03-christmas-lights.mp3", t: "Christmas Lights on Quiet Streets", s: "Christmas Lights", a: "《Christmas Lights and Coffee》" },
    { f: "assets/audio/bgm-04-slow-christmas-morning.mp3", t: "A Slow Christmas Morning", s: "Slow Morning", a: "《Christmas Lights and Coffee》" },
    { f: "assets/audio/bgm-05-warm-socks-morning.mp3", t: "Warm Socks Morning", s: "Warm Socks", a: "《Midnight Snow and Warm Cocoa》" }
  ];
  const state = { i: 0, on: false, started: false, audio: null };
  const VOLUME = 0.24;        /* 은은하게 — 앱 기본 볼륨 */
  const DUCK_VOLUME = 0.06;   /* TTS·효과음이 나오는 동안만 확 낮춘다 */

  function audio() {
    if (state.audio) return state.audio;
    const a = new Audio();
    a.autoplay = false;   /* 2026-12-22 #81110 — 저절로 재생하지 않는다 */
    a.preload = "none";
    a.loop = false;
    a.volume = VOLUME;
    a.addEventListener("ended", () => next(true));
    /* 2027-01-01 #104121 — 상단 미디어 카드: 재생 중엔 playing, 멈추면 paused(오른쪽으로 밀어 지우기 가능) */
    a.addEventListener("play", () => { mediaSessionOn(); mediaSessionState("playing"); });
    a.addEventListener("pause", () => { if (a.getAttribute("src")) mediaSessionState("paused"); });
    state.audio = a;
    return a;
  }

  /* 2027-01-01 #104121 — 상단 미디어 카드 완전 종료(teardown):
     상태 none · 메타데이터 없음 · 조작 핸들러 해제로 카드를 즉시 내립니다. */
  const MS_ACTIONS = ["play", "pause", "stop", "seekbackward", "seekforward", "seekto", "previoustrack", "nexttrack"];
  function mediaSessionState(st) {
    try { if (navigator.mediaSession) navigator.mediaSession.playbackState = st; } catch (e) { }
  }
  function mediaSessionClear() {
    try {
      const m = navigator.mediaSession; if (!m) return;
      try { m.playbackState = "none"; } catch (e) { }
      try { m.metadata = null; } catch (e) { }
      try { if (typeof m.setPositionState === "function") m.setPositionState(); } catch (e) { }
      for (let i = 0; i < MS_ACTIONS.length; i++) { try { m.setActionHandler(MS_ACTIONS[i], null); } catch (e) { } }
    } catch (e) { }
  }
  function mediaSessionOn() {
    try {
      const m = navigator.mediaSession; if (!m) return;
      const t = TRACKS[state.i];
      try { if (typeof MediaMetadata !== "undefined") m.metadata = new MediaMetadata({ title: t.t, artist: "뮤직티 (Music Tea)", album: t.a }); } catch (e) { }
      try { m.setActionHandler("play", function () { state.on = true; play(); }); } catch (e) { }
      try { m.setActionHandler("pause", function () { pause(); }); } catch (e) { }
      try { m.setActionHandler("stop", function () { stopAll(); }); } catch (e) { }
      try { m.setActionHandler("nexttrack", function () { if (state.on) next(true); }); } catch (e) { }
    } catch (e) { }
  }
  /* 완전 정지 — 소리·src·미디어 카드를 모두 내립니다 */
  function stopAll() {
    try { const a = state.audio; if (a) { a.pause(); a.currentTime = 0; a.removeAttribute("src"); a.load(); } } catch (e) { }
    state.on = false;
    mediaSessionClear();
    paint();
  }

  function load(autoplay) {
    const a = audio();
    a.src = TRACKS[state.i].f;
    if (autoplay) play();
  }

  /* 2026-12-22 #81110·#81122 — [♪ 음악감상] 버튼을 직접 누른 그 순간에만 소리가 난다.
     버튼 클릭(길게 눌러 다음 곡·곡 선택 포함) 핸들러가 userGesture 를 켜 둔 동안이 아니면
     play() 는 아무 일도 하지 않는다. 앱을 열거나 화면을 옮길 때는 어떤 경로로도 재생되지 않는다. */
  let userGesture = false;
  function withGesture(fn) { userGesture = true; try { return fn(); } finally { userGesture = false; } }

  function play() {
    /* 이미 [음악감상] 버튼으로 켜 둔 곡이 이어질 때(state.on)만 예외 — 그 밖에는 버튼을 누른 순간만 */
    if (!userGesture && !state.on) { state.on = false; paint(); return; }
    const a = audio();
    if (!a.src) a.src = TRACKS[state.i].f;
    a.volume = VOLUME;
    const p = a.play();
    if (p && p.catch) p.catch(() => { state.on = false; paint(); });
    state.on = true;
    state.started = true;
    paint();
  }

  function pause() {
    if (state.audio) state.audio.pause();
    state.on = false;
    paint();
  }

  function toggle() {
    if (!state.started) { play(); return; }
    if (state.on) pause();
    else play();
  }

  function next(auto) {
    state.i = (state.i + 1) % TRACKS.length;
    load(state.on || auto);
    if (!auto) OL.toast("다음 곡 · " + TRACKS[state.i].t);
    paint();
  }

  function paint() {
    document.querySelectorAll("[data-bgm-name]").forEach((el) => {
      el.textContent = TRACKS[state.i].s || TRACKS[state.i].t;
    });
    document.querySelectorAll("[data-act='bgm-toggle']").forEach((el) => {
      el.setAttribute("aria-pressed", String(state.on));
      el.classList.toggle("is-on", state.on);
      const pill = el.closest ? el.closest(".music-pill") : null;
      if (pill) pill.classList.toggle("is-on", state.on);
      el.setAttribute("aria-label", "음악감상 — " + TRACKS[state.i].t + (state.on ? " · 끄기" : " · 켜기"));
      if (el.hasAttribute("data-bgm-hold")) el.title = "뮤직티 · " + TRACKS[state.i].t + " (" + (state.i + 1) + "/" + TRACKS.length + ")";
    });
    document.querySelectorAll("[data-track-row]").forEach((row) => {
      row.classList.toggle("is-on", Number(row.dataset.trackRow) === state.i && state.on);
    });
    const num = document.querySelector("[data-bgm-num]");
    if (num) num.textContent = (state.i + 1) + "/" + TRACKS.length;
  }

  /* ---------- TTS·효과음이 나오는 동안 BGM을 낮춘다 ----------
     안드로이드 WebView는 네이티브 AndroidTTS라 끝나는 시각을 알려주지 않습니다.
     그래서 말하는 글자 수로 예상 시간을 잡아 그동안만 볼륨을 낮추고 되돌립니다. */
  let duckTimer = null;
  function duck(ms) {
    const a = state.audio;
    if (a && state.on) a.volume = DUCK_VOLUME;
    clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      const b = state.audio;
      if (b && state.on) b.volume = VOLUME;
    }, Math.max(900, Math.min(15000, ms || 1200)));
  }
  function hookSay() {
    const S = window.OLSAY;
    if (!S || S.__bgmDuck) return;
    const origSay = S.say;
    const origStop = S.stop;
    S.say = function (text, opts) {
      const r = origSay.apply(S, arguments);
      const t = String(text || "").trim();
      if (t) duck(800 + t.length * 200);
      return r;
    };
    if (typeof origStop === "function") {
      S.stop = function () {
        const r = origStop.apply(S, arguments);
        clearTimeout(duckTimer);
        const a = state.audio;
        if (a && state.on) a.volume = VOLUME;
        return r;
      };
    }
    S.__bgmDuck = true;
  }
  hookSay();

  /* 2026-12-09 · 2026-12-22 #81110·#81122 — 앱에 들어와도 음악은 켜지 않는다.
     위쪽 [♪ 음악감상] 버튼을 눌렀을 때만 재생·정지합니다.
     (예전에는 진입 350ms 뒤 자동 재생, 첫 터치·키 입력에서도 저절로 켜졌습니다 — 그 두 가지를 없앴고,
     저장된 설정(localStorage)을 읽어 상태를 바꾸는 코드도 이제 두지 않습니다.) */

  function rememberOff() {
    try {
      const s = JSON.parse(localStorage.getItem("baeumgil.v1") || "{}");
      s.bgm = state.on ? "on" : "off";
      localStorage.setItem("baeumgil.v1", JSON.stringify(s));
      if (OL.store) OL.store.bgm = s.bgm;
    } catch (e) { }
  }

  /* ---------- 음악 시트 ---------- */
  function musicSheet() {
    OL.openSheet(`<div class="sheet-head"><h2>공부방 배경음악</h2><button class="icon-btn" data-close aria-label="닫기">${OL.ICONS.plus}</button></div>
      <p class="sheet-lead">뮤직티가 정식 발매한 연주곡 5곡을 담았습니다. 밝고 잔잔한 카페·스터디 톤이라 공부하는 동안 은은하게 깔리고, 말소리(발음 재생)가 나오면 자동으로 줄어듭니다.</p>
      <div class="track-list">
        ${TRACKS.map((t, i) => `<button class="track-row ${state.i === i && state.on ? "is-on" : ""}" data-act="bgm-pick" data-i="${i}" data-track-row="${i}">
          <span class="tr-no">${i + 1}</span>
          <span class="tr-t"><b>${esc(t.t)}</b><small>뮤직티 · ${esc(t.a)}</small></span>
          <span class="tr-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        </button>`).join("")}
      </div>
      <div class="sheet-actions">
        <button class="btn-ghost" data-act="bgm-next">다음 곡</button>
        <button class="btn-primary" data-act="bgm-toggle">${state.on ? "일시정지" : "재생"}</button>
      </div>
      <p class="sheet-note">음악은 화면을 옮겨도 계속 재생됩니다. 홈 위쪽 음악 버튼으로 켜고 끄거나, 옆의 ⏭ 버튼으로 곡을 넘길 수 있어요.</p>`);
  }

  /* ---------- 핸들러 ---------- */
  window.OLH = window.OLH || {};
  /* 길게 누르면(0.6초) 다음 곡 — 글자 없이 작은 음표 버튼만 있는 화면에서도 곡을 넘길 수 있게 */
  let holdT = null, holdFired = false;
  document.addEventListener("pointerdown", (e) => {
    const el = e.target && e.target.closest ? e.target.closest("[data-bgm-hold]") : null;
    if (!el) return;
    holdFired = false;
    clearTimeout(holdT);
    holdT = setTimeout(() => { holdFired = true; withGesture(() => next(false)); }, 600);
  }, true);
  ["pointerup", "pointercancel", "pointerleave"].forEach((n) =>
    document.addEventListener(n, () => clearTimeout(holdT), true));

  Object.assign(window.OLH, {
    "vid-play": (t) => { playInPlace(t); return true; },
    "bgm-toggle": () => {
      if (holdFired) { holdFired = false; return true; }
      withGesture(toggle); rememberOff(); OL.rerenderPills();
      if (state.on) OL.toast("♪ " + TRACKS[state.i].t + " · " + (state.i + 1) + "/" + TRACKS.length + " — 길게 누르면 다음 곡");
      const sheetBtn = document.querySelector(".sheet .btn-primary[data-act='bgm-toggle']");
      if (sheetBtn) sheetBtn.textContent = state.on ? "일시정지" : "재생";
      return true;
    },
    "bgm-next": () => { withGesture(() => next(false)); return true; },
    "bgm-sheet": () => { musicSheet(); return true; },
    "bgm-pick": (t) => {
      state.i = Number(t.dataset.i);
      withGesture(play); rememberOff(); OL.rerenderPills();
      document.querySelectorAll("[data-track-row]").forEach((r) => r.classList.toggle("is-on", Number(r.dataset.trackRow) === state.i));
      return true;
    }
  });

  window.OLMedia = { VIDEOS, ALPHABLOCKS, videoCard, videoGrid, TRACKS, bgm: state, musicSheet, bgmNext: () => next(false), bgmDuck: duck };
})();
