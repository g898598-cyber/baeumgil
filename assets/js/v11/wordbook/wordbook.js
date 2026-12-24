/* ==========================================================
   삼둥올백 — 영어 단어책 (교육부 기본 어휘 3,000)
   2026-12-23 · 대표님 지시(#2)
   · 단어 목록: 교육부 고시 제2022-33호 [별책 14] 영어과 교육과정 [별표 3] 기본 어휘 3,000
     — 초등 권장 800(*) / 중·고 공통 1,200(**) / 고등 선택 1,000 (국가 고시 문서, 저작권법 제7조 보호 대상 아님)
   · 화면: 영어 > 단어책 → 초등 / 중등 / 고등·수능
     · 단어 목록 + A4 저장·인쇄 + 공유하기
     · 카드 외우기 (뒤집기·좌우 넘기기·발음·외움 체크, 수준별 진도 %)
     · 4지선다 뜻 퀴즈 10문제 (틀린 단어는 뒤로 다시 줄 서기 — 맞힐 때까지)
   · 발음: 기기 기본 음성 (OLSAY → AndroidTTS / speechSynthesis en-US, rate 0.9) · 비용 0원
   · 저장: localStorage "olbaek.wordbook.v1"
   ========================================================== */
(function () {
  "use strict";

  var LEVELS = [
    { id: "elem", n: "초등", ic: "🐣", sub: "초등 권장 · 800단어", file: "assets/js/v11/wordbook/wb-elem.js?v=20261223-1", N: 800 },
    { id: "mid", n: "중등", ic: "📗", sub: "중·고 공통 · 1,200단어", file: "assets/js/v11/wordbook/wb-mid.js?v=20261223-1", N: 1200 },
    { id: "high", n: "고등·수능", ic: "🎓", sub: "고등 선택 · 1,000단어", file: "assets/js/v11/wordbook/wb-high.js?v=20261223-1", N: 1000 }
  ];
  var KEY = "olbaek.wordbook.v1";
  var PAGE = 80;          /* 단어 목록 한 번에 80개 */
  var QUIZ_N = 10;        /* 퀴즈 한 판 10문제 */

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function $(sel) { return document.querySelector(sel); }
  function toast(m) { try { if (window.OLV11 && window.OLV11.toast) window.OLV11.toast(m); } catch (e) { } }
  function shell(html, opts) {
    if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, opts || {});
    return false;
  }
  function lvlOf(id) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i]; return null; }

  /* ---------------- 저장 상태 ---------------- */
  var DEF = { mem: { elem: {}, mid: {}, high: {} }, last: {}, seen: {} };
  var S = load();
  function load() {
    try { return Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function memMap(id) { if (!S.mem[id] || typeof S.mem[id] !== "object") S.mem[id] = {}; return S.mem[id]; }
  function isMem(id, w) { return !!memMap(id)[w]; }
  function memCount(id) { return Object.keys(memMap(id)).length; }
  function pctOf(id) { var lv = lvlOf(id); if (!lv) return 0; return Math.min(100, Math.round(memCount(id) / lv.N * 1000) / 10); }

  /* ---------------- 자료 (수준별 지연 로딩) ---------------- */
  var loading = {};
  function dataOf(id) {
    var D = window.OLWB_DATA || {};
    return D[id] || null;
  }
  function ensureData(id) {
    if (dataOf(id)) return Promise.resolve(dataOf(id));
    if (loading[id]) return loading[id];
    var lv = lvlOf(id);
    if (!lv) return Promise.reject(new Error("없는 수준입니다."));
    loading[id] = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = lv.file;
      s.async = true;
      s.onload = function () { delete loading[id]; dataOf(id) ? ok(dataOf(id)) : no(new Error("자료가 비어 있어요.")); };
      s.onerror = function () { delete loading[id]; no(new Error("단어 자료를 불러오지 못했어요.")); };
      document.head.appendChild(s);
    });
    return loading[id];
  }

  /* ---------------- 화면 상태 ---------------- */
  var view = { listShown: { elem: PAGE, mid: PAGE, high: PAGE }, revealed: false, qi: 0 };
  var QZ = null;   /* 진행 중인 퀴즈 { lv, queue:[w...], total, asked, right, wrong, picked, correctIdx, opts, done } */

  function levelTabs(active) {
    return "<div class='wb-tabs'>" +
      [["list", "📋 단어 목록"], ["card", "🃏 카드 외우기"], ["quiz", "🎯 4지선다 퀴즈"]].map(function (x) {
        return "<button type='button' data-wb='tab' data-t='" + x[0] + "' class='" + (active === x[0] ? "on" : "") + "'>" + x[1] + "</button>";
      }).join("") + "</div>";
  }

  function headHTML(lv) {
    var c = memCount(lv.id), p = pctOf(lv.id);
    return "<div class='wb-head'>" +
      "<div class='wb-hrow'><a class='wb-back' href='#/v12/wordbook'>‹ 단어책</a>" +
      "<div class='wb-ht'><b>" + esc(lv.n) + "</b><small>" + esc(lv.sub) + "</small></div></div>" +
      "<div class='wb-prog' aria-label='외운 단어 " + c + " / " + lv.N + " · " + p + "%'>" +
      "<div class='wb-prog-t'><span>외운 단어 <b>" + c + "</b> / " + lv.N + "</span><b class='wb-pct'>" + p + "%</b></div>" +
      "<div class='wb-track'><i style='width:" + (p > 0 ? Math.max(2, p) : 0) + "%'></i></div></div>" +
      "<div class='wb-acts'>" +
      "<button type='button' class='wb-act' data-wb='print'>🖨️ A4 저장/인쇄</button>" +
      "<button type='button' class='wb-act' data-wb='share'>" + ((window.OL && OL.ICONS && OL.ICONS.share) ? OL.ICONS.share : "") + "공유하기</button></div>" +
      "</div>";
  }

  /* ---------------- 1. 수준 고르기 ---------------- */
  function paintHome() {
    var body = "<div class='wb-home'>" +
      "<div class='wb-hero'>" +
      "<div class='wb-hero-k'>교육부 기본 어휘 3,000</div>" +
      "<h1>📘 영어 단어책</h1>" +
      "<p>초등 권장 800 · 중·고 공통 1,200 · 고등 선택 1,000. 카드로 외우고 4지선다 퀴즈로 확인해요.</p>" +
      "</div>" +
      "<div class='wb-levels'>" +
      LEVELS.map(function (lv) {
        var p = pctOf(lv.id), c = memCount(lv.id);
        return "<a class='wb-lvl' href='#/v12/wordbook/" + lv.id + "'>" +
          "<span class='wb-lvl-ic'>" + lv.ic + "</span>" +
          "<span class='wb-lvl-t'><b>" + esc(lv.n) + "</b><small>" + esc(lv.sub) + " · 외운 단어 " + c + "</small></span>" +
          "<span class='wb-lvl-p'>" + p + "%</span>" +
          "<span class='wb-lvl-bar'><i style='width:" + (p > 0 ? Math.max(2, p) : 0) + "%'></i></span></a>";
      }).join("") +
      "</div>" +
      "<p class='wb-src'>단어 목록: 교육부 고시 제2022-33호 [별책 14] 영어과 교육과정 [별표 3] 기본 어휘 3,000(국가 고시).<br>" +
      "뜻·예문: SnoozyTalk Lexicon(CC BY-SA 4.0) 일부 각색과 삼둥올백이 새로 쓴 212단어.</p>" +
      "</div>";
    return shell(body, { tab: "grade", back: true, title: "영어 단어책" });
  }

  /* ---------------- 2. 단어 목록 ---------------- */
  function rowHTML(lv, arr, i) {
    var w = arr[i];
    var mem = isMem(lv.id, w[0]);
    return "<div class='wb-row" + (mem ? " on" : "") + "'>" +
      "<span class='wb-no'>" + (i + 1) + "</span>" +
      "<div class='wb-row-t'><b class='wb-w'>" + esc(w[0]) + "</b>" +
      "<button type='button' class='wb-say sm' data-wb='say' data-w='" + esc(w[0]) + "' aria-label='" + esc(w[0]) + " 발음'>🔊</button>" +
      "<span class='wb-ko'>" + esc(w[1]) + "</span>" +
      "<span class='wb-ex'>" + esc(w[2]) + "</span></div>" +
      "<button type='button' class='wb-chk" + (mem ? " on" : "") + "' data-wb='check' data-w='" + esc(w[0]) + "' data-from='list' aria-pressed='" + (mem ? "true" : "false") + "' aria-label='" + esc(w[0]) + " 외움 체크'>" + (mem ? "✓" : "○") + "</button>" +
      "</div>";
  }
  function listHTML(lv, arr) {
    var shown = Math.min(arr.length, view.listShown[lv.id] || PAGE);
    var rows = "";
    for (var i = 0; i < shown; i++) rows += rowHTML(lv, arr, i);
    return "<div class='wb-list'>" + rows + "</div>" +
      (shown < arr.length
        ? "<button type='button' class='wb-more' data-wb='more'>더 보기 — " + shown + " / " + arr.length + "개 (80개씩)</button>"
        : "<div class='wb-endnote'>— " + esc(lv.n) + " " + arr.length + "단어 끝 —</div>");
  }

  /* ---------------- 3. 카드 외우기 ---------------- */
  function cardIndex(lv) {
    var k = "c_" + lv.id;
    var i = Number(S.last[k]);
    if (!isFinite(i) || i < 0) i = 0;
    return i % lv.N;
  }
  function cardHTML(lv, arr, idx) {
    var w = arr[idx];
    var mem = isMem(lv.id, w[0]);
    return "<div class='wb-cardwrap'>" +
      "<div class='wb-cardno'><span>카드 <b>" + (idx + 1) + "</b> / " + arr.length + "</span><span class='wb-cstate'>" + (mem ? "✓ 외운 단어" : "") + "</span></div>" +
      "<div class='wb-card" + (view.revealed ? " on" : "") + "' data-wb='flip' role='button' tabindex='0' aria-label='카드를 누르면 뜻이 보여요'>" +
        "<div class='wb-card-in'>" +
          "<div class='wb-card-w'>" + esc(w[0]) + "</div>" +
          "<button type='button' class='wb-say' data-wb='say' data-w='" + esc(w[0]) + "' aria-label='" + esc(w[0]) + " 발음 듣기'>🔊 발음</button>" +
          (view.revealed
            ? "<div class='wb-card-a'><div class='wb-card-ko'>" + esc(w[1]) + "</div><div class='wb-card-ex'>" + esc(w[2]) + "</div></div>"
            : "<div class='wb-card-hint'>카드를 누르면 뜻과 예문이 보여요</div>") +
        "</div>" +
      "</div>" +
      "<div class='wb-cardbtns'>" +
        "<button type='button' class='wb-cbtn' data-wb='prev' aria-label='이전 카드'>‹ 이전</button>" +
        "<button type='button' class='wb-cbtn ck" + (mem ? " on" : "") + "' data-wb='check' data-w='" + esc(w[0]) + "' data-from='card' aria-pressed='" + (mem ? "true" : "false") + "'>" + (mem ? "✓ 외움 체크됨" : "○ 외움 체크") + "</button>" +
        "<button type='button' class='wb-cbtn' data-wb='next' aria-label='다음 카드'>다음 ›</button>" +
      "</div>" +
      "<p class='wb-cardnote'>카드를 좌우로 밀어도 넘어가요 · 발음은 기기 음성으로 읽어요(0원)</p>" +
      "</div>";
  }

  /* ---------------- 4. 4지선다 퀴즈 ---------------- */
  function pickRandom(arr, n) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a.slice(0, n);
  }
  function startQuiz(lv, arr) {
    var pool = pickRandom(arr.map(function (x) { return x[0]; }), QUIZ_N);
    QZ = { lv: lv.id, queue: pool.slice(), total: QUIZ_N, right: 0, wrong: 0, asked: 0, picked: null, correctIdx: -1, opts: [], done: false };
    save();
    nextQuestion(arr);
  }
  function nextQuestion(arr) {
    if (!QZ.queue.length) { QZ.done = true; QZ.picked = null; return; }
    QZ.picked = null;
    var w = QZ.queue[0];
    var target = null;
    for (var i = 0; i < arr.length; i++) if (arr[i][0] === w) { target = arr[i]; break; }
    if (!target) { QZ.queue.shift(); return nextQuestion(arr); }
    var used = {}; used[target[1]] = 1;
    var others = [];
    var guard = 0;
    while (others.length < 3 && guard++ < 400) {
      var o = arr[Math.floor(Math.random() * arr.length)];
      if (!o || used[o[1]]) continue;
      used[o[1]] = 1; others.push(o[1]);
    }
    var opts = pickRandom([target[1]].concat(others), 4);
    QZ.opts = opts;
    QZ.correctIdx = opts.indexOf(target[1]);
    QZ.asked++;
  }
  function quizHTML(lv, arr) {
    if (!QZ || QZ.lv !== lv.id || QZ.done) {
      var doneBlock = "";
      if (QZ && QZ.lv === lv.id && QZ.done) {
        doneBlock = "<div class='wb-qdone'><div class='wb-qdone-ic'>🎉</div><b>한 판 끝!</b>" +
          "<p>10문제를 모두 맞혔어요." + (QZ.wrong ? " (틀린 단어 " + QZ.wrong + "번은 다시 나와서 맞혔어요)" : " 한 번에 다 맞혔어요!") + "</p>" +
          "<button type='button' class='wb-btn primary' data-wb='quiz-start'>다시 풀기</button></div>";
      }
      return doneBlock +
        "<div class='wb-qintro'>" +
        "<div class='wb-qic'>🎯</div><b>4지선다 뜻 맞히기</b>" +
        "<p>단어를 보고 알맞은 뜻을 고르세요. 한 판 <b>" + QUIZ_N + "문제</b>.<br>틀린 단어는 <b>맞힐 때까지</b> 뒤에서 다시 나와요.</p>" +
        "<button type='button' class='wb-btn primary' data-wb='quiz-start'>퀴즈 시작</button></div>";
    }
    var w = QZ.queue[0];
    var left = QZ.queue.length;
    var body = "<div class='wb-quiz'>" +
      "<div class='wb-qtop'><span>맞힌 단어 <b>" + QZ.right + "</b> / " + QZ.total + "</span><span>틀린 횟수 <b>" + QZ.wrong + "</b></span><span>남은 문제 <b>" + left + "</b></span></div>" +
      "<div class='wb-qword'>" + esc(w) + "<button type='button' class='wb-say' data-wb='say' data-w='" + esc(w) + "' aria-label='" + esc(w) + " 발음'>🔊</button></div>" +
      "<div class='wb-qopts'>" +
      QZ.opts.map(function (c, j) {
        var cls = "";
        if (QZ.picked != null) {
          if (j === QZ.correctIdx) cls = " right";
          else if (j === QZ.picked) cls = " wrong";
        }
        return "<button type='button' class='wb-qopt" + cls + "' data-wb='qpick' data-j='" + j + "'" + (QZ.picked != null ? " disabled" : "") + ">" + ["①", "②", "③", "④"][j] + " " + esc(c) + "</button>";
      }).join("") +
      "</div>" +
      (QZ.picked != null
        ? (QZ.picked === QZ.correctIdx
          ? "<div class='wb-qfb ok'>⭕ 맞았어요! <b>" + esc(w) + "</b> — " + esc(QZ.opts[QZ.correctIdx]) + "</div>"
          : "<div class='wb-qfb no'>❌ 아쉬워요. 정답은 <b>" + esc(QZ.opts[QZ.correctIdx]) + "</b><br>이 단어는 뒤에서 다시 나와요.</div>") +
          "<button type='button' class='wb-btn primary' data-wb='qnext'>다음 문제 ›</button>"
        : "") +
      "</div>";
    return body;
  }

  /* ---------------- 렌더 ---------------- */
  function paintLevel(lv, arr) {
    var tab = view.tab && view.tab[lv.id] || "list";
    var body = "<div class='wb-level'>" + headHTML(lv) + levelTabs(tab) +
      "<div class='wb-body'>" +
      (tab === "list" ? listHTML(lv, arr) : tab === "card" ? cardHTML(lv, arr, cardIndex(lv)) : quizHTML(lv, arr)) +
      "</div></div>";
    var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
    shell(body, { tab: "grade", back: true, title: lv.n + " 단어책" });
    /* OLV11.shell 이 맨 위로 되돌리므로, 같은 화면을 다시 그릴 때는 보던 자리를 지켜 줍니다 */
    if (sy > 0) {
      window.scrollTo(0, sy);
      setTimeout(function () { window.scrollTo(0, sy); }, 0);
      setTimeout(function () { window.scrollTo(0, sy); }, 40);
    }
    return true;
  }

  function render(parts, q) {
    var lv = lvlOf(parts[2]);
    if (!lv) return paintHome();
    view.tab = view.tab || {};
    if (!view.tab[lv.id]) view.tab[lv.id] = (q && q.get("tab")) || "list";
    shell("<div class='wb-loading'><span class='sp'></span><b>" + esc(lv.n) + " 단어를 불러오는 중…</b></div>", { tab: "grade", back: true, title: lv.n + " 단어책" });
    var want = lv.id;
    ensureData(lv.id).then(function (arr) {
      if (!location.hash.match(new RegExp("#/v12/wordbook/" + want + "($|\\?|/)"))) return;
      paintLevel(lv, arr);
    }, function (err) {
      shell("<div class='v12-empty'><b>단어 자료를 불러오지 못했어요.</b><p>" + esc((err && err.message) || "") + "</p><a class='v12-btn primary' href='#/v12/wordbook'>단어책으로</a></div>", { tab: "grade", back: true, title: "영어 단어책" });
    });
    return true;
  }

  function rerender() {
    var m = (location.hash || "").match(/#\/v12\/wordbook\/(elem|mid|high)/);
    if (m) { var lv = lvlOf(m[1]); var arr = dataOf(lv.id); if (arr) { paintLevel(lv, arr); return; } }
    if (window.OLRender) window.OLRender();
  }

  /* ---------------- 발음 ---------------- */
  function sayWord(w) {
    var t = String(w || "").trim();
    if (!t) return;
    try {
      if (window.OLSAY && window.OLSAY.say) { window.OLSAY.say(t, { lang: "en-US", rate: 0.9 }); return; }
    } catch (e) { }
    try {
      if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
        window.speechSynthesis.cancel();
        var u = new window.SpeechSynthesisUtterance(t);
        u.lang = "en-US"; u.rate = 0.9;
        window.speechSynthesis.speak(u);
      }
    } catch (e) { }
  }

  /* ---------------- A4 인쇄 ---------------- */
  function doPrint(lv, arr) {
    var rows = "", chunk = "", count = 0;
    for (var i = 0; i < arr.length; i++) {
      var w = arr[i];
      rows += "<tr><td class='c-no'>" + (i + 1) + "</td><td class='c-w'>" + esc(w[0]) + "</td><td class='c-k'>" + esc(w[1]) + "</td><td class='c-e'>" + esc(w[2]) + "</td></tr>";
    }
    var html = "<div class='wb-print-doc'>" +
      "<div class='wb-psheet'>" +
      "<div class='wb-phead'><span class='k'>삼둥올백 · 영어 단어책</span>" +
      "<h1>" + esc(lv.n) + " " + arr.length + "단어</h1>" +
      "<p>교육부 고시 제2022-33호 [별책 14] 영어과 교육과정 [별표 3] 기본 어휘 3,000 · " + esc(lv.sub) + "</p>" +
      "<p class='who'>이름: ______________ &nbsp;&nbsp; 날짜: ______________</p></div>" +
      "<table class='wb-ptable'><thead><tr><th class='c-no'>No.</th><th class='c-w'>단어</th><th class='c-k'>뜻</th><th class='c-e'>예문</th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table>" +
      "<div class='wb-pfoot'>삼둥올백 · g898598-cyber.github.io/baeumgil — 외운 단어는 ✓ 해 보세요.</div>" +
      "</div></div>";
    var root = document.getElementById("printRoot");
    if (!root) { root = document.createElement("div"); root.id = "printRoot"; document.body.appendChild(root); }
    root.innerHTML = html;
    document.body.classList.add("wb-printing");
    setTimeout(function () { window.print(); }, 150);
  }

  /* ---------------- 공유 ---------------- */
  function shareText(lv) {
    var p = pctOf(lv.id), c = memCount(lv.id);
    return "삼둥올백 영어 단어책 · " + lv.n + " " + lv.N + "단어\n" +
      "교육부 기본 어휘 3,000 — 지금 외운 단어 " + c + " / " + lv.N + " (" + p + "%)\n" +
      "https://g898598-cyber.github.io/baeumgil/#/v12/wordbook/" + lv.id;
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; });
    }
    return Promise.resolve(false);
  }
  function legacyCopy(t) {
    try {
      var ta = document.createElement("textarea");
      ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.left = "-9999px";
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }
  /* 2026-12-24 · 공유 통일 — 3대 앱 공용 공유 시트(BDShare, assets/js/share.js)
     카톡 피드 카드([공부하러 가기] 버튼) · 문구·링크 보내기 · 링크 복사 */
  function doShare(lv) {
    var text = shareText(lv);
    var link = "https://g898598-cyber.github.io/baeumgil/#/v12/wordbook/" + lv.id;
    var title = "삼둥올백 영어 단어책 · " + lv.n;
    var ogUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "assets/og-share.png?v=5";
    if (window.BDShare) {
      window.BDShare.open({
        title: "공유하기",
        sub: title + " (" + lv.N + "단어)",
        accent: "#2B5CE6",
        link: link,
        card: { title: title, description: "교육부 기본 어휘 3,000 · " + lv.n + " " + lv.N + "단어 — 버튼을 누르면 이 단어책이 앱으로 열려요", link: link, buttonTitle: "공부하러 가기", imageUrl: ogUrl },
        photoLabel: "문구·링크 보내기",
        photoSub: "휴대폰 공유창(카톡·문자·SNS)으로 보내요",
        photoTitle: "삼둥올백 영어 단어책",
        photoText: text,
        toast: toast
      });
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "삼둥올백 영어 단어책", text: text }).then(function () { }, function (err) {
        if (err && err.name === "AbortError") return;
        copyText(text).then(function (ok) { if (ok || legacyCopy(text)) toast("공유할 내용을 복사했어요"); });
      });
      return;
    }
    copyText(text).then(function (ok) {
      if (!ok) ok = legacyCopy(text);
      toast(ok ? "공유할 내용을 복사했어요" : "공유를 지원하지 않는 기기예요");
    });
  }

  /* ---------------- 동작 ---------------- */
  function curCtx() {
    var m = (location.hash || "").match(/#\/v12\/wordbook\/(elem|mid|high)/);
    if (!m) return null;
    var lv = lvlOf(m[1]); var arr = dataOf(lv.id);
    if (!arr) return null;
    return { lv: lv, arr: arr };
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-wb]") : null;
    if (!t) return;
    var act = t.getAttribute("data-wb");
    if (act === "say") { e.preventDefault(); e.stopPropagation(); sayWord(t.getAttribute("data-w")); return; }
    var ctx = curCtx();
    if (!ctx) return;
    var lv = ctx.lv, arr = ctx.arr;

    if (act === "tab") {
      e.preventDefault();
      view.tab[lv.id] = t.getAttribute("data-t");
      view.revealed = false;
      paintLevel(lv, arr); return;
    }
    if (act === "more") {
      e.preventDefault();
      view.listShown[lv.id] = (view.listShown[lv.id] || PAGE) + PAGE;
      paintLevel(lv, arr); return;
    }
    if (act === "flip") {
      e.preventDefault();
      view.revealed = !view.revealed;
      paintLevel(lv, arr); return;
    }
    if (act === "prev" || act === "next") {
      e.preventDefault();
      var i = cardIndex(lv) + (act === "next" ? 1 : -1);
      i = (i + arr.length) % arr.length;
      S.last["c_" + lv.id] = i; save();
      view.revealed = false;
      paintLevel(lv, arr); return;
    }
    if (act === "check") {
      e.preventDefault();
      var w = t.getAttribute("data-w");
      var mm = memMap(lv.id);
      if (mm[w]) delete mm[w]; else mm[w] = 1;
      save();
      paintLevel(lv, arr); return;
    }
    if (act === "print") { e.preventDefault(); doPrint(lv, arr); return; }
    if (act === "share") { e.preventDefault(); doShare(lv); return; }
    if (act === "quiz-start") {
      e.preventDefault();
      startQuiz(lv, arr);
      paintLevel(lv, arr); return;
    }
    if (act === "qpick") {
      e.preventDefault();
      if (!QZ || QZ.picked != null) return;
      var j = Number(t.getAttribute("data-j"));
      QZ.picked = j;
      if (j === QZ.correctIdx) {
        QZ.right++;
        QZ.queue.shift();                       /* 맞힌 단어는 줄에서 빠짐 */
      } else {
        QZ.wrong++;
        var bad = QZ.queue.shift();             /* 틀린 단어는 줄 맨 뒤로 다시! */
        QZ.queue.push(bad);
      }
      paintLevel(lv, arr); return;
    }
    if (act === "qnext") {
      e.preventDefault();
      if (!QZ) return;
      nextQuestion(arr);
      paintLevel(lv, arr); return;
    }
  });

  /* 카드 좌우로 밀어 넘기기 */
  var sw = null;
  document.addEventListener("touchstart", function (e) {
    var c = e.target.closest ? e.target.closest(".wb-card") : null;
    if (!c) { sw = null; return; }
    var tp = e.touches && e.touches[0]; if (!tp) return;
    sw = { x: tp.clientX, y: tp.clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener("touchend", function (e) {
    if (!sw) return;
    var ctx = curCtx();
    var tp = e.changedTouches && e.changedTouches[0];
    if (!ctx || !tp) { sw = null; return; }
    var dx = tp.clientX - sw.x, dy = tp.clientY - sw.y;
    var dt = Date.now() - sw.t;
    sw = null;
    if (dt < 700 && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      var arr = ctx.arr, i = cardIndex(ctx.lv) + (dx < 0 ? 1 : -1);
      i = (i + arr.length) % arr.length;
      S.last["c_" + ctx.lv.id] = i; save();
      view.revealed = false;
      paintLevel(ctx.lv, arr);
    }
  }, { passive: true });

  /* 키보드: 카드 좌우 */
  document.addEventListener("keydown", function (e) {
    if (!(location.hash || "").match(/#\/v12\/wordbook\/(elem|mid|high)/)) return;
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    var ctx = curCtx(); if (!ctx) return;
    if (e.key === "ArrowRight" && view.tab && view.tab[ctx.lv.id] === "card") {
      var i = (cardIndex(ctx.lv) + 1) % ctx.arr.length;
      S.last["c_" + ctx.lv.id] = i; save(); view.revealed = false; paintLevel(ctx.lv, ctx.arr);
    } else if (e.key === "ArrowLeft" && view.tab && view.tab[ctx.lv.id] === "card") {
      var j = (cardIndex(ctx.lv) - 1 + ctx.arr.length) % ctx.arr.length;
      S.last["c_" + ctx.lv.id] = j; save(); view.revealed = false; paintLevel(ctx.lv, ctx.arr);
    }
  });

  window.addEventListener("hashchange", function () { document.body.classList.remove("wb-printing"); });

  window.OLWORDBOOK = {
    render: render,
    levels: LEVELS,
    stats: function () { return { elem: { mem: memCount("elem"), pct: pctOf("elem"), N: 800 }, mid: { mem: memCount("mid"), pct: pctOf("mid"), N: 1200 }, high: { mem: memCount("high"), pct: pctOf("high"), N: 1000 } }; },
    reset: function () { S = JSON.parse(JSON.stringify(DEF)); save(); }
  };
})();
