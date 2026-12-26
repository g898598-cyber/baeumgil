/* ==========================================================
   삼둥올백 — 🎯 내 영어 레벨 3분 진단 (enlevel.js)
   · 12문항: 어휘 4 · 문법 4 · 독해·듣기 4 (하 초5~6 → 중 중1~3 → 상 고1~3)
   · 결과: Lv.1~6 + 미국식 독서 단계(GRL · 추정 Lexile · CEFR) + 3영역 가로 막대
           + 레벨에 맞는 영어 도서관 책 3권 + 약한 영역 보완(영어 과목 단원)
   · 저장: localStorage "olbaek.enlevel.v1"
   · 영어 도서관 72권 표지의 미국식 단계 배지도 이 파일의 BOOK_US 를 씁니다.
     (공식 등록 점수가 아닌 자체 추정 참고치 — lib/lv·단어 수·평균 문장 길이 기준)
   ========================================================== */
(function () {
  "use strict";

  var KEY = "olbaek.enlevel.v1";
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function blankify(s) {
    return esc(s).replace(/_{2,}/g, '<span class="elt-blank" role="img" aria-label="빈칸"></span>');
  }
  function toast(m) { try { if (window.OLV11 && window.OLV11.toast) window.OLV11.toast(m); } catch (e) { } }

  /* ---------------- Lv.1~6 ↔ 미국식 독서 단계 ---------------- */
  var LEVELS = [
    null,
    { lv: 1, name: "입문", grl: "G~J", lex: "~450L", cefr: "A1", grade: "e5", gname: "초5" },
    { lv: 2, name: "기초", grl: "K~M", lex: "450~600L", cefr: "A2", grade: "e6", gname: "초6" },
    { lv: 3, name: "초중급", grl: "N~P", lex: "600~750L", cefr: "A2+", grade: "m1", gname: "중1" },
    { lv: 4, name: "중급", grl: "Q~S", lex: "750~900L", cefr: "B1", grade: "m2", gname: "중2" },
    { lv: 5, name: "중상급", grl: "T~V", lex: "900~1050L", cefr: "B2", grade: "h1", gname: "고1" },
    { lv: 6, name: "고급", grl: "W~Z", lex: "1050L+", cefr: "C1", grade: "h2", gname: "고2" }
  ];

  /* ---------------- 영어 도서관 72권 — 미국식 단계(GRL, 추정 Lexile, 앱 레벨 1~6) ----------------
     기준: 기존 CEFR lv(A1~B2)를 뼈대로 본문 단어 수·평균 문장 길이를 반영해 자체 추정.
     [GRL 알파벳, 추정 Lexile, 앱 레벨(1~6)] */
  var BOOK_US = {
    /* Lv.1 · 입문 G~J */
    "cr-first-bike": ["G", 380, 1],
    "cr-star-gardener": ["G", 400, 1],
    "cr-4am-bus": ["H", 410, 1],
    "cr-number-cat": ["I", 430, 1],
    "cr-time-shop": ["J", 440, 1],
    "cr-moon-post": ["J", 460, 1],
    /* Lv.2 · 기초 K~M */
    "fr-snow-white": ["K", 480, 2],
    "sc-edison": ["K", 490, 2],
    "hu-descartes": ["K", 500, 2],
    "fr-peter-pan": ["K", 500, 2],
    "sc-pasteur": ["K", 510, 2],
    "sc-wright": ["L", 520, 2],
    "wd-80days": ["L", 530, 2],
    "hr-helen-keller": ["L", 540, 2],
    "fr-pinocchio": ["L", 540, 2],
    "wd-treasure-island": ["L", 550, 2],
    "wd-little-prince": ["M", 560, 2],
    "fr-wizard-oz": ["M", 570, 2],
    "kr-kongjwi": ["M", 570, 2],
    "sc-newton": ["M", 580, 2],
    "fr-little-mermaid": ["M", 590, 2],
    /* Lv.3 · 초중급 N~P */
    "hi-dangun": ["N", 610, 3],
    "sc-solar-system": ["N", 620, 3],
    "hr-yu-gwansun": ["N", 640, 3],
    "sc-mendel": ["O", 650, 3],
    "fr-jungle-book": ["O", 670, 3],
    "cl-iliad": ["O", 680, 3],
    "hu-socrates": ["P", 700, 3],
    "hr-mlk": ["P", 710, 3],
    "wd-christmas-carol": ["P", 730, 3],
    "hr-sejong": ["P", 740, 3],
    /* Lv.4 · 중급 Q~S */
    "cl-journey-west": ["Q", 760, 4],
    "sh-tokki": ["Q", 770, 4],
    "hi-donghak": ["Q", 770, 4],
    "hr-nightengale": ["Q", 780, 4],
    "cl-donquixote": ["Q", 780, 4],
    "cl-odyssey": ["Q", 790, 4],
    "hr-sin-saimdang": ["Q", 800, 4],
    "sc-photosynthesis": ["Q", 800, 4],
    "hi-imjin": ["R", 810, 4],
    "hi-american-revolution": ["R", 810, 4],
    "hi-gwanggaeto": ["R", 820, 4],
    "hr-lincoln": ["R", 830, 4],
    "hr-marie-curie": ["R", 830, 4],
    "hr-yi-sunshin": ["R", 840, 4],
    "kr-chunhyang": ["R", 840, 4],
    "sh-baebijang": ["S", 850, 4],
    "es-sijo": ["S", 850, 4],
    "hr-jeong-yakyong": ["S", 860, 4],
    "kr-simcheong": ["S", 870, 4],
    "kr-hong-gildong": ["S", 870, 4],
    "es-jindallae": ["S", 880, 4],
    "hu-analects": ["S", 880, 4],
    "hi-industrial": ["S", 890, 4],
    /* Lv.5 · 중상급 T~V */
    "sh-yangbanjeon": ["T", 910, 5],
    "cl-three-kingdoms": ["T", 920, 5],
    "hi-french-revolution": ["T", 930, 5],
    "sh-sassi": ["T", 930, 5],
    "hu-daodejing": ["T", 940, 5],
    "cl-divine-comedy": ["T", 950, 5],
    "hu-republic": ["U", 960, 5],
    "kr-wings": ["U", 960, 5],
    "kr-mujeong": ["U", 970, 5],
    "wd-jane-eyre": ["U", 980, 5],
    "sh-heosaengjeon": ["U", 990, 5],
    "es-dasan-letters": ["U", 990, 5],
    "wd-les-miserables": ["V", 1000, 5],
    "es-hyangsu": ["V", 1010, 5],
    "hu-zhuangzi": ["V", 1020, 5],
    "es-nim-ui-chimmuk": ["V", 1020, 5],
    "sh-guunmong": ["V", 1030, 5],
    "es-yoon-dongju": ["V", 1040, 5]
  };
  function usOf(id) {
    var v = BOOK_US[id];
    if (!v) return null;
    return { grl: v[0], lex: v[1], level: v[2], text: "GRL " + v[0] + " · " + v[1] + "L" };
  }

  /* ---------------- 12문항 ---------------- */
  var QS = [
    /* ── 하 (초5~6) ── */
    { k: "vocab", d: 1, band: "초5~6", q: "다음 단어의 뜻으로 알맞은 것을 고르세요.",
      word: "borrow", opts: ["고치다", "빌리다", "숨다", "던지다"], ans: 1 },
    { k: "grammar", d: 1, band: "초5~6", q: "빈칸에 알맞은 것을 고르세요.",
      sent: "She ___ to school by bus every day.", opts: ["go", "goes", "going", "went"], ans: 1 },
    { k: "read", d: 1, band: "초5~6", q: "글을 읽고 물음에 답하세요.",
      passage: "Tom has a small dog named Coco. Every morning, he walks Coco in the park. Coco likes to run after birds.",
      ask: "What does Tom do every morning?",
      opts: ["He feeds birds.", "He walks Coco in the park.", "He washes his dog.", "He runs in the park."], ans: 1 },
    { k: "listen", d: 1, band: "초5~6", q: "잘 듣고, 물음에 답하세요.",
      audio: "assets/audio/enlevel/q04.mp3", say: "I usually get up at seven o'clock.",
      ask: "그 사람은 몇 시에 일어나나요?",
      opts: ["At six o'clock.", "At seven o'clock.", "At eight o'clock.", "At nine o'clock."], ans: 1 },
    /* ── 중 (중1~3) ── */
    { k: "vocab", d: 2, band: "중1~3", q: "밑줄 친 낱말과 뜻이 가장 가까운 것을 고르세요.", ul: 1,
      word: "ancient", opts: ["very new", "very small", "very fast", "very old"], ans: 3 },
    { k: "vocab", d: 2, band: "중1~3", q: "빈칸에 알맞은 낱말을 고르세요.",
      sent: "She is very ___. She always shares her lunch with her friends.",
      opts: ["generous", "jealous", "lazy", "shy"], ans: 0 },
    { k: "grammar", d: 2, band: "중1~3", q: "빈칸에 알맞은 것을 고르세요.",
      sent: "I have lived in Seoul ___ 2018.", opts: ["for", "since", "during", "ago"], ans: 1 },
    { k: "listen", d: 2, band: "중1~3", q: "잘 듣고, 물음에 답하세요.",
      audio: "assets/audio/enlevel/q08.mp3", say: "The library is closed on Mondays, but it opens at nine on other days.",
      ask: "도서관은 무슨 요일에 문을 닫나요?",
      opts: ["On Tuesdays.", "On Fridays.", "On Mondays.", "On Saturdays."], ans: 2 },
    /* ── 상 (고1~3) ── */
    { k: "vocab", d: 3, band: "고1~3", q: "빈칸에 알맞은 단어를 고르세요.",
      sent: "The committee decided to ___ the meeting until next week because of the storm.",
      opts: ["convene", "postpone", "cancel", "attend"], ans: 1 },
    { k: "grammar", d: 3, band: "고1~3", q: "빈칸에 알맞은 것을 고르세요.",
      sent: "The book ___ on the desk belongs to my sister.", opts: ["lying", "lies", "lay", "lain"], ans: 0 },
    { k: "grammar", d: 3, band: "고1~3", q: "어법상 올바른 문장을 고르세요.",
      opts: ["I am looking forward to meet you.", "She suggested to go to the park.",
        "He has been interested in science since childhood.", "The news were surprising to everyone."], ans: 2 },
    { k: "read", d: 3, band: "고1~3", q: "글을 읽고 물음에 답하세요.",
      passage: "Many people believe that multitasking saves time. However, research shows that switching between tasks forces the brain to refocus each time, which can slow us down and increase mistakes. Doing one thing at a time may actually be more efficient.",
      ask: "윗글의 주장으로 가장 알맞은 것을 고르세요.",
      opts: ["한 번에 여러 일을 하는 것이 시간을 아낀다.", "멀티태스킹은 뇌를 더 빠르게 만든다.",
        "한 가지 일에 집중하는 것이 더 효율적일 수 있다.", "실수는 집중과 전혀 관계가 없다."], ans: 2 }
  ];

  var AREA_NAME = { vocab: "어휘", grammar: "문법", read: "독해·듣기" };
  var AREA_COL = { vocab: "#2B5CE6", grammar: "#0E9F6E", read: "#D97706" };
  var KIND_NAME = { vocab: "어휘", grammar: "문법", read: "독해", listen: "듣기" };
  function areaOf(q) { return q.k === "vocab" ? "vocab" : q.k === "grammar" ? "grammar" : "read"; }

  /* ---------------- 저장 ---------------- */
  function loadResult() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); return o && o.lv ? o : null; }
    catch (e) { return null; }
  }
  function saveResult(r) { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { } }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function calc(answers) {
    var ok = { vocab: 0, grammar: 0, read: 0 }, tot = { vocab: 0, grammar: 0, read: 0 };
    var correct = 0, pts = 0;
    for (var i = 0; i < QS.length; i++) {
      var q = QS[i], a = areaOf(q);
      tot[a]++;
      if (answers[i] === q.ans) { correct++; pts += q.d; ok[a]++; }
    }
    /* 난이도 가중 점수(하 1·중 2·상 3, 만점 24) → Lv.1~6 (4점씩 6단계) */
    var lv = pts <= 4 ? 1 : pts <= 8 ? 2 : pts <= 12 ? 3 : pts <= 16 ? 4 : pts <= 20 ? 5 : 6;
    var pct = {
      vocab: Math.round(ok.vocab / tot.vocab * 100),
      grammar: Math.round(ok.grammar / tot.grammar * 100),
      read: Math.round(ok.read / tot.read * 100)
    };
    var weak = "vocab";
    if (pct.grammar < pct[weak]) weak = "grammar";
    if (pct.read < pct[weak]) weak = "read";
    return { lv: lv, correct: correct, pts: pts, ok: ok, pct: pct, weak: weak };
  }

  /* ---------------- 결과: 레벨에 맞는 영어책 3권 ---------------- */
  function allBooks() { return (window.OLENLIB && window.OLENLIB.books) || []; }
  function recoBooks(lv) {
    var list = allBooks().filter(function (b) { return !!usOf(b.id); });
    var same = list.filter(function (b) { return usOf(b.id).level === lv; });
    if (same.length < 3) {
      /* 그 레벨 책이 3권 미만이면 가까운 레벨에서 (Lv.6 결과 → 가장 어려운 Lv.5 책) */
      same = list.slice().sort(function (a, b) {
        var ua = usOf(a.id), ub = usOf(b.id);
        return Math.abs(ua.level - lv) - Math.abs(ub.level - lv) || ub.lex - ua.lex;
      }).slice(0, 3);
    }
    same.sort(function (a, b) { return usOf(a.id).lex - usOf(b.id).lex; });
    if (same.length <= 3) return same;
    return [same[0], same[Math.floor((same.length - 1) / 2)], same[same.length - 1]];
  }
  function coverOf(b) {
    var O = window.OLLIB;
    if (!O || !O.cover) return "";
    return O.cover({ id: b.id, title: b.ct || b.title, author: b.author, cover: b.cover, art: b.art });
  }

  /* ---------------- 화면 틀 ---------------- */
  function shell(html, title) {
    if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, { tab: "library", back: true, title: title || "영어 레벨 진단" });
    var host = document.getElementById("app");
    if (host) host.innerHTML = '<div class="v11"><main class="v11-main">' + html + "</main></div>";
    window.scrollTo(0, 0);
    return true;
  }

  /* ---------------- 입구 배너 (영어 도서관 맨 위) ---------------- */
  function bannerHTML() {
    var r = loadResult();
    var right = r ? "최근 결과: Lv." + r.lv + " (" + esc(r.date) + ")" : "12문항 · 3분";
    return '<a class="elt-bn" href="#/en-level-test">' +
      '<span class="elt-bn-i" aria-hidden="true">🎯</span>' +
      "<b>내 영어 레벨 3분 진단</b>" +
      '<span class="elt-bn-r">' + right + "</span>" +
      '<span class="elt-bn-go" aria-hidden="true">›</span></a>';
  }

  /* ---------------- 1. 시작 화면 ---------------- */
  function paintIntro() {
    var r = loadResult();
    var LV = r ? LEVELS[r.lv] : null;
    var html = '<div class="elt-page elt-intro">' +
      '<section class="elt-hero">' +
        '<div class="elt-hero-k">🎯 삼둥올백 영어 진단</div>' +
        "<h1>내 영어 레벨 <em>3분</em> 진단</h1>" +
        "<p>어휘 4 · 문법 4 · 독해·듣기 4 — 12문항이면 충분해요.</p>" +
        '<div class="elt-chips"><span>12문항</span><span>약 3분</span><span>초5~고3 6단계</span></div>' +
      "</section>" +
      (r
        ? '<section class="elt-recent">' +
            '<div class="elt-recent-h"><small>최근 결과</small><span>' + esc(r.date) + "</span></div>" +
            '<div class="elt-recent-lv"><b>Lv.' + r.lv + "</b><span>" + esc(LV.name) + "</span></div>" +
            '<div class="elt-recent-us">GRL ' + LV.grl + " · " + LV.lex + " · CEFR " + LV.cefr + "</div>" +
            '<div class="elt-recent-acts">' +
              '<a class="elt-btn primary" href="#/en-level-test?start=1">다시 진단</a>' +
              '<a class="elt-btn" href="#/en-level-test/result">결과 보기</a>' +
            "</div>" +
          "</section>"
        : '<div class="elt-how">' +
            "<div><b>어휘</b><small>단어의 뜻 · 알맞은 낱말</small></div>" +
            "<div><b>문법</b><small>빈칸 · 어법</small></div>" +
            "<div><b>독해·듣기</b><small>짧은 글 · 듣고 답하기</small></div>" +
          "</div>" +
          '<a class="elt-btn primary big" href="#/en-level-test?start=1">진단 시작하기 ›</a>') +
      '<p class="elt-note">미국식 독서 단계(GRL·추정 Lexile)는 자체 추정 참고치입니다.</p>' +
      "</div>";
    return shell(html, "영어 레벨 진단");
  }

  /* ---------------- 2. 문제 화면 ---------------- */
  var S = { i: 0, ans: [], busy: false };

  /* 2026-12-26 — 레벨 진단이 '직접' 낸 소리만 멈춥니다.
     전에는 화면을 옮길 때마다(hashchange) 무조건 OLSAY.stopStream()·speechSynthesis.cancel() 을 불러
     도서관·영어도서관 오디오북이 다른 방을 열면 꺼졌습니다. */
  var eltSpoke = false;
  function stopAudio() {
    var a = document.getElementById("eltAudio");
    try { if (a) { a.onended = null; a.onerror = null; a.pause(); } } catch (e) { }
    if (!eltSpoke) return;
    eltSpoke = false;
    try { if (window.OLSAY) { window.OLSAY.stop(); window.OLSAY.stopStream(); } } catch (e) { }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { }
  }

  function paintQuestion() {
    stopAudio();
    var i = S.i, q = QS[i], tot = QS.length;
    var body = "";
    if (q.k === "listen") {
      body = '<div class="elt-listen-wrap">' +
        '<button type="button" class="elt-listen" data-elt="listen" aria-label="영어 문장 듣기">' +
          '<span class="elt-listen-ic" aria-hidden="true">🔊</span>' +
          '<span class="elt-listen-tx"><b>듣기</b><small>여러 번 들어도 돼요</small></span>' +
        "</button>" +
        '<audio id="eltAudio" preload="none" src="' + esc(q.audio) + '"></audio>' +
        "</div>";
    } else {
      /* 2026-12-22 수정 — 종류(vocab)만 보고 그리던 탓에 sent만 있는 어휘 빈칸 문항(Q6·Q9)의 빈칸 문장이 통째로 빠졌다.
         문제 종류가 아니라 실제로 가진 지문(sent·word·passage)을 모두 그린다. */
      if (q.sent) body += '<div class="elt-sent" lang="en">' + blankify(q.sent) + "</div>";
      if (q.word) body += '<div class="elt-word' + (q.ul ? " elt-ul" : "") + '" lang="en">' + esc(q.word) + "</div>";
      if (q.passage) body += '<div class="elt-pass" lang="en">' + esc(q.passage) + "</div>";
    }
    var opts = q.opts.map(function (o, k) {
      return '<button type="button" class="elt-opt" data-elt="pick" data-i="' + k + '"><i>' + (k + 1) + "</i><span>" + esc(o) + "</span></button>";
    }).join("");
    var html = '<div class="elt-page elt-quiz">' +
      '<div class="elt-prog">' +
        '<div class="elt-prog-top">' +
          '<span class="elt-chip">' + KIND_NAME[q.k] + "</span>" +
          '<span class="elt-chip band">' + esc(q.band) + "</span>" +
          '<b class="elt-count">' + (i + 1) + " / " + tot + "</b>" +
        "</div>" +
        '<div class="elt-bar" role="progressbar" aria-valuemin="1" aria-valuemax="' + tot + '" aria-valuenow="' + (i + 1) + '">' +
          '<i style="width:' + Math.round((i + 1) / tot * 100) + '%"></i></div>' +
      "</div>" +
      '<section class="elt-q">' +
        '<p class="elt-ask">' + esc(q.q) + "</p>" +
        body +
        (q.ask ? '<p class="elt-ask2">' + esc(q.ask) + "</p>" : "") +
      "</section>" +
      '<div class="elt-opts">' + opts + "</div>" +
      "</div>";
    return shell(html, "영어 레벨 진단");
  }

  function pick(k) {
    if (S.busy) return;
    S.busy = true;
    S.ans[S.i] = k;
    stopAudio();
    if (S.i >= QS.length - 1) {
      var res = calc(S.ans);
      res.date = todayStr();
      res.at = Date.now();
      saveResult(res);
      S.busy = false;
      if (location.hash === "#/en-level-test/result") paintResult(res);
      else location.hash = "#/en-level-test/result";
      return;
    }
    S.i++;
    S.busy = false;
    paintQuestion();
  }

  /* ---------------- 3. 결과 화면 ---------------- */
  var shareCache = { title: "내 영어 레벨 진단 · 삼둥올백", text: "" };

  function paintResult(r) {
    stopAudio();
    if (!r) return paintIntro();
    var LV = LEVELS[r.lv] || LEVELS[1];
    var books = recoBooks(r.lv);
    var bars = ["vocab", "grammar", "read"].map(function (a) {
      var p = r.pct && r.pct[a] != null ? r.pct[a] : 0;
      return '<div class="elt-row"><b>' + AREA_NAME[a] + "</b>" +
        '<div class="elt-track"><i style="width:' + Math.max(2, p) + "%;background:" + AREA_COL[a] + '"></i></div>' +
        "<span>" + p + "%</span></div>";
    }).join("");
    var cards = books.map(function (b) {
      var u = usOf(b.id);
      return '<a class="elt-bcard" href="#/v/en-book/' + encodeURIComponent(b.id) + '/read">' +
        '<span class="elt-bcv">' + coverOf(b) + (u ? '<i class="lb-uslvl">' + esc(u.text) + "</i>" : "") + "</span>" +
        "<b>" + esc(b.title) + "</b><small>" + esc(b.author) + "</small></a>";
    }).join("");
    var wname = AREA_NAME[r.weak] || "어휘";
    var sameAll = r.pct.vocab === r.pct.grammar && r.pct.grammar === r.pct.read;
    var weakSmall = sameAll
      ? (r.pct.vocab === 100 ? "세 영역 모두 <b>만점</b>이에요!" : "세 영역이 <b>고르게</b> 나왔어요")
      : "가장 약한 영역은 <b>" + wname + "</b>이에요";
    var weakBig = sameAll
      ? (r.pct.vocab === 100 ? "영어 과목 · " + LV.gname + " 단원에 도전해 보세요" : "영어 과목 · " + LV.gname + " 단원으로 보충해요")
      : "영어 과목 · " + LV.gname + " 단원으로 보충해요";
    shareCache = {
      title: "내 영어 레벨 Lv." + r.lv + " " + LV.name + " · 삼둥올백",
      text: "삼둥올백 영어 레벨 진단 결과: Lv." + r.lv + " " + LV.name + " (GRL " + LV.grl + " · " + LV.lex + " · CEFR " + LV.cefr + ") — 어휘 " +
        r.pct.vocab + "% · 문법 " + r.pct.grammar + "% · 독해·듣기 " + r.pct.read + "%"
    };
    var html = '<div class="elt-page elt-result">' +
      '<section class="elt-rs-hero">' +
        '<div class="elt-rs-k">🎯 내 영어 레벨</div>' +
        '<div class="elt-rs-lv"><b>Lv.' + r.lv + "</b><span>" + LV.name + "</span></div>" +
        '<div class="elt-rs-us"><span>GRL <b>' + LV.grl + "</b></span><span>Lexile <b>" + LV.lex + "</b></span><span>CEFR <b>" + LV.cefr + "</b></span></div>" +
        '<small class="elt-rs-note">자체 추정 미국식 독서 단계 참고치 · 12문항 중 ' + r.correct + "개 정답</small>" +
      "</section>" +
      '<section class="elt-graph">' +
        '<div class="elt-gh"><h2>영역별 정답률</h2><small>어휘 · 문법 · 독해·듣기</small></div>' + bars +
      "</section>" +
      '<section class="elt-books">' +
        '<div class="elt-gh"><h2>내 레벨에 딱 맞는 영어책 3권</h2><small>누르면 바로 열려요</small></div>' +
        '<div class="elt-bgrid">' + cards + "</div>" +
      "</section>" +
      '<section class="elt-weak">' +
        '<div class="elt-weak-tx"><small>' + weakSmall + "</small>" +
        "<b>" + weakBig + "</b></div>" +
        '<a class="elt-weak-go" href="#/v12/eng/' + LV.grade + '">단원 보기 ›</a>' +
      "</section>" +
      '<div class="elt-acts">' +
        '<a class="elt-btn primary" href="#/en-level-test?start=1">다시 진단</a>' +
        '<button type="button" class="elt-btn" data-elt="share">' + ((window.OL && OL.ICONS && OL.ICONS.share) ? OL.ICONS.share : "") + '공유하기</button>' +
      "</div>" +
      '<p class="elt-note">GRL·추정 Lexile은 실제 공식 점수가 아닌 삼둥올백 자체 추정 참고치입니다.</p>' +
      "</div>";
    return shell(html, "영어 레벨 진단");
  }

  /* 2026-12-24 · 공유 통일 — 3대 앱 공용 공유 시트(BDShare, assets/js/share.js)
     카톡 피드 카드([공부하러 가기] 버튼) · 문구·링크 보내기 · 링크 복사 */
  function shareResult() {
    var data = { title: shareCache.title, text: shareCache.text };
    var link = location.href;
    var ogUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "assets/og-share.png?v=5";
    if (window.BDShare) {
      var brief = String(data.text || "").replace(/\s+/g, " ").slice(0, 110);
      window.BDShare.open({
        title: "공유하기",
        sub: data.title,
        accent: "#2B5CE6",
        link: link,
        card: { title: data.title, description: brief || "영어 레벨 3분 진단 결과 — 버튼을 누르면 앱으로 열려요", link: link, buttonTitle: "공부하러 가기", imageUrl: ogUrl },
        photoLabel: "문구·링크 보내기",
        photoSub: "휴대폰 공유창(카톡·문자·SNS)으로 보내요",
        photoTitle: data.title,
        photoText: data.text,
        toast: toast
      });
      return;
    }
    function copyFallback() {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(data.text).then(function () { toast("결과를 복사했어요"); }, function () { toast("공유할 수 없어요"); });
          return;
        }
      } catch (e) { }
      toast("공유할 수 없어요");
    }
    if (navigator.share) {
      try {
        navigator.share(data).catch(function (err) { if (!err || err.name !== "AbortError") copyFallback(); });
        return;
      } catch (e) { }
    }
    copyFallback();
  }

  /* ---------------- 듣기 ---------------- */
  function fallbackSay(q) {
    eltSpoke = true;
    if (window.OLENLIB && window.OLENLIB.say) { window.OLENLIB.say(q.say); return; }
    if (window.OLSAY && window.OLSAY.streamSay) window.OLSAY.streamSay(q.say, { lang: "en-US", rate: 1 });
  }
  function playListen(btn) {
    var q = QS[S.i];
    if (!q || q.k !== "listen") return;
    var a = document.getElementById("eltAudio");
    var setOn = function (on) { if (btn) btn.classList.toggle("is-on", !!on); };
    try { if (window.OLSAY) { window.OLSAY.stop(); window.OLSAY.stopStream(); } } catch (e) { }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { }
    if (a) {
      try {
        a.currentTime = 0;
        a.onended = function () { setOn(false); };
        a.onerror = function () { setOn(false); fallbackSay(q); };
        var p = a.play();
        if (p && typeof p.then === "function") {
          setOn(true);
          p.then(function () { }, function () { setOn(false); fallbackSay(q); });
        } else setOn(true);
        return;
      } catch (e) { }
    }
    fallbackSay(q);
  }

  /* ---------------- 라우팅 · 이벤트 ---------------- */
  function render(parts, q) {
    var p = (parts || []).map(String);
    if (p[0] === "result") return paintResult(loadResult());
    if (q && q.get && q.get("start") === "1") { S.i = 0; S.ans = []; return paintQuestion(); }
    return paintIntro();
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest("[data-elt]") : null;
    if (!t) return;
    var act = t.getAttribute("data-elt");
    if (act === "pick") { ev.preventDefault(); pick(Number(t.getAttribute("data-i"))); return; }
    if (act === "listen") { ev.preventDefault(); playListen(t); return; }
    if (act === "share") { ev.preventDefault(); shareResult(); return; }
  });
  window.addEventListener("hashchange", function () { stopAudio(); });

  window.OLENLEVEL = { render: render, usOf: usOf, bannerHTML: bannerHTML, levels: LEVELS, questions: QS };
})();
