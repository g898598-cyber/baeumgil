/* ==========================================================
   삼둥올백 v12 — 도서관 (12갈래 · 3열 책장 · 상세 줄거리 · 읽기 편의)
   ========================================================== */
(function () {
  "use strict";
  const O = (window.OLLIB = window.OLLIB || {});
  const CH = window.OLV11CHAR;
  const esc = O.esc;

  /* ---------------- 갈래 ---------------- */
  O.CATS = [
    { id: "classic", n: "고전", ic: "🏛", d: "천 년을 건너온 이야기", c: "#8C5A2B" },
    { id: "world", n: "세계 명작", ic: "🌍", d: "세계가 함께 읽은 소설", c: "#2C3E63" },
    { id: "create", n: "창작", ic: "✏️", d: "삼둥이를 위해 새로 쓴 이야기", c: "#EF7A63" },
    { id: "fairy", n: "동화", ic: "🧚", d: "잠들기 전 한 장", c: "#7C5BA8" },
    { id: "hero", n: "위인전", ic: "🎖", d: "삶으로 가르친 사람들", c: "#B4674A" },
    { id: "korean", n: "한국 문학", ic: "🇰🇷", d: "우리말로 빚은 이야기", c: "#3E5B43" },
    { id: "history", n: "역사", ic: "🏺", d: "시간 속의 사건과 사람", c: "#7A8450" },
    { id: "science", n: "과학", ic: "🔬", d: "세상이 움직이는 원리", c: "#2F6D6A" },
    { id: "human", n: "인문·철학", ic: "💭", d: "어떻게 살 것인가", c: "#5E7186" },
    { id: "essay", n: "시·수필", ic: "🖋", d: "마음을 옮겨 적은 글", c: "#C77B87" },
    { id: "school", n: "교과 필독서", ic: "📘", d: "수업과 이어지는 책", c: "#C9A227" }
  ];
  O.BANDS = [
    { id: "all", n: "전체" }, { id: "toddler", n: "유아" }, { id: "e12", n: "초1~2" },
    { id: "e34", n: "초3~4" }, { id: "e56", n: "초5~6" }, { id: "mid", n: "중등" }, { id: "high", n: "고등" }
  ];
  O.BOOKS = O.BOOKS || [];
  O.byId = function (id) { return O.BOOKS.find((b) => b.id === id); };
  /* 같은 책은 언제 열어도 같은 순서가 되도록, 책 id로 만든 씨앗으로 보기 순서를 섞습니다.
     (정답이 늘 ①번에만 있으면 문제를 읽지 않고도 맞힐 수 있어서, 보기 자리를 고르게 돌립니다.) */
  function seedOf(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rngOf(seed) { let x = seed || 1; return function () { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; }; }
  function mixQuiz(b) {
    if (!b.quiz || !b.quiz.length || b.quizMixed) return;
    const r = rngOf(seedOf(b.id));
    b.quiz.forEach((q) => {
      if (!q.ch || q.ch.length !== 4) return;
      const order = [0, 1, 2, 3];
      for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = order[i]; order[i] = order[j]; order[j] = t; }
      const old = q.ch.slice();
      q.ch = order.map((k) => old[k]);
      q.a = order.indexOf(q.a);
    });
    b.quizMixed = true;
  }
  O.addBooks = function (list) {
    list.forEach((b) => {
      b.g = b.g || ["e34"];
      b.words = b.words || [];
      b.quiz = b.quiz || [];
      b.plot = b.plot || [];
      b.img = b.img || "assets/images/lib/art/" + b.id + ".jpg";
      mixQuiz(b);
      /* 같은 id 의 책이 뒤에 다시 실리면(보강판 데이터) 새 내용으로 바꿔 끼웁니다. */
      const at = O.BOOKS.findIndex((x) => x.id === b.id);
      if (at >= 0) O.BOOKS[at] = b; else O.BOOKS.push(b);
    });
  };
  O.countOf = function (cat) { return O.BOOKS.filter((b) => b.cat === cat).length; };
  O.bandName = function (id) { const x = O.BANDS.find((b) => b.id === id); return x ? x.n : ""; };

  /* ---------------- 보관함 (localStorage) ---------------- */
  const KEY = "olbaek.v12.lib";
  const DEF = { fav: [], shelf: [], marks: {}, recent: [], log: [], font: 17, rate: 0.95 };
  let S = load();
  function load() {
    try { return Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const has = (arr, id) => arr.indexOf(id) >= 0;
  function toggle(arr, id) { const i = arr.indexOf(id); if (i >= 0) arr.splice(i, 1); else arr.unshift(id); }
  function shelfOf(id) { return S.shelf.find((x) => x.id === id); }
  function touch(id) {
    S.recent = S.recent.filter((x) => x.id !== id);
    S.recent.unshift({ id: id, at: Date.now() });
    S.recent = S.recent.slice(0, 12);
    save();
  }
  function markOf(id) { return S.marks[id] || null; }
  function day() { const d = new Date(); return d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0"); }

  /* ---------------- TTS ---------------- */
  let speaking = null, speakEpoch = 0;
  /* ---------------- 낭독 배경음악 (대표님 자작곡 Moonlit Chapel Bells · 아주 잔잔하게) ----------------
     2026-12-21 #77236 — 도서관의 모든 책도 낭독·오디오북을 들을 때 배경음악이 잔잔히 깔립니다.
     2026-12-23 — 책 들을 때 배경음악이 너무 크다는 대표님 지적으로 0.14 → 0.03 (목소리가 또렷하게).
     낭독을 멈추거나 화면을 벗어나면 함께 멈춥니다. */
  const LB_BGM_SRC = "assets/audio/enlib/moonlit_chapel_bells.mp3";
  const LB_BGM_VOL = 0.03;
  const LB_BGM = { el: null, on: true, timer: null };
  function bgmEl() {
    if (LB_BGM.el) return LB_BGM.el;
    const a = document.createElement("audio");
    a.id = "lbBgm"; a.loop = true; a.preload = "none";   /* 2026-12-22 #81110 — 낭독을 누르기 전에는 받지도 틀지도 않는다 */
    a.src = LB_BGM_SRC; a.volume = LB_BGM_VOL;
    a.setAttribute("playsinline", "");
    a.addEventListener("error", () => { });
    document.body.appendChild(a);
    LB_BGM.el = a;
    return a;
  }
  function bgmStart() {
    if (!LB_BGM.on) return;
    clearTimeout(LB_BGM.timer); LB_BGM.timer = null;
    /* 앱의 뮤직티 배경음악이 켜져 있으면 겹치지 않게 잠시 멈춥니다 (enbook.js 와 같은 방식) */
    try {
      const M = window.OLMedia;
      if (M && M.bgm && M.bgm.on) { if (M.bgm.audio) M.bgm.audio.pause(); M.bgm.on = false; }
    } catch (e) { }
    const a = bgmEl();
    try { a.volume = LB_BGM_VOL; const p = a.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { }
  }
  function bgmStop() {
    clearTimeout(LB_BGM.timer); LB_BGM.timer = null;
    if (!LB_BGM.el) return;
    try { LB_BGM.el.pause(); LB_BGM.el.currentTime = 0; } catch (e) { }
  }
  function bgmFor(secs) { clearTimeout(LB_BGM.timer); LB_BGM.timer = setTimeout(() => { bgmStop(); }, Math.max(2500, secs * 1000 + 600)); }
  function stopSpeak() {
    speakEpoch++;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { }
    try { if (window.AndroidTTS && window.AndroidTTS.stop) window.AndroidTTS.stop(); } catch (e) { }
    try { if (window.OLSAY && window.OLSAY.stopStream) window.OLSAY.stopStream(); } catch (e) { }
    bgmStop();
    speaking = null;
    const b = document.querySelector('[data-lib="tts"]'); if (b) b.classList.remove("on");
  }
  function ttsHint() {
    const n = document.createElement("div");
    n.className = "lb-toast";
    n.textContent = "소리를 재생하지 못했어요. 전화기 볼륨과 인터넷 연결을 확인해 주세요.";
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 2600);
  }
  /* 기기 음성(speechSynthesis)이 없거나 실패하면 인터넷 음성 스트림으로 이어서 읽습니다. */
  function speakStream(text, lang, rate, btn, epoch) {
    if (!(window.OLSAY && window.OLSAY.streamSay)) { ttsHint(); return false; }
    speaking = btn; if (btn) btn.classList.add("on");
    const ok = window.OLSAY.streamSay(text, {
      lang: lang, rate: rate,
      onend: () => {
        if (epoch !== speakEpoch) return;
        if (speaking === btn) speaking = null;
        if (btn) btn.classList.remove("on");
        bgmStop();
      },
      onerror: () => {
        if (epoch !== speakEpoch) return;
        if (speaking === btn) speaking = null;
        if (btn) btn.classList.remove("on");
        bgmStop();
        ttsHint();
      }
    });
    if (!ok) { speaking = null; if (btn) btn.classList.remove("on"); bgmStop(); }
    return ok;
  }
  function speak(text, btn) {
    stopSpeak();
    bgmStart();
    const t = String(text || "");
    const lang = window.OLSAY && window.OLSAY.langOf ? window.OLSAY.langOf(t) : "ko-KR";
    const rate = Number(S.rate) || 0.9;
    const epoch = speakEpoch;
    if (window.AndroidTTS && typeof window.AndroidTTS.speakRate === "function") {
      const ok = window.OLSAY ? window.OLSAY.say(t, { rate: rate }) : false;
      speaking = btn; if (btn) btn.classList.add("on");
      if (btn) setTimeout(() => btn.classList.remove("on"), 1400);
      bgmFor(Math.max(2, Math.round(t.replace(/\s+/g, " ").trim().length * 0.21 / (rate || 1))));
      return ok;
    }
    if (!(window.OLSAY && window.OLSAY.canDevice && window.OLSAY.canDevice(lang))) {
      return speakStream(t, lang, 1, btn, epoch);
    }
    if (!("speechSynthesis" in window)) return speakStream(t, lang, 1, btn, epoch);
    const synth = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(t);
    u.lang = lang; u.rate = rate; u.pitch = 1;
    const voices = synth.getVoices() || [];
    const want = lang.slice(0, 2).toLowerCase();
    const v = voices.find((x) => String(x.lang || "").toLowerCase().replace("_", "-") === lang.toLowerCase()) || voices.find((x) => String(x.lang || "").toLowerCase().indexOf(want) === 0);
    if (v) u.voice = v;
    let started = false, fellBack = false;
    const fallback = () => {
      if (fellBack || epoch !== speakEpoch) return; fellBack = true;
      try { synth.cancel(); } catch (e) { }
      if (window.OLSAY && window.OLSAY.markDeviceBad) window.OLSAY.markDeviceBad();
      speakStream(t, lang, 1, btn, epoch);
    };
    const wd = setTimeout(() => { if (!started && epoch === speakEpoch) fallback(); }, 1500);
    u.onstart = () => { started = true; clearTimeout(wd); };
    u.onend = () => { clearTimeout(wd); if (epoch !== speakEpoch) return; speaking = null; if (btn) btn.classList.remove("on"); bgmStop(); };
    u.onerror = (ev) => {
      clearTimeout(wd);
      if (epoch !== speakEpoch) return;
      speaking = null; if (btn) btn.classList.remove("on");
      if (ev && (ev.error === "interrupted" || ev.error === "canceled")) return;
      fallback();
    };
    try { synth.speak(u); } catch (e) { fallback(); return true; }
    speaking = btn; if (btn) btn.classList.add("on");
    return true;
  }
  O.speak = speak;

  /* ---------------- 뼈대 ---------------- */
  function shell(html, opts) {
    if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, opts);
    const host = document.getElementById("app");
    host.className = "v11-host";
    host.innerHTML = `<div class="v11"><main class="v11-main">${html}</main></div>`;
    window.scrollTo(0, 0);
    return true;
  }
  function go(h) { window.location.hash = h; }

  function subhead(sub, ch) {
    return `<div class="lb-sub">
      <p>${esc(sub)}</p>
      ${ch ? `<img class="lb-ch" src="assets/images/lib/${ch}.png" alt="">` : ""}
    </div>`;
  }

  function coverCard(b, opts) {
    const o = opts || {};
    const fav = has(S.fav, b.id);
    const mk = markOf(b.id);
    return `<a class="lb-bcard ${o.cls || ""}" href="#/v/book/${b.id}">
      <span class="lb-cv">${O.cover(b)}
        ${fav ? '<i class="lb-heart" aria-label="즐겨찾기">♥</i>' : ""}
        ${mk ? '<i class="lb-mark" aria-label="책갈피">🔖</i>' : ""}
        ${o.progress != null ? `<i class="lb-pg">${o.progress}%</i>` : ""}
        ${o.noAudio ? "" : '<i class="lb-ab" aria-label="오디오북 있음">🎧</i>'}
      </span>
      <b>${esc(b.title)}</b>
      <small>${esc(shortAuthor(b.author))}</small>
    </a>`;
  }
  function shortAuthor(a) { return String(a || "").replace(/\s*지음$/, "").split(/[·,]/)[0].trim(); }

  function grid(list, opts) {
    return `<div class="lb-grid3">${list.map((b) => coverCard(b, opts && opts(b))).join("")}</div>`;
  }

  /* ---------------- 도서관 메인 ---------------- */
  function paintLibrary(q) {
    const band = (q && q.get("g")) || "all";
    const list = O.BOOKS;
    const total = list.length;
    const rec = recommend(6);
    const recAll = recommend(12);
    const recAudio = recAll.slice(6, 12).length ? recAll.slice(6, 12) : rec;
    return shell(`
      <section class="lb-hero">
        <div class="lb-hero-tx">
          <small>삼둥 도서관</small>
          <h1>오늘은 어떤 책을<br>펼쳐 볼까요?</h1>
          <p>${O.CATS.length}갈래 · ${total}권 · 삽화·오디오북·문제까지</p>
        </div>
        <div class="lb-hero-ch"><img class="lb-ch" src="assets/images/lib/girl-study.png" alt="책을 펴 놓고 열공하는 삼둥이" width="86" height="88"></div>
      </section>

      ${(() => { const ws = (window.OLWORLD && window.OLWORLD.stats) ? window.OLWORLD.stats() : null;
        return `<a class="lb-world" href="#/v/world">
          <span class="lb-world-ic">🌍</span>
          <span class="lb-world-t"><b>세계 독서 지도</b><small>${ws ? "도장 " + ws.stamps + "개국 / 13개국 · 통과한 책 " + ws.passed + "권 · 동(3)·은(7)·금(12) 메달" : "도장을 모아 동·은·금 메달에 도전!"}</small></span>
          <span class="lb-world-go">›</span></a>`; })()}

      <form class="lb-search" data-lib="search-form" role="search">
        <span aria-hidden="true">🔍</span>
        <input type="search" data-lib="q" name="q" placeholder="책 제목이나 작가를 검색해 보세요" autocomplete="off" aria-label="책 검색">
        <button type="submit">검색</button>
      </form>

      <div class="lb-bands" role="group" aria-label="학년별 분류">
        ${O.BANDS.map((x) => `<button class="${band === x.id ? "on" : ""}" data-lib="band" data-g="${x.id}">${x.n}</button>`).join("")}
      </div>

      ${(() => { const nw = O.BOOKS.filter((b) => b.isNew); if (!nw.length) return "";
        return `<section class="lb-sec lb-newsec">
          <div class="lb-h"><h2>✨ 새로 나온 책</h2><small>${nw.length}권</small></div>
          ${nw.map((b) => `<a class="lb-newcard" href="#/v/book/${b.id}">
            <span class="lb-newcv"><span class="lb-cv">${O.cover(b)}</span></span>
            <span class="lb-newtx">
              <i>${esc((b.g || []).map(O.bandName).filter(Boolean).join(" · "))}${b.pages ? " · " + esc(b.pages) : ""}</i>
              <b>${esc(b.title)}</b>
              <span>${esc(b.blurb || "")}</span>
              <em>📖 읽기 · 🎧 오디오북 ${mmss(abTotal(b))}</em>
            </span></a>`).join("")}
        </section>`; })()}

      <section class="lb-sec">
        <div class="lb-h"><h2>갈래로 찾기</h2><small>${O.CATS.length}갈래</small></div>
        <div class="lb-cats">
          ${O.CATS.map((c) => `<a class="lb-cat" href="#/v/library?cat=${c.id}${band !== "all" ? "&g=" + band : ""}" style="--cc:${c.c}">
            <i>${c.ic}</i><b>${c.n}</b><small>${O.countOf(c.id)}권</small></a>`).join("")}
        </div>
      </section>

      ${band !== "all" ? bandSec(band, q.get("all") === "1") : ""}

      <section class="lb-sec">
        <div class="lb-h"><h2>추천 도서</h2><small>오늘의 ${rec.length}권</small></div>
        ${grid(rec)}
      </section>

      <section class="lb-sec">
        <div class="lb-h"><h2>🎧 오디오북으로 듣기</h2><small>${recAudio.length}권</small></div>
        <div class="lb-rail">${recAudio.map((b) => `<a class="lb-abcard" href="#/v/book/${b.id}/read?go=1">
            <span class="cv">${O.cover(b)}</span>
            <b>${esc(b.title)}</b><small>🎧 ${mmss(abTotal(b))}</small></a>`).join("")}</div>
      </section>

      ${S.recent.length ? `<section class="lb-sec">
        <div class="lb-h"><h2>최근 읽은 책</h2><a href="#/v/library/log">기록 전체</a></div>
        <div class="lb-rail">
          ${S.recent.slice(0, 8).map((r) => { const b = O.byId(r.id); return b ? coverCard(b, { cls: "rail" }) : ""; }).join("")}
        </div>
      </section>` : ""}

      <section class="lb-sec">
        <div class="lb-h"><h2>나의 책장</h2><a href="#/v/library/shelf">전체 보기</a></div>
        ${S.shelf.length ? grid(S.shelf.slice(0, 6).map((x) => O.byId(x.id)).filter(Boolean)) :
        `<div class="lb-empty">
          <img class="lb-ch sm" src="assets/images/lib/trio-cheer.png" alt="">
          <b>아직 책장이 비어 있어요</b>
          <p>마음에 드는 책을 담아 두면<br>다음에 바로 이어서 읽을 수 있어요.</p>
          <a class="lb-btn" href="#/v/library?cat=classic">고전부터 둘러보기</a>
        </div>`}
      </section>

      <section class="lb-sec lb-quick">
        <a href="#/v/library/log"><b>📝 독서 기록</b><small>${S.log.length}편</small></a>
        <a href="#/v/library/shelf"><b>📚 내 책장</b><small>${S.shelf.length}권</small></a>
        <a href="#/v/library/fav"><b>♥ 즐겨찾기</b><small>${S.fav.length}권</small></a>
      </section>

      <p class="lb-note">모든 책의 줄거리·삽화·표지는 직접 쓴 창작물이며, 원작이 퍼블릭 도메인(저작재산권 만료)인 작품만 수록했습니다. 책마다 저작권 상태와 출처를 상세 화면에 적어 두었습니다.</p>
    `, { tab: "library", back: true, title: "도서관" });
  }

  function bandSec(band) {
    const all = !!(arguments[1]);
    const list = O.BOOKS.filter((b) => b.g.indexOf(band) >= 0);
    return `<section class="lb-sec">
      <div class="lb-h"><h2>${O.bandName(band)} 추천 책</h2><small>${list.length}권</small></div>
      ${list.length ? grid(all ? list : list.slice(0, 9)) : `<div class="lb-empty"><b>이 학년에 맞는 책이 아직 없어요</b><p>다른 학년을 골라 보세요.</p></div>`}
      ${!all && list.length > 9 ? `<a class="lb-more" href="#/v/library?g=${band}&all=1">전체 ${list.length}권 보기 ›</a>` : ""}
    </section>`;
  }

  /* 오늘의 추천: 날짜에 따라 갈래를 돌아가며 고름 */
  function recommend(n) {
    if (!O.BOOKS.length) return [];
    const d = new Date();
    const seed = d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate();
    const out = [], used = {};
    for (let i = 0; out.length < n && i < 80; i++) {
      const c = O.CATS[(seed + i * 5) % O.CATS.length];
      const pool = O.BOOKS.filter((b) => b.cat === c.id && !used[b.id]);
      if (!pool.length) continue;
      const pick = pool[(seed + i * 3) % pool.length];
      used[pick.id] = 1; out.push(pick);
    }
    return out.slice(0, n);
  }

  /* ---------------- 갈래 화면 ---------------- */
  function paintCat(q) {
    const catId = q.get("cat");
    const cat = O.CATS.find((c) => c.id === catId);
    if (!cat) return paintLibrary(q);
    const band = q.get("g") || "all";
    let list = O.BOOKS.filter((b) => b.cat === cat.id);
    if (band !== "all") list = list.filter((b) => b.g.indexOf(band) >= 0);
    return shell(`
      ${subhead(cat.d + " · " + list.length + "권", "girl-study")}
      <div class="lb-bands sticky">
        ${O.BANDS.map((x) => `<button class="${band === x.id ? "on" : ""}" data-lib="band" data-g="${x.id}" data-cat="${cat.id}">${x.n}</button>`).join("")}
      </div>
      ${list.length ? grid(list) : `<div class="lb-empty"><b>이 학년에 맞는 책이 아직 없어요</b><p>다른 학년을 골라 보세요.</p></div>`}
      <p class="lb-note">표지 아래 제목과 작가를 눌러도 같은 책으로 들어갑니다. 표지를 누르면 줄거리 화면으로 바로 갑니다.</p>
    `, { tab: "library", back: true, title: cat.n });
  }

  /* ---------------- 검색 ---------------- */
  function paintSearch(q) {
    const term = (q.get("q") || "").trim();
    const band = q.get("g") || "all";
    const k = term.toLowerCase().replace(/\s+/g, "");
    let list = !k ? [] : O.BOOKS.filter((b) => {
      const hay = (b.title + " " + b.author.replace(/\s*지음$/, "") + " " + (b.orig || "") + " " + (b.tags || []).join(" ") + " " + (b.words || []).map((w) => w.w).join(" ")).toLowerCase().replace(/\s+/g, "");
      return hay.indexOf(k) >= 0;
    });
    if (band !== "all") list = list.filter((b) => b.g.indexOf(band) >= 0);
    return shell(`
      ${subhead(term ? `"${term}" 결과 ${list.length}권` : "제목 · 작가 · 주제어로 찾기", "girl-idea")}
      <form class="lb-search" data-lib="search-form" role="search">
        <span aria-hidden="true">🔍</span>
        <input type="search" data-lib="q" name="q" value="${esc(term)}" placeholder="책 제목이나 작가" aria-label="책 검색">
        <button type="submit">검색</button>
      </form>
      <div class="lb-bands">
        ${O.BANDS.map((x) => `<button class="${band === x.id ? "on" : ""}" data-lib="band" data-g="${x.id}" data-q="${esc(term)}">${x.n}</button>`).join("")}
      </div>
      ${list.length ? grid(list) : `<div class="lb-empty"><b>${term ? "찾는 책이 없어요" : "책 제목이나 작가를 적어 주세요"}</b>
        <p>${term ? "작가 이름의 한 글자만 적어도 찾아 드려요.<br>예: 세르반, 안데르센, 허균" : "예: 돈키호테, 이순신, 광합성, 제인 에어"}</p></div>`}
    `, { tab: "home", back: true, title: "검색" });
  }

  /* ---------------- 책장 · 즐겨찾기 · 기록 ---------------- */
  function paintShelf() {
    const list = S.shelf.map((x) => ({ b: O.byId(x.id), x: x })).filter((o) => o.b);
    return shell(`
      ${subhead("내가 담은 책 " + list.length + "권", "trio-cheer")}
      ${list.length ? `<div class="lb-grid3">${list.map(({ b, x }) => {
      const pct = Math.round(((Math.min(markOf(b.id) ? markOf(b.id).i + 1 : 0, b.plot.length)) / Math.max(1, b.plot.length)) * 100);
      return coverCard(b, { progress: x.st === "done" ? 100 : pct });
    }).join("")}</div>` : `<div class="lb-empty"><img class="lb-ch sm" src="assets/images/lib/trio-cheer.png" alt=""><b>책장이 비어 있어요</b><p>책 상세 화면에서 <b>책장에 담기</b>를 누르면<br>여기에 모입니다.</p><a class="lb-btn" href="#/v/library">도서관으로</a></div>`}
      <p class="lb-note">표지의 %는 읽은 위치(사건 기준)입니다. 100%가 되면 완독으로 표시됩니다.</p>
    `, { tab: "home", back: true, title: "나의 책장" });
  }

  function paintFav() {
    const list = S.fav.map((id) => O.byId(id)).filter(Boolean);
    return shell(`
      ${subhead("마음에 든 책 " + list.length + "권", "girl-love")}
      ${list.length ? grid(list) : `<div class="lb-empty"><img class="lb-ch sm" src="assets/images/lib/girl-love.png" alt=""><b>아직 즐겨찾기한 책이 없어요</b><p>책 상세 화면의 ♥ 를 누르면 모입니다.</p><a class="lb-btn" href="#/v/library">도서관으로</a></div>`}
    `, { tab: "home", back: true, title: "즐겨찾기" });
  }

  function paintLog() {
    const logs = S.log.slice().sort((a, b) => (a.at < b.at ? 1 : -1));
    return shell(`
      ${subhead("내가 남긴 기록 " + logs.length + "편", "girl-thanks")}
      ${logs.length ? `<div class="lb-logs">${logs.map((l) => {
      const b = O.byId(l.id); if (!b) return "";
      const stars = "★★★★★".slice(0, l.rating || 0) + "☆☆☆☆☆".slice(0, 5 - (l.rating || 0));
      return `<a class="lb-log" href="#/v/book/${b.id}">
        <span class="cv">${O.cover(b)}</span>
        <div><b>${esc(b.title)}</b><small>${esc(l.at)} · ${stars}</small><p>${esc(l.note || "한 줄 소감을 남겨 보세요.")}</p></div></a>`;
    }).join("")}</div>` : `<div class="lb-empty"><img class="lb-ch sm" src="assets/images/lib/girl-thanks.png" alt=""><b>아직 기록이 없어요</b><p>책을 다 읽고 한 줄 소감을 남기면<br>여기에 쌓입니다.</p><a class="lb-btn" href="#/v/library">책 고르기</a></div>`}
    `, { tab: "home", back: true, title: "독서 기록" });
  }

  /* ---------------- 함께 보기: 유튜브 2 + 구글 블로그 1 (가로 3칸) ---------------- */
  function mediaHTML(b) {
    const M = (O.MEDIA || {})[b.id];
    if (!M) return "";
    const yt = (M.yt || []).slice(0, 2);
    return `<section class="lb-sec lb-media">
        <div class="lb-h"><h2>이 책과 함께 보기</h2><small>영상 ${yt.length} · 블로그 해설</small></div>
        <div class="lb-media3">
          ${yt.map((v) => `<article class="lb-mcard">
              <div class="lb-mframe">
                <button class="lb-mplay" data-lib="ytplay" data-id="${esc(v.id)}" aria-label="${esc(v.t)} 영상 재생">
                  <img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy" decoding="async">
                  <span class="lb-mbtn" aria-hidden="true">▶</span>
                </button>
              </div>
              <div class="lb-mpad"><b>${esc(v.t)}</b><small>${esc(v.ch)}</small></div>
            </article>`).join("")}
          <article class="lb-mcard">
            <a class="lb-mblog" href="${esc(M.blog)}" target="_blank" rel="noopener">
              <i aria-hidden="true">📖</i>
              <b>구글 블로그에서<br>더 자세히 보기</b>
              <small>줄거리 · 인물 · 생각할 거리</small>
            </a>
          </article>
        </div>
        <p class="lb-note">영상은 여기서 바로 재생됩니다. 블로그 글에는 이 책의 줄거리와 생각할 거리를 더 자세히 담았습니다.</p>
      </section>`;
  }

  /* ---------------- 상세 ---------------- */
  function paintDetail(id) {
    const b = O.byId(id);
    if (!b) return paintLibrary();
    touch(id);
    const cat = O.CATS.find((c) => c.id === b.cat);
    const fav = has(S.fav, id), onShelf = !!shelfOf(id);
    const mk = markOf(id);
    const gradeTxt = (b.g || []).map(O.bandName).filter(Boolean).join(" · ");
    return shell(`
      <div class="lb-detail">
        <div class="lb-dhead">
          <a class="lb-dcv" href="#/v/book/${b.id}/read">${O.cover(b)}</a>
          <div class="lb-dinfo">
            <a class="lb-crumb" href="#/v/library?cat=${b.cat}">${cat ? cat.n : "도서관"}</a>
            <h1>${esc(b.title)}</h1>
            <p class="au">${esc(b.author)}</p>
            <p class="meta">${esc(b.era)}</p>
            <div class="lb-badges"><span>${esc(gradeTxt)}</span>${b.pages ? `<span>${b.pages}</span>` : ""}${(() => { const wc = (window.OLWORLD && window.OLWORLD.countryOf) ? window.OLWORLD.countryOf(b.id) : null; return wc ? `<span class="lb-wbadge">${wc.ic} ${esc(wc.n)}</span>` : ""; })()}</div>
            <div class="lb-dacts">
              <a class="lb-btn primary" href="#/v/book/${b.id}/read${mk ? "?i=" + mk.i : ""}">${mk ? "이어 읽기" : "읽기 시작"}</a>
              <a class="lb-btn quiz" href="#/v/world/quiz/kr/${b.id}">🎯 완독 퀴즈</a>
              <a class="lb-btn audio" href="#/v/book/${b.id}/read?go=1">🎧 오디오북 듣기</a>
              <button class="lb-btn" data-lib="shelf" data-id="${b.id}">${onShelf ? "책장에 있음" : "책장에 담기"}</button>
              <button class="lb-icon ${fav ? "on" : ""}" data-lib="fav" data-id="${b.id}" aria-label="즐겨찾기">${fav ? "♥" : "♡"}</button>
            </div>
          </div>
        </div>

        <figure class="lb-figure">
          <div class="lb-art-wrap">${O.art(b)}<img class="lb-art" src="${esc(b.img)}" alt="${esc((b.art && b.art.cap) || b.title + " 삽화")}" loading="lazy" decoding="async" onerror="this.remove()"></div>
          <figcaption>${esc((b.art && b.art.cap) || "작품의 대표 장면")}</figcaption>
        </figure>

        ${mediaHTML(b)}

        <section class="lb-sec">
          <div class="lb-h"><h2>시대적 배경</h2></div>
          <p class="lb-p">${esc(b.eraNote)}</p>
        </section>

        <section class="lb-sec">
          <div class="lb-h"><h2>주요 등장인물</h2><small>${b.chars.length}명</small></div>
          <ul class="lb-chars">${b.chars.map((c) => `<li><b>${esc(c.n)}</b><span>${esc(c.d)}</span></li>`).join("")}</ul>
        </section>

        <section class="lb-sec">
          <div class="lb-h"><h2>이야기 목차</h2><a href="#/v/book/${b.id}/read">읽기 화면</a></div>
          <div class="lb-plot">${b.plot.map((e, i) => `<article id="ev${i}">
            <h3><i>${i + 1}</i>${esc(e.h)}</h3>
            ${String(e.p).split("\n").map((x) => `<p>${esc(x)}</p>`).join("")}
          </article>`).join("")}</div>
          <div class="lb-endnote">— 줄거리 끝 —</div>
        </section>

        <section class="lb-sec">
          <div class="lb-h"><h2>주제와 교훈</h2></div>
          <div class="lb-theme"><p>${esc(b.theme.sum)}</p>
            <ul>${b.theme.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        </section>

        <section class="lb-sec">
          <div class="lb-h"><h2>핵심 어휘</h2><small>${b.words.length}개</small></div>
          <ul class="lb-words">${b.words.map((w) => `<li><b>${esc(w.w)}</b><span>${esc(w.m)}</span></li>`).join("")}</ul>
        </section>

        <section class="lb-sec">
          <div class="lb-h"><h2>독서 확인 문제</h2><small>5문항</small></div>
          ${quizHTML(b)}
        </section>

        <section class="lb-sec">
          <div class="lb-h"><h2>독후감 작성 도움말</h2></div>
          <div class="lb-essay">
            <img class="lb-ch xs" src="assets/images/lib/girl-idea.png" alt="">
            <p>${esc(b.essay.tip)}</p>
            <ol>${b.essay.q.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
            <a class="lb-btn" href="#/v/book/${b.id}/print">줄거리 · 학습지 인쇄</a>
          </div>
        </section>

        <section class="lb-sec">
          <div class="lb-h"><h2>저작권 · 출처</h2></div>
          <div class="lb-src">
            <p><b>원작</b> ${esc(b.orig)}</p>
            <p><b>저작권</b> ${esc(b.pd)}</p>
            <p><b>수록 방식</b> ${esc(b.src)}</p>
          </div>
        </section>
      </div>
    `, { tab: "home", back: true, title: b.title });
  }

  /* ---------------- 문제 ---------------- */
  let QZ = {};
  function quizHTML(b) {
    const qz = QZ[b.id] || { picks: [] };
    const done = qz.picks.filter((p) => p != null).length;
    const right = qz.picks.filter((p, i) => p === b.quiz[i].a).length;
    return `<div class="lb-quiz" data-b="${b.id}">
      <div class="lb-qzbar"><span>푼 문항 <b>${done}</b>/5</span><span>맞힌 문항 <b>${right}</b></span>
        ${done === 5 ? `<button class="lb-mini" data-lib="quiz-retry" data-id="${b.id}">다시 풀기</button>` : ""}</div>
      ${b.quiz.map((q, i) => {
      const pick = qz.picks[i];
      return `<div class="lb-q ${pick != null ? "done" : ""}">
          <p class="q"><i>${i + 1}</i>${esc(q.q)}</p>
          <div class="lb-opts">${q.ch.map((c, j) => `<button class="${pick != null ? (j === q.a ? "right" : j === pick ? "wrong" : "") : ""}" data-lib="quiz" data-id="${b.id}" data-i="${i}" data-j="${j}" ${pick != null ? "disabled" : ""}>${esc(c)}</button>`).join("")}</div>
          ${pick != null ? `<p class="ex">${pick === q.a ? "⭕ 정답입니다. " : "❌ 정답은 " + (q.a + 1) + "번. "}${esc(q.e)}</p>` : ""}
        </div>`;
    }).join("")}
    </div>`;
  }
  O.quizState = function (id) { return QZ[id]; };

  /* ---------------- 읽기 화면 ---------------- */
  function paintReader(id, q) {
    const b = O.byId(id);
    if (!b) return paintLibrary();
    const total = b.plot.length;
    /* 2026-12-21 #76690 — 책을 닫았다 다시 열면 늘 1쪽(첫 사건)부터.
       (쪽 번호를 지정한 링크 ?i= 로 들어온 때만 그 쪽에서 시작하고, 책갈피는 🔖 버튼을 눌렀을 때만 저장) */
    /* 2026-12-29 — 이 책을 지금 듣고 있으면(한글 TTS·MP3 모두) 어느 화면에 있다 돌아오든
       지금 듣는 장(쪽)을 보여 줍니다. */
    let i = Number(q.get("i"));
    const ttsMine = !b.audio && AB.live && AB.id === id && AB.segs.length > 0;
    const fSt = (b.audio && O.abFileState) ? O.abFileState() : null;
    const fileMine = !!(fSt && fSt.id === id);
    let audioPg = -1;
    if (ttsMine) { AB.rd = true; audioPg = abSegPage(AB.i); }
    if (fileMine) audioPg = fSt.page;
    if (isNaN(i)) i = 0;
    if (audioPg >= 0) i = audioPg;
    i = Math.min(Math.max(0, i), total - 1);
    touch(id);
    const sh = shelfOf(id);
    if (!sh) { S.shelf.unshift({ id: id, st: "reading", at: day() }); save(); }
    const e = b.plot[i];
    const pct = Math.round(((i + 1) / total) * 100);
    const text = b.title + ". " + e.h + ". " + e.p;
    /* 2026-12-27 — 바깥 '🎧 오디오북 듣기' 1탭: 별도 오디오북 화면 대신 이 삽화(읽기) 화면으로 바로 들어와
       그 자리에서 낭독을 시작합니다. (TTS·MP3 모두, 전 권 동일) */
    const auto = !!(q && q.get && q.get("go") === "1");
    /* 2026-12-27 — 한 번만 자동 시작하도록 주소에서 go=1 을 거둠 (다시 그릴 때 또 재생되지 않게) */
    if (auto) { try { history.replaceState(history.state || null, "", "#/v/book/" + b.id + "/read" + (i ? "?i=" + i : "")); } catch (e) { } }
    const already = AB.on && AB.rd && AB.id === id;
    const autoTts = auto && !b.audio && !already && abGestureOk();
    if (autoTts) {
      if (AB.id !== id || AB.segs.length !== abSegs(b).length) AB.segs = abSegs(b);
      AB.id = id; AB.rd = true; AB.on = true; AB.i = i + 1; AB.part = 0; AB.native = false;
    }
    /* 읽기 화면 🎧 버튼: 이 책을 듣는 중이면 ❚❚ 일시정지 / ▶ 이어 듣기, 아니면 🎧 오디오북 듣기 */
    const hereOn = b.audio ? (fileMine || auto) : ((AB.live && AB.id === id && AB.segs.length > 0) || autoTts);
    const herePlaying = b.audio ? !!(fileMine && fSt.playing) : !!(hereOn && AB.on);
    const hereLabel = herePlaying ? "❚❚ 일시정지" : (hereOn ? "▶ 이어 듣기" : "🎧 오디오북 듣기");
    /* 2026-12-31 — 저학년 그림책(b.picbook): 쪽마다 '위 꽉 찬 삽화 + 밑 글'(다른 책은 그대로). 대사 줄은 와인색 굵게. */
    const pic = !!b.picbook;
    const figHTML = e.img ? `<figure class="lb-fig${pic ? " lb-figfull" : ""}"><img src="${esc(e.img.src)}" width="${e.img.w || 1000}" height="${e.img.h || 625}" alt="${esc(e.img.alt || e.h)}" loading="lazy" decoding="async">${e.img.cap ? `<figcaption>${esc(e.img.cap)}</figcaption>` : ""}</figure>` : "";
    const paraHTML = String(e.p).split("\n").map((x) => `<p${pic && /^[“"]/.test(x) ? " class=\"lb-dlg\"" : ""}>${esc(x)}</p>`).join("");
    const ok = shell(`
      <div class="lb-reader" style="--rf:${S.font}px">
        <div class="lb-rtop">
          <a class="lb-back" href="#/v/book/${b.id}" aria-label="상세로">‹</a>
          <div class="lb-rtitle"><b>${esc(b.title)}</b><small>${esc(e.h)}</small></div>
          <div class="lb-rfont">
            <button data-lib="font" data-d="-1" aria-label="글씨 작게">A−</button>
            <button data-lib="font" data-d="1" aria-label="글씨 크게">A＋</button>
          </div>
        </div>
        <div class="lb-prog"><i style="width:${pct}%"></i><span>${i + 1} / ${total} · ${pct}%</span></div>
        <article class="lb-page${pic ? " lb-pic" : ""}">
          ${pic ? figHTML + `<h2>${esc(e.h)}</h2>` : `<h2>${esc(e.h)}</h2>` + figHTML}
          ${paraHTML}
        </article>
        <div class="lb-rtools">
          <button class="lb-btn audio lb-abmain${herePlaying ? " on" : ""}" data-lib="ab-here" data-id="${b.id}" data-i="${i}" aria-label="${herePlaying ? "오디오북 일시정지" : (hereOn ? "오디오북 이어 듣기" : "오디오북 듣기")}">${hereLabel}</button>
          ${hereOn ? `<button class="lb-btn lb-abic" data-lib="ab-prev" aria-label="이전 장">⏮</button>
          <button class="lb-btn lb-abic" data-lib="ab-next" aria-label="다음 장">⏭</button>
          <button class="lb-btn lb-abic" data-lib="ab-stop" aria-label="오디오북 그만 듣기">■</button>` : ""}
          <button class="lb-btn${hereOn ? " lb-abbm" : ""}" data-lib="mark" data-id="${b.id}" data-i="${i}">${hereOn ? "🔖" : "🔖 책갈피"}</button>
        </div>
        ${i === total - 1 ? `<div class="lb-read-end"><img class="lb-ch" src="assets/images/lib/trio-cheer.png" alt="끝까지 읽은 것을 축하하는 삼둥이"></div>` : ""}
        <div class="lb-rnav">
          <a class="lb-btn ${i === 0 ? "off" : ""}" ${i === 0 ? "" : `href="#/v/book/${b.id}/read?i=${i - 1}"`} data-lib="prev" data-id="${b.id}" data-i="${i - 1}">◀ 이전</a>
          ${i === total - 1 ? `<button class="lb-btn primary" data-lib="finish" data-id="${b.id}">다 읽었어요</button>`
        : `<a class="lb-btn primary" href="#/v/book/${b.id}/read?i=${i + 1}" data-lib="pnext" data-id="${b.id}" data-i="${i + 1}">다음 ▶</a>`}
        </div>
        <p class="lb-note">책을 다시 열면 1쪽부터 시작해요. 🔖 책갈피를 누르면 이 자리를 기억해요. ${markOf(b.id) ? "책갈피: " + (markOf(b.id).i + 1) + "번째 사건" : ""}</p>
      </div>
    `, { tab: "home", back: true, title: b.title });
    if (!ok) return ok;
    /* 2026-12-27 — 1탭으로 들어온 낭독: 화면을 그린 직후 곧바로 재생 (TTS) / MP3 파일 재생 */
    if (autoTts && AB.on) {
      if (O.nativeOk() && abAppQueue(i)) { abPaint(); }
      else { abSay(); abPaint(); }
    }
    else if (auto && b.audio && O.abFileStart) O.abFileStart(i);
    return ok;
  }

  /* ---------------- 인쇄 미리보기 ---------------- */
  function paintPrint(id) {
    const b = O.byId(id);
    if (!b) return paintLibrary();
    const host = document.getElementById("app");
    host.className = "v11-host lb-print-host";
    host.innerHTML = `
      <div class="lb-print-bar">
        <a href="#/v/book/${b.id}">‹ 돌아가기</a>
        <b>${esc(b.title)} 학습지</b>
        <button data-lib="print">인쇄 · PDF</button>
      </div>
      <div class="lb-sheets">
        <div class="lb-sheet">
          <div class="sh-head"><span class="sh-k">삼둥 도서관 · 줄거리 학습지</span><h1>${esc(b.title)}</h1>
            <p>${esc(b.author)} · ${esc(b.era)} · ${esc((b.g || []).map(O.bandName).join("·"))}</p>
            <p class="who">이름: ______________  날짜: ______________</p></div>
          <div class="sh-body">
            <h2>줄거리</h2>
            ${b.plot.map((e, i) => `<div class="sh-ev"><h3>${i + 1}. ${esc(e.h)}</h3><p>${esc(e.p)}</p></div>`).join("")}
            <h2>주제와 교훈</h2><p>${esc(b.theme.sum)}</p>
            <ul>${b.theme.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </div>
          <div class="sh-foot">삼둥올백 · g898598-cyber.github.io/baeumgil</div>
        </div>
        <div class="lb-sheet">
          <div class="sh-head"><span class="sh-k">삼둥 도서관 · 독서 학습지</span><h1>${esc(b.title)}</h1>
            <p>${esc(b.author)} · ${esc(b.era)}</p>
            <p class="who">이름: ______________  날짜: ______________</p></div>
          <div class="sh-body">
            <h2>독서 확인 문제</h2>
            ${b.quiz.map((q, i) => `<div class="sh-q"><p><b>${i + 1}.</b> ${esc(q.q)}</p>
              <div class="sh-opts">${q.ch.map((c, j) => `<span>${["①", "②", "③", "④"][j]} ${esc(c)}</span>`).join("")}</div>
              <p class="sh-line">답: ______</p></div>`).join("")}
            <h2>핵심 어휘</h2>
            <table class="sh-word">${b.words.map((w) => `<tr><th>${esc(w.w)}</th><td>${esc(w.m)}</td></tr>`).join("")}</table>
            <h2>독후감</h2>
            <ol class="sh-essay">${b.essay.q.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
            <div class="sh-lines">${Array(8).fill('<span class="ln"></span>').join("")}</div>
          </div>
          <div class="sh-foot">삼둥올백 · 인쇄용 학습지</div>
        </div>
      </div>`;
    window.scrollTo(0, 0);
    return true;
  }

  function doPrint() {
    const sheets = document.querySelector(".lb-sheets");
    if (!sheets) return;
    let root = document.getElementById("printRoot");
    if (!root) { root = document.createElement("div"); root.id = "printRoot"; document.body.appendChild(root); }
    root.innerHTML = `<div class="lb-print-doc">${sheets.innerHTML}</div>`;
    root.className = "lb-print-on";
    setTimeout(() => { window.print(); }, 120);
  }

  /* ---------------- 오디오북 ---------------- */
  const AB = { id: null, segs: [], i: 0, on: false, rate: 1, timer: null, part: 0, epoch: 0, rd: false, live: false, native: false, appN: false, nqT: null };
  const AB_RATES = [0.9, 1, 1.15, 1.3];
  function abBridge() { const b = window.AndroidTTS; return b && typeof b.speakRate === "function" ? b : null; }
  /* 2026-12-27 — '오디오북 듣기' 1탭 진입에서 낭독을 바로 시작해도 되는지:
     앱(AndroidTTS)은 제스처 없이도 말하므로 항상, 브라우저는 사용자 제스처가 살아 있을 때만. */
  function abGestureOk() {
    try {
      if (abBridge()) return true;
      if (navigator.userActivation) return navigator.userActivation.isActive;
    } catch (e) { }
    return true;
  }
  function abSegs(b) {
    const out = [{ k: "intro", title: "들어가며", text: `${b.title}. ${b.author}. ${b.era}의 이야기입니다. 지금부터 이 책의 이야기를 들려 드릴게요.` }];
    b.plot.forEach((e, i) => out.push({ k: "plot", i: i, title: e.h, text: `${e.h}. ${e.p}` }));
    out.push({ k: "theme", title: "주제와 교훈", text: `이 이야기가 남기는 교훈입니다. ${b.theme.sum} ${(b.theme.points || []).join(" ")}` });
    out.push({ k: "end", title: "마치며", text: `${b.title}, 여기까지 들었습니다. 오늘도 좋은 책 한 권과 함께하세요.` });
    return out;
  }
  /* 2026-12-29 — 지금 낭독 조각(AB.i)이 가리키는 줄거리 쪽 번호 (0부터). 들어가며는 0, 주제·마치며는 마지막 쪽 */
  function abSegPage(k) {
    const s = AB.segs[k] || {};
    if (s.k === "plot") return s.i;
    if (s.k === "intro") return 0;
    let last = 0;
    for (let x = 0; x < AB.segs.length; x++) if (AB.segs[x].k === "plot") last = AB.segs[x].i;
    return last;
  }
  /* 전용 MP3 오디오북의 장 목록(b.audioChapters)이 있으면 그 목록을, 없으면 글자 수 비율로 만든 장 목록을 씁니다. */
  function abChaptersOf(b) { return (b && b.audio && b.audioChapters && b.audioChapters.length) ? b.audioChapters : null; }
  function abChEnd(ac, i, tot) { const c = ac[i]; return c.e != null ? c.e : (ac[i + 1] ? ac[i + 1].s : tot); }
  function abTotal(b) {
    const ac = abChaptersOf(b);
    if (ac) {
      if (b.audioDur) return Math.round(b.audioDur);
      const last = ac[ac.length - 1];
      return Math.round(last.e != null ? last.e : last.s + 1);
    }
    return abSegs(b).reduce((a, x) => a + abSecs(x, 1), 0);
  }
  function abLen(s) { return String(s || "").replace(/\s+/g, " ").trim().length; }
  function abSecs(s, rate) { return Math.max(2, Math.round(abLen(s.text) * 0.21 / (rate || 1))); }
  function mmss(sec) { const m = Math.floor(sec / 60), r = sec % 60; return m ? m + "분" + (r ? " " + r + "초" : "") : r + "초"; }
  /* 2026-12-29 — 낭독을 '빛든말씀 LIB_AUDIO' 방식으로 바꿉니다.
     · body 에 <audio id="libAudio"> 하나만 두고 화면을 옮겨도 지우지 않아 계속 재생합니다(전역 단일 플레이어).
     · 글을 170자 이하 조각으로 나눠 <audio src="…translate_tts…"> 로 직접 이어 재생합니다(Referer 없음 · 막히면 SW 중계 tts?q=).
     · 기기 음성(speechSynthesis)·안드로이드 TTS·숨은 iframe 경로는 미디어 요소가 아니라서
       상단 미디어 카드가 뜨지 않고 화면이 꺼지거나 다른 앱으로 가면 끊겨서 더 이상 쓰지 않습니다. */
  const lbAudio = { el: null, tk: 0, chunks: [], ci: 0, proxy: false, failN: 0, retryT: null, att: 0, playing: false, startT: null, nativeT: null };
  function lbAudioEl() {
    let a = document.getElementById("libAudio");
    if (!a) {
      a = document.createElement("audio");
      a.id = "libAudio"; a.preload = "auto";
      a.setAttribute("playsinline", ""); a.style.display = "none";
      document.body.appendChild(a);
    }
    lbAudio.el = a; return a;
  }
  function lbTtsUrl(text, proxy) {
    const q = encodeURIComponent(String(text || "").replace(/\s+/g, " ").trim());
    return proxy ? ("tts?q=" + q)
      : ("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ko&q=" + q);
  }
  function lbChunks(text) {
    const src = String(text || "").replace(/\s+/g, " ").trim();
    if (!src) return [];
    const LIM = 170, out = [];
    let cur = "";
    function put(s) {
      s = String(s || "").trim(); if (!s) return;
      if (s.length > LIM) {
        if (cur) { out.push(cur); cur = ""; }
        let rest = s;
        while (rest.length > LIM) {
          const head = rest.slice(0, LIM);
          let cut = Math.max(head.lastIndexOf(", "), head.lastIndexOf(" "), head.lastIndexOf(". "));
          if (cut < LIM * 0.4) cut = LIM;
          out.push(rest.slice(0, cut).trim());
          rest = rest.slice(cut).trim();
        }
        if (rest) cur = rest;
      } else if (cur && (cur.length + 1 + s.length) > LIM) { out.push(cur); cur = s; }
      else cur = cur ? cur + " " + s : s;
    }
    (src.match(/[^.!?。？！]+[.!?。？！]*|[.!?。？！]+/g) || [src]).forEach(put);
    if (cur) out.push(cur);
    return out.filter(Boolean);
  }
  /* ---------------- 앱 네이티브 재생 큐 (vc25+) ----------------
     앱에 AndroidMediaService.playQueue 가 있으면 소리·다음 장·상단 알림(MediaStyle)·오디오 포커스는
     네이티브 서비스가 직접 맡고(화면 꺼짐·다른 앱에서도 계속·끄기 전에는 알림 유지), 웹은 큐만 넘기고
     queueState() 를 읽어 화면(삽화·본문·버튼)을 맞춥니다. 없으면(브라우저·vc24) 기존 <audio> 경로. */
  function nbBridge() { try { const n = window.AndroidMediaService; return (n && typeof n.playQueue === "function") ? n : null; } catch (e) { return null; } }
  O.nativeOk = function () { return !!nbBridge(); };
  O.nativeState = function () {
    try {
      const n = window.AndroidMediaService; if (!n || typeof n.queueState !== "function") return null;
      const v = n.queueState(); return typeof v === "string" ? JSON.parse(v) : (v || null);
    } catch (e) { return null; }
  };
  O.nativeCmd = function (name, arg) { try { const n = window.AndroidMediaService; if (n && typeof n[name] === "function") n[name](arg); } catch (e) { } };
  O.nativePlayQueue = function (payload) { const n = nbBridge(); if (!n) return false; try { n.playQueue(JSON.stringify(payload)); return true; } catch (e) { return false; } };
  O.TTS_CHUNK_URL = function (text) { return "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ko&q=" + encodeURIComponent(String(text || "").replace(/\s+/g, " ").trim()); };
  O.LIB_BGM_URL = function () { try { return new URL("assets/audio/enlib/moonlit_chapel_bells.mp3", location.href).href; } catch (e) { return ""; } };

  function abStopVoice() {
    AB.epoch++;
    clearTimeout(AB.timer); AB.timer = null;
    clearTimeout(lbAudio.retryT); lbAudio.retryT = null;
    clearTimeout(lbAudio.startT); lbAudio.startT = null;
    clearTimeout(lbAudio.nativeT); lbAudio.nativeT = null;
    lbAudio.tk++; lbAudio.chunks = []; lbAudio.ci = 0; lbAudio.failN = 0; lbAudio.att = 0; lbAudio.playing = false;
    try {
      const a = lbAudio.el;
      if (a) { a.onended = null; a.onerror = null; a.onplaying = null; a.pause(); try { a.currentTime = 0; } catch (e2) { } a.removeAttribute("src"); a.load(); }
    } catch (e) { }
    /* AndroidTTS 기기 음성 폴백으로 읽고 있었다면 그 소리도 멈춥니다 */
    try { if (window.AndroidTTS && window.AndroidTTS.stop) window.AndroidTTS.stop(); } catch (e) { }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { }
  }
  /* 2026-12-24 — 잠금화면·알림·이어폰 버튼(Media Session)과 Android 포그라운드 서비스 연결 */
  function abMediaHandlers() {
    return {
      play: function () { if (!AB.on && AB.segs.length) { AB.on = true; abSay(); abPaint(); } },
      pause: function () { if (AB.on) { AB.on = false; abStopVoice(); bgmStop(); abPaint(); if (window.OLAudioBg) window.OLAudioBg.session({ state: "paused" }); } },
      stop: function () { AB.on = false; AB.rd = false; AB.live = false; AB.native = false; abStopVoice(); bgmStop(); AB.i = 0; AB.part = 0; abPaint(); if (window.OLAudioBg) window.OLAudioBg.end(); },
      previoustrack: function () { abStep(-1); },
      nexttrack: function () { abStep(1); },
      /* 2026-12-27 — 잠금화면·알림 카드 진행바로 위치를 옮길 수 있게 (2026-12-29: ±10초도) */
      seekto: function (e) { if (e && typeof e.seekTime === "number") abSeekTo(e.seekTime); },
      seekbackward: function (e) { abSeekBy(-((e && e.seekOffset) || 10)); },
      seekforward: function (e) { abSeekBy((e && e.seekOffset) || 10); }
    };
  }
  /* 낭독은 조각 단위라 위치는 예상 길이(abSecs)로 셈합니다 — 그 위치가 속한 장부터 다시 읽습니다. */
  function abSeekTo(pos) {
    try {
      if (typeof pos !== "number" || !isFinite(pos)) return;
      pos = Math.max(0, pos); var acc = 0, k = 0;
      for (; k < AB.segs.length; k++) { var d = abSecs(AB.segs[k], 1); if (pos < acc + d) break; acc += d; }
      AB.i = Math.max(0, Math.min(AB.segs.length - 1, k)); AB.part = 0;
      if (AB.on) abSay();
      abPaint();
      if (AB.rd && AB.segs[AB.i] && AB.segs[AB.i].k === "plot") abReaderPage(AB.segs[AB.i].i);
    } catch (err) { }
  }
  function abSeekBy(delta) {
    try {
      var pos = 0; for (var k = 0; k < AB.i && k < AB.segs.length; k++) pos += abSecs(AB.segs[k], 1);
      abSeekTo(pos + (Number(delta) || 0));
    } catch (e) { }
  }
  /* 2026-12-27 #93616 — 알림창 미디어 카드용 책 표지(artwork) */
  function abArtwork(b) {
    try {
      if (!b) return [];
      var set = (window.OLLIB && window.OLLIB.COVERED) || {};
      var src = set[b.id] ? ("assets/images/lib/cover/" + b.id + ".jpg") : (b.img || ("assets/images/lib/cover/" + b.id + ".jpg"));
      return [{ src: new URL(src, location.href).href }];
    } catch (e) { return []; }
  }
  function abSession(st, seg) {
    if (!window.OLAudioBg) return;
    var b = O.byId(AB.id);
    var t = (b ? b.title : "삼둥오디오북") + (seg ? " · " + seg.title : "") + " · 삼둥올백 도서관";
    var o = {
      title: t, subtitle: (b ? b.title : ""), artist: "삼둥올백 도서관", album: "삼둥올백 도서관 · 오디오북",
      artwork: abArtwork(b), state: st || "playing", handlers: abMediaHandlers()
    };
    /* 2026-12-27 — 낭독 위치·길이(예상)를 넘겨 잠금화면·알림 카드에 진행률이 보이게 합니다 */
    if (b && !b.audio) {
      var tot = abTotal(b) || 0, pos = 0;
      for (var k = 0; k < AB.i && k < AB.segs.length; k++) pos += abSecs(AB.segs[k], 1);
      if (tot > 0) { o.duration = tot; o.position = Math.min(pos, tot); o.rate = 1; }
    }
    window.OLAudioBg.session(o);
  }
  function abEndSession() { if (window.OLAudioBg) window.OLAudioBg.end(); }
  function abStopAll() { AB.on = false; abStopVoice(); abEndSession(); abPaint(); }
  // Dramatic audiobook delivery only; original text and shared TTS are unchanged.
  function abRole(d) {
    d = String(d || "");
    if (/왕자|공주/.test(d)) return "character";
    if (/장군|제독|황제|국왕|왕이다|\bking\b|\bgeneral\b|\badmiral\b/i.test(d)) return "leader";
    if (/노인|할머니|할아버지|선지자|elderly|grandmother|grandfather/i.test(d)) return "elder";
    if (/어린이|소년|소녀|아이입니다|\bchild\b/i.test(d)) return "child";
    if (/여성|여자|어머니|아내|\bwoman\b|\bmother\b|\bwife\b/i.test(d)) return "female";
    if (/남성|남자|아버지|남편|\bman\b|\bfather\b|\bhusband\b/i.test(d)) return "male";
    return "character";
  }
  function abParts(text, book) {
    const src = String(text || "");
    const chars = (book && book.chars || []).filter(c => c && c.n);
    const re = /"([^"\n]+)"|“([^”\n]+)”|‘([^’\n]+)’/g;
    const out = [];
    function narr(t) {
      (t.match(/[^.!?。！？\n]+[.!?。！？]*|[.!?。！？]+|\n+/g) || []).forEach(x => {
        if (x.trim()) out.push({text:x.trim(), role:"narrator", who:-1});
      });
    }
    let last = 0, m;
    while ((m = re.exec(src))) {
      const before = src.slice(last,m.index);
      narr(before);
      const after = src.slice(re.lastIndex,re.lastIndex+100).split(/[.!?。！？\n]/)[0];
      const nearby = before.slice(-100).split(/[.!?。！？\n]/).map(x=>x.trim()).filter(Boolean).pop() || "";
      const matched = chars.map((c,i)=>({c,i})).filter(x=>after.includes(x.c.n)||nearby.includes(x.c.n));
      const speaker = matched.length===1 ? matched[0] : null;
      out.push({text:(m[1]||m[2]||m[3]).trim(),role:speaker?abRole(speaker.c.d):"character",who:speaker?speaker.i:0});
      last=re.lastIndex;
    }
    narr(src.slice(last));
    return out.filter(x=>x.text);
  }
  function abDelivery(p) {
    const profiles={narrator:[0.94,0.94],male:[0.96,0.91],female:[1,1.08],elder:[0.85,0.88],child:[1.03,1.18],leader:[0.92,0.85],character:[0.98,1.05]};
    let [rate,pitch]=profiles[p.role]||profiles.character;
    const t=p.text;
    if (/슬프|눈물|흑흑|서러|\bsad\b|\bwept\b/i.test(t)) {rate*=0.91;pitch*=0.96;}
    else if (/두려|겁이|무서|긴장|\bfear\b|\bafraid\b/i.test(t)) {rate*=0.94;}
    else if (/기뻐|신나|환호|기쁘|\bhappy\b|\bhurrah\b/i.test(t)) {rate*=1.04;pitch*=1.04;}
    if (/[!?！？]$/.test(t)) {rate*=1.03;pitch*=1.04;}
    return {rate:Math.max(0.65,Math.min(1.5,rate*AB.rate)),pitch:Math.max(0.7,Math.min(1.4,pitch)),pause:/[!?！？]$/.test(t)?330:230};
  }
  /* 서비스워커가 아직 화면을 잡기 전(첫 방문)이면, 잡은 뒤에 다시 이어 재생하도록 기다립니다.
     화면을 잡고 있으면 false 를 돌려 그 자리에서 바로 진행합니다. */
  function lbAfterSW(tk) {
    try {
      var sw = navigator.serviceWorker;
      if (!sw || sw.controller) return false;
      var done = false;
      var go = function () { if (done) return; done = true; if (tk === lbAudio.tk && AB.on) abPlayChunk(); };
      sw.addEventListener("controllerchange", go, { once: true });
      try { if (sw.ready && sw.ready.then) sw.ready.then(function () { setTimeout(go, 400); }); } catch (e) { }
      setTimeout(go, 15000);
      return true;
    } catch (e) { return false; }
  }
  /* 2026-12-29 — 한 글(장)을 170자 이하 조각으로 나눠 전역 <audio id="libAudio"> 하나로 이어 재생합니다.
     1차: 구글 음성 직접 주소(문서 referrerPolicy=no-referrer → Referer 없이 요청 · 200 audio/mpeg)
     2차: 서비스워커 중계 tts?q= (Referer 없이 대신 받아 줌)
     3차: 기기 AndroidTTS(앱) 폴백 — 웹뷰가 조각을 못 받아도 목소리는 계속 나옵니다.
     배경음악은 목소리가 실제로 나기 시작(onplaying)한 뒤에만 켭니다(목소리 없이 음악만 도는 일 금지). */
  function abNativeAvailable() {
    try { const b = window.AndroidTTS; return !!(b && typeof b.speakRate === "function"); } catch (e) { return false; }
  }
  /* AndroidTTS(앱 기기 음성)로 지금 장을 읽고, 예상 길이 뒤 다음 장으로 넘어갑니다 */
  function abNativeSpeakSeg() {
    if (!AB.on) return;
    const s = AB.segs[AB.i]; if (!s) return;
    clearTimeout(lbAudio.nativeT); lbAudio.nativeT = null;
    const t = String(s.text || "").replace(/\s+/g, " ").trim();
    try { window.AndroidTTS.speakRate(t, "ko-KR", Math.max(0.5, Math.min(1.5, Number(AB.rate) || 1)), 1); } catch (e) { }
    bgmStart();
    const ms = Math.max(1500, abSecs(s, AB.rate || 1) * 1000);
    lbAudio.nativeT = setTimeout(function () {
      if (!AB.on || !AB.native) return;
      abStep(1);
    }, ms);
    abPaint();
  }
  function abPlayChunk() {
    if (!AB.on) return;
    const ck = lbAudio.chunks[lbAudio.ci];
    if (ck == null) { abStep(1); return; }
    const a = lbAudioEl(), tk = lbAudio.tk;
    let proxy = !!lbAudio.proxy;
    try { a.onended = null; a.onerror = null; a.onplaying = null; } catch (e) { }
    try { a.removeAttribute("crossorigin"); a.referrerPolicy = "no-referrer"; } catch (e) { }
    a.src = lbTtsUrl(ck, proxy);
    lbAudio.playing = false;
    try { a.playbackRate = Math.max(0.5, Math.min(2, Number(AB.rate) || 1)); } catch (e) { }
    a.onplaying = function () {
      if (tk !== lbAudio.tk || !AB.on) return;
      lbAudio.playing = true; lbAudio.failN = 0;
      clearTimeout(lbAudio.startT); lbAudio.startT = null;
      bgmStart();   /* 목소리가 나기 시작한 뒤에만 배경음악 */
    };
    a.onended = function () {
      if (tk !== lbAudio.tk || !AB.on) return;
      clearTimeout(lbAudio.startT); lbAudio.startT = null;
      lbAudio.failN = 0; lbAudio.ci++;
      if (lbAudio.ci >= lbAudio.chunks.length) { abStep(1); return; }
      abPlayChunk();
    };
    const att = lbAudio.att = (lbAudio.att || 0) + 1;
    /* 조각 재생 실패(요소 error · play() 거절 · 4초 안에 시작 안 됨) 공통 처리 — 한 시도에 한 번만 */
    function fail(attN) {
      if (tk !== lbAudio.tk || attN !== lbAudio.att || !AB.on || AB.native) return;
      clearTimeout(lbAudio.startT); lbAudio.startT = null;
      try { a.onerror = null; a.onplaying = null; } catch (e) { }
      if (!lbAudio.proxy) { lbAudio.proxy = true; abPlayChunk(); return; }   /* 직접 실패 → SW 중계 */
      lbAudio.failN = (lbAudio.failN || 0) + 1;
      if (lbAudio.failN <= 1) { lbAudio.retryT = setTimeout(function () { if (tk === lbAudio.tk && AB.on && !AB.native) abPlayChunk(); }, 700); return; }
      /* 두 경로 모두 실패 → 앱이면 AndroidTTS 로 이어 읽고, 아니면 멈추고 안내(배경음악도 함께 정지) */
      if (abNativeAvailable()) {
        AB.native = true;
        lbAudio.att++; lbAudio.tk++; clearTimeout(lbAudio.retryT); lbAudio.retryT = null;
        lbAudio.chunks = []; lbAudio.ci = 0; lbAudio.playing = false;
        try { a.onerror = null; a.onended = null; a.onplaying = null; a.pause(); a.removeAttribute("src"); a.load(); } catch (e) { }
        abNativeSpeakSeg(); return;
      }
      AB.on = false; AB.live = false; abStopVoice(); bgmStop(); abEndSession(); abPaint(); ttsHint();
      if (/\/read/.test(location.hash)) { try { render(); } catch (e) { } }
    }
    a.onerror = function () { fail(att); };
    let p = null;
    try { p = a.play(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function (err) {
      if (err && err.name === "AbortError") return;   /* 다음 조각·다시 시작으로 src 가 바뀌며 생긴 정상 거절 */
      fail(att);
    });
    /* 시작 안전장치 — 4초 안에 소리가 시작되지 않으면 실패로 보고 다음 경로(중계 → AndroidTTS)로 */
    clearTimeout(lbAudio.startT);
    lbAudio.startT = setTimeout(function () {
      if (tk !== lbAudio.tk || att !== lbAudio.att || !AB.on) return;
      if (lbAudio.playing) return;
      fail(att);
    }, 4000);
  }
  function abSay() {
    abStopVoice();
    /* 2026-12-29 — 도서관 오디오는 한 번에 하나만: 한글 낭독을 시작하면 영어도서관 낭독은 멈춥니다 */
    try { if (window.OLENBOOK && window.OLENBOOK.stop) window.OLENBOOK.stop(); } catch (e) { }
    const s = AB.segs[AB.i]; if (!s) return;
    AB.live = true;
    abSession("playing", s);
    if (AB.native) { abNativeSpeakSeg(); return; }
    lbAudio.chunks = lbChunks(s.text); lbAudio.ci = 0; lbAudio.proxy = false; lbAudio.failN = 0;
    abPlayChunk();
  }
  /* 2026-12-27 — 읽기(삽화) 화면에서 듣는 중이면 낭독 장에 맞춰 삽화 쪽을 넘깁니다.
     (책장 넘김과 같이 history 기록은 늘리지 않고 주소의 쪽 번호만 바꿔 다시 그립니다) */
  function abReaderPage(pi) {
    const m = location.hash.match(/#\/v\/book\/([^/]+)\/read/);
    if (!m || decodeURIComponent(m[1]) !== AB.id) return;
    const cur = Number((new URLSearchParams(location.hash.split("?")[1] || "")).get("i") || 0);
    if (cur === pi) return;
    try { history.replaceState(history.state || null, "", "#/v/book/" + AB.id + "/read?i=" + pi); } catch (e) { }
    render();
  }
  /* 2026-12-29 — 한글 TTS 책을 앱 네이티브 큐로: pi 쪽부터 책 끝까지(쪽마다 170자 조각들) */
  function abAppQueue(pi) {
    const b = O.byId(AB.id); if (!b || b.audio) return false;
    const items = [], total = b.plot.length;
    const from = Math.max(0, Math.min(total - 1, pi));
    for (let p = from; p < total; p++) {
      const e = b.plot[p];
      const chunks = lbChunks(e.h + ". " + e.p);
      for (let k = 0; k < chunks.length; k++) items.push({ b: b.id, c: p, t: b.title, s: e.h, u: O.TTS_CHUNK_URL(chunks[k]) });
    }
    if (!items.length) return false;
    const okp = O.nativePlayQueue({
      items: items, idx: 0, posMs: 0, rate: Math.max(0.5, Math.min(2, Number(AB.rate) || 1)),
      autoNext: true, bgm: true, bgmVol: 0.03, bgmItems: [O.LIB_BGM_URL()]
    });
    if (!okp) return false;
    AB.appN = true; AB.rd = true; AB.on = true; AB.live = true; AB.native = false;
    AB.segs = abSegs(b); AB.i = Math.max(0, Math.min(AB.segs.length - 1, from + 1)); AB.part = 0;
    abAppPollStart();
    return true;
  }
  function abAppStop(silent) {
    abAppPollStop();
    if (AB.appN) O.nativeCmd("stopQueue");
    AB.appN = false;
    abEndSession();
    if (!silent) { AB.on = false; AB.rd = false; AB.live = false; AB.i = 0; AB.part = 0; abStopVoice(); bgmStop(); abEndSession(); abPaint(); if (/\/read/.test(location.hash)) { try { render(); } catch (e) { } } }
  }
  function abAppPollStop() { clearInterval(AB.nqT); AB.nqT = null; }
  function abAppPollStart() { abAppPollStop(); AB.nqT = setInterval(function () { abAppPoll(); }, 450); }
  function abAppPoll() {
    if (!AB.appN || !AB.id) { abAppPollStop(); return; }
    const s = O.nativeState(); if (!s) return;
    if (s.active) {
      if (s.b && s.b !== AB.id) return;
      const pg = Math.max(0, Math.min((AB.segs.length || 1) - 1, Number(s.c) || 0));
      AB.on = (s.state === "playing" || s.state === "preparing");
      const segI = Math.max(0, Math.min(AB.segs.length - 1, pg + 1));
      if (segI !== AB.i) AB.i = segI;
      if (AB.rd) abReaderPage(pg);
      abPaint();
      return;
    }
    /* 큐가 끝(ended)났거나 사용자가 알림에서 닫음(stopped) */
    abAppPollStop();
    AB.appN = false;
    const st = String(s.state || "");
    AB.on = false;
    abEndSession();
    if (st === "stopped") { AB.rd = false; AB.live = false; AB.i = 0; AB.part = 0; abPaint(); if (/\/read/.test(location.hash)) { try { render(); } catch (e) { } } return; }
    const nb = nextLibBook(AB.id, "tts");
    if (nb) {
      const onReader = /\/v\/book\/[^/]+\/read/.test(location.hash);
      AB.id = nb.id; AB.segs = abSegs(nb); AB.i = 0; AB.part = 0;
      if (AB.rd && onReader) {
        abAppQueue(0);
        go("#/v/book/" + nb.id + "/read?go=1");
      } else { AB.rd = false; AB.live = false; }
      if (window.OLV11 && OLV11.toast) OLV11.toast("다음 책 『" + nb.title + "』 1장으로 이어서 들려 드려요 🎧");
      abPaint();
      return;
    }
    AB.rd = false; AB.live = false; AB.i = 0; AB.part = 0; abPaint();
    if (/\/read/.test(location.hash)) { try { render(); } catch (e) { } }
    if (window.OLV11 && OLV11.toast) OLV11.toast("오디오북을 끝까지 들었어요 🎧");
  }

  function abStep(d) {
    /* 앱 네이티브 큐: 이전/다음 장(쪽) = 그 쪽부터 새 큐로 */
    if (AB.appN) {
      const curPg = abSegPage(AB.i);
      const tgt = curPg + d;
      if (tgt < 0 || tgt > (O.byId(AB.id) || { plot: [] }).plot.length - 1) { abPaint(); return; }
      AB.i = Math.min(AB.segs.length - 1, tgt + 1); AB.part = 0;
      if (!abAppQueue(tgt)) { abAppStop(true); abSay(); }
      abPaint();
      if (AB.rd) abReaderPage(tgt);
      return;
    }
    const n = AB.i + d;
    if (n < 0) { AB.i = 0; abPaint(); return; }
    if (n >= AB.segs.length) {
      /* 2026-12-25 · [#89969] ④ — 한 권을 다 들으면 도서관 순서의 다음 권 1장으로 자동으로 이어서 듣습니다
         (절 단위 TTS 오디오북은 MP3 파일이 없는 책을 차례로 잇습니다) */
      const nb = d > 0 ? nextLibBook(AB.id, "tts") : null;
      if (nb) {
        AB.id = nb.id; AB.segs = abSegs(nb); AB.i = 0; AB.part = 0;
        /* 이 책 읽기 화면을 보고 있을 때만 다음 책 읽기 화면으로 넘어갑니다(삽화·본문 자동).
           다른 화면(홈·공부 등)에 있으면 화면을 끌고 가지 않고 소리만 이어서 들려 드립니다. */
        const onReader = /\/v\/book\/[^/]+\/read/.test(location.hash);
        if (AB.rd && onReader) go("#/v/book/" + nb.id + "/read?go=1");
        else if (location.hash.indexOf("/audio") >= 0) go("#/v/book/" + nb.id + "/audio");
        if (window.OLV11 && OLV11.toast) OLV11.toast("다음 책 『" + nb.title + "』 1장으로 이어서 들려 드려요 🎧");
        if (AB.on) abSay();
        return;
      }
      const wasRd = AB.rd;
      AB.on = false; AB.rd = false; AB.live = false; AB.native = false; AB.part = 0; abStopVoice(); bgmStop(); abEndSession(); abPaint();
      if (wasRd && /\/read/.test(location.hash)) { try { render(); } catch (e) { } }
      if (window.OLV11 && OLV11.toast) OLV11.toast("오디오북을 끝까지 들었어요 🎧");
      return;
    }
    AB.i = n; AB.part = 0;
    /* 2026-12-27 — 낭독이 다음 줄거리로 넘어가면 삽화 쪽도 함께 넘깁니다 */
    if (AB.rd && AB.segs[n] && AB.segs[n].k === "plot") abReaderPage(AB.segs[n].i);
    abPaint(); if (AB.on) abSay();
  }
  /* 도서관 순서(O.BOOKS)에서 이 책의 다음 권 — kind:'tts' 는 MP3 파일이 없는 책, 'mp3' 는 MP3 오디오북이 있는 책
     2026-12-29 — 먼저 같은 갈래(고전·세계 명작…)의 다음 책, 갈래 끝이면 다음 갈래로 이어서. 정말 마지막 책이면 null */
  function nextLibBook(id, kind) {
    const list = O.BOOKS || [];
    const i = list.findIndex((b) => b.id === id);
    if (i < 0) return null;
    const ok = (b) => b && (kind === "mp3" ? !!b.audio : !b.audio);
    const cat = list[i].cat;
    for (let k = i + 1; k < list.length; k++) { const b = list[k]; if (b && b.cat === cat && ok(b)) return b; }
    for (let k = i + 1; k < list.length; k++) { const b = list[k]; if (ok(b)) return b; }
    return null;
  }
  O.nextLibBook = nextLibBook;
  function abPaint() {
    abBarSync();
    const root = document.querySelector(".ab");
    if (!root) {
      /* 2026-12-29 — 읽기 화면의 🎧 오디오북 듣기 버튼 상태(이 책을 듣는 중일 때만 ❚❚ 일시정지 / ▶ 이어 듣기) */
      const rp = document.querySelector(".lb-reader [data-lib='ab-here']");
      if (rp) {
        const mine = AB.live && AB.id === rp.dataset.id;
        if (mine) {
          rp.textContent = AB.on ? "❚❚ 일시정지" : "▶ 이어 듣기";
          rp.classList.toggle("on", !!AB.on);
          rp.setAttribute("aria-label", AB.on ? "오디오북 일시정지" : "오디오북 이어 듣기");
        } else {
          rp.textContent = "🎧 오디오북 듣기";
          rp.classList.remove("on");
          rp.setAttribute("aria-label", "오디오북 듣기");
        }
      }
      return;
    }
    const s = AB.segs[AB.i] || { title: "", text: "" };
    const big = root.querySelector('[data-lib="ab-play"]');
    if (big) { big.textContent = AB.on ? "❚❚" : "▶"; big.classList.toggle("on", AB.on); big.setAttribute("aria-label", AB.on ? "잠시 멈춤" : "이어 듣기"); }
    const t = root.querySelector('[data-ab="title"]'); if (t) t.textContent = s.title || "";
    const sub = root.querySelector('[data-ab="sub"]'); if (sub) sub.textContent = (AB.i + 1) + " / " + AB.segs.length + "장";
    const bar = root.querySelector('[data-ab="bar"]'); if (bar) bar.style.width = Math.round(((AB.i + 1) / AB.segs.length) * 100) + "%";
    const now = root.querySelector('[data-ab="now"]'); if (now) now.textContent = String(s.text || "").replace(/\n/g, " ");
    root.querySelectorAll("[data-ab-ch]").forEach((li) => li.classList.toggle("on", Number(li.getAttribute("data-ab-ch")) === AB.i));
  }
  /* 2026-12-29 — 도서관 미니 플레이 바(전역, window.OLLibBar)에 지금 듣는 TTS 책 상태를 알립니다.
     다른 방(화면)에 있어도 제목·이전·재생/일시정지·다음·닫기가 보입니다. */
  function abBarSync() {
    if (!window.OLLibBar) return;
    if (!(AB.live && AB.id && AB.segs && AB.segs.length)) { window.OLLibBar.clear("tts"); return; }
    var b = O.byId(AB.id), s = AB.segs[AB.i] || {};
    window.OLLibBar.set({
      key: "tts", title: (b ? b.title : "삼둥 오디오북"),
      sub: (s.title || "") + " · " + (AB.i + 1) + "/" + AB.segs.length + "장",
      playing: !!AB.on,
      href: "#/v/book/" + encodeURIComponent(AB.id) + "/read",
      own: function () { var m = (location.hash || "").match(/#\/v\/book\/([^/?]+)\/(read|audio)/); return !!(m && decodeURIComponent(m[1]) === AB.id); },
      onPrev: function () { abStep(-1); },
      onToggle: function () { abToggle(); },
      onNext: function () { abStep(1); },
      onClose: function () { if (AB.appN) { abAppPollStop(); O.nativeCmd("stopQueue"); AB.appN = false; } AB.on = false; AB.rd = false; AB.live = false; AB.native = false; AB.i = 0; AB.part = 0; abStopVoice(); bgmStop(); abEndSession(); abPaint(); if (/\/(read|audio)/.test(location.hash)) { try { render(); } catch (e) { } } }
    });
  }
  /* 미니 바·알림의 재생/일시정지 (멈춘 자리에서 이어 듣기) */
  function abToggle() {
    if (!AB.live) return;
    if (AB.appN) {
      if (AB.on) { AB.on = false; O.nativeCmd("pauseQueue"); }
      else { AB.on = true; O.nativeCmd("resumeQueue"); }
      abPaint(); return;
    }
    if (AB.on) { AB.on = false; abStopVoice(); bgmStop(); abPaint(); if (window.OLAudioBg) window.OLAudioBg.session({ state: "paused" }); }
    else { AB.on = true; abSay(); abPaint(); }
  }
  /* 2026-12-29 — 다른 도서관 오디오(영어도서관 등)가 시작할 때 한글 낭독을 멈추는 공용 함수 */
  O.abStopTts = function () {
    try {
      if (AB.appN) { abAppPollStop(); O.nativeCmd("stopQueue"); AB.appN = false; }
      if (AB.on || AB.rd || AB.live) { AB.on = false; AB.rd = false; AB.live = false; AB.native = false; AB.i = 0; AB.part = 0; abStopVoice(); bgmStop(); abEndSession(); abPaint(); }
    } catch (e) { }
  };
  function paintAudio(id, q) {
    const b = O.byId(id); if (!b) return paintLibrary();
    touch(id);
    /* 전용 MP3 오디오북에 실제 장 시작 시각(b.audioChapters)이 있으면 그 장 목록을 그대로 보여 줍니다.
       (여는 말 + 줄거리 장들 — MP3 에 없는 '주제와 교훈 · 마치며' 같은 지어낸 장을 보여 주지 않습니다.) */
    const aCh = abChaptersOf(b);
    const aTot = b.audioDur || (aCh ? abChEnd(aCh, aCh.length - 1, aCh[aCh.length - 1].s + 1) : 0);
    const segs = aCh
      ? aCh.map((c, i) => ({ k: i === 0 ? "intro" : "plot", title: c.t, text: "", secs: Math.max(1, Math.round(abChEnd(aCh, i, aTot) - c.s)) }))
      : abSegs(b);
    const same = AB.id === id && AB.segs.length === segs.length;
    const keepOn = same && AB.on;   /* 2026-12-25 — 화면을 다시 그려도 듣던 오디오북은 끊지 않습니다 (책이 바뀔 때만 새로 시작) */
    const wasLive = AB.live;        /* 2027-01-01 #104121 — 책을 바꾸면 이전 책의 상단 미디어 카드도 완전히 내립니다 */
    AB.id = id; AB.segs = segs;
    if (!keepOn) { AB.on = false; AB.live = false; AB.native = false; AB.part = 0; abStopVoice(); if (wasLive) abEndSession(); }
    let s = Number(q && q.get ? q.get("s") : 0);
    if (!isNaN(s) && s >= 0 && s < segs.length) AB.i = s;
    else if (!same || AB.i >= segs.length) AB.i = 0;
    const total = abTotal(b);
    const ic = (k) => k === "intro" ? "📖" : k === "theme" ? "💛" : k === "end" ? "🌙" : "▸";
    const ok = shell(`
      <div class="ab">
        <div class="ab-top">
          <a class="lb-cv ab-cv" href="#/v/book/${b.id}" aria-label="${esc(b.title)} 책 정보">${O.cover(b)}</a>
          <div class="ab-info">
            <small>삼둥 오디오북</small>
            <h1>${esc(b.title)}</h1>
            <p>${esc(b.author)}</p>
            <div class="ab-badges"><span>🎧 약 ${mmss(total)}</span><span>${segs.length}장</span></div>
          </div>
        </div>

        <div class="ab-player">
          <button class="ab-big" data-lib="ab-play" aria-label="재생">▶</button>
          <div class="ab-meta">
            <b data-ab="title">${esc(segs[0].title)}</b>
            <small data-ab="sub">1 / ${segs.length}장</small>
            <div class="ab-prog" role="progressbar" aria-label="오디오북 진행"><i data-ab="bar" style="width:0%"></i></div>
          </div>
          <div class="ab-side">
            <button data-lib="ab-prev" aria-label="이전 장">◀</button>
            <button data-lib="ab-next" aria-label="다음 장">▶</button>
            <button class="ab-rate" data-lib="ab-rate" aria-label="속도">${AB.rate.toFixed(1)}×</button>
          </div>
        </div>
        <p class="ab-now" data-ab="now">재생을 누르면 이 자리에 지금 읽는 글이 나옵니다.</p>

        <ol class="ab-list">
          ${segs.map((x, i) => `<li class="${i === AB.i ? "on" : ""}" data-ab-ch="${i}">
            <button data-lib="ab-ch" data-i="${i}">
              <i>${ic(x.k)}</i>
              <span><b>${esc(x.title)}</b><small>${mmss(x.secs != null ? x.secs : abSecs(x, 1))}</small></span>
              <em>▶</em>
            </button></li>`).join("")}
        </ol>

        <div class="ab-foot">
          <a class="lb-btn" href="#/v/book/${b.id}/read">📖 글로 읽기</a>
          <a class="lb-btn" href="#/v/book/${b.id}">책 정보</a>
          <button class="lb-btn" data-lib="ab-stop">■ 멈춤</button>
        </div>
        <p class="lb-note">기기 음성 합성이 없는 환경에서는 인터넷 음성으로 자동으로 낭독합니다. 다른 화면으로 가도 계속 들을 수 있고, 멈추려면 ❚❚ 나 ■ 멈춤을 누르세요.</p>
      </div>
    `, { tab: "home", back: true, title: "오디오북" });
    abPaint();
    /* 2026-12-26 — 바깥 책 정보의 '🎧 오디오북 듣기'(?go=1)를 누르면 그 한 번의 탭으로 바로 재생을 시작합니다.
       (사용자 제스처가 살아 있을 때만: 이미 듣는 중이거나 제스처가 없으면 그대로 두고 ▶ 로 기다립니다) */
    if (q && q.get && q.get("go") === "1" && !AB.on && !(b && b.audio)) {
      try { if (navigator.userActivation && navigator.userActivation.isActive) { AB.on = true; abSay(); abPaint(); } } catch (e) { }
    }
    return ok;
  }

  /* ---------------- 라우팅 ---------------- */
  O.render = function (parts, q) {
    const a = parts[1];
    if (a === "library") {
      const sub = parts[2];
      if (sub === "shelf") return paintShelf();
      if (sub === "fav") return paintFav();
      if (sub === "log") return paintLog();
      if (sub === "search") return paintSearch(q);
      if (q.get("cat")) return paintCat(q);
      if (q.get("q")) return paintSearch(q);
      return paintLibrary(q);
    }
    if (a === "book" && parts[2]) {
      const mode = parts[3];
      if (mode === "read") return paintReader(parts[2], q);
      if (mode === "print") return paintPrint(parts[2]);
      if (mode === "audio") return paintAudio(parts[2], q);
      return paintDetail(parts[2]);
    }
    return false;
  };

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener("click", function (e) {
    const t = e.target.closest("[data-lib]");
    if (!t) return;
    const act = t.dataset.lib;
    if (act === "prev" || act === "pnext") {
      /* 2026-12-21 #76690 — 책장 넘김은 history 에 쌓지 않습니다.
         그래서 상단 ‹(또는 뒤로가기)를 딱 한 번 누르면 바로 책 밖(책 정보)으로 나갑니다. */
      const pid = t.dataset.id, to = Number(t.dataset.i);
      if (!pid || isNaN(to) || to < 0) return;
      e.preventDefault();
      const pbook = O.byId(pid) || {};
      /* 2026-12-29 — 낭독 중에 ◀ 이전 / 다음 ▶ 으로 쪽을 넘기면 그 쪽(장)부터 이어서 읽습니다.
         (화면을 먼저 그리기 전에 재생 장을 옮겨야 '듣는 장'으로 화면이 되돌아가지 않습니다) */
      if (pbook.audio) { try { if (O.abFileGoto) O.abFileGoto(to); } catch (err) { } }
      else if (AB.live && AB.id === pid && AB.segs.length) { AB.i = Math.min(AB.segs.length - 1, to + 1); AB.part = 0; if (AB.on) abSay(); abPaint(); }
      try { history.replaceState(history.state || null, "", "#/v/book/" + pid + "/read?i=" + to); } catch (err) { }
      if (window.OLV11 && window.OLV11.rerender) window.OLV11.rerender(); else render();
      return;
    }
    if (act === "band") {
      e.preventDefault();
      const g = t.dataset.g;
      let h;
      if (t.dataset.q != null) h = "#/v/library/search?q=" + encodeURIComponent(t.dataset.q) + (g === "all" ? "" : "&g=" + g);
      else if (t.dataset.cat) h = "#/v/library?cat=" + t.dataset.cat + (g === "all" ? "" : "&g=" + g);
      else h = "#/v/library" + (g === "all" ? "" : "?g=" + g);
      go(h); return;
    }
    if (act === "fav") {
      e.preventDefault();
      toggle(S.fav, t.dataset.id); save(); render();
      if (window.OLV11 && OLV11.toast) OLV11.toast(has(S.fav, t.dataset.id) ? "즐겨찾기에 담았어요" : "즐겨찾기에서 뺐어요");
      return;
    }
    if (act === "shelf") {
      e.preventDefault();
      if (shelfOf(t.dataset.id)) { S.shelf = S.shelf.filter((x) => x.id !== t.dataset.id); }
      else S.shelf.unshift({ id: t.dataset.id, st: "reading", at: day() });
      save(); render(); return;
    }
    if (act === "quiz") {
      e.preventDefault();
      const id = t.dataset.id, i = Number(t.dataset.i), j = Number(t.dataset.j);
      const b = O.byId(id); if (!b) return;
      QZ[id] = QZ[id] || { picks: [] };
      if (QZ[id].picks[i] != null) return;
      QZ[id].picks[i] = j;
      const right = QZ[id].picks.filter((p, k) => p === b.quiz[k].a).length;
      if (QZ[id].picks.filter((p) => p != null).length === 5) {
        S.log.unshift({ id: id, at: day(), rating: Math.max(1, Math.round(right / 5 * 5)), note: "독서 확인 문제 " + right + "/5" });
        save();
      }
      render(); return;
    }
    if (act === "ytplay") {
      e.preventDefault();
      const id = t.dataset.id;
      const box = t.closest(".lb-mframe");
      if (!box || !/^[A-Za-z0-9_-]{11}$/.test(id)) return;
      box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&amp;rel=0&amp;playsinline=1" title="유튜브 영상" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      return;
    }
    if (act === "quiz-retry") { e.preventDefault(); delete QZ[t.dataset.id]; render(); return; }
    if (act === "font") {
      e.preventDefault();
      S.font = Math.min(26, Math.max(14, Number(S.font) + Number(t.dataset.d))); save();
      const r = document.querySelector(".lb-reader"); if (r) r.style.setProperty("--rf", S.font + "px");
      document.querySelectorAll("[data-lib='font']").forEach((b) => b.classList.toggle("on", false));
      render(); return;
    }
    if (act === "tts") { e.preventDefault(); speak(t.dataset.t, t); return; }
    if (act === "stop") { e.preventDefault(); stopSpeak(); return; }
    if (act === "mark") {
      e.preventDefault();
      const id = t.dataset.id, i = Number(t.dataset.i);
      S.marks[id] = { i: i, at: Date.now() };
      if (!shelfOf(id)) S.shelf.unshift({ id: id, st: "reading", at: day() });
      save(); render(); return;
    }
    if (act === "finish") {
      e.preventDefault();
      const id = t.dataset.id;
      const sh = shelfOf(id);
      if (sh) sh.st = "done"; else S.shelf.unshift({ id: id, st: "done", at: day() });
      S.marks[id] = { i: O.byId(id).plot.length - 1, at: Date.now() };
      save();
      try { if (window.OLWORLD && window.OLWORLD.markRead) window.OLWORLD.markRead("kr", id); } catch (err) { }
      go("#/v/book/" + id + "/done"); return;
    }
    if (act === "ab-here") {
      /* 2026-12-29 — 읽기 화면 🎧 오디오북 듣기: 지금 보고 있는 바로 그 장(쪽)부터 재생.
         같은 책·같은 장을 듣는 중이면 ❚❚ 일시정지 / ▶ 이어 듣기 토글. */
      e.preventDefault();
      const hid = t.dataset.id, pi = Math.max(0, Number(t.dataset.i) || 0);
      const hbk = O.byId(hid); if (!hbk) return;
      if (hbk.audio) {
        try { if (O.abFileHere) O.abFileHere(pi); } catch (err) { }
        if (window.OLV11 && OLV11.rerender) OLV11.rerender(); else render();
        return;
      }
      const mine = AB.live && AB.id === hid && AB.segs.length > 0;
      if (mine && abSegPage(AB.i) === pi) {
        if (AB.appN) {
          /* 앱 네이티브 큐: 일시정지/재개 */
          if (AB.on) { AB.on = false; O.nativeCmd("pauseQueue"); }
          else { AB.on = true; O.nativeCmd("resumeQueue"); }
        } else if (AB.on) { AB.on = false; abStopVoice(); bgmStop(); if (window.OLAudioBg) window.OLAudioBg.session({ state: "paused" }); }
        else { AB.on = true; abSay(); }
        abPaint();
        if (window.OLV11 && OLV11.rerender) OLV11.rerender(); else render();
        return;
      }
      if (!mine) { if (AB.appN) abAppStop(true); AB.id = hid; AB.segs = abSegs(hbk); AB.native = false; }
      AB.rd = true; AB.on = true; AB.part = 0;
      AB.i = Math.min(AB.segs.length - 1, pi + 1);
      /* 앱(vc25+)에서는 네이티브 재생 큐로(화면 꺼짐·상단 알림 유지), 아니면 웹 <audio> 낭독 */
      if (O.nativeOk() && abAppQueue(pi)) { abPaint(); }
      else { if (AB.appN) abAppStop(true); abSay(); abPaint(); }
      if (window.OLV11 && OLV11.rerender) OLV11.rerender(); else render();
      return;
    }
    if (act === "ab-play") {
      /* 2026-12-26 — MP3 파일이 있는 책(book.audio)은 아래 전용 핸들러가 재생합니다.
         여기서도 같이 처리하면 한 번의 탭에 두 번 반응해 TTS 가 끼어들고(소리 끊김·오류 안내) 재생이 방해됩니다. */
      const abId = (location.hash.match(/book\/([^/]+)\/audio/) || [])[1];
      const abBk = abId ? O.byId(decodeURIComponent(abId)) : null;
      if (abBk && abBk.audio) return;
      e.preventDefault();
      if (AB.appN) {
        if (AB.on) { AB.on = false; O.nativeCmd("pauseQueue"); }
        else { AB.on = true; O.nativeCmd("resumeQueue"); }
        abPaint(); return;
      }
      AB.on = !AB.on;
      if (AB.on) abSay(); else { abStopVoice(); bgmStop(); if (window.OLAudioBg) window.OLAudioBg.session({ state: "paused" }); }
      abPaint(); return;
    }
    if (act === "ab-prev" || act === "ab-next" || act === "ab-ch" || act === "ab-rate" || act === "ab-stop") {
      const abId2 = (location.hash.match(/book\/([^/]+)\/audio/) || [])[1];
      const abBk2 = abId2 ? O.byId(decodeURIComponent(abId2)) : null;
      if (abBk2 && abBk2.audio) return;   /* MP3 파일 오디오북은 전용 핸들러가 처리 */
    }
    if (act === "ab-prev") { e.preventDefault(); abStep(-1); return; }
    if (act === "ab-next") { e.preventDefault(); abStep(1); return; }
    if (act === "ab-ch") {
      e.preventDefault();
      const ci = Math.max(0, Math.min(AB.segs.length - 1, Number(t.dataset.i) || 0)); AB.part = 0;
      if (AB.appN) { const pg2 = abSegPage(ci); AB.i = ci; AB.on = true; abAppQueue(pg2); abPaint(); if (AB.rd) abReaderPage(pg2); return; }
      AB.i = ci; AB.on = true; abPaint(); abSay(); return;
    }
    if (act === "ab-rate") {
      e.preventDefault();
      const k = AB_RATES.indexOf(AB.rate);
      AB.rate = AB_RATES[(k + 1) % AB_RATES.length];
      t.textContent = AB.rate.toFixed(1) + "×";
      if (AB.appN) O.nativeCmd("setQueueRate", AB.rate);
      else if (AB.on) abSay();
      return;
    }
    if (act === "ab-stop") {
      e.preventDefault();
      if (AB.appN) { abAppStop(); return; }
      AB.on = false; AB.rd = false; AB.live = false; AB.native = false; abStopVoice(); bgmStop(); abEndSession(); AB.i = 0; AB.part = 0; abPaint(); if (/\/read/.test(location.hash)) { try { render(); } catch (err) { } } return;
    }
    if (act === "log-save") {
      e.preventDefault();
      const id = t.dataset.id;
      const note = (document.querySelector("[data-lib='lognote']") || {}).value || "";
      const rating = Number((document.querySelector("[data-lib='lograte']") || {}).value || 5);
      S.log.unshift({ id: id, at: day(), rating: rating, note: note.trim() });
      save(); go("#/v/library/log"); return;
    }
    if (act === "print") { e.preventDefault(); doPrint(); return; }
  });

  document.addEventListener("submit", function (e) {
    const f = e.target.closest("[data-lib='search-form']");
    if (!f) return;
    e.preventDefault();
    const input = f.querySelector("[data-lib='q']");
    const v = (input ? input.value : "").trim();
    go("#/v/library/search?q=" + encodeURIComponent(v));
  });

  /* 완독 화면 */
  const paintDone = function (id) {
    const b = O.byId(id); if (!b) return paintLibrary();
    return shell(`
      <div class="lb-done">
        <div class="lb-done-ch"><img class="lb-ch lg" src="assets/images/lib/boy-best.png" alt="최고! 하고 엄지를 든 삼둥이" width="120"></div>
        <h1>끝까지 읽었어요!</h1>
        <p><b>${esc(b.title)}</b>의 줄거리를 모두 읽었습니다.<br>한 줄 소감을 남겨 볼까요?</p>
        ${(() => {
          const wc = (window.OLWORLD && window.OLWORLD.countryOf) ? window.OLWORLD.countryOf(b.id) : null;
          if (!wc) return "";
          const qi = (window.OLWORLD.quizInfo) ? window.OLWORLD.quizInfo("kr", b.id) : { n: 5, need: 3 };
          const ok = (window.OLWORLD.isPassed) ? window.OLWORLD.isPassed("kr:" + b.id) : false;
          return `<div class="lb-wdone">
            <b>${wc.ic} ${esc(wc.n)} · 완독 퀴즈</b>
            <small>${ok ? "이미 통과했어요 — " + esc(wc.n) + "에 도장이 찍힌 나라예요." : "퀴즈 " + qi.n + "문항 중 " + qi.need + "개 이상 맞히면 " + esc(wc.n) + "에 도장이 찍혀요!"}</small>
            <a class="lb-btn primary quiz" href="#/v/world/quiz/kr/${b.id}">🎯 완독 퀴즈 풀기</a>
          </div>`; })()}
        <div class="lb-logform">
          <label>별점
            <select data-lib="lograte">${[5, 4, 3, 2, 1].map((n) => `<option value="${n}">${"★".repeat(n)}${"☆".repeat(5 - n)}</option>`).join("")}</select>
          </label>
          <textarea data-lib="lognote" rows="3" placeholder="가장 기억에 남는 장면과 깨달은 점을 적어 보세요."></textarea>
          <button class="lb-btn primary" data-lib="log-save" data-id="${b.id}">독서 기록에 남기기</button>
          <a class="lb-btn" href="#/v/book/${b.id}">책 정보로</a>
        </div>
      </div>
    `, { tab: "home", back: true, title: "완독" });
  };
  const _render = O.render;
  O.render = function (parts, q) {
    if (parts[1] === "book" && parts[3] === "done") return paintDone(parts[2]);
    return _render(parts, q);
  };

  /* 2026-12-27 — 서비스 워커가 새 버전으로 바뀔 때 화면을 새로고침해도 되는지 (도서관 오디오북·낭독 재생 중이면 미루기) */
  window.OLAbPlaying = function () {
    try {
      if (AB.on) return true;
      var a = document.getElementById("olAbAudio"); if (a && !a.paused && !a.ended) return true;
      var e = document.getElementById("ebNarr"); if (e && !e.paused && !e.ended) return true;
      var t = document.getElementById("eltAudio"); if (t && !t.paused) return true;
    } catch (err) { }
    return false;
  };

  /* 다시 그리기 */
  function render() {
    if (window.OLV11 && window.OLV11.rerender) { window.OLV11.rerender(); return; }
    if (window.OLRender) { window.OLRender(); return; }
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const [p, qs] = h.split("?");
    O.render(["v"].concat(p.split("/").filter(Boolean)), new URLSearchParams(qs || ""));
  }
  O.rerender = render;

  /* ---------------- 도서관 미니 플레이 바 (전역 · 2026-12-29) ----------------
     다른 방(홈·다른 탭·다른 책)으로 옮겨도 지금 듣는 도서관 오디오를 한 줄로 보여 주고
     이전 · 재생/일시정지 · 다음 · 닫기 를 누를 수 있습니다. (듣는 책 화면 안에서는 그 화면 버튼을 쓰므로 숨깁니다) */
  const LB_BAR = { src: null, built: false };
  const LB_BAR_CSS = "#olLibBar{position:fixed;left:8px;right:8px;bottom:10px;z-index:62;display:none;align-items:center;gap:6px;" +
    "padding:7px 8px;border-radius:16px;background:#fff;border:1px solid #E3E8F4;box-shadow:0 8px 24px rgba(23,32,58,.18);" +
    "color:#17203A;font-family:Pretendard Variable,Pretendard,system-ui,sans-serif}" +
    "#olLibBar.on{display:flex}" +
    "#olLibBar .olb-btn{flex:none;width:34px;height:34px;border-radius:11px;border:1px solid #E3E8F4;background:#F6F8FD;color:#17203A;font-size:14px;line-height:1;display:inline-flex;align-items:center;justify-content:center;padding:0;cursor:pointer}" +
    "#olLibBar .olb-play{background:#2B5CE6;border-color:#2B5CE6;color:#fff}" +
    "#olLibBar .olb-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;text-decoration:none;color:inherit}" +
    "#olLibBar .olb-tx b{font-size:12.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#olLibBar .olb-tx small{font-size:10.5px;color:#7A849E;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}";
  function lbBarBuild() {
    if (LB_BAR.built) return;
    LB_BAR.built = true;
    try {
      if (!document.getElementById("olLibBarCss")) {
        const st = document.createElement("style"); st.id = "olLibBarCss"; st.textContent = LB_BAR_CSS;
        document.head.appendChild(st);
      }
      const d = document.createElement("div");
      d.id = "olLibBar"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "도서관 오디오 재생");
      d.innerHTML = '<button type="button" class="olb-btn" data-olb="prev" aria-label="이전">⏮</button>' +
        '<button type="button" class="olb-btn olb-play" data-olb="toggle" aria-label="재생·일시정지">▶</button>' +
        '<button type="button" class="olb-btn" data-olb="next" aria-label="다음">⏭</button>' +
        '<a class="olb-tx" id="olbTx" href="#/v/library"><b id="olbTitle"></b><small id="olbSub"></small></a>' +
        '<button type="button" class="olb-btn" data-olb="close" aria-label="오디오 닫기">✕</button>';
      d.addEventListener("click", function (e) {
        const s = LB_BAR.src; if (!s) return;
        if (e.target.closest && e.target.closest(".olb-tx")) return;   /* 제목 쪽은 책 화면으로 가는 링크 */
        const b = e.target.closest && e.target.closest("[data-olb]"); if (!b) return;
        e.preventDefault();
        const act = b.getAttribute("data-olb");
        if (act === "prev" && s.onPrev) s.onPrev();
        else if (act === "toggle" && s.onToggle) s.onToggle();
        else if (act === "next" && s.onNext) s.onNext();
        else if (act === "close" && s.onClose) s.onClose();
      });
      document.body.appendChild(d);
    } catch (e) { }
  }
  function lbBarSync() {
    lbBarBuild();
    const d = document.getElementById("olLibBar"); if (!d) return;
    const s = LB_BAR.src;
    const show = !!(s && !(s.own && s.own()));
    if (show) {
      /* 하단 탭(.v11-tabs)을 가리지 않게 그 바로 위에 띄웁니다 */
      try {
        const tb = document.querySelector(".v11-tabs");
        const h = tb ? Math.round(tb.getBoundingClientRect().height) : 0;
        d.style.bottom = (h + 8) + "px";
      } catch (e) { }
      const t = document.getElementById("olbTitle"); if (t) t.textContent = s.title || "오디오북";
      const u = document.getElementById("olbSub"); if (u) u.textContent = s.sub || "";
      const pl = d.querySelector('[data-olb="toggle"]');
      if (pl) { pl.textContent = s.playing ? "❚❚" : "▶"; pl.setAttribute("aria-label", s.playing ? "일시정지" : "이어 듣기"); }
      const lk = document.getElementById("olbTx"); if (lk) lk.setAttribute("href", s.href || "#/v/library");
    }
    d.classList.toggle("on", show);
  }
  window.OLLibBar = {
    set: function (s) { if (!s) return; LB_BAR.src = s; lbBarSync(); },
    clear: function (key) { if (LB_BAR.src && (!key || LB_BAR.src.key === key)) { LB_BAR.src = null; lbBarSync(); } },
    sync: function () { lbBarSync(); }
  };
  window.addEventListener("hashchange", lbBarSync);

  /* 2026-12-25 · 대표님 확정 오디오 영구 지침 [#89969] ① —
     다른 메뉴·다른 화면을 열기만 해서는 오디오북을 멈추지 않습니다. (멈춤은 사용자가 ❚❚ / ■ 를 누를 때만) */
  window.addEventListener("hashchange", function () {
    if (location.hash.indexOf("/audio") < 0 && !AB.on) bgmStop();
    lbBarSync();
  });
  /* 오디오북 파일(mp3)로 듣는 책(media.js)에도 같은 배경음악을 깔아 줍니다. */
  document.addEventListener("play", function (e) {
    const t = e.target; if (!t || !t.classList || !t.classList.contains("ab-file")) return;
    /* 이 MP3 에 이미 자작곡 배경음악이 섞여 있으면(book.audioHasBgm) 같은 곡을 겹쳐 틀지 않습니다. */
    if (t.getAttribute("data-has-bgm") === "1") { bgmStop(); return; }
    bgmStart();
  }, true);
  document.addEventListener("pause", function (e) {
    const t = e.target; if (t && t.classList && t.classList.contains("ab-file")) bgmStop();
  }, true);
  document.addEventListener("ended", function (e) {
    const t = e.target; if (t && t.classList && t.classList.contains("ab-file")) bgmStop();
  }, true);
})();
/* 오디오북 파일(mp3)이 있는 책은 그 파일을 재생합니다.
   2026-12-24 — 화면을 다시 그려도 사라지지 않도록 <audio> 는 body 에 하나만 두고 계속 재사용합니다.
   · 북을 다 들으면 ended에서 곧바로 끝냄(다음 화면 없음) · Media Session(잠금화면·알림·블루투스)
   · 일시적인 네트워크 오류는 3회 자동 재시도 · 화면 꺼짐/다른 앱 전환에는 멈추지 않습니다. */
(function () {
  var AB_EL = null, abRetryN = 0, abRetryTimer = null;
  /* 2026-12-27 — 읽기(삽화) 화면에서 시작한 MP3 오디오북 ('🎧 오디오북 듣기' 1탭 → 바로 재생) */
  var fileOn = false;
  function readerBook() {
    var m = location.hash.match(/book\/([^/]+)\/read/);
    return m && window.OLLIB ? window.OLLIB.byId(decodeURIComponent(m[1])) : null;
  }
  function curReaderPage() {
    var v = Number((new URLSearchParams(location.hash.split("?")[1] || "")).get("i") || 0);
    return isNaN(v) ? 0 : v;
  }
  function audioBook() {
    var m = location.hash.match(/book\/([^/]+)\/audio/);
    return m && window.OLLIB ? window.OLLIB.byId(decodeURIComponent(m[1])) : null;
  }
  function sync(a) {
    var btn = document.querySelector('[data-lib="ab-play"]');
    if (btn) btn.textContent = a && !a.paused ? "⏸" : "▶";
    var now = document.querySelector('[data-ab="now"]');
    if (now) now.textContent = a && !a.paused ? "오디오북을 듣고 있어요" : "재생 버튼을 눌러 오디오북을 들어 보세요";
    /* 2026-12-29 — 읽기 화면 🎧 버튼도 재생/일시정지 상태를 따라갑니다 */
    var hb = document.querySelector('.lb-reader [data-lib="ab-here"]');
    var rb = readerBook();
    if (hb && rb && rb.audio && a && a.getAttribute("data-book") === rb.id && a.getAttribute("data-stopped") !== "1") {
      var on = !a.paused && !a.ended;
      hb.textContent = on ? "❚❚ 일시정지" : "▶ 이어 듣기";
      hb.classList.toggle("on", on);
      hb.setAttribute("aria-label", on ? "오디오북 일시정지" : "오디오북 이어 듣기");
    }
  }
  function fmt(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); } function segTexts(b) { var x = [b.title + ". " + (b.author || "") + ". " + (b.era || "") + "의 이야기입니다. 지금부터 줄거리를 들려 드릴게요."]; (b.plot || []).forEach(function (e) { x.push((e.h || "") + ". " + (e.p || "")); }); if (b.theme) x.push("이 이야기가 남기는 교훈입니다. " + (b.theme.sum || "") + " " + ((b.theme.points || []).join(" "))); x.push(b.title + ", 여기까지 들었습니다. 오늘도 좋은 책 한 권과 함께하세요."); return x; } function chapters(b) { if (b && b.audio && b.audioChapters && b.audioChapters.length) { var ac = b.audioChapters, tot = Number(b.audioDur) || (ac[ac.length - 1].e || ac[ac.length - 1].s + 1) || 1; return ac.map(function (c, i) { var e = c.e != null ? c.e : (ac[i + 1] ? ac[i + 1].s : tot); return { start: c.s / tot, end: e / tot }; }); } var w = segTexts(b).map(function (t) { return Math.max(1, String(t).replace(/\s/g, "").length); }); var total = w.reduce(function (a, c) { return a + c; }, 0) || 1; var acc = 0; return w.map(function (n) { var start = acc / total; acc += n; return { start: start, end: acc / total }; }); } function chapterAt(b, a) { var cs = chapters(b); if (!a || !a.duration || !isFinite(a.duration)) return 0; var r = a.currentTime / a.duration; for (var i = 0; i < cs.length; i++) if (r < cs[i].end) return i; return cs.length - 1; } function paintChapters(b, a) { if (!b || !a || !a.duration || !isFinite(a.duration)) return; var cs = chapters(b); var cur = chapterAt(b, a); document.querySelectorAll("[data-ab-ch]").forEach(function (li, i) { li.classList.toggle("on", i === cur); var small = li.querySelector("small"); if (small && cs[i]) small.textContent = fmt((cs[i].end - cs[i].start) * a.duration); }); var badge = document.querySelector(".ab-badges span"); if (badge) badge.textContent = "🎧 " + fmt(a.duration); var sub = document.querySelector('[data-ab="sub"]'); if (sub) sub.textContent = (cur + 1) + " / " + cs.length + "장 · " + fmt(a.currentTime) + " / " + fmt(a.duration); var title = document.querySelector('[data-ab="title"]'); var curBtn = document.querySelector('[data-lib="ab-ch"][data-i="' + cur + '"] b'); if (title && curBtn) title.textContent = curBtn.textContent; var bar = document.querySelector('[data-ab="bar"]'); if (bar) bar.style.width = Math.min(100, a.currentTime / a.duration * 100) + "%"; } function play(a) { var p = a.play(); if (p && p.catch) p.catch(function (err) { /* 2026-12-27 — 일시정지·src 교체로 생기는 정상적인 AbortError 는 다시 틀지 않습니다 */ if (err && err.name === "AbortError") return; a.load(); var q = a.play(); if (q && q.catch) q.catch(function () { sync(a); }); }); } function seekChapter(b, a, i) { var cs = chapters(b); i = Math.max(0, Math.min(cs.length - 1, i)); var go = function () { if (a.duration && isFinite(a.duration)) a.currentTime = Math.max(0, Math.min(a.duration - 0.2, cs[i].start * a.duration + 0.01)); play(a); paintChapters(b, a); }; if (a.readyState >= 1) go(); else { a.addEventListener("loadedmetadata", go, { once: true }); a.load(); } } 
  /* 2027-01-01 #104121 — 완전 종료(teardown): pause → currentTime 0 → src 제거 → load → MediaSession none·metadata null·핸들러 해제 */
  function abFileStopAll() {
    var x = abEl();
    if (x) {
      try { x.pause(); } catch (e) { }
      try { x.currentTime = 0; } catch (e) { }
      try { x.removeAttribute("src"); x.load(); } catch (e) { }
      try { x.setAttribute("data-stopped", "1"); } catch (e) { }
    }
    abEndSession();
  }
  /* 정지로 src 가 비워진 뒤 다시 재생할 때 그 책의 음원 주소를 다시 붙입니다 */
  function abFileSrc(b, a) {
    if (!a || !b || !b.audio) return;
    if (a.getAttribute("src")) return;
    a.setAttribute("data-book", b.id);
    if (b.audioHasBgm) a.setAttribute("data-has-bgm", "1"); else a.removeAttribute("data-has-bgm");
    a.src = encodeURI(b.audio);
    try { a.load(); } catch (e) { }
    abRetryN = 0;
  }
  function abFileBookOf(a) {
    var b = audioBook() || readerBook();
    if (b && b.audio) return b;
    var bid = a && a.getAttribute("data-book");
    return (bid && window.OLLIB && window.OLLIB.byId) ? window.OLLIB.byId(bid) : null;
  }
  /* 싱글턴 <audio> — body 에 하나만 만들고 화면이 바뀌어도 지우지 않습니다 (백그라운드·화면 꺼짐 이어듣기) */
  function abEl() {
    if (AB_EL) return AB_EL;
    var a = document.createElement("audio");
    a.id = "olAbAudio";
    a.className = "ab-file";
    a.controls = true;
    a.preload = "none"; a.setAttribute("playsinline", "");
    a.style.cssText = "width:100%;flex:1 1 100%;margin-top:14px";
    a.addEventListener("play", function () { a.removeAttribute("data-stopped"); sync(a); abSession("playing"); });
    a.addEventListener("pause", function () { sync(a); if (!a.ended && a.currentTime > 0) abSession("paused"); });
    a.addEventListener("ended", function () {
      sync(a); var bb = audioBook(); if (bb) paintChapters(bb, a);
      /* 2026-12-25 · [#89969] ④ — 한 권을 다 들으면 다음 권(MP3 오디오북이 있는 책)으로 자동으로 이어서 듣습니다 */
      var cur = bb || (window.OLLIB && window.OLLIB.byId ? window.OLLIB.byId(a.getAttribute("data-book")) : null);
      var nb = cur && window.OLLIB && window.OLLIB.nextLibBook ? window.OLLIB.nextLibBook(cur.id, "mp3") : null;
      if (nb && nb.audio) {
        var rb2 = readerBook();
        var onReader2 = !!(rb2 && cur && rb2.id === cur.id);
        var onAudio2 = location.hash.indexOf("/audio") >= 0;
        a.setAttribute("data-book", nb.id);
        if (nb.audioHasBgm) a.setAttribute("data-has-bgm", "1"); else a.removeAttribute("data-has-bgm");
        a.src = encodeURI(nb.audio);
        try { a.load(); } catch (e) { }
        /* 이 책을 보고 있을 때만 다음 책 읽기 화면으로 넘깁니다. 다른 화면이면 화면은 그대로 두고 소리만 이어집니다 */
        if (onAudio2) location.hash = "#/v/book/" + nb.id + "/audio";
        else if (onReader2) { fileOn = true; location.hash = "#/v/book/" + nb.id + "/read?go=1"; }
        try { var p2 = a.play(); if (p2 && p2.catch) p2.catch(function () { }); } catch (e) { }
        abSession("playing", nb);
        if (window.OLV11 && OLV11.toast) OLV11.toast("다음 책 『" + nb.title + "』으로 이어서 들려 드려요 🎧");
        return;
      }
      abEndSession();
    });
    a.addEventListener("loadedmetadata", function () { var bb = audioBook(); if (bb) paintChapters(bb, a); });
    a.addEventListener("timeupdate", function () {
      var bb = audioBook(); if (bb) paintChapters(bb, a);
      if (window.OLAudioBg && a.duration && isFinite(a.duration)) window.OLAudioBg.position(a.duration, a.currentTime, a.playbackRate || 1);
      /* 2026-12-27 — 읽기(삽화) 화면에서 듣는 중이면 낭독 장에 맞추어 삽화 쪽을 넘깁니다 */
      var rb = readerBook();
      if (rb && rb.audio && rb.id === a.getAttribute("data-book") && !a.paused && a.getAttribute("data-stopped") !== "1") {
        var pg = chapterToPage(rb, chapterAt(rb, a));
        if (pg !== curReaderPage()) {
          try { history.replaceState(history.state || null, "", "#/v/book/" + rb.id + "/read?i=" + pg); } catch (e) { }
          if (window.OLV11 && window.OLV11.rerender) window.OLV11.rerender();
        }
      }
    });
    a.addEventListener("error", function () {
      var bb = audioBook(); if (!bb || !bb.audio) return;
      if (abRetryN < 3) {
        abRetryN++;
        var delay = [600, 1800, 4200][abRetryN - 1] || 4200;
        clearTimeout(abRetryTimer);
        abRetryTimer = setTimeout(function () {
          var cur = audioBook(); if (!cur || !cur.audio) return;
          try { a.load(); var p = a.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { }
        }, delay);
        return;
      }
      abRetryN = 0;
      var now = document.querySelector('[data-ab="now"]');
      if (now) now.textContent = "오디오 파일을 불러오지 못했어요. 다시 눌러 주세요.";
      sync(a);
      abEndSession();
    });
    document.body.appendChild(a);
    AB_EL = a;
    return a;
  }
  function abSession(st, bk) {
    if (!window.OLAudioBg) return;
    var a = AB_EL, b = bk || audioBook() || readerBook(); if (!b) return;
    var ci = a ? chapterAt(b, a) : 0;
    var curBtn = document.querySelector('[data-lib="ab-ch"][data-i="' + ci + '"] b');
    var cur = curBtn ? curBtn.textContent : "";
    var title = b.title + (cur ? " · " + cur : "") + " · 삼둥오디오북";
    /* 2026-12-27 #93616 — 알림창 미디어 카드용 책 표지(artwork) */
    var art = [];
    try {
      var set = (window.OLLIB && window.OLLIB.COVERED) || {};
      var src = set[b.id] ? ("assets/images/lib/cover/" + b.id + ".jpg") : (b.img || ("assets/images/lib/cover/" + b.id + ".jpg"));
      art = [{ src: new URL(src, location.href).href }];
    } catch (e) { }
    window.OLAudioBg.session({
      title: title, subtitle: b.title, artist: "삼둥올백 도서관", album: "삼둥올백 도서관 · 오디오북",
      artwork: art,
      state: st,
      duration: (a && a.duration && isFinite(a.duration)) ? a.duration : undefined,
      position: a ? a.currentTime : 0, rate: a ? (a.playbackRate || 1) : 1,
      handlers: {
        play: function () { var x = abEl(); if (x) { abFileSrc(abFileBookOf(x), x); x.removeAttribute("data-stopped"); if (x.paused) play(x); } },
        pause: function () { var x = abEl(); if (x && !x.paused) x.pause(); },
        stop: function () { abFileStopAll(); },
        previoustrack: function () { var x = abEl(), bb = audioBook(); if (bb && x) seekChapter(bb, x, chapterAt(bb, x) - 1); },
        nexttrack: function () { var x = abEl(), bb = audioBook(); if (bb && x) seekChapter(bb, x, chapterAt(bb, x) + 1); },
        seekto: function (e) { try { if (e && typeof e.seekTime === "number" && a) a.currentTime = e.seekTime; } catch (x) { } },
        seekbackward: function (e) { try { if (a) a.currentTime = Math.max(0, a.currentTime - ((e && e.seekOffset) || 10)); } catch (x) { } },
        seekforward: function (e) { try { if (a) a.currentTime = Math.min((a.duration || 1e9) - 0.2, a.currentTime + ((e && e.seekOffset) || 10)); } catch (x) { } }
      }
    });
    /* 2026-12-29 — 다른 방(화면)에 있어도 보이는 도서관 미니 플레이 바 (MP3 오디오북) */
    if (window.OLLibBar && (st === "playing" || st === "paused")) {
      window.OLLibBar.set({
        key: "mp3", title: b.title, sub: "삼둥 오디오북" + (cur ? " · " + cur : ""),
        playing: st === "playing",
        href: "#/v/book/" + encodeURIComponent(b.id) + "/read",
        own: function () { var m = (location.hash || "").match(/#\/v\/book\/([^/?]+)\/(read|audio)/); return !!(m && decodeURIComponent(m[1]) === b.id); },
        onPrev: function () { var x = abEl(), c = audioBook() || readerBook(); if (c && x) seekChapter(c, x, chapterAt(c, x) - 1); },
        onToggle: function () { var x = abEl(); if (!x) return; if (x.paused) { abFileSrc(abFileBookOf(x), x); x.removeAttribute("data-stopped"); play(x); } else x.pause(); },
        onNext: function () { var x = abEl(), c = audioBook() || readerBook(); if (c && x) seekChapter(c, x, chapterAt(c, x) + 1); },
        onClose: function () { abFileStopAll(); }
      });
    }
  }
  function abEndSession() { if (window.OLAudioBg) window.OLAudioBg.end(); if (window.OLLibBar) window.OLLibBar.clear("mp3"); }

  /* 2026-12-27 — 줄거리 쪽(plot i) ↔ MP3 장(chapters(b) index) 맞추기:
     · audioChapters 가 있으면 제목이 같은 장을 찾고(없으면 '여는 말' 다음 장부터 1:1)
     · 없으면 글자 수 비율로 나눈 chapters(b) 에서 '여는 말' 다음부터 1:1 */
  function pageToChapter(b, pi) {
    var ac = (b.audioChapters && b.audioChapters.length) ? b.audioChapters : null;
    if (ac) {
      var h = b.plot && b.plot[pi] ? b.plot[pi].h : "";
      /* 2026-12-31 — 0번 장부터 제목으로 찾는다(오디오가 '여는 말' 없이 1쪽부터 시작하는 책: 빨간 리본 종이비행기).
         '여는 말'로 시작하는 책(유관순)은 plot 제목과 0번 장이 다르므로 그대로 다음 장에서 찾아진다. */
      for (var k = 0; k < ac.length; k++) if (ac[k].t === h) return k;
      return Math.min(ac.length - 1, pi + 1);
    }
    var cs = chapters(b);
    return Math.max(0, Math.min(cs.length - 1, pi + 1));
  }
  function chapterToPage(b, ci) {
    var n = (b.plot || []).length || 1;
    var ac = (b.audioChapters && b.audioChapters.length) ? b.audioChapters : null;
    if (ac) {
      var h = ac[ci] ? ac[ci].t : "";
      for (var k = 0; k < n; k++) if (b.plot[k].h === h) return k;
    }
    return Math.max(0, Math.min(n - 1, ci - 1));
  }
  window.OLLIB.abFileOn = function () { return fileOn; };
  /* 2026-12-29 — 읽기 화면 🎧 버튼·복귀용: 지금 MP3 오디오북 상태(책 id · 재생 중 · 지금 장이 가리키는 쪽) */
  window.OLLIB.abFileState = function () {
    var a = AB_EL; if (!a) return null;
    var bid = a.getAttribute("data-book"); if (!bid) return null;
    if (a.getAttribute("data-stopped") === "1" || !a.getAttribute("src")) return null;
    if (a.ended) return null;
    var b = (window.OLLIB && window.OLLIB.byId) ? window.OLLIB.byId(bid) : null;
    if (!b || !b.audio) return null;
    var pg = (a.duration && isFinite(a.duration)) ? chapterToPage(b, chapterAt(b, a)) : -1;
    return { id: bid, playing: !a.paused && !a.ended, page: pg };
  };
  /* 읽기 화면 🎧: 같은 책·같은 장이면 일시정지/재개 토글, 아니면 그 장부터 재생 */
  window.OLLIB.abFileHere = function (pi) {
    var b = readerBook();
    if (!b || !b.audio) return;
    var a = abEl();
    var st = window.OLLIB.abFileState();
    var same = a.getAttribute("data-book") === b.id;
    if (same && st && st.id === b.id && st.page === pi) {
      fileOn = true;
      a.removeAttribute("data-stopped");
      abFileSrc(b, a);
      if (a.paused) play(a); else a.pause();
      return;
    }
    fileOn = true;
    a.removeAttribute("data-stopped");
    if (!same) {
      try { a.pause(); } catch (e) { }
      a.setAttribute("data-book", b.id);
      if (b.audioHasBgm) a.setAttribute("data-has-bgm", "1"); else a.removeAttribute("data-has-bgm");
      a.src = encodeURI(b.audio);
      try { a.load(); } catch (e) { }
      abRetryN = 0;
    }
    abFileSrc(b, a);   /* 2027-01-01 #104121 — ■ 정지·✕ 닫기로 비워진 src 를 다시 붙여 재생 */
    seekChapter(b, a, pageToChapter(b, pi || 0));
  };
  /* 읽기 화면 ◀ 이전 / 다음 ▶: 듣는 중이면 그 쪽(장)부터 이어서 재생하도록 위치를 옮깁니다 (멈춘 상태면 위치만) */
  window.OLLIB.abFileGoto = function (pi) {
    var a = AB_EL; if (!a) return;
    var b = readerBook(); if (!b || !b.audio) return;
    if (a.getAttribute("data-book") !== b.id) return;
    if (a.getAttribute("data-stopped") === "1" || !a.getAttribute("src")) return;
    var ci = pageToChapter(b, pi || 0);
    var cs = chapters(b);
    var wasPaused = a.paused;
    var go = function () {
      try { if (a.duration && isFinite(a.duration)) a.currentTime = Math.max(0, Math.min(a.duration - 0.2, (cs[ci] ? cs[ci].start : 0) * a.duration + 0.01)); } catch (e) { }
      if (!wasPaused) play(a);
    };
    if (a.readyState >= 1) go(); else a.addEventListener("loadedmetadata", go, { once: true });
  };
  /* 2026-12-27 — 바깥 '🎧 오디오북 듣기' 1탭 → 읽기(삽화) 화면에서 그 자리로 MP3 오디오북을 바로 재생 */
  window.OLLIB.abFileStart = function (pi) {
    var b = readerBook();
    if (!b || !b.audio) return;
    var a = abEl();
    var same = a.getAttribute("data-book") === b.id;
    if (!same) {
      try { a.pause(); } catch (e) { }
      a.setAttribute("data-book", b.id);
      if (b.audioHasBgm) a.setAttribute("data-has-bgm", "1"); else a.removeAttribute("data-has-bgm");
      a.src = encodeURI(b.audio);
      try { a.load(); } catch (e) { }
      abRetryN = 0;
    }
    fileOn = true;
    a.removeAttribute("data-stopped");
    abFileSrc(b, a);   /* 2027-01-01 #104121 — 정지로 비워진 src 복구 */
    var cs = chapters(b);
    var ci = pageToChapter(b, pi || 0);
    var frac = cs[ci] ? cs[ci].start : 0;
    var seekPlay = function () {
      try {
        if (same && !a.paused) return;   /* 이미 이 책을 듣고 있으면 처음으로 되돌리지 않습니다 */
        if (a.duration && isFinite(a.duration) && frac > 0) a.currentTime = Math.max(0, Math.min(a.duration - 0.2, frac * a.duration + 0.01));
      } catch (e) { }
      play(a);
    };
    if (a.readyState >= 1) seekPlay();
    else a.addEventListener("loadedmetadata", seekPlay, { once: true });
  };

  function inject() {
    var b = audioBook();
    if (!b || !b.audio) return;
    var player = document.querySelector(".ab-player");
    if (!player) return;
    var a = abEl();
    if (player.querySelector(".ab-file") === a) return;
    /* 다른 책의 파일이면 새로 불러오고, 같은 책이면 듣던 자리를 그대로 이어 갑니다 */
    if (a.getAttribute("data-book") !== b.id) {
      try { a.pause(); } catch (e) { }
      a.setAttribute("data-book", b.id);
      if (b.audioHasBgm) a.setAttribute("data-has-bgm", "1"); else a.removeAttribute("data-has-bgm");
      a.src = encodeURI(b.audio);
      try { a.load(); } catch (e) { }
      abRetryN = 0;
    }
    player.style.flexWrap = "wrap";
    player.appendChild(a);
    var note = document.querySelector(".ab .lb-note");
    if (note) note.textContent = "🎧 오디오북 파일(mp3)로 재생합니다. 큰 재생 버튼이나 아래 재생 막대를 눌러 들어 보세요.";
    sync(a);
  }
  document.addEventListener("click", function (e) {
    var b = audioBook() || readerBook();
    if (!b || !b.audio || !e.target.closest) return;
    var btn = e.target.closest("[data-lib]");
    if (!btn) return;
    var raw = btn.getAttribute("data-lib") || "";
    if (raw.indexOf("ab-") !== 0) return;   /* 2026-12-29 — 읽기 화면의 'prev/pnext'(쪽 넘김)는 여기서 가로채지 않습니다 */
    var act = raw.slice(3);
    if (["play", "stop", "ch", "prev", "next", "rate"].indexOf(act) < 0) return;
    e.preventDefault();
    e.stopPropagation();
    inject();
    var a = document.querySelector(".ab-file") || AB_EL;
    if (!a) return;
    if (act === "play") { if (a.paused) { abFileSrc(b, a); a.removeAttribute("data-stopped"); play(a); } else a.pause(); }
    else if (act === "stop") { abFileStopAll(); paintChapters(b, a); fileOn = false; if (readerBook() && window.OLV11 && window.OLV11.rerender) window.OLV11.rerender(); }
    else if (act === "prev") { seekChapter(b, a, chapterAt(b, a) - 1); }
    else if (act === "next") { seekChapter(b, a, chapterAt(b, a) + 1); }
    else if (act === "rate") { a.playbackRate = a.playbackRate >= 1.5 ? 0.8 : Math.round((a.playbackRate + 0.25) * 100) / 100; btn.textContent = a.playbackRate + "x"; }
    else if (act === "ch") { seekChapter(b, a, Number(btn.dataset.i) || 0); }
    sync(a);
  }, true);
  window.addEventListener("hashchange", function () {
    var a = AB_EL;
    /* 2026-12-25 · [#89969] ① — 다른 메뉴·화면을 열기만 해서는 MP3 오디오북을 멈추지 않습니다 (요소만 body 로 옴겨 계속 재생) */
    if (a && a.parentNode !== document.body && !a.isConnected) document.body.appendChild(a);   /* 화면을 떠나도 요소는 body 에 남겨 재사용 (읽기 화면 포함) */
    inject();
    /* 2026-12-26 — 바깥 책 정보의 '🎧 오디오북 듣기'(?go=1) 한 번의 탭으로 바로 재생 */
    if (/[?&]go=1/.test(location.hash) && location.hash.indexOf("/audio") >= 0) {
      var bk = audioBook();
      if (bk && bk.audio) { var x = document.querySelector(".ab-file") || AB_EL; if (x && x.paused) { abFileSrc(bk, x); x.removeAttribute("data-stopped"); play(x); } }
    }
    setTimeout(inject, 50);
    setTimeout(inject, 300);
  });
  new MutationObserver(function () {
    /* 2026-12-26 — 화면을 다시 그릴 때 #app 안의 재생기가 잠깐 문서 밖으로 떨어져 나가도
       곧바로 body 로 옮겨 두어 다른 방을 열어도 소리가 끊기지 않게 합니다. */
    if (AB_EL && AB_EL.parentNode !== document.body && !AB_EL.isConnected) { try { document.body.appendChild(AB_EL); } catch (e) { } }
    inject();
  }).observe(document.body, { childList: true, subtree: true });
})();
