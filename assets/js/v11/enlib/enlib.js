/* ==========================================================
   삼둥올백 — 영어도서관 (English Library)
   · 한글 도서관과 같은 화면 틀(lb-*)·같은 금박 양장 표지에 영문 제목
   · 책 안쪽: 책 소개 · 본문 읽기(3장) · 핵심 어휘 · 요약
   ========================================================== */
(function () {
  "use strict";
  const O = window.OLLIB;
  if (!O) return;
  const esc = O.esc;
  const D = window.OLENLIB_DATA || {};

  /* 표지에 얹을 짧은 영문 제목 (길면 두 줄에서 잘리므로) */
  const CT = {
    "wd-80days": "Around the World",
    "hi-american-revolution": "American Revolution",
    "hi-industrial": "Industrial Revolution",
    "hi-donghak": "Donghak Movement",
    "sc-photosynthesis": "Photosynthesis",
    "sc-solar-system": "The Solar System",
    "sc-wright": "The Wright Brothers",
    "sh-sassi": "Lady Sa's Journey",
    "sh-yangbanjeon": "A Yangban's Tale",
    "sh-heosaengjeon": "Heo Saeng's Tale",
    "sh-tokki": "The Rabbit's Liver",
    "sh-baebijang": "Bae Bi-jang",
    "cr-star-gardener": "The Star Gardener",
    "es-yoon-dongju": "Heaven, Wind, Stars",
    "hu-descartes": "I Think, Therefore",
    "hu-analects": "The Analects",
    "hu-zhuangzi": "Zhuangzi's Tales",
    "kr-hong-gildong": "Hong Gildong",
    "kr-chunhyang": "Chunhyang",
    "kr-simcheong": "Sim Cheong",
    "hr-mlk": "Martin Luther King",
    "hr-yi-sunshin": "Admiral Yi Sun-shin"
  };

  /* 한글 도서관의 책 + 영문 자료 → 영어도서관 책 */
  const BOOKS = (O.BOOKS || []).map(function (b) {
    const e = D[b.id];
    if (!e) return null;
    return {
      id: b.id, cat: b.cat, g: b.g, era: b.era, ko: b.title, koAuthor: b.author,
      cover: b.cover, art: b.art, img: b.img,
      title: e.t, ct: CT[b.id] || e.t, author: e.a, lv: e.lv,
      intro: e.i, pages: e.r, words: e.w, sum: e.s
    };
  }).filter(Boolean);
  const byId = function (id) { return BOOKS.find(function (b) { return b.id === id; }); };

  /* 보관함 */
  const KEY = "olbaek.enlib";
  let S = load();
  function load() {
    const def = { recent: [], font: 18 };
    try { return Object.assign(def, JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return def; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function touch(id) {
    S.recent = S.recent.filter(function (x) { return x.id !== id; });
    S.recent.unshift({ id: id, at: Date.now() });
    S.recent = S.recent.slice(0, 10);
    save();
  }

  function shell(html, opts) {
    if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, opts);
    const host = document.getElementById("app");
    host.className = "v11-host";
    host.innerHTML = '<div class="v11"><main class="v11-main">' + html + "</main></div>";
    window.scrollTo(0, 0);
    return true;
  }
  function go(h) { window.location.hash = h; }
  function coverOf(b) { return O.cover({ id: b.id, title: b.ct || b.title, author: b.author, cover: b.cover, art: b.art }); }
  /* 2026-12-22 — 미국식 독서 단계 배지(GRL · 추정 Lexile), 자체 추정 참고치 */
  function usBadge(b) {
    const U = window.OLENLEVEL;
    if (!U || !U.usOf) return "";
    const u = U.usOf(b.id);
    return u ? '<i class="lb-uslvl" aria-label="미국식 독서 단계 추정 ' + esc(u.text) + '">' + esc(u.text) + "</i>" : "";
  }

  function card(b) {
    return '<a class="lb-bcard" href="#/v/en-book/' + b.id + '">' +
      '<span class="lb-cv">' + coverOf(b) + '<i class="lb-lv">' + esc(b.lv) + "</i>" + usBadge(b) + "</span>" +
      "<b>" + esc(b.title) + "</b><small>" + esc(shortAuthor(b.author)) + "</small></a>";
  }
  function shortAuthor(a) {
    const s = String(a || "").replace(/\s*지음$/, "").trim();
    return s.length > 22 ? s.slice(0, 21) + "…" : s;
  }
  function grid(list) { return '<div class="lb-grid3">' + list.map(card).join("") + "</div>"; }
  function bands(cur, extra) {
    return '<div class="lb-bands">' + O.BANDS.map(function (x) {
      return '<button class="' + (cur === x.id ? "on" : "") + '" data-en="band" data-g="' + x.id + '"' +
        (extra || "") + ">" + x.n + "</button>";
    }).join("") + "</div>";
  }

  /* ---------------- 목록 ---------------- */
  function paintList(q) {
    const band = (q && q.get("g")) || "all";
    const cat = (q && q.get("cat")) || "";
    let list = BOOKS;
    if (cat) list = list.filter(function (b) { return b.cat === cat; });
    if (band !== "all") list = list.filter(function (b) { return (b.g || []).indexOf(band) >= 0; });
    const c = cat ? O.CATS.find(function (x) { return x.id === cat; }) : null;
    const rec = recommend(6);
    return shell(
      (window.OLENLEVEL && window.OLENLEVEL.bannerHTML ? window.OLENLEVEL.bannerHTML() : "") +
      '<section class="lb-hero">' +
        '<div class="lb-hero-tx"><small>영어 도서관 · English Library</small>' +
        "<h1>오늘은 어떤 영어책을<br>펼쳐 볼까요?</h1>" +
        "<p>" + BOOKS.length + "권 · 레벨 A1~B2 · 본문 읽기와 핵심 어휘</p></div>" +
        '<div class="lb-hero-ch"><img class="lb-ch" src="assets/images/lib/boy-best.png" alt="영어책을 든 삼둥이" width="86" height="88"></div>' +
      "</section>" +
      '<form class="lb-search" data-en="search-form" role="search">' +
        '<span aria-hidden="true">🔍</span>' +
        '<input type="search" data-en="q" name="q" placeholder="English title or author" autocomplete="off" aria-label="영어책 검색">' +
        "<button type=\"submit\">검색</button></form>" +
      bands(band) +
      '<a class="lb-listen" href="#/english/videos">' +
        '<span class="lb-listen-ic" aria-hidden="true">🎧</span>' +
        '<span class="lb-listen-tx"><b>레벨별 듣기</b><small>Pre-K ~ High · 유튜브 영어책·챕터북 낭독 영상</small></span>' +
        '<span class="lb-listen-go" aria-hidden="true">›</span></a>' +
      (cat
        ? '<div class="lb-h" style="margin:2px 0 8px"><h2>' + (c ? c.ic + " " + c.n : "갈래") + "</h2><small>" + list.length + "권</small></div>"
        : "") +
      (cat || band !== "all"
        ? (list.length ? grid(list) : '<div class="lb-empty"><b>이 조건에 맞는 책이 없어요</b><p>다른 학년이나 갈래를 골라 보세요.</p></div>')
        : '<section class="lb-sec"><div class="lb-h"><h2>전체 영어책</h2><small>' + BOOKS.length + "권</small></div>" + grid(BOOKS) + "</section>" +
          '<section class="lb-sec"><div class="lb-h"><h2>갈래로 찾기</h2><small>' + O.CATS.length + "갈래</small></div><div class=\"lb-cats\">" +
          O.CATS.map(function (x) {
            return '<a class="lb-cat" href="#/v/en-library?cat=' + x.id + '" style="--cc:' + x.c + '"><i>' + x.ic + "</i><b>" + x.n +
              "</b><small>" + BOOKS.filter(function (b) { return b.cat === x.id; }).length + "권</small></a>";
          }).join("") + "</div></section>" +
          '<section class="lb-sec"><div class="lb-h"><h2>오늘의 추천 영어책</h2><small>' + rec.length + "권</small></div>" + grid(rec) + "</section>") +
      (S.recent.length
        ? '<section class="lb-sec"><div class="lb-h"><h2>최근 읽은 영어책</h2></div><div class="lb-rail">' +
          S.recent.slice(0, 8).map(function (r) {
            const b = byId(r.id);
            return b ? '<a class="lb-bcard rail" href="#/v/en-book/' + b.id + '"><span class="lb-cv">' + coverOf(b) + usBadge(b) + "</span><b>" + esc(b.title) + "</b></a>" : "";
          }).join("") + "</div></section>"
        : "") +
      '<p class="lb-note">표지는 한글 도서관과 같은 금박 양장본 표지에 영문 제목을 얹었고, 본문은 원작의 줄거리를 어린이가 읽기 쉽게 새로 쓴 영어입니다. 원작이 퍼블릭 도메인인 작품만 수록했습니다.<br>표지의 <b>GRL · Lexile</b> 배지는 미국식 독서 단계를 자체 추정한 참고치입니다.</p>' +
      "", { tab: "library", back: true, title: "영어도서관" });
  }

  function recommend(n) {
    const d = new Date();
    const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    const out = [], used = {};
    for (let i = 0; out.length < n && i < 60; i++) {
      const c = O.CATS[(seed + i * 5) % O.CATS.length];
      const pool = BOOKS.filter(function (b) { return b.cat === c.id && !used[b.id]; });
      if (!pool.length) continue;
      const pick = pool[(seed + i * 3) % pool.length];
      used[pick.id] = 1;
      out.push(pick);
    }
    return out.slice(0, n);
  }

  /* ---------------- 검색 ---------------- */
  function paintSearch(q) {
    const term = (q.get("q") || "").trim();
    const k = term.toLowerCase().replace(/\s+/g, "");
    const list = !k ? [] : BOOKS.filter(function (b) {
      const hay = (b.title + " " + b.author + " " + b.ko + " " + (b.words || []).map(function (w) { return w[0]; }).join(" "))
        .toLowerCase().replace(/\s+/g, "");
      return hay.indexOf(k) >= 0;
    });
    return shell(
      '<div class="lb-sub"><p>' + (term ? "“" + esc(term) + "” 결과 " + list.length + "권" : "영어 제목 · 작가로 찾기") + "</p></div>" +
      '<form class="lb-search" data-en="search-form" role="search">' +
        '<span aria-hidden="true">🔍</span><input type="search" data-en="q" name="q" value="' + esc(term) + '" placeholder="English title or author" aria-label="영어책 검색">' +
        '<button type="submit">검색</button></form>' +
      (list.length ? grid(list) : '<div class="lb-empty"><b>' + (term ? "찾는 책이 없어요" : "영어 제목이나 작가를 적어 주세요") +
        "</b><p>예: Don Quixote, Odyssey, Curie</p><a class=\"lb-btn\" href=\"#/v/en-library\">영어도서관으로</a></div>") +
      "", { tab: "library", back: true, title: "영어도서관 검색" });
  }

  /* ---------------- 상세 ---------------- */
  function paintDetail(id) {
    const b = byId(id);
    if (!b) return paintList();
    touch(id);
    const cat = O.CATS.find(function (x) { return x.id === b.cat; });
    const bandTxt = (b.g || []).map(O.bandName).filter(Boolean).join(" · ");
    const U = window.OLENLEVEL && window.OLENLEVEL.usOf ? window.OLENLEVEL.usOf(b.id) : null;
    return shell(
      '<div class="lb-detail"><div class="lb-dhead">' +
        '<a class="lb-dcv" href="#/v/en-book/' + b.id + '/read">' + coverOf(b) + usBadge(b) + "</a>" +
        '<div class="lb-dinfo">' +
          '<a class="lb-crumb" href="#/v/en-library?cat=' + b.cat + '">' + (cat ? cat.n : "영어도서관") + "</a>" +
          "<h1>" + esc(b.title) + "</h1>" +
          '<p class="au">' + esc(b.author) + "</p>" +
          '<p class="meta">' + esc(b.ko) + " · " + esc(b.era || "") + "</p>" +
          '<div class="lb-badges"><span>Level ' + esc(b.lv) + "</span>" + (U ? "<span>GRL " + esc(U.grl) + "</span><span>Lexile " + U.lex + "L</span>" : "") +
            (bandTxt ? "<span>" + esc(bandTxt) + "</span>" : "") + "<span>" + b.pages.length + "장</span>" +
            (function () { var wc = (window.OLWORLD && window.OLWORLD.countryOf) ? window.OLWORLD.countryOf(b.id) : null; return wc ? '<span class="lb-wbadge">' + wc.ic + " " + esc(wc.n) + "</span>" : ""; })() + "</div>" +
          '<div class="lb-dacts">' +
            '<a class="lb-btn primary" href="#/v/en-book/' + b.id + '/read">읽기 시작</a>' +
            '<a class="lb-btn audio" href="#/v/en-book/' + b.id + '/read?go=1">🎧 오디오북 듣기</a>' +
            '<a class="lb-btn quiz" href="#/v/world/quiz/en/' + b.id + '">🎯 완독 퀴즈</a>' +
            '<button class="lb-btn" data-en="tts" data-t="' + esc(b.pages[0][0] + ". " + b.pages[0][1]) + '">🔊 소리로 듣기</button>' +
          "</div></div></div>" +
        '<figure class="lb-figure"><div class="lb-art-wrap">' + O.art(b) +
          '<img class="lb-art" src="' + esc(b.img) + '" alt="' + esc(b.title) + ' 삽화" loading="lazy" onerror="this.remove()"></div>' +
          "<figcaption>" + esc(b.title) + " · " + esc(b.era || "") + "</figcaption></figure>" +
        '<section class="lb-sec"><div class="lb-h"><h2>책 소개</h2></div>' +
          '<p class="lb-p">' + esc(b.intro) + "</p></section>" +
        '<section class="lb-sec"><div class="lb-h"><h2>본문 읽기</h2><a href="#/v/en-book/' + b.id + '/read">읽기 화면</a></div>' +
          '<div class="lb-plot">' + b.pages.map(function (e, i) {
            return "<article><h3><i>" + (i + 1) + "</i>" + esc(e[0]) + "</h3><p>" + esc(e[1]) + "</p></article>";
          }).join("") + "</div></section>" +
        '<section class="lb-sec"><div class="lb-h"><h2>핵심 어휘</h2><small>' + b.words.length + "개</small></div>" +
          '<ul class="lb-words">' + b.words.map(function (w) {
            return "<li><b>" + esc(w[0]) + "</b><span>" + esc(w[1]) + "</span></li>";
          }).join("") + "</ul></section>" +
        '<section class="lb-sec"><div class="lb-h"><h2>요약</h2></div>' +
          '<div class="lb-theme"><p>' + esc(b.sum) + "</p></div></section>" +
        '<section class="lb-sec"><div class="lb-links"><a class="lb-btn" href="#/v/en-library?cat=' + b.cat + '">같은 갈래 더 보기</a>' +
          '<a class="lb-btn" href="#/v/en-library">영어도서관 처음으로</a></div></section>' +
      "</div>", { tab: "home", back: true, title: b.title });
  }

  /* ---------------- 읽기 화면 ---------------- */
  function paintReader(id, q) {
    const b = byId(id);
    if (!b) return paintList();
    /* 책 모양 리더를 준비한 책(예: The Little Prince)은 새 리더로, 나머지 책은 기존 읽기 화면 그대로 */
    if (window.OLENBOOK && window.OLENBOOK.has(id)) { touch(id); return window.OLENBOOK.render(id, q); }
    const total = b.pages.length;
    let i = Number(q && q.get("i"));
    if (isNaN(i)) {
      const r = S.recent.filter(function (x) { return x.id === id; })[0];
      i = r && r.i != null ? r.i : 0;
    }
    i = Math.min(Math.max(0, i), total - 1);
    touch(id);
    S.recent = S.recent.map(function (x) { return x.id === id ? Object.assign({}, x, { i: i }) : x; });
    save();
    const e = b.pages[i];
    const pct = Math.round(((i + 1) / total) * 100);
    return shell(
      '<div class="lb-reader" style="--rf:' + (S.font || 18) + 'px">' +
        '<div class="lb-rtop"><a class="lb-back" href="#/v/en-book/' + b.id + '" aria-label="상세로">‹</a>' +
          '<div class="lb-rtitle"><b>' + esc(b.title) + "</b><small>" + esc(e[0]) + "</small></div>" +
          '<div class="lb-rfont"><button data-en="font" data-d="-1" aria-label="글씨 작게">A−</button><button data-en="font" data-d="1" aria-label="글씨 크게">A＋</button></div></div>' +
        '<div class="lb-prog"><i style="width:' + pct + '%"></i><span>' + (i + 1) + " / " + total + " · " + pct + "%</span></div>" +
        '<article class="lb-page"><h2>' + esc(e[0]) + "</h2>" + String(e[1]).split("\n").map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "</article>" +
        '<div class="lb-rtools">' +
          '<button class="lb-btn" data-en="tts" data-t="' + esc(e[0] + ". " + e[1]) + '">🔊 이 장만 듣기</button>' +
          '<button class="lb-btn" data-en="stop">■</button>' +
          '<button class="lb-btn" data-en="tts-all">🎧 처음부터 듣기</button></div>' +
        '<div class="lb-rnav">' +
          (i === 0 ? '<span class="lb-btn off">◀ 이전</span>' : '<a class="lb-btn" href="#/v/en-book/' + b.id + '/read?i=' + (i - 1) + '">◀ 이전</a>') +
          (i === total - 1 ? '<a class="lb-btn primary" href="#/v/en-book/' + b.id + '">다 읽었어요</a>'
            : '<a class="lb-btn primary" href="#/v/en-book/' + b.id + '/read?i=' + (i + 1) + '">다음 ▶</a>') +
        "</div>" +
        '<p class="lb-note">영어 본문은 기기 음성으로 읽어 주며, 기기 음성이 없으면 인터넷 음성으로 자동으로 읽어 줍니다. 읽던 장은 자동으로 저장됩니다.</p>' +
      "</div>", { tab: "home", back: true, title: b.title });
  }

  /* ---------------- 영어 읽어 주기 ---------------- */
  let speaking = false, sayEpoch = 0;
  function stop() {
    sayEpoch++;
    speaking = false;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { }
    try { if (window.AndroidTTS && window.AndroidTTS.stop) window.AndroidTTS.stop(); } catch (e) { }
    try { if (window.OLSAY && window.OLSAY.stopStream) window.OLSAY.stopStream(); } catch (e) { }
  }
  /* 기기 음성이 없거나 실패하면 인터넷 음성 스트림으로 이어서 읽습니다.
     속도는 OLSAY가 영어 기준(1.0배)으로 되돌려 재생하므로 여기서는 1.0(보통 속도)을 넘깁니다. */
  function sayStream(text, epoch) {
    if (!(window.OLSAY && window.OLSAY.streamSay)) { speaking = false; return false; }
    speaking = true;
    const ok = window.OLSAY.streamSay(text, {
      lang: "en-US", rate: 1,
      onend: function () { if (epoch === sayEpoch) speaking = false; },
      onerror: function () { if (epoch === sayEpoch) speaking = false; }
    });
    if (!ok) speaking = false;
    return ok;
  }
  function say(text) {
    stop();
    const t = String(text || "");
    if (!t.trim()) return;
    const epoch = sayEpoch;
    if (window.AndroidTTS && typeof window.AndroidTTS.speakRate === "function") {
      speaking = true;
      if (window.OLSAY) window.OLSAY.say(t, { lang: "en-US", rate: 0.86 });
      return;
    }
    if (!(window.OLSAY && window.OLSAY.canDevice && window.OLSAY.canDevice("en-US"))) { sayStream(t, epoch); return; }
    if (!("speechSynthesis" in window)) { sayStream(t, epoch); return; }
    const u = new SpeechSynthesisUtterance(t);
    u.lang = "en-US"; u.rate = 0.86; u.pitch = 1;
    const vs = window.speechSynthesis.getVoices() || [];
    const en = vs.filter(function (v) { return /^en/i.test(v.lang); });
    const pick = en.find(function (v) { return /en[-_]US/i.test(v.lang); }) || en[0];
    if (pick) u.voice = pick;
    speaking = true;
    let started = false, fellBack = false;
    const fallback = function () {
      if (fellBack || epoch !== sayEpoch) return; fellBack = true;
      try { window.speechSynthesis.cancel(); } catch (e) { }
      if (window.OLSAY && window.OLSAY.markDeviceBad) window.OLSAY.markDeviceBad();
      sayStream(t, epoch);
    };
    const wd = setTimeout(function () { if (!started && epoch === sayEpoch && speaking) fallback(); }, 1500);
    u.onstart = function () { started = true; clearTimeout(wd); };
    u.onend = function () { clearTimeout(wd); if (epoch === sayEpoch) speaking = false; };
    u.onerror = function (ev) {
      clearTimeout(wd);
      if (epoch !== sayEpoch) return;
      const er = ev && ev.error;
      if (er === "interrupted" || er === "canceled") { speaking = false; return; }
      fallback();
    };
    try { window.speechSynthesis.speak(u); } catch (e) { fallback(); }
  }

  /* ---------------- 라우팅 ---------------- */
  O.renderEN = function (parts, q) {
    const a = parts[1];
    if (a === "en-library") {
      if (parts[2] === "search" || q.get("q")) return paintSearch(q);
      return paintList(q);
    }
    if (a === "en-book" && parts[2]) {
      if (parts[3] === "read") return paintReader(parts[2], q);
      return paintDetail(parts[2]);
    }
    return false;
  };

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener("click", function (ev) {
    const t = ev.target.closest("[data-en]");
    if (!t) return;
    const act = t.dataset.en;
    if (act === "band") {
      ev.preventDefault();
      go("#/v/en-library" + (t.dataset.g === "all" ? "" : "?g=" + t.dataset.g));
      return;
    }
    if (act === "tts") { ev.preventDefault(); say(t.dataset.t || ""); return; }
    if (act === "tts-all") {
      ev.preventDefault();
      const m = location.hash.match(/#\/v\/en-book\/([^/?]+)/);
      const b = m ? byId(m[1]) : null;
      if (b) say(b.pages.map(function (x) { return x[0] + ". " + x[1]; }).join(" "));
      return;
    }
    if (act === "stop") { ev.preventDefault(); stop(); return; }
    if (act === "font") {
      ev.preventDefault();
      S.font = Math.min(26, Math.max(15, (S.font || 18) + Number(t.dataset.d || 0)));
      save();
      const r = document.querySelector(".lb-reader");
      if (r) r.style.setProperty("--rf", S.font + "px");
      return;
    }
  });
  document.addEventListener("submit", function (ev) {
    const f = ev.target.closest("[data-en='search-form']");
    if (!f) return;
    ev.preventDefault();
    const v = (f.querySelector("[data-en='q']") || {}).value || "";
    go("#/v/en-library/search?q=" + encodeURIComponent(v.trim()));
  });
  /* 2026-12-26 — 다른 화면·다른 방을 열어도 영어도서관 낭독은 끊지 않습니다 (멈춤은 ■ 버튼을 누를 때만). */
  /* window.addEventListener("hashchange", function () { if (speaking) stop(); }); */

  window.OLENLIB = { books: BOOKS, byId: byId, render: O.renderEN, say: say };
})();
