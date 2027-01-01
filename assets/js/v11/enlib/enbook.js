/* ==========================================================
   삼둥올백 영어도서관 — 책 모양 리더 (enbook.js)
   · 승인된 1장 시안(책 모양 UI: 미색 종이·금박 테두리·폰 1쪽/넓은 화면 2쪽 펼침)을
     The Little Prince 전체(6챕터 × 3쪽)에 적용합니다.
   · 데이터: window.OLENBOOK_DATA[bookId] = { chapters:[{no,title,pages:[{paras,vignette,img}],audio,dur,spans}] }
   · 낭독: 챕터 MP3 + 쪽별 spans(초) — 재생 중 spans 경계를 지나면 책장이 자동으로 넘어갑니다.
   · 배경음악: 대표님 자작곡 Moonlit Chapel Bells — 누를 때만(수동 토글), 2026-12-23부터 0.03으로 아주 잔잔히.
   · 다른 책들은 enlib.js 의 기존 읽기 화면(lb-reader)을 그대로 씁니다(has(id)가 false).
   ========================================================== */
(function () {
  "use strict";
  var DATA = window.OLENBOOK_DATA || {};
  var BGM_SRC = "assets/audio/enlib/moonlit_chapel_bells.mp3";
  /* 2026-12-23 — 영어도서관 책 듣기 배경음악이 너무 크다는 대표님 지적으로 0.14·0.22 → 0.03 */
  var BGM_VOL = 0.03;
  var PAGE_KEY_PREFIX = "olbaek.enbook.";
  var active = null, detached = null;
  /* 2026-12-29 vc25 — 앱 네이티브 재생 큐(MediaPlaybackService.playQueue) 폴링 타이머(화면(렌더)마다 하나) */
  var APP_NAT = { gen: 0, timer: 0 };
  /* 2026-12-24 — 재생 <audio> 는 화면(책)을 다시 그려도 사라지지 않도록 body 에 한 번만 만들어 계속 재사용합니다.
     (백그라운드·화면 꺼짐에서 다음 장이 끊기지 않게 · Media Session · 다음 장 미리 받기) */
  var narrEl = null, bgmEl = null, preEl = null;
  function ensureBgm() {
    if (bgmEl) return bgmEl;
    var a = document.createElement("audio");
    a.id = "ebBgm"; a.loop = true; a.preload = "none";
    a.setAttribute("playsinline", ""); a.setAttribute("webkit-playsinline", "");
    a.src = BGM_SRC; a.volume = BGM_VOL;
    document.body.appendChild(a);
    bgmEl = a; return a;
  }
  function ensureNarr() {
    if (narrEl) return narrEl;
    var a = document.createElement("audio");
    a.id = "ebNarr"; a.preload = "none";
    a.setAttribute("playsinline", ""); a.setAttribute("webkit-playsinline", "");
    document.body.appendChild(a);
    narrEl = a; return a;
  }
  function ensurePre() {
    if (preEl) return preEl;
    var a = document.createElement("audio");
    a.preload = "auto"; a.setAttribute("playsinline", "");
    a.dataset.role = "eb-preload-next"; a.style.display = "none";
    a.addEventListener("error", function () { });
    document.body.appendChild(a);
    preEl = a; return a;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function has(id) { return !!(DATA[id] && DATA[id].chapters && DATA[id].chapters.length); }
  /* 2026-12-29 — 한 권을 다 들으면 이어서 들을 '다음 영어책': 같은 갈래(고전·세계 명작…)의 다음 책, 갈래 끝이면 다음 갈래.
     정말 마지막 책이면 null (그때는 지금처럼 "한 권을 다 읽었어요"로 끝납니다). */
  function nextEnBook(id) {
    var books = (window.OLENLIB && window.OLENLIB.books) || [];
    var i = -1;
    for (var k = 0; k < books.length; k++) { if (books[k].id === id) { i = k; break; } }
    if (i < 0) return null;
    var cat = books[i].cat;
    for (var k2 = i + 1; k2 < books.length; k2++) { if (books[k2].cat === cat && has(books[k2].id)) return books[k2]; }
    for (var k3 = i + 1; k3 < books.length; k3++) { if (has(books[k3].id)) return books[k3]; }
    return null;
  }
  function bookHashId() {
    var m = (location.hash || "").match(/^#\/v\/en-book\/([^/?]+)\/read/);
    return m ? decodeURIComponent(m[1]) : null;
  }
  function loadSavedPage(id) {
    try {
      var o = JSON.parse(localStorage.getItem(PAGE_KEY_PREFIX + id) || "{}");
      return typeof o.page === "number" ? o.page : 0;
    } catch (e) { return 0; }
  }
  function savePage(id, page) {
    /* 2026-12-21 #76690 — 다시 들어올 때 1쪽부터 시작하므로 쪽 위치를 저장하지 않습니다. */
  }
  function wantsSingle() { return window.innerWidth <= 1100 || window.innerHeight <= 860; }

  function render(id, q) {
    if (!has(id)) return false;
    /* 2026-12-29 — 다음 책 자동 이어 듣기: ?go=1 로 들어오면 그 책 1장부터 바로 낭독을 시작합니다 */
    var autoStart = !!(q && q.get && q.get("go") === "1");
    if (autoStart) { try { history.replaceState(history.state || null, "", "#/v/en-book/" + encodeURIComponent(id) + "/read"); } catch (e) { } }
    /* 2026-12-26 — 다른 화면에 갔다가 같은 책으로 돌아왔을 때, 낭독이 아직 재생 중이면
       끊지 않고 듣던 장·쪽을 그대로 이어 갑니다. */
    function snap(S0) { return { ch: S0.curCh, page: S0.page, bgm: S0.bgm, bgmAuto: S0.bgmAuto, ended: S0.ended, appN: !!S0.appN }; }
    var natNow0 = null;
    try { natNow0 = (window.OLLIB && window.OLLIB.nativeState) ? window.OLLIB.nativeState() : null; } catch (e) { }
    var natMine0 = !!(natNow0 && natNow0.active && natNow0.b === id && window.OLLIB && window.OLLIB.nativeOk && window.OLLIB.nativeOk());
    var carry = null;
    if (active) {
      var keep = active.id === id && active.S && active.S.nar && ((narrEl && !narrEl.paused && !narrEl.ended) || natMine0);
      if (keep) carry = snap(active.S);
      teardown(keep ? { keep: true } : null);
    }
    if (!carry && detached) {
      if (detached.id === id && detached.S && detached.S.nar && ((narrEl && !narrEl.paused && !narrEl.ended) || natMine0)) {
        carry = snap(detached.S);
      } else if (detached.S && detached.S.nar) {
        /* 다른 책을 열었음: 떠나 있던 이전 책 낭독은 여기서 정리합니다 */
        if (detached.S.appN) { try { if (window.OLLIB && window.OLLIB.nativeCmd) window.OLLIB.nativeCmd("stopQueue"); } catch (e) { } clearInterval(APP_NAT.timer); APP_NAT.timer = 0; }
        detached.S.nar = false; detached.S.playing = false; detached.S.ended = false; detached.S.curCh = -1;
        try { narr.pause(); } catch (e) { }
        try { narr.currentTime = 0; } catch (e) { }
        try { narr.removeAttribute("data-ch"); narr.removeAttribute("src"); narr.load(); } catch (e) { }
        try { bgm.pause(); } catch (e) { }
        if (window.OLAudioBg) window.OLAudioBg.end();
      }
    }
    detached = null;

    var book = DATA[id];
    var chapters = book.chapters;
    var pages = [];            /* [{ci, pi, pg, ch}] */
    var chapterStart = [];     /* 챕터 첫 쪽의 전역 인덱스 */
    for (var ci = 0; ci < chapters.length; ci++) {
      chapterStart.push(pages.length);
      for (var pi = 0; pi < chapters[ci].pages.length; pi++) {
        pages.push({ ci: ci, pi: pi, pg: chapters[ci].pages[pi], ch: chapters[ci] });
      }
    }
    var total = pages.length;
    if (!total) return false;
    var LAST = total - 1;

    var info = (window.OLENLIB && window.OLENLIB.byId && window.OLENLIB.byId(id)) || null;
    var bookTitle = (info && info.title) || "The Little Prince";

    /* 시작 쪽: 2026-12-21 #76690 — 책을 닫았다 다시 열면 늘 1쪽(첫 페이지)부터.
       (쪽 번호를 지정한 링크 ?p= 로 들어온 때만 그 쪽에서 시작합니다) */
    var start = 0;
    if (q && q.get && q.get("p") != null && q.get("p") !== "") start = Number(q.get("p")) || 0;
    start = Math.max(0, Math.min(LAST, start));

    /* ---------------- DOM ---------------- */
    function pageHTML(i) {
      var p = pages[i], ch = p.ch;
      var left = (i % 2 === 0);
      var h = '<section class="page ' + (left ? "left" : "right") + '" data-page="' + i + '" aria-label="' + (i + 1) + '쪽">';
      h += '<span class="grain" aria-hidden="true"></span>';
      if (p.pi === 0) h += '<span class="ribbon" aria-hidden="true"></span>';
      h += '<span class="reading-tag"><span class="eq on"><i></i><i></i><i></i></span> 낭독 중</span>';
      if (p.pi === 0) {
        h += '<div class="chapter"><span class="ch-no">Chapter ' + ch.no + '</span><h2>' + esc(ch.title) + '</h2><div class="orn">❦</div></div>';
        if (p.pg.img) {
          h += '<figure class="vignette"><img src="' + esc(p.pg.img.src) + '" width="' + p.pg.img.w + '" height="' + p.pg.img.h +
            '" alt="' + esc(p.pg.img.alt || "") + '"' + (i === 0 ? "" : ' loading="lazy"') + ' decoding="async"></figure>';
        }
      } else {
        h += '<div class="rhead"><span>' + esc(bookTitle) + '</span><i>' + esc(ch.title) + '</i></div>';
      }
      var prose = "";
      for (var k = 0; k < p.pg.paras.length; k++) {
        var lead = (k === 0 && p.pi === 0) ? ' class="lead"' : "";
        prose += "<p" + lead + ">" + esc(p.pg.paras[k]) + "</p>";
      }
      h += '<div class="prose" lang="en">' + prose + '</div>';
      h += '<div class="folio">' + (i + 1) + '</div>';
      h += '</section>';
      return h;
    }

    var sections = "";
    for (var i = 0; i < total; i++) sections += pageHTML(i);

    var html =
      '<div class="enbook" id="enbook">' +
        '<div class="app" id="ebApp">' +
          '<header class="topbar">' +
            '<a class="ic-btn" href="#/v/en-book/' + encodeURIComponent(id) + '" aria-label="뒤로 가기">‹</a>' +
            '<div class="tb-title"><b>' + esc(bookTitle) + '</b><small id="ebSub">삼둥올백 영어도서관</small></div>' +
            '<button class="bgm-btn" id="ebBgmBtn" type="button" aria-pressed="false" aria-label="배경음악 켜기·끄기">' +
              '<span class="eq" id="ebBgmEq"><i></i><i></i><i></i></span>' +
              '<span class="bgm-label" id="ebBgmLabel">음악감상</span>' +
            '</button>' +
          '</header>' +
          '<main class="stage">' +
            '<div class="book" id="ebBook">' +
              '<div class="pages" id="ebPages">' + sections + '</div>' +
            '</div>' +
          '</main>' +
          '<footer class="controls">' +
            '<div class="row nav-row" id="ebNavRow">' +
              '<button class="ctl" id="ebPrev" type="button">‹ 이전</button>' +
              '<button class="ctl ctl-main" id="ebListen" type="button">🎧 오디오북 듣기</button>' +
              '<button class="ctl" id="ebNext" type="button">다음 ›</button>' +
            '</div>' +
            '<div class="row audio-row" id="ebAudioRow" hidden>' +
              '<button class="ctl ctl-ic" id="ebPause" type="button" aria-label="일시정지" hidden>⏸</button>' +
              '<div class="audio-box">' +
                '<div class="a-line1">' +
                  '<span class="eq on" id="ebNarrEq"><i></i><i></i><i></i></span>' +
                  '<span id="ebATitle">오디오북 재생 중</span>' +
                  '<small id="ebASub">1 / ' + total + '쪽</small>' +
                '</div>' +
                '<div class="a-line2" id="ebAMsg">이 쪽이 끝나면 책장이 <b>자동으로</b> 다음 쪽으로 넘어가요 →</div>' +
                '<div class="abar"><i id="ebABar"></i></div>' +
              '</div>' +
              '<button class="ctl ctl-ic" id="ebStop" type="button" aria-label="오디오북 멈추기">■</button>' +
            '</div>' +
          '</footer>' +
        '</div>' +
      '</div>' +
      '<div class="toast" id="ebToast" role="status"></div>';

    var host = document.getElementById("app");
    host.className = "enbook-host";
    host.innerHTML = html;
    window.scrollTo(0, 0);

    /* ---------------- 요소 ---------------- */
    var root = document.getElementById("enbook");
    var pagesEl = document.getElementById("ebPages");
    var navRow = document.getElementById("ebNavRow"), audioRow = document.getElementById("ebAudioRow");
    var prevBtn = document.getElementById("ebPrev"), nextBtn = document.getElementById("ebNext"), listenBtn = document.getElementById("ebListen");
    var pauseBtn = document.getElementById("ebPause"), stopBtn = document.getElementById("ebStop");
    var aTitle = document.getElementById("ebATitle"), aSub = document.getElementById("ebASub"),
        aMsg = document.getElementById("ebAMsg"), aBar = document.getElementById("ebABar"), narrEq = document.getElementById("ebNarrEq");
    var subEl = document.getElementById("ebSub");
    var narr = ensureNarr(), bgm = ensureBgm();
    var bgmBtn = document.getElementById("ebBgmBtn"), bgmLabel = document.getElementById("ebBgmLabel"), bgmEq = document.getElementById("ebBgmEq");
    var toastEl = document.getElementById("ebToast");
    var pageEls = pagesEl.querySelectorAll(".page");
    var toastT = 0;
    bgm.volume = BGM_VOL;

    var S = { page: start, nar: false, playing: false, bgm: false, bgmAuto: false, ended: false, curCh: -1, error: false, errName: "", appN: false };
    /* 2026-12-26 — 돌아와서 이어 듣는 경우: 듣던 장·쪽·배경음악 상태를 그대로 이어받습니다 */
    if (carry) {
      S.page = Math.max(0, Math.min(LAST, carry.page));
      S.nar = true;
      S.appN = !!carry.appN;
      S.playing = S.appN ? true : !narr.paused;
      S.curCh = carry.ch;
      S.bgm = !!carry.bgm;
      S.bgmAuto = !!carry.bgmAuto;
      S.ended = !!carry.ended;
    }
    var tts = { on: false, utter: null };
    var narrRetry = { n: 0, timer: 0 };
    /* 2026-12-24 — 잠금화면·알림·이어폰 버튼(Media Session) + Android 포그라운드 서비스 + 다음 장 미리 받기 */
    /* 2026-12-27 #93616 — 알림창 미디어 카드용 책 표지(artwork) */
    var ebArt = (function () {
      try {
        var src = (info && info.img) || ("assets/images/lib/cover/" + id + ".jpg");
        return [{ src: new URL(src, location.href).href }];
      } catch (e) { return undefined; }
    })();
    function ebSession(st) {
      if (!window.OLAudioBg) return;
      var ci = S.curCh >= 0 ? S.curCh : chapterOfPage(S.page);
      var ch = chapters[ci] || chapters[0];
      window.OLAudioBg.session({
        title: bookTitle + " · " + (ch.no ? "Chapter " + ch.no + " " : "") + ch.title,
        subtitle: bookTitle, artist: "삼둥올백 영어도서관", album: "삼둥올백 영어도서관",
        artwork: ebArt,
        state: st,
        duration: (narr.duration && isFinite(narr.duration)) ? narr.duration : undefined,
        position: narr.currentTime || 0, rate: narr.playbackRate || 1,
        handlers: {
          play: function () {
            if (!S.nar) { startNarration(); return; }
            if (narr.paused) {
              var pr2 = null; try { pr2 = narr.play(); } catch (e) { }
              if (pr2 && pr2.then) pr2.then(function () { if (!S.nar) return; S.playing = true; S.error = false; narrRetry.n = 0; paintControls(); ebSession("playing"); });
              else { S.playing = true; ebSession("playing"); }
            }
          },
          pause: function () { if (S.nar) { narr.pause(); S.playing = false; paintControls(); ebSession("paused"); } },
          stop: function () { if (S.nar) stopNarration(); },
          previoustrack: function () { if (S.nar) { var c = S.curCh - 1; if (c >= 0) { goPage(chapterStart[c], -1); loadChapterAudio(c, 0); } } },
          nexttrack: function () { if (S.nar) { var c = S.curCh + 1; if (c < chapters.length) { goPage(chapterStart[c], 1); loadChapterAudio(c, 0); } } },
          seekto: function (e) { try { if (e && typeof e.seekTime === "number") narr.currentTime = e.seekTime; } catch (x) { } },
          seekbackward: function (e) { try { narr.currentTime = Math.max(0, narr.currentTime - ((e && e.seekOffset) || 10)); } catch (x) { } },
          seekforward: function (e) { try { narr.currentTime = Math.min((narr.duration || 1e9) - 0.2, narr.currentTime + ((e && e.seekOffset) || 10)); } catch (x) { } }
        }
      });
    }
    function ebSessionEnd() { if (window.OLAudioBg) window.OLAudioBg.end(); }
    /* 2026-12-29 — 다른 방(화면)에 있어도 보이는 도서관 미니 플레이 바(ui.js 의 OLLibBar)에 이 책 상태를 알립니다 */
    function ebBar() {
      if (!window.OLLibBar) return;
      if (!S.nar) { window.OLLibBar.clear("en"); return; }
      var bi = S.curCh >= 0 ? S.curCh : chapterOfPage(S.page);
      var bch = chapters[bi] || chapters[0] || { no: 0, title: "" };
      window.OLLibBar.set({
        key: "en", title: bookTitle,
        sub: (bch.no ? "Chapter " + bch.no + " " : "") + (bch.title || ""),
        playing: !!S.playing && !tts.on && !S.ended && !narr.paused,
        href: "#/v/en-book/" + encodeURIComponent(id) + "/read",
        own: function () { var m = (location.hash || "").match(/#\/v\/en-book\/([^/?]+)\/read/); return !!(m && decodeURIComponent(m[1]) === id); },
        onPrev: function () { if (NAT.on) { chapterPrev(); return; } if (S.nar) { var c = S.curCh - 1; if (c >= 0) { goPage(chapterStart[c], -1); loadChapterAudio(c, 0); } } },
        onToggle: function () { try { pauseBtn.click(); } catch (e) { } },
        onNext: function () { if (NAT.on) { chapterNext(); return; } if (S.nar) { var c2 = S.curCh + 1; if (c2 < chapters.length) { goPage(chapterStart[c2], 1); loadChapterAudio(c2, 0); } } },
        onClose: function () { stopNarration(); }
      });
    }
    function preloadNextChapter(ci) {
      if (ci + 1 >= chapters.length) return;
      try {
        var p = ensurePre(), url = chapters[ci + 1].audio;
        if (p.dataset.url === url) return;
        p.dataset.url = url; p.preload = "auto"; p.src = url;
        try { p.load(); } catch (e) { }
      } catch (e) { }
    }
    var timers = [];

    function later(fn, ms) { var t = setTimeout(function () { var k = timers.indexOf(t); if (k >= 0) timers.splice(k, 1); fn(); }, ms); timers.push(t); return t; }
    function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

    function toast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add("on");
      clearTimeout(toastT);
      toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2200);
    }
    function isSingle() { return root.classList.contains("single"); }
    function spreadStart(p) { return Math.floor(p / 2) * 2; }

    /* ---------------- 그리기 ---------------- */
    function paintPages() {
      var single = isSingle();
      var a = single ? S.page : spreadStart(S.page);
      for (var i = 0; i < pageEls.length; i++) {
        var on = single ? (i === a) : (i === a || i === a + 1);
        pageEls[i].classList.toggle("is-cur", on);
        pageEls[i].classList.toggle("is-reading", S.nar && i === S.page);
      }
      if (subEl) subEl.textContent = "삼둥올백 영어도서관 · " + pages[S.page].ch.title;
      /* 2026-12-23 — 마지막 쪽에 닿으면 '읽은 책'으로 기록 (세계 독서 지도) */
      if (S.page === LAST) { try { if (window.OLWORLD && OLWORLD.markRead) OLWORLD.markRead("en", id); } catch (e) { } }
    }

    function paintControls() {
      /* 2026-12-29 — 읽기 화면의 🎧 오디오북 듣기 버튼은 재생 중에도 그대로 보입니다(❚❚ 일시정지 / ▶ 이어 듣기).
         듣는 동안에는 그 버튼이 일시정지·재개 토글이 되고, 양옆 버튼은 이전 장/다음 장이 됩니다. */
      navRow.hidden = false;
      audioRow.hidden = !S.nar;
      var single = isSingle();
      if (S.nar) {
        var cc = S.curCh >= 0 ? S.curCh : chapterOfPage(S.page);
        prevBtn.textContent = "⏮ 이전 장";
        prevBtn.disabled = cc <= 0;
        nextBtn.textContent = "⏭ 다음 장";
        nextBtn.disabled = cc >= chapters.length - 1;
        nextBtn.classList.remove("is-quiz");
      } else if (single) {
        prevBtn.textContent = "◀ 이전";
        prevBtn.disabled = S.page === 0;
        if (S.page === LAST) { nextBtn.textContent = "🎯 완독 퀴즈"; nextBtn.disabled = false; nextBtn.classList.add("is-quiz"); }
        else { nextBtn.textContent = "다음 ▶"; nextBtn.disabled = false; nextBtn.classList.remove("is-quiz"); }
      } else {
        var s = spreadStart(S.page);
        prevBtn.textContent = "◀ 이전 장";
        prevBtn.disabled = s === 0;
        if (s + 2 >= total) { nextBtn.textContent = "🎯 완독 퀴즈"; nextBtn.disabled = false; nextBtn.classList.add("is-quiz"); }
        else { nextBtn.textContent = "다음 장 ▶"; nextBtn.disabled = false; nextBtn.classList.remove("is-quiz"); }
      }
      var live = S.appN ? !!S.playing : (S.playing && (tts.on || (!narr.paused && !narr.ended)));
      if (!S.nar) listenBtn.textContent = "🎧 오디오북 듣기";
      else if (S.ended) listenBtn.textContent = "↺ 다시 듣기";
      else if (live) listenBtn.textContent = "❚❚ 일시정지";
      else listenBtn.textContent = "▶ 이어 듣기";
      listenBtn.setAttribute("aria-label", live ? "오디오북 일시정지" : "오디오북 듣기");
      aSub.textContent = (S.page + 1) + " / " + total + "쪽";
      narrEq.classList.toggle("on", live);
      /* 2026-12-29 — 듣기 줄(audio-row)이 켜지며 본문 영역이 줄면 글자가 잘리지 않게 다시 맞춤 */
      try { fitPages(); } catch (e) { }
      if (S.ended) { pauseBtn.textContent = "↺"; try { ebBar(); } catch (e) { } return; }
      pauseBtn.textContent = live ? "⏸" : "▶";
      /* 2026-12-21 #76748 — 실제로 낭독이 재생 중일 때만 '재생 중'을 표시합니다.
         무음 상태에서 '오디오북 재생 중'이라고 속이지 않습니다. */
      if (S.nar && tts.on) {
        aTitle.textContent = "음성 낭독(대체) 재생 중";
        aMsg.innerHTML = "오디오북 파일을 재생할 수 없어 <b>기기 음성</b>으로 읽고 있어요";
      } else if (S.nar && S.error) {
        aTitle.textContent = "▶ 버튼을 눌러 낭독 시작";
        aMsg.innerHTML = S.errName
          ? ("재생 오류: <b>" + esc(S.errName) + "</b> · ▶ 를 한 번 더 눌러 주세요")
          : "소리가 안 들리면 <b>▶ 버튼</b>을 한 번 더 눌러 주세요";
      } else if (S.nar && narr.paused && !S.playing && narr.currentTime > 0) {
        aTitle.textContent = "오디오북 일시정지";
        aMsg.innerHTML = "▶ 를 누르면 이어서 들려요";
      } else if (S.nar && !S.playing && !narr.paused) {
        aTitle.textContent = "낭독 준비 중…";
        aMsg.innerHTML = "잠시만 기다려 주세요";
      } else if (S.nar && (!S.playing || (narr.paused && !narr.ended))) {
        aTitle.textContent = "▶ 버튼을 눌러 낭독 시작";
        aMsg.innerHTML = "소리가 안 들리면 <b>▶ 버튼</b>을 한 번 더 눌러 주세요";
      } else {
        aTitle.textContent = "오디오북 재생 중";
        if (S.page < LAST) {
          aMsg.innerHTML = "이 쪽이 끝나면 책장이 <b>자동으로</b> 넘어가요 →";
        } else {
          aMsg.innerHTML = "다 읽으면 <b>한 권이 끝나요</b>";
        }
      }
      try { ebBar(); } catch (e) { }
    }

    function fitPages() {
      for (var i = 0; i < pageEls.length; i++) {
        var pg = pageEls[i];
        if (!pg.classList.contains("is-cur")) continue;
        var pr = pg.querySelector(".prose");
        if (!pr) continue;
        pr.style.fontSize = "";
        var fs = parseFloat(getComputedStyle(pr).fontSize), guard = 0;
        while (pr.scrollHeight > pr.clientHeight + 0.5 && fs > 10.5 && guard++ < 200) {
          fs -= 0.2;
          pr.style.fontSize = fs.toFixed(2) + "px";
        }
      }
    }

    function applyMode() {
      root.classList.toggle("single", wantsSingle());
      paintPages();
      fitPages();
      paintControls();
    }

    function goPage(i, dir) {
      i = Math.max(0, Math.min(LAST, i));
      var changed = i !== S.page;
      S.page = i;
      paintPages();
      paintControls();
      if (changed && dir && isSingle()) {
        pagesEl.classList.remove("flip-next", "flip-prev");
        void pagesEl.offsetWidth;
        pagesEl.classList.add(dir > 0 ? "flip-next" : "flip-prev");
      }
      fitPages();
      savePage(id, S.page);
    }

    /* ---------------- 오디오북 (챕터 MP3 + 쪽별 spans) ---------------- */
    function chapterOfPage(gi) { return pages[gi].ci; }
    function spanOfPage(gi) {
      var p = pages[gi];
      return chapters[p.ci].spans[p.pi] || [0, chapters[p.ci].dur || 0];
    }

    /* 2026-12-21 2차 — MP3 오류 코드를 사람이 읽을 수 있는 이름으로 */
    function mediaErrName(code) {
      if (code === 1) return "중단됨(ABORTED)";
      if (code === 2) return "네트워크 오류(NETWORK)";
      if (code === 3) return "디코딩 오류(DECODE)";
      if (code === 4) return "지원하지 않는 형식(SRC_NOT_SUPPORTED)";
      return "오류(" + (code || "?") + ")";
    }

    /* ---------------- 앱 네이티브 재생 큐 (vc25+) ----------------
       앱에 AndroidMediaService.playQueue 가 있으면 소리·다음 장·상단 알림·포커스는 네이티브가 맡고,
       웹은 장 목록(MP3 URL)을 큐로 넘기고 queueState() 를 읽어 삽화·본문 쪽을 자동으로 넘깁니다. */
    var NAT = { on: false };
    var myNatGen = ++APP_NAT.gen;
    function appNativeOk() { try { return !!(window.OLLIB && window.OLLIB.nativeOk && window.OLLIB.nativeOk()); } catch (e) { return false; } }
    function natState() { try { return window.OLLIB.nativeState(); } catch (e) { return null; } }
    function natCmd(n, a) { try { window.OLLIB.nativeCmd(n, a); } catch (e) { } }
    function natStopTimer() { clearInterval(APP_NAT.timer); APP_NAT.timer = 0; }
    function nativeStartAt(ci, startSec) {
      if (!appNativeOk()) return false;
      var base = Math.max(0, Math.min(chapters.length - 1, ci));
      var items = [];
      for (var c = base; c < chapters.length; c++) {
        var ch = chapters[c];
        items.push({ b: id, c: c, t: bookTitle + " · Chapter " + ch.no + " " + ch.title, s: "삼둥올백 영어도서관", u: new URL(ch.audio, location.href).href });
      }
      if (!items.length) return false;
      var bgmU = window.OLLIB.LIB_BGM_URL ? window.OLLIB.LIB_BGM_URL() : "";
      var okq = window.OLLIB.nativePlayQueue({
        items: items, idx: 0, posMs: Math.max(0, Math.round((startSec || 0) * 1000)), rate: 1,
        autoNext: true, bgm: !!bgmU, bgmVol: 0.03, bgmItems: bgmU ? [bgmU] : []
      });
      if (!okq) return false;
      S.nar = true; S.appN = true; S.ended = false; S.error = false; S.errName = "";
      S.curCh = base; S.playing = true; S.bgm = !!bgmU; S.bgmAuto = !!bgmU;
      NAT.on = true;
      natStopTimer();
      APP_NAT.timer = setInterval(function () { if (APP_NAT.gen === myNatGen) nativePoll(); }, 400);
      paintPages(); paintControls();
      return true;
    }
    function nativePoll() {
      if (!NAT.on) return;
      var st = natState(); if (!st) return;
      if (st.active) {
        if (st.b && st.b !== id) return;
        var ci = Number(st.c);
        if (!(ci >= 0 && ci < chapters.length)) return;
        var t = (Number(st.posMs) || 0) / 1000;
        var spans = chapters[ci].spans || [];
        var pi = -1;
        for (var k = 0; k < spans.length; k++) { if (t >= spans[k][0] - 0.12 && t < spans[k][1] - 0.04) { pi = k; break; } }
        if (pi < 0) pi = (t < (spans[0] ? spans[0][0] : 0)) ? 0 : Math.max(0, spans.length - 1);
        var gi = chapterStart[ci] + pi;
        S.curCh = ci;
        S.playing = (st.state === "playing" || st.state === "preparing");
        if (gi !== S.page) {
          S.page = gi;
          paintPages();
          if (isSingle()) {
            pagesEl.classList.remove("flip-next", "flip-prev");
            void pagesEl.offsetWidth;
            pagesEl.classList.add("flip-next");
          }
          fitPages();
          savePage(id, S.page);
        }
        paintControls();
        return;
      }
      /* 큐가 끝(ended) / 사용자가 알림에서 닫음(stopped) */
      natStopTimer(); NAT.on = false; S.appN = false; S.playing = false;
      var sst = String(st.state || "");
      if (sst === "stopped") {
        S.nar = false; S.ended = false; S.curCh = -1; S.bgm = false; S.bgmAuto = false;
        paintPages(); paintControls(); return;
      }
      /* 한 권 끝 → 이 책 읽기 화면을 보고 있을 때만 다음 책 읽기 화면으로 자동 */
      var nb = nextEnBook(id);
      if (nb && bookHashId() === id) {
        try { if (window.OLV11 && OLV11.toast) OLV11.toast("다음 책 『" + nb.title + "』으로 이어서 들려 드려요 🎧"); } catch (e) { }
        try { location.hash = "#/v/en-book/" + nb.id + "/read?go=1"; } catch (e) { }
        return;
      }
      S.ended = true; S.nar = true;
      aTitle.textContent = "한 권을 다 읽었어요";
      aMsg.innerHTML = "🎉 <b>처음부터 다시</b> 들으려면 ↺ 를 누르세요";
      narrEq.classList.remove("on");
      pauseBtn.textContent = "↺";
      paintPages(); paintControls();
    }
    function nativeToggle() {
      if (!NAT.on) return;
      if (S.ended) { NAT.on = false; natStopTimer(); nativeStartAt(0, 0); return; }
      if (S.playing) { S.playing = false; natCmd("pauseQueue"); }
      else { S.playing = true; natCmd("resumeQueue"); }
      paintControls();
    }

    function loadChapterAudio(ci, startAt) {
      /* 2026-12-21 #76649 — 모바일 브라우저·웹뷰는 '누른 순간'의 같은 호출 안에서 play()를 불러야
         소리를 허락합니다. loadedmetadata 를 기다렸다가 play() 하면 사용자 제스처 밖이 되어
         NotAllowedError 로 무음이 되므로, src 를 넣은 직후 바로 play() 를 부릅니다. */
      if (tts.on) stopFallback();
      var ch = chapters[ci];
      S.curCh = ci;
      S.error = false;
      S.errName = "";
      var start = Math.max(0, startAt || 0);
      /* 2026-12-27 — 다른 책으로 바로 넘어오면 같은 장 번호(0)라도 앞 책의 MP3 가 남아 있지 않도록 책 id 도 함께 봅니다 */
      if (narr.error || narr.getAttribute("data-book") !== id || narr.getAttribute("data-ch") !== String(ci)) {
        narr.setAttribute("data-book", id);
        narr.setAttribute("data-ch", String(ci));
        narr.src = ch.audio;
      }
      if (narr.readyState >= 1 && start > 0) {
        try { narr.currentTime = start; } catch (e) { }
      }
      /* 2026-12-21 #76748 — 모바일은 한 번의 클릭 제스처에 <audio>.play() 하나만 허락합니다.
         배경음악보다 낭독을 가장 먼저(같은 클릭 안에서) 재생하고, 실제로 낭독 재생이
         성공한 뒤에만 배경음악을 켭니다. */
      S.playing = false;
      var pr = null, threw = false;
      try { pr = narr.play(); } catch (e) { threw = true; }
      if (pr && pr.then) {
        pr.then(function () {
          if (!S.nar || S.curCh !== ci) return;
          S.playing = true;
          S.error = false;
          narrRetry.n = 0;
          if (!S.bgm) { S.bgmAuto = true; setBgm(true, true); } else { bgm.volume = BGM_VOL; }
          paintControls();
          ebSession("playing"); preloadNextChapter(ci);
        }).catch(function (err) {
          if (S.curCh !== ci) return;
          if (tts.on) return;   /* 이미 기기 음성 대체 낭독으로 넘어감 */
          /* 2026-12-27 — 일시정지·같은 장 다시 로드로 play() 가 취소된 정상 AbortError 는 오류가 아닙니다 */
          if (err && err.name === "AbortError") return;
          S.playing = false;
          S.error = true;
          S.errName = (err && err.name) ? String(err.name) : "PlayFailed";
          if (S.errName === "NotSupportedError" && startFallbackSpeech()) return;
          paintControls();
          toast("낭독 재생 실패: " + S.errName + " — ▶ 를 한 번 더 누르면 다시 시도해요");
        });
      } else if (!threw) {
        /* Promise를 반환하지 않는 구형 환경 */
        S.playing = true;
        if (!S.bgm) { S.bgmAuto = true; setBgm(true, true); } else { bgm.volume = BGM_VOL; }
      } else {
        S.playing = false;
        S.error = true;
      }
      /* 시작 위치(currentTime)는 메타데이터가 준비된 뒤 한 번만 맞춥니다 — 재생은 끊지 않습니다 */
      if (start > 0 && narr.readyState < 1) {
        var once = function () {
          narr.removeEventListener("loadedmetadata", once);
          narr.removeEventListener("canplay", once);
          if (!S.nar || S.curCh !== ci) return;
          try { if (Math.abs(narr.currentTime - start) > 0.25) narr.currentTime = start; } catch (e) { }
        };
        narr.addEventListener("loadedmetadata", once);
        narr.addEventListener("canplay", once);
      }
      paintControls();
      if (S.playing) { ebSession("playing"); preloadNextChapter(ci); }
    }

    function startNarration() {
      if (tts.on) stopFallback();
      /* 2026-12-29 — 도서관 오디오는 한 번에 하나만: 영어 낭독을 시작하면 한글 낭독은 멈춥니다 */
      try { if (window.OLLIB && window.OLLIB.abStopTts) window.OLLIB.abStopTts(); } catch (e) { }
      /* 앱(vc25+)에서는 네이티브 재생 큐로 — 지금 보고 있는 쪽부터 */
      if (appNativeOk() && S.nar && S.ended) { if (nativeStartAt(chapterOfPage(S.page), spanOfPage(S.page)[0])) return; }
      if (appNativeOk() && nativeStartAt(chapterOfPage(S.page), spanOfPage(S.page)[0])) return;
      S.nar = true;
      S.ended = false;
      S.error = false;
      S.errName = "";
      /* 배경음악은 loadChapterAudio()에서 낭독 재생이 성공한 뒤에 켭니다(같은 클릭 제스처 안의 play()는 낭독 하나만). */
      /* 앱의 다른 배경음악(뮤직티)이 켜져 있으면 겹치지 않게 잠시 멈춥니다 */
      try {
        var M = window.OLMedia;
        if (M && M.bgm && M.bgm.on) { if (M.bgm.audio) M.bgm.audio.pause(); M.bgm.on = false; }
      } catch (e) { }
      var ci = chapterOfPage(S.page);
      var sp = spanOfPage(S.page);
      loadChapterAudio(ci, sp[0] + 0.01);
      paintPages();
      paintControls();
    }

    function stopNarration() {
      if (!S.nar && !NAT.on) return;   /* 2026-12-29 — 이미 멈춘 뒤에는 다른 재생의 mediaSession 을 건드리지 않습니다 */
      if (NAT.on) { NAT.on = false; natStopTimer(); natCmd("stopQueue"); }
      S.appN = false;
      S.nar = false; S.playing = false; S.ended = false; S.curCh = -1; S.error = false; S.errName = "";
      stopFallback();
      clearTimers();
      if (S.bgmAuto) { S.bgmAuto = false; setBgm(false, false); }
      else if (S.bgm) { bgm.volume = BGM_VOL; }
      try { narr.pause(); } catch (e) { }
      try { narr.currentTime = 0; } catch (e) { }   /* 2027-01-01 #104121 — 완전 종료: 재생 위치·src 를 비움 */
      narr.removeAttribute("data-ch");
      narr.removeAttribute("src");
      try { narr.load(); } catch (e) { }
      aBar.style.width = "0%";
      ebSessionEnd();
      paintPages();
      paintControls();
    }

    narr.ontimeupdate = function () {
      if (!S.nar || S.curCh < 0) return;
      var ch = chapters[S.curCh], spans = ch.spans, t = narr.currentTime, pi = -1;
      for (var k = 0; k < spans.length; k++) {
        if (t >= spans[k][0] - 0.12 && t < spans[k][1] - 0.04) { pi = k; break; }
      }
      if (pi < 0) pi = (t < spans[0][0]) ? 0 : spans.length - 1;
      var gi = chapterStart[S.curCh] + pi;
      if (gi !== S.page) {
        /* 쪽 경계를 지나면 책장이 자동으로 넘어갑니다 */
        S.page = gi;
        paintPages();
        paintControls();
        if (isSingle()) {
          pagesEl.classList.remove("flip-next", "flip-prev");
          void pagesEl.offsetWidth;
          pagesEl.classList.add("flip-next");
        }
        fitPages();
        savePage(id, S.page);
      }
      var sp = spans[pi];
      var frac = Math.max(0, Math.min(1, (t - sp[0]) / Math.max(0.1, sp[1] - sp[0])));
      aBar.style.width = (frac * 100).toFixed(1) + "%";
      if (window.OLAudioBg && narr.duration && isFinite(narr.duration)) window.OLAudioBg.position(narr.duration, narr.currentTime, narr.playbackRate || 1);
    };

    narr.onerror = function () {
      if (!S.nar) return;
      var code = narr.error ? narr.error.code : 0;
      S.errName = mediaErrName(code);
      /* 2026-12-21 2차 — MP3를 읽지 못하면(디코딩·형식 오류) 기기 음성으로라도 이어 읽습니다. */
      if ((code === 3 || code === 4) && startFallbackSpeech()) return;
      /* 2026-12-24 — 일시적인 네트워크 흔들림이면 바로 꺼지지 않고 3회 조용히 다시 이어 받습니다 */
      if (S.nar && narrRetry.n < 3) {
        narrRetry.n++;
        var delay = [600, 1800, 4200][narrRetry.n - 1] || 4200;
        clearTimeout(narrRetry.timer);
        S.error = true; S.playing = false;
        paintControls();
        narrRetry.timer = setTimeout(function () {
          if (!S.nar || !active || active.id !== id) return;
          var ci2 = S.curCh >= 0 ? S.curCh : chapterOfPage(S.page);
          var sp2 = spanOfPage(S.page);
          loadChapterAudio(ci2, sp2[0] + 0.01);
        }, delay);
        return;
      }
      narrRetry.n = 0;
      S.playing = false;
      S.error = true;
      /* 2026-12-29 — 목소리가 완전히 실패하면 자동 배경음악도 함께 꺼서 음악만 도는 일을 막습니다 */
      if (S.bgmAuto) { S.bgmAuto = false; setBgm(false, false); }
      paintControls();
      ebSessionEnd();
      toast("오디오북 파일 오류: " + S.errName);
    };

    /* ---------------- 대체 낭독(기기 음성) — MP3를 재생할 수 없을 때만 ---------------- */
    function stopFallback() {
      tts.on = false; tts.utter = null;
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { }
    }
    function fallbackFinishBook() {
      tts.on = false; S.playing = false; S.ended = true;
      aTitle.textContent = "한 권을 다 읽었어요";
      aMsg.innerHTML = "🎉 <b>처음부터 다시</b> 들으려면 ↺ 를 누르세요";
      aBar.style.width = "100%";
      paintPages();
      paintControls();
    }
    function fallbackSpeakPage() {
      if (!tts.on || !S.nar) return;
      var synth = window.speechSynthesis;
      if (!synth || typeof window.SpeechSynthesisUtterance !== "function") {
        tts.on = false; S.playing = false; S.error = true; S.errName = "TTS 없음"; paintControls(); return;
      }
      var pg = pages[S.page].pg;
      var text = (pg.paras || []).join(" ").replace(/\s+/g, " ").trim();
      if (!text) { tts.on = false; return; }
      try { synth.cancel(); } catch (e) { }
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = "en-US"; u.rate = 0.95; u.pitch = 1;
      var vs = [];
      try { vs = synth.getVoices() || []; } catch (e) { }
      var en = vs.filter(function (v) { return /^en/i.test(v.lang || ""); });
      var pick = en.filter(function (v) { return /en[-_]US/i.test(v.lang || ""); })[0] || en[0];
      if (pick) u.voice = pick;
      u.onend = function () {
        if (!tts.on || !S.nar) return;
        if (S.page < LAST) { goPage(S.page + 1, 1); aBar.style.width = "0%"; fallbackSpeakPage(); }
        else fallbackFinishBook();
      };
      u.onerror = function () {
        if (!tts.on || !S.nar) return;
        tts.on = false; S.playing = false; S.error = true; S.errName = "TTS 오류";
        paintControls();
        toast("기기 음성 낭독도 재생되지 않았어요");
      };
      tts.utter = u;
      S.playing = true; S.error = false; S.errName = "";
      paintControls();
      try { synth.speak(u); } catch (e) { tts.on = false; S.playing = false; S.error = true; paintControls(); }
    }
    function startFallbackSpeech() {
      var synth = window.speechSynthesis;
      if (!synth || typeof window.SpeechSynthesisUtterance !== "function") return false;
      try { narr.pause(); } catch (e) { }
      tts.on = true; S.playing = true; S.error = false; S.errName = ""; S.ended = false;
      toast("오디오북 파일을 재생할 수 없어 기기 음성으로 읽어 드려요");
      fallbackSpeakPage();
      return true;
    }

    narr.onended = function () {
      if (!S.nar) return;
      var ci = S.curCh;
      if (ci + 1 < chapters.length) {
        aMsg.innerHTML = "낭독이 끝나 <b>책장이 자동으로</b> 넘어갑니다…";
        aBar.style.width = "100%";
        var nextCi = ci + 1;
        var gi = chapterStart[nextCi];
        S.page = gi;
        paintPages();
        paintControls();
        if (isSingle()) {
          pagesEl.classList.remove("flip-next", "flip-prev");
          void pagesEl.offsetWidth;
          pagesEl.classList.add("flip-next");
        }
        fitPages();
        savePage(id, S.page);
        /* 2026-12-24 — 화면이 꺼져 있거나 다른 앱을 쓰는 중이어도 끊기지 않게 ended 안에서 곧바로(동기) 다음 장 시작 */
        narrRetry.n = 0;
        if (S.nar) loadChapterAudio(nextCi, 0);
      } else {
        /* 2026-12-29 — 한 권을 다 들으면 같은 영어도서관 순서의 다음 책을 자동으로 이어서 재생 (빛든말씀 도서관 방식).
           단, 이 책 읽기 화면을 보고 있을 때만 다음 책 읽기 화면으로 넘깁니다.
           다른 화면(홈·공부 등)을 보고 있으면 화면을 강제로 끌고 가지 않고 여기서 마칩니다. */
        var nb = nextEnBook(id);
        if (nb && bookHashId() === id) {
          try { if (window.OLV11 && OLV11.toast) OLV11.toast("다음 책 『" + nb.title + "』으로 이어서 들려 드려요 🎧"); } catch (e) { }
          try { location.hash = "#/v/en-book/" + nb.id + "/read?go=1"; } catch (e) { }
          return;
        }
        S.playing = false; S.ended = true;
        aTitle.textContent = "한 권을 다 읽었어요";
        aMsg.innerHTML = "🎉 <b>처음부터 다시</b> 들으려면 ↺ 를 누르세요";
        aBar.style.width = "100%";
        narrEq.classList.remove("on");
        pauseBtn.textContent = "↺";
        ebSessionEnd();
        paintPages();
        paintControls();
      }
    };

    /* ---------------- 배경음악: 대표님 자작곡(Moonlit Chapel Bells) · 누를 때만 ---------------- */
    function setBgm(on, duck) {
      S.bgm = !!on;
      bgm.volume = BGM_VOL;
      if (S.bgm) {
        var p = bgm.play();
        if (p && p.catch) p.catch(function () { });
      } else {
        try { bgm.pause(); } catch (e) { }
      }
      bgmBtn.classList.toggle("on", S.bgm);
      bgmBtn.setAttribute("aria-pressed", S.bgm ? "true" : "false");
      bgmEq.classList.toggle("on", S.bgm);
      bgmLabel.textContent = S.bgm ? "음악감상 중" : "음악감상";
    }

    /* ---------------- 버튼 ---------------- */
    /* 2026-12-29 — 듣는 중 이전 장/다음 장: 그 장의 삽화·제목·본문 첫 쪽으로 넘기고 그 장부터 재생 */
    function chapterPrev() {
      var c = (S.curCh >= 0 ? S.curCh : chapterOfPage(S.page)) - 1;
      if (c < 0) return;
      if (NAT.on) { natCmd("prevTrack"); S.curCh = c; goPage(chapterStart[c], -1); return; }
      goPage(chapterStart[c], -1);
      loadChapterAudio(c, 0);
    }
    function chapterNext() {
      var c = (S.curCh >= 0 ? S.curCh : chapterOfPage(S.page)) + 1;
      if (c >= chapters.length) return;
      if (NAT.on) { natCmd("nextTrack"); S.curCh = c; goPage(chapterStart[c], 1); return; }
      goPage(chapterStart[c], 1);
      loadChapterAudio(c, 0);
    }
    prevBtn.addEventListener("click", function () {
      if (S.nar) { chapterPrev(); return; }
      if (isSingle()) { if (S.page > 0) goPage(S.page - 1, -1); }
      else { var s = spreadStart(S.page); if (s > 0) goPage(s - 2, -1); }
    });
    nextBtn.addEventListener("click", function () {
      if (S.nar) { chapterNext(); return; }
      var atEnd = isSingle() ? (S.page >= LAST) : (spreadStart(S.page) + 2 >= total);
      if (atEnd) { /* 2026-12-23 — 책을 다 읽으면 완독 퀴즈로 */
        try { if (window.OLWORLD && OLWORLD.markRead) OLWORLD.markRead("en", id); } catch (e) { }
        window.location.hash = "#/v/world/quiz/en/" + encodeURIComponent(id);
        return;
      }
      if (isSingle()) goPage(S.page + 1, 1);
      else goPage(spreadStart(S.page) + 2, 1);
    });
    /* 2026-12-29 — 🎧 오디오북 듣기: 보고 있는 이 쪽부터 재생 시작. 듣는 중이면 일시정지/이어 듣기(다시 듣기) 토글 */
    listenBtn.addEventListener("click", function () {
      if (NAT.on) { nativeToggle(); return; }
      if (!S.nar) { startNarration(); return; }
      pauseBtn.click();
    });
    pauseBtn.addEventListener("click", function () {
      if (NAT.on) { nativeToggle(); return; }
      if (tts.on) { stopFallback(); S.playing = false; paintControls(); return; }
      if (S.ended) {
        S.ended = false;
        S.nar = true;
        S.error = false;
        goPage(0, -1);
        loadChapterAudio(0, 0);
        paintControls();
        return;
      }
      if (!S.nar) return;
      if (narr.paused) {
        /* 2026-12-21 #76649 — 소스가 비어 있거나 준비 전이면 그 자리에서 다시 불러와 바로 재생 */
        if (!narr.getAttribute("src") || narr.readyState === 0) {
          var ci0 = chapterOfPage(S.page);
          var sp0 = spanOfPage(S.page);
          loadChapterAudio(ci0, sp0[0] + 0.01);
          paintControls();
          return;
        }
        /* 2026-12-21 #76748 — 클릭 제스처 안에서 narr.play()를 동기 호출하고, 성공한 뒤에만 갱신 */
        var pr = null, threw = false;
        try { pr = narr.play(); } catch (e) { threw = true; }
        if (pr && pr.then) {
          pr.then(function () {
            if (!S.nar) return;
            S.playing = true;
            S.error = false;
            narrRetry.n = 0;
            if (!S.bgm) { S.bgmAuto = true; setBgm(true, true); } else { bgm.volume = BGM_VOL; }
            paintControls();
            ebSession("playing"); preloadNextChapter(S.curCh);
          }).catch(function (err) {
            if (err && err.name === "AbortError") return;
            S.playing = false;
            S.error = true;
            paintControls();
          });
        } else if (!threw) {
          S.playing = true;
          S.error = false;
          ebSession("playing"); preloadNextChapter(S.curCh);
        } else {
          S.playing = false;
          S.error = true;
        }
      }
      else { narr.pause(); S.playing = false; S.error = false; ebSession("paused"); }
      paintControls();
    });
    stopBtn.addEventListener("click", function () { stopNarration(); });
    bgmBtn.addEventListener("click", function () {
      S.bgmAuto = false;
      setBgm(!S.bgm, S.nar);
    });

    var rsT = 0;
    function onResize() { clearTimeout(rsT); rsT = setTimeout(function () { if (active && active.id === id) applyMode(); }, 120); }
    function onKey(e) {
      if (!active || active.id !== id) return;
      var tg = e.target && e.target.tagName;
      if (tg === "INPUT" || tg === "TEXTAREA" || tg === "SELECT") return;
      if (e.key === "ArrowRight") { if (!S.nar) { if (isSingle()) { if (S.page < LAST) goPage(S.page + 1, 1); } else { var s = spreadStart(S.page); if (s + 2 < total) goPage(s + 2, 1); } } }
      else if (e.key === "ArrowLeft") { if (!S.nar) { if (isSingle()) { if (S.page > 0) goPage(S.page - 1, -1); } else { var s2 = spreadStart(S.page); if (s2 > 0) goPage(s2 - 2, -1); } } }
    }
    window.addEventListener("resize", onResize);
    document.addEventListener("keydown", onKey);

    active = {
      id: id, S: S,
      refresh: function () { try { paintPages(); paintControls(); } catch (e) { } },
      /* 2026-12-29 — 다른 도서관 오디오가 시작되면 이 책 낭독을 멈춥니다(공용 정지) */
      stop: function () { try { if (S.nar) stopNarration(); } catch (e) { } },
      teardown: function (opts) {
        window.removeEventListener("resize", onResize);
        document.removeEventListener("keydown", onKey);
        clearTimeout(rsT);
        clearTimeout(toastT);
        clearTimeout(narrRetry.timer);
        clearTimers();
        if (opts && opts.keep) {
          /* 2026-12-26 — 화면만 떠남: narr·bgm 재생과 narr 이벤트(다음 장 자동 진행)는 그대로 둡니다.
             (네이티브 큐 폴링은 화면이 돌아올 때까지 계속 돌며 S.page 를 맞춥니다) */
          return;
        }
        clearInterval(APP_NAT.timer); APP_NAT.timer = 0;
        try { narr.onended = null; narr.onerror = null; narr.ontimeupdate = null; } catch (e) { }
        try { narr.pause(); narr.currentTime = 0; } catch (e) { }
        try { narr.removeAttribute("data-ch"); narr.removeAttribute("src"); narr.load(); } catch (e) { }
        try { bgm.pause(); } catch (e) { }
        ebSessionEnd();
      }
    };

    /* 초기 상태 */
    applyMode();
    if (carry) {
      if (S.appN) {
        /* 앱 네이티브 큐로 듣던 책으로 돌아옴 → 폴링 재개(이전 화면의 폴링은 렌더 세대가 바뀌어 멈춤) */
        NAT.on = true; natStopTimer(); APP_NAT.timer = setInterval(function () { if (APP_NAT.gen === myNatGen) nativePoll(); }, 400);
        try { paintControls(); } catch (e) { }
      } else { try { setBgm(!!carry.bgm, true); paintControls(); } catch (e) { } }
    }
    savePage(id, S.page);
    /* 2026-12-29 — 앞 책이 끝나 자동으로 넘어온 책이면 곧바로 낭독 시작 */
    if (autoStart && !carry) { try { startNarration(); } catch (e) { } }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (active && active.id === id) { fitPages(); } });
    }
    return true;
  }

  function teardown(opts) {
    if (!active) return;
    var a = active;
    active = null;
    try { a.teardown(opts); } catch (e) { }
    detached = (opts && opts.keep) ? { id: a.id, S: a.S, stop: a.stop } : null;
  }
  /* 2026-12-29 — 다른 도서관 오디오(한글 낭독 등)가 시작할 때 영어도서관 낭독을 멈추는 공용 함수 */
  function stopEnNarration() {
    try {
      if (active && active.stop) active.stop();
      else if (detached && detached.stop) detached.stop();
    } catch (e) { }
  }

  window.addEventListener("hashchange", function () {
    /* 2026-12-26 — 다른 방·다른 화면을 열어도 낭독·배경음악을 끊지 않습니다 (멈춤은 ■ 버튼을 누를 때만). */
    if (active && bookHashId() !== active.id) teardown({ keep: true });
  });
  /* 앱으로 돌아왔을 때 화면(진행바·쪽 표시)만 지금 재생 위치에 맞춰 새로 그립니다 — 소리는 건드리지 않습니다 */
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "visible" || !active) return;
    try { if (typeof active.refresh === "function") active.refresh(); } catch (e) { }
  });

  window.OLENBOOK = { has: has, render: render, data: DATA, stop: stopEnNarration };
})();
