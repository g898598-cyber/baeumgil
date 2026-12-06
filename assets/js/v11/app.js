/* ==========================================================
   삼둥올백 v11 — 새 앱 화면
   홈 · 학년/학기/단원 · 교재/개념정리/문제 · 학습게임 · 뉴스 · 도서관 · 로그인
   ========================================================== */
(function () {
  "use strict";
  const C = window.OLV11C, CH = window.OLV11CHAR, NEWS = window.OLV11NEWS, BOOKS = window.OLV11BOOKS;
  const esc = C.esc;
  const app = () => document.getElementById("app");
  const KEY = ["olbaek", "v11"].join(".");
  const $ = (sel) => document.querySelector(sel);

  /* ---------------- 상태 ---------------- */
  /* 안드로이드 WebView(앱)에서는 상태바가 화면을 덮으므로 상단 여백을 따로 확보합니다. */
  try {
    const ua = navigator.userAgent || "";
    const cap = !!window.Capacitor || /Capacitor/i.test(ua) || /; wv\)/.test(ua) || /Version\/4\.0/.test(ua);
    if (cap) document.body.classList.add("v11-inapp");
  } catch (e) { }

  const DEF = { role: "guest", name: "", grade: "e6", sem: 1, kids: [], active: 0, seen: {}, game: {}, recent: [] };
  const CHAR_IDS = ["him", "baram", "samdung"];
  const FIRSTS = ["첫째", "둘째", "셋째", "넷째", "다섯째"];
  /* 기기에 남아 있는 가족 실명은 일반 호칭으로 바꿉니다. (유니코드 값으로 검사해 이름 글자를 코드에 두지 않습니다) */
  const KID_NAME = /^(\uAE40)?(\uBBFC)?(\uC124|\uC728|\uACB0|\uC874)$/;
  function safeKidName(name, i) {
    const n = String(name || "").trim();
    if (KID_NAME.test(n)) return FIRSTS[i] || "우리 아이";
    return name;
  }
  let S = load();
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEF));
      const out = Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(raw));
      if (out.game && out.game.char && CHAR_IDS.indexOf(out.game.char) < 0) out.game.char = "baram";
      if (Array.isArray(out.kids)) out.kids = out.kids.map((k, i) => Object.assign({}, k, { name: safeKidName(k.name, i) }));
      if (JSON.stringify(out) !== JSON.stringify(Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(raw)))) {
        try { localStorage.setItem(KEY, JSON.stringify(out)); } catch (e) { }
      }
      return out;
    } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

  /* ---------------- 오늘의 학습 · XP · 연속 학습 ---------------- */
  function dayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
  }
  function todayInfo() {
    const t = dayKey();
    if (!S.today || S.today.d !== t) S.today = { d: t, units: [] };
    if (!Array.isArray(S.today.units)) S.today.units = [];
    return { units: S.today.units.length, list: S.today.units, target: 3 };
  }
  function streakCount() {
    if (!S.streak || !S.streak.last) return 0;
    const t = dayKey();
    const y = dayKey(new Date(Date.now() - 86400000));
    if (S.streak.last === t || S.streak.last === y) return S.streak.count || 0;
    return 0;
  }
  function reward(points, unitId) {
    S.xp = (S.xp || 0) + Math.max(0, Math.round(points || 0));
    const t = dayKey();
    const y = dayKey(new Date(Date.now() - 86400000));
    S.streak = S.streak || { last: "", count: 0 };
    if (S.streak.last !== t) {
      S.streak.count = S.streak.last === y ? (S.streak.count || 0) + 1 : 1;
      S.streak.last = t;
    }
    const info = todayInfo();
    if (unitId && info.list.indexOf(unitId) < 0) info.list.push(unitId);
    save();
  }
  function me() {
    if (S.role === "parent" && S.kids.length) return S.kids[S.active] || S.kids[0];
    return { name: S.name || "", grade: S.grade, sem: S.sem };
  }
  function who() {
    if (S.role === "parent" && S.kids.length) return (S.kids[S.active] || S.kids[0]).name || "우리 아이";
    return S.name || "친구";
  }
  function gname(gid) { const g = C.grade(gid); return g ? g.n : "초6"; }
  function label(gid) { const g = C.grade(gid); return g ? g.full : ""; }

  /* ---------------- 라우팅 ---------------- */
  let timer = null;
  function go(hash) { if (location.hash === hash) { render(); } else location.hash = hash; }
  function back() { history.length > 1 ? history.back() : go("#/v/home"); }

  function parse() {
    const h = location.hash.replace(/^#\/?/, "");
    const [path, qs] = h.split("?");
    const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
    const q = new URLSearchParams(qs || "");
    return { parts, q };
  }

  window.OLV11 = {
    shell: shell,
    rerender: function () { render(); },
    addReward: function (points, id) { reward(points || 0, null); try { if (window.OLV11.toast) window.OLV11.toast("+" + Math.round(points || 0) + " XP"); } catch (e) { } },
    back: olback,
    toast: toast,
    render(name, parts, q) {
      const p = (parts || []).map(String);
      if (name === "v") return paintV(["v"].concat(p[0] === "v" ? p.slice(1) : p), q);
      if (name === "home" || !name) return paintHome();
      if (name === "course") return paintGrade(p[1] || me().grade, Number(p[2] || 0), null);
      if (name === "unit") return paintGrade(p[1] || me().grade, 0, null);
      if (name === "quiz" || name === "bank") return paintGame();
      if (name === "books" || name === "library") return paintLibrary();
      if (name === "studyroom") return paintMe();
      return false;
    }
  };

  function paintV(p, q) {
    const a = p[1] || "home";
    if (a === "home") return paintHome();
    if (a === "grade") return paintGrade(p[2] || me().grade, Number(p[3] || 0), p[4] ? Number(p[4]) : null, Number(p[5] || 0));
    if (a === "unit") return paintUnit(p[2], p[3] || "text", q);
    if (a === "game") return paintGame();
    if (a === "news") return paintNews();
    if (a === "library" || a === "book") {
      if (window.OLLIB && window.OLLIB.render && window.OLLIB.render(p, q)) return true;
    }
    if (a === "library") return paintLibrary();
    if (a === "book") return paintReader(p[2], Number(p[3] || 0));
    if (a === "me") return paintMe(p[2] || "");
    if (a === "math") { if (window.OLMATH && window.OLMATH.render(p, q)) return true; }
    if (a === "eng") { if (window.OLENG && window.OLENG.render(p, q)) return true; }
    if (a === "kor" || a === "soc" || a === "sci") { if (window.OLKS && window.OLKS.render(p, q)) return true; }
    if (a === "search") return paintSearch(q.get("q") || "");
    return paintHome();
  }

  /* ---------------- 공통 뼈대 ---------------- */
  function nav(active) {
    const items = [
      ["home", "홈", "⌂", "#/v/home"],
      ["grade", "공부", "▤", "#/v/grade/" + me().grade],
      ["game", "게임", "🎮", "#/v/game"],
      ["library", "도서관", "📚", "#/v/library"],
      ["me", "내 정보", "☺", "#/v/me"]
    ];
    return `<nav class="v11-tabs" aria-label="주요 메뉴">${items.map(([k, n, ic, href]) =>
      `<a href="${href}" ${active === k ? 'aria-current="true"' : ""}><b>${ic}</b><span>${n}</span></a>`).join("")}</nav>`;
  }
  /* ---------- 배경음악 버튼 (뮤직티 정식 발매 5곡) ----------
     상단 헤더: [♪ 곡명 ⏭] · 홈 상단: 작은 음표 버튼(길게 누르면 다음 곡) */
  const BGM_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="16" r="2.2"/></svg>';
  function bgmMini(cls) {
    const m = window.OLMedia;
    const on = !!(m && m.bgm.on);
    const nm = m ? (m.TRACKS[m.bgm.i].s || m.TRACKS[m.bgm.i].t) : "음악";
    return `<button class="v11-bgm ${cls || ""}${on ? " is-on" : ""}" data-act="bgm-toggle" data-bgm-hold="1" type="button" aria-pressed="${on}" aria-label="배경음악 켜기·끄기" title="뮤직티 · ${esc(nm)}">
      <span class="v11-bgm__ico">${BGM_ICO}</span>
      <span class="v11-bgm__nm" data-bgm-name>${esc(nm)}</span>
      <span class="v11-bgm__eq" aria-hidden="true"><i></i><i></i><i></i></span>
    </button>`;
  }
  function bgmNextBtn() {
    return `<button class="v11-bgm v11-bgm--next" data-act="bgm-next" type="button" aria-label="다음 곡" title="다음 곡">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.4 14.6 12 6 18.6z" fill="currentColor" stroke="none"/><rect x="15.8" y="5.4" width="2.2" height="13.2" rx="1.1" fill="currentColor" stroke="none"/></svg>
    </button>`;
  }

  function top(opts) {
    const o = opts || {};
    if (o.bare) return "";
    return `<header class="v11-top">
      ${o.back ? `<button class="v11-back" data-v="back" aria-label="뒤로">‹</button>` : `<a class="v11-logo" href="#/v/home"><i>백</i>삼둥올백</a>`}
      ${o.back ? `<div class="v11-logo v11-top__title">${esc(o.title || "")}</div>` : ""}
      <span class="sp"></span>
      ${bgmMini()}
      ${bgmNextBtn()}
      <a class="v11-chip-btn" href="#/v/me">${S.role === "guest" ? "로그인" : `<b>${esc(who())}</b> · ${gname(me().grade)}`}</a>
      <button class="v11-chip-btn" data-v="tutor">봇교사</button>
    </header>`;
  }
  function shell(html, opts) {
    const o = opts || {};
    const root = document.createElement("div");
    root.className = "v11";
    root.innerHTML = top(o) + `<main class="v11-main">${html}</main>` + nav(o.tab) + tutorHTML();
    const host = app();
    host.innerHTML = "";
    host.appendChild(root);
    host.className = "v11-host";
    const key = location.hash || "#/v/home";
    const goingBack = Date.now() - lastBack < 600;
    const y = goingBack ? (scrollMap[key] || 0) : 0;
    restoring = true;
    window.scrollTo(0, y);
    setTimeout(function () { window.scrollTo(0, y); restoring = false; }, 0);
    if (o.after) setTimeout(o.after, 30);
    return true;
  }

  /* ---------------- 홈 ---------------- */
  function curUnit() {
    const g = me().grade, sem = me().sem || 1;
    const subs = C.subjects(g);
    if (!subs.length) return null;
    const s = subs[0];
    const list = C.units(g, 0, sem);
    return list[0] || null;
  }
  function recUnit() {
    const g = me().grade, sem = me().sem || 1;
    const subs = C.subjects(g);
    const pool = [];
    subs.forEach((s, si) => C.units(g, si, sem).forEach((u) => pool.push(u)));
    if (!pool.length) return null;
    const done = S.recent || [];
    const next = pool.find((u) => !done.includes(u.id));
    return next || pool[0];
  }

  function rankList() {
    const base = [
      { n: "김ㅇㅇ", s: 1240 }, { n: "이ㅇㅇ", s: 1080 }, { n: "박ㅇㅇ", s: 960 }
    ];
    const mine = S.game && S.game.best ? { n: (who()[0] || "나") + "ㅇㅇ", s: S.game.best, me: true } : null;
    const all = mine ? base.concat([mine]) : base;
    all.sort((a, b) => b.s - a.s);
    return all.slice(0, 3).concat(mine && all.indexOf(mine) > 2 ? [mine] : []);
  }

  const SUB_ICON = { "국어": "📖", "수학": "➗", "영어": "🔤", "과학": "🔬", "사회": "🌏", "도덕": "🤝", "역사": "🏛️", "음악": "🎵", "미술": "🎨", "체육": "⚽", "통합교과": "🧩", "한글": "가", "수·연산": "➗", "영어(파닉스)": "🔤", "영어(기초)": "🔤", "영어(심화)": "🔤", "동화·독서": "📚" };
  /* v12 전과목 단원(311단원) 화면으로 이어지는 5과목 */
  const V12SUB = { "국어": "kor", "수학": "math", "영어": "eng", "사회": "soc", "과학": "sci" };
  function v12sub(name) { const k = String(name || "").replace(/\(.*\)/, "").trim(); return V12SUB[k] || ""; }
  function paintHome() {
    const g = me().grade, sem = me().sem || 1;
    const rec = recUnit();
    const subs = C.subjects(g).slice(0, 5);
    const t = todayInfo();
    const xp = S.xp || 0;
    const streak = streakCount();
    const pct = Math.min(100, Math.round((t.units / t.target) * 100));
    const startAt = rec ? "#/v/unit/" + rec.id : "#/v/grade/" + g;
    const tiles = subs.map((sb, i) => {
      const v12 = v12sub(sb.n);
      const href = v12 ? "#/v12/" + v12 : `#/v/grade/${g}/${i}`;
      return `<a class="h2-tile" href="${href}"><b>${SUB_ICON[sb.n] || "📘"}</b><span>${esc(sb.n)}</span></a>`;
    }).join("")
      + `<a class="h2-tile" href="#/v/library"><b>📚</b><span>도서관</span></a>
         <a class="h2-tile" href="#/print"><b>🖨️</b><span>학습지</span></a>
         <button class="h2-tile" data-v="tutor"><b>🤖</b><span>AI 선생님</span></button>`;
    const body = `
      <div class="h2-home">
        <div class="h2-top">
          <div class="h2-brand"><i>백</i>삼둥올백</div>
          <div class="h2-stats">
            ${bgmMini("v11-bgm--icon")}
            <span class="h2-stat">🔥 <b>${streak}</b>일</span>
            <span class="h2-stat">⭐ <b>${xp.toLocaleString()}</b> XP</span>
            <a class="h2-me" href="#/v/me">${S.role === "guest" ? "로그인" : esc(who())}</a>
          </div>
        </div>

        <section class="h2-today">
          <div class="eyebrow">오늘도 올백 도전!</div>
          <h1>${t.units >= t.target ? "오늘 목표를 채웠어요!" : (esc(who()) + " 님, " + esc(gname(g)) + " 공부 시작!")}</h1>
          <p>${esc(gname(g))} · ${sem}학기 · 오늘 ${t.units}단원 완료</p>
          <img class="h2-char" src="assets/images/v11/trio_cheer.png" alt="">
          <div class="h2-bar"><i style="width:${Math.max(6, pct)}%"></i></div>
          <div class="meta">오늘의 학습 진행률 ${pct}% · 목표 ${t.target}단원</div>
          <a class="h2-cta" href="${startAt}">${t.units ? "이어서 공부하기" : "공부 시작하기"} ›</a>
        </section>

        <section class="h2-sec">
          <div class="h2-sec-head"><h2>무엇을 공부할까요?</h2><a href="#/v/grade/${g}">전체 ›</a></div>
          <div class="h2-grid">${tiles}</div>
        </section>

        <a class="h2-banner" href="#/v/game">
          <span style="font-size:24px">🎮</span>
          <span><b>게임으로 공부하자!</b><small>5종 미니게임 · 최고기록 저장</small></span
          ><span class="go">게임랜드 입장 →</span>
        </a>

        <section class="h2-sec">
          <div class="h2-sec-head"><h2>추천 학습 콘텐츠</h2></div>
          <div class="h2-cards">
            <a class="h2-card" href="#/english">
              <span class="tag">AI 영어책</span>
              <b>오늘의 영어책 읽기</b>
              <small>문장별 발음 듣기 · 단어 4개</small>
            </a>
            <a class="h2-card" href="#/print">
              <span class="tag">오늘의 학습지</span>
              <b>A4 학습지 출력</b>
              <small>단원별 문제 · 개념 정리</small>
            </a>
          </div>
        </section>

        ${rec ? `<section class="h2-sec">
          <div class="h2-sec-head"><h2>이어서 배울 단원</h2><a href="#/v/grade/${g}">단원 목록 ›</a></div>
          <div class="v11-card v11-today">
            ${CH.pose("him_good", 46)}
            <div class="t"><b>${esc(rec.t)}</b><small>${esc(rec.sname)} · ${esc(rec.k)}</small></div>
            <button class="go" data-v="unit-open" data-id="${rec.id}">공부하기</button>
          </div>
        </section>` : ""}

        <section class="h2-sec">
          <div class="h2-sec-head"><h2>학습게임 랭킹</h2><a href="#/v/game">게임하기 ›</a></div>
          <div class="v11-card">
            <div class="v11-rank">
              ${rankList().map((r, i) => `<div class="v11-rank-row ${r.me ? "me" : ""}">
                <span class="v11-rank-no ${i === 0 ? "n1" : i === 1 ? "n2" : i === 2 ? "n3" : ""}">${i + 1}</span>
                <b>${esc(r.n)}</b>${r.me ? '<span class="v11-pill gold">내 기록</span>' : ""}
                <span class="sc">${r.s.toLocaleString()}점</span></div>`).join("")}
            </div>
          </div>
        </section>

        <section class="h2-sec">
          <div class="h2-sec-head"><h2>공부 도구 · 소식</h2><a href="#/v/news">뉴스 ›</a></div>
          <div class="h2-links">
            <a href="https://samdungolbaek.blogspot.com/" target="_blank" rel="noopener">✍️ 개념정리 블로그</a>
            <a href="${startAt}">✏️ 문제풀이</a>
            <a href="#/english">🔤 영어도서관</a>
            <a href="#/roadmap">🗓️ 학습 로드맵</a>
            <a href="#/v/news">📰 뉴스·핫이슈</a>
            <a href="#/v/search">🔎 검색</a>
          </div>
        </section>

        <div class="v11-sec"><div class="v11-card" style="display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,#F1F8F3,#FBFEFC);border-color:#CDE7D7">
          <div style="flex:1"><b style="font-size:13.5px">삼둥 봇교사에게 물어보세요</b>
            <div class="v11-muted" style="margin-top:2px">학년·단원·개념·인물까지 찾아 답해 드려요.</div></div>
          <button class="v11-btn primary" style="height:40px;padding:0 14px;font-size:13px" data-v="tutor">물어보기</button>
        </div></div>
      </div>`;
    return shell(body, { tab: "home", bare: true });
  }

  /* ---------------- 학년 · 학기 · 단원 ---------------- */
  function paintGrade(gid, si, sem, no) {
    const g = C.grade(gid) || C.grade(me().grade) || C.grades()[1];
    const sems = sem || me().sem || 1;
    const subs = g.subs;
    const si2 = Math.min(Math.max(0, si || 0), Math.max(0, subs.length - 1));
    const s = subs[si2];
    const list = C.units(g.id, si2, sems);
    const courses = C.courseGrades(g.c);
    const body = `
      <div class="v11-sems ggrid" style="margin-top:2px;--n:${courses.length}">
        ${courses.map((x) => `<a class="v11-sem ${x.id === g.id ? "on" : ""}" href="#/v/grade/${x.id}/0/${sems}">${x.n}</a>`).join("")}
      </div>
      <div class="v11-row" style="justify-content:space-between;margin-bottom:6px">
        <div><b style="font-size:16px">${esc(g.n)} 과정</b>
          <div class="v11-muted">${esc(s ? s.name : "")} · ${esc(sems)}학기 · ${list.length}단원</div></div>
        ${CH.pose("him_study", 42)}
      </div>
      <div class="v11-sems">
        <button class="v11-sem ${sems === 1 ? "on" : ""}" data-v="sem" data-g="${g.id}" data-s="${si2}" data-n="1">1학기</button>
        <button class="v11-sem ${sems === 2 ? "on" : ""}" data-v="sem" data-g="${g.id}" data-s="${si2}" data-n="2">2학기</button>
      </div>
      <div class="v11-subjs">
        ${subs.map((x, i) => `<a class="v11-subj ${i === si2 ? "on" : ""}" href="#/v/grade/${g.id}/${i}/${sems}">${esc(x.n)}</a>`).join("")}
      </div>
      ${s ? `<div class="v11-card" style="margin-bottom:8px;background:${s.bg};border-color:${s.col}22">
        <div style="font-size:11.5px;color:${s.col};font-weight:800">학습 포인트</div>
        <div style="font-size:12px;margin-top:2px">${esc(s.tip)}</div></div>` : ""}
      ${s && v12sub(s.n) ? `<a class="v11-card" href="#/v12/${v12sub(s.n)}" style="display:flex;align-items:center;gap:10px;margin-bottom:8px;background:#F3F8FF;border-color:#CFE0FA">
        <span style="font-size:22px">📚</span>
        <span style="flex:1"><b style="font-size:14px">전과목 단원 — 1·2학기 전체</b>
          <span class="v11-muted" style="display:block">${esc(s.n)} 9학년 · 단원마다 개념·지문·60문항</span></span>
        <span style="font-size:18px;opacity:.6">›</span></a>` : ""}
      ${(() => {
        if (!window.OLConcept || !s) return "";
        const card = OLConcept.cardOfAny(g.id, s.n);
        if (!card) return "";
        return `<a class="cc-cta" href="#/concept/${g.id}/${encodeURIComponent(s.n)}">
          <span class="cc-cta-ico">📄</span>
          <span class="cc-cta-b"><b>개념장 한 장 보기</b><small>${esc(g.n)} ${esc(s.n)} · 표·예시·TIP·연습을 한 장에</small></span>
          <span class="cc-cta-go">›</span></a>`;
      })()}
      ${s && /^수학/.test(s.n) ? `<a class="v11-card" href="#/v/math" style="display:flex;align-items:center;gap:10px;margin-bottom:8px;background:#17284f;color:#fff;border-color:#17284f">
        <span style="font-size:22px">📐</span>
        <span style="flex:1"><b style="font-size:14px">수학 · 개념 정리와 문제</b></span>
        <span style="font-size:18px;opacity:.8">›</span></a>` : ""}
      ${s && /^영어/.test(s.n) ? `<a class="v11-card" href="#/v/eng?g=${(window.OLENG && window.OLENG.gradeOf) ? window.OLENG.gradeOf(g.id) : "pre"}" style="display:flex;align-items:center;gap:10px;margin-bottom:8px;background:#2C3E8F;color:#fff;border-color:#2C3E8F">
        <span style="font-size:22px">🔤</span>
        <span style="flex:1"><b style="font-size:14px">영어 · 문법·독해·단어</b></span>
        <span style="font-size:18px;opacity:.8">›</span></a>` : ""}
      <div class="v11-units">
        ${list.map((u) => `<div class="v11-unit">
          <span class="no">${u.no}</span>
          <div class="tx"><b>${esc(u.t)}</b><small>${esc(u.k)}</small></div>
          <div class="acts">
            <a href="#/v/unit/${u.id}/text">교재</a>
            <a href="#/v/unit/${u.id}/note" style="background:#EAF9F4;border-color:#BFE8DD;color:#0B7A66">개념</a>
            <a href="#/v/unit/${u.id}/quiz" style="background:#FFF7E6;border-color:#F3E2BC;color:#A4700C">문제</a>
          </div>
        </div>`).join("") || `<div class="v11-empty">이 학기의 단원이 없습니다.</div>`}
      </div>
      ${window.OLVID ? window.OLVID.sectionHTML(s ? s.n : "", g.id) : ""}
      <div class="v11-sec">
        <div class="v11-src">
          <a class="hi" href="https://samdungolbaek.blogspot.com/" target="_blank" rel="noopener"><b>블로그</b>개념정리 글</a>
          <a href="https://www.ebs.co.kr/primary" target="_blank" rel="noopener"><b>EBS</b>무료 강의</a>
          <a href="https://www.ebsmath.co.kr/" target="_blank" rel="noopener"><b>수학</b>EBSMath</a>
          <a href="https://www.ebse.co.kr/apps/main/main.do" target="_blank" rel="noopener"><b>영어</b>EBS English</a>
        </div>
      </div>`;
    return shell(body, { tab: "grade", back: true, title: g.n + " 학습" });
  }

  /* ---------------- 단원 ---------------- */
  function paintUnit(uid, tab, q) {
    const u = C.unit(uid);
    if (!u) return paintHome();
    const t = ["text", "note", "quiz"].includes(tab) ? tab : "text";
    const body = `
      <section class="v11-unit-hero">
        <div class="crumb">${esc(u.gn)} · ${esc(u.sname)} · ${u.sem}학기 ${u.no}단원</div>
        <h1>${esc(u.t)}</h1>
        <p>${esc(u.k)}</p>
        <div class="meta">
          <span class="v11-pill">교재 1장</span>
          <span class="v11-pill mint">개념정리 1장</span>
          <span class="v11-pill gold">문제 20×3</span>
        </div>
        ${/수학/.test(u.sname) ? `<a class="v11-btn primary" style="margin-top:8px;display:inline-flex" href="${(window.OLMATH && window.OLMATH.unitLink && window.OLMATH.unitLink(u.gid, u.t)) || "#/v/math"}">📐 수학 랩 — 개념 한 장·20문제</a>` : ""}
        ${(() => {
          if (!window.OLConcept) return "";
          const st = OLConcept.setForUnit(u.gid, u.sname, u.t);
          if (!st) return "";
          return `<a class="v11-btn" style="margin-top:8px;display:inline-flex;background:#fff;border:1.5px solid #D8E4F5;color:#16324A" href="#/read10/${st.id}">📝 지문 + 10문항 (A4)</a>`;
        })()}
        <div class="chars">${CH.pose("him_aha", 62)}</div>
      </section>
      <div class="v11-tabs2">
        <a href="#/v/unit/${u.id}/text" class="${t === "text" ? "on" : ""}">교재</a>
        <a href="#/v/unit/${u.id}/note" class="${t === "note" ? "on" : ""}">개념정리</a>
        <a href="#/v/unit/${u.id}/quiz" class="${t === "quiz" ? "on" : ""}">문제</a>
      </div>
      ${t === "text" ? textbookHTML(u) : t === "note" ? noteHTML(u) : quizHTML(u, q)}
      ${window.OLVID ? window.OLVID.sectionHTML(u.sname, u.gid) : ""}
      <div class="v11-sec">
        <div class="v11-h"><h2>강의 · 자료</h2><small>4개만</small></div>
        <div class="v11-src">
          ${srcFor(u).map((x) => `<a class="${x.hi ? "hi" : ""}" href="${x.url}" target="_blank" rel="noopener"><b>${x.tag}</b>${esc(x.t)}</a>`).join("")}
        </div>
        <a class="v11-blogbtn" href="https://samdungolbaek.blogspot.com/" target="_blank" rel="noopener">
          <span>✍️</span><div><b>삼둥올백 블로그 — ${esc(u.t)} 개념정리 글</b><small>같은 내용을 긴 글로 읽고 인쇄할 수 있어요</small></div><i>›</i></a>
      </div>`;
    return shell(body, { tab: "grade", back: true, title: u.t });
  }

  function srcFor(u) {
    const s = u.sname;
    const isMath = /수학/.test(s);
    const isEng = /영어/.test(s);
    const official = isMath ? { tag: "공식", t: "EBSMath", url: "https://www.ebsmath.co.kr/", hi: true }
      : isEng ? { tag: "공식", t: "EBS English", url: "https://www.ebse.co.kr/apps/main/main.do", hi: true }
        : { tag: "공식", t: "에듀넷", url: "https://www.edunet.net", hi: true };
    return [
      official,
      { tag: "블로그", t: "개념정리 글", url: "https://samdungolbaek.blogspot.com/" },
      { tag: "강의", t: isMath ? "EBSMath 강의" : isEng ? "EBS 펀리딩" : "EBS 초등", url: isMath ? "https://www.ebsmath.co.kr/" : isEng ? "https://www.ebse.co.kr/apps/funReading/funMain.do" : "https://www.ebs.co.kr/primary" },
      { tag: "검색", t: u.t + " 강의", url: "https://www.youtube.com/results?search_query=" + encodeURIComponent("EBS " + u.t + " " + s) }
    ];
  }

  function textbookHTML(u) {
    const b = C.textbook(u);
    return `<div class="v11-book">
      <div class="bh"><small>${esc(u.gn)} ${esc(u.sname)} · ${u.sem}학기</small>
        <h2>${esc(b.title)}</h2><p>${esc(b.sub)}</p>
        <div class="bh-char">${CH.pose("him_study", 64)}</div></div>
      <div class="bb">
        ${b.sections.map((s) => `
          <div class="v11-sec-h"><span class="n">${s.no}</span><h3>${esc(s.h)}</h3></div>
          ${(s.body || []).map((p) => `<p>${esc(p)}</p>`).join("")}
          ${s.box ? `<div class="box"><b>${esc(s.box.t)}</b>${s.box.items.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : ""}
          ${s.ex ? `<div class="ex">예) ${esc(s.ex)}</div>` : ""}
          ${s.examples ? s.examples.map((x, i) => `<div class="ex"><b>예제 ${i + 1}.</b> ${esc(x.q)}<br><b>답</b> ${esc(x.a)}<br><span style="color:#5B6B8C">${esc(x.ex)}</span></div>`).join("") : ""}
          ${s.tip ? `<div class="tip">${esc(s.tip)}</div>` : ""}
        `).join("")}
        <div class="v11-sec-h"><span class="n">${String(b.sections.length + 1).padStart(2, "0")}</span><h3>한 장 정리</h3></div>
        <table class="v11-mini-table"><tr><th>개념</th><th>꼭 기억할 한 줄</th></tr>
          ${b.summary.map((x) => `<tr><td><b>${esc(x.n)}</b></td><td>${esc(x.d)}</td></tr>`).join("")}</table>
        <div class="v11-sec-h"><span class="n">${String(b.sections.length + 2).padStart(2, "0")}</span><h3>자주 틀리는 곳</h3></div>
        <ul class="v11-check">${b.pitfalls.map((x) => `<li>· ${esc(x)}</li>`).join("")}</ul>
        <div class="v11-power">
          <button data-v="print">🖨 교재 인쇄</button>
          <button class="primary" data-v="go" data-href="#/v/unit/${u.id}/note">개념정리 보기 ›</button>
        </div>
      </div>
    </div>`;
  }

  function noteHTML(u) {
    const n = C.note(u);
    return `<div class="v11-info">
      <div class="info-hd">
        <div class="ih-row">
          <div style="flex:1;min-width:0">
            <div class="ih-kicker">한 장으로 정리한 개념정리</div>
            <h2>${esc(n.title)}</h2>
            <div class="ih-sub">${esc(n.lead)}</div>
          </div>
          <div class="ih-char">${CH.pose("him_idea", 58)}</div>
        </div>
        <div class="ih-tip"><b>TIP</b>${esc(n.tip)}</div>
        <div class="ih-kws">${n.keywords.map((k) => `<span># ${esc(k)}</span>`).join("")}</div>
      </div>

      <div class="info-cards">
        ${n.cards.map((c) => `<section class="icard" style="--c:${c.color};--bg:${c.bg}">
          <div class="ic-h"><span class="ic-no">${c.no}</span><h3>${esc(c.t)}</h3></div>
          <div class="ic-grid">
            <div class="ic-box"><b>뜻</b><p>${c.roleHtml}</p></div>
            <div class="ic-box keys"><b>핵심 낱말</b><div class="kw">${c.chips.map((x) => `<span>${esc(x)}</span>`).join("")}</div>${c.use && c.act ? `<p class="use">${esc(c.use)}</p>` : ""}</div>
            <div class="ic-box eg"><b>예</b><ul>${c.egs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
          </div>
          <div class="ic-tip">★ ${esc(c.tip)}</div>
        </section>`).join("")}
      </div>

      <div class="info-sum"><b>한 줄 요약</b><span>${esc(n.memo)}</span></div>

      <div class="info-actions">
        <button class="v11-btn primary" data-v="print">🖨 개념정리 인쇄 · PDF</button>
        <a class="v11-btn" href="https://samdungolbaek.blogspot.com/" target="_blank" rel="noopener">✍️ 블로그 개념정리 글</a>
      </div>

      <div class="v11-sec">
        <div class="v11-h"><h2>시험에는 이렇게 나와요</h2></div>
        <div class="v11-card" style="padding:9px 11px">
          ${n.exam.map((x) => `<div style="font-size:11.5px;margin:3px 0">· ${esc(x)}</div>`).join("")}
        </div>
      </div>
      <div class="v11-sec">
        <div class="v11-h"><h2>빈칸 채우기</h2><small>눌러서 정답</small></div>
        ${n.blanks.map((b) => `<details class="v11-blank"><summary>${esc(b.q)}</summary><div>정답 · <b>${esc(b.a)}</b></div></details>`).join("")}
      </div>
      <div class="v11-sec">
        <div class="v11-h"><h2>한눈에 표</h2></div>
        <table class="v11-mini-table"><tr>${n.table.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>
          ${n.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>
      </div>
      <div class="v11-power">
        <button data-v="print">🖨 인쇄</button>
        <button class="primary" data-v="go" data-href="#/v/unit/${u.id}/quiz">문제 풀기 ›</button>
      </div>
    </div>`;
  }

  /* ---------------- 문제 ---------------- */
  let QZ = null;
  function quizHTML(u, q) {
    const lv = Math.min(3, Math.max(1, Number((q && q.get("lv")) || (QZ && QZ.uid === u.id ? QZ.lv : 1))));
    if (!QZ || QZ.uid !== u.id || QZ.lv !== lv) {
      const items = C.problems(u, lv);
      QZ = { uid: u.id, lv, items, i: 0, picks: [], done: false, started: Date.now() };
    }
    const z = QZ;
    if (z.done) {
      const ok = z.items.reduce((n, it, i) => n + (z.picks[i] === it.a ? 1 : 0), 0);
      const first = !S.recent.includes(u.id);
      if (first) S.recent.push(u.id);
      if (first) reward(10 + ok * 2, u.id); else save();
      return `<div class="v11-card v11-score">
        <div class="v11-muted">${esc(u.t)} · ${lvName(lv)} 20문항</div>
        <div class="big">${ok} / 20</div>
        <div class="v11-muted">${ok >= 18 ? "아주 잘했어요! 다음 단계로" : ok >= 12 ? "좋아요. 틀린 문제만 다시 보면 완성" : "개념정리를 다시 보고 한 번 더!"}</div>
        <div class="v11-power" style="margin-top:10px">
          <button class="primary" data-v="quiz-retry">다시 풀기</button>
          <button data-v="go" data-href="#/v/unit/${u.id}/note">개념정리 보기</button>
        </div>
      </div>` + wrongReview(u, z);
    }
    const it = z.items[z.i];
    const picked = z.picks[z.i];
    const rv = picked != null;
    const pct = Math.round((z.i / z.items.length) * 100);
    return `
      <div class="v11-levels">
        ${[1, 2, 3].map((x) => `<button class="${x === lv ? "on" : ""}" data-v="quiz-lv" data-lv="${x}">${lvName(x)} 20</button>`).join("")}
      </div>
      <div class="v11-qhead">
        <span class="cnt">${z.i + 1} / ${z.items.length}</span>
        <div class="bar"><i style="width:${Math.max(4, pct)}%"></i></div>
        <span class="q-char">${CH.pose(rv ? (picked === it.a ? "baram_best" : "him_cheer") : "him_what", 38)}</span>
      </div>
      <div class="v11-card">
        <div class="v11-q">${esc(it.q)}</div>
        <div class="v11-opts">
          ${it.ch.map((c, i) => {
            let cls = "";
            if (rv) cls = i === it.a ? "right" : i === picked ? "wrong" : "";
            else if (i === picked) cls = "on";
            return `<button class="v11-opt ${cls}" data-v="quiz-pick" data-i="${i}" ${rv ? "disabled" : ""}>
              <span class="n">${i + 1}</span><span>${esc(c)}</span></button>`;
          }).join("")}
        </div>
        ${rv ? `<div class="v11-feedback ${picked === it.a ? "ok" : "no"}">
          <b>${picked === it.a ? "정답!" : "아쉬워요 · 정답 " + (it.a + 1) + "번"}</b><br>${esc(it.ex || "")}</div>` : ""}
        <div class="v11-qnav">
          ${rv ? `<button class="v11-btn primary grow" data-v="quiz-next">${z.i === z.items.length - 1 ? "결과 보기" : "다음 문제"} ›</button>`
        : `<button class="v11-btn ghost grow" data-v="quiz-skip">건너뛰기</button>`}
        </div>
      </div>`;
  }
  function lvName(l) { return l === 1 ? "기본" : l === 2 ? "유형" : "심화"; }
  function wrongReview(u, z) {
    const wrong = z.items.map((it, i) => ({ it, i })).filter(({ it, i }) => z.picks[i] != null && z.picks[i] !== it.a);
    if (!wrong.length) return `<div class="v11-sec"><div class="v11-card" style="text-align:center">틀린 문제가 없어요. 완벽합니다! 🎉</div></div>`;
    return `<div class="v11-sec"><div class="v11-h"><h2>틀린 문제 ${wrong.length}개</h2><small>해설만 다시</small></div>
      ${wrong.map(({ it, i }) => `<div class="v11-card" style="margin-bottom:6px">
        <div class="v11-muted">${i + 1}번</div>
        <div style="font-size:12.5px;font-weight:700;margin:2px 0 4px">${esc(it.q)}</div>
        <div style="font-size:12px;color:#0B6B58">정답 · ${esc(it.ch[it.a])}</div>
        <div class="v11-muted" style="margin-top:3px">${esc(it.ex || "")}</div>
      </div>`).join("")}</div>`;
  }

  /* ---------------- 학습게임 ---------------- */
  let G = null;
  function rankData() {
    const base = [{ n: "김ㅇㅇ", s: 1240, u: "중1 수학" }, { n: "이ㅇㅇ", s: 1080, u: "초6 수학" }, { n: "박ㅇㅇ", s: 960, u: "중2 영어" }];
    const mine = S.game && S.game.best ? [{ n: (who()[0] || "나") + "ㅇㅇ", s: S.game.best, u: (S.game.bestUnit || "내 기록"), me: true }] : [];
    return base.concat(mine).sort((a, b) => b.s - a.s).slice(0, 5);
  }
  function paintGame() {
    if (G && G.on) return gameScreen();
    if (G && G.state === "result") return gameResult();
    const g = me().grade;
    const subs = C.subjects(g);
    const sel = (G && G.setup) || { si: 0, unit: "all", char: (S.game && S.game.char) || "baram" };
    G = { setup: sel, state: "setup" };
    const units = C.units(g, sel.si);
    const ranks = rankData();
    const land = (window.OLGAMES && window.OLGAMES.list) ? window.OLGAMES.list() : [];
    const landHTML = land.length ? `
      <section class="v11-sec">
        <div class="gl-hero">
          <div><h2>게임랜드</h2><p>직접 조작하는 게임 5종 · 점수와 최고기록 저장</p></div>
          <img src="assets/images/v11/trio_cheer.png" alt="">
        </div>
        <div class="gl-list">
          ${land.map((x) => `<div class="gl-item">
            <span class="gl-thumb" style="background:${x.bg}"><img src="assets/images/v11/${x.ch}.png" alt=""></span>
            <div><b>${esc(x.name)}</b><small>${esc(x.sub)}</small>${x.best ? `<div class="best">최고 ${x.best}점</div>` : ""}</div>
            <button class="gl-play" data-olg="play" data-id="${x.id}">플레이</button>
          </div>`).join("")}
        </div>
      </section>` : "";
    const body = `
      ${landHTML}
      <div class="v11-sec"><div class="v11-h"><h2>문제 배틀</h2><small>10문제 · 콤보</small></div></div>
      <section class="v11-game-hero">
        <h2>학습게임 · 삼둥 배틀</h2>
        <p>${esc(gname(g))} 문제를 맞히며 보스를 물리쳐요</p>
        <div class="chars">${CH.pose(sel.char === "him" ? "him_cheer" : sel.char === "baram" ? "baram_best" : "trio_cheer", 84)}</div>
      </section>

      <div class="v11-sec">
        <div class="v11-h"><h2>1~3등 랭킹</h2><small>항상 표시</small></div>
        <div class="v11-card"><div class="v11-rank">
          ${ranks.map((r, i) => `<div class="v11-rank-row ${r.me ? "me" : ""}">
            <span class="v11-rank-no ${i === 0 ? "n1" : i === 1 ? "n2" : i === 2 ? "n3" : ""}">${i + 1}</span>
            <b>${esc(r.n)}</b><span class="v11-muted">${esc(r.u || "")}</span>
            <span class="sc">${r.s.toLocaleString()}</span></div>`).join("")}
        </div></div>
      </div>

      <div class="v11-sec">
        <div class="v11-h"><h2>캐릭터 선택</h2></div>
        <div class="v11-charpick">
          ${[["him", "힘", "공격"], ["baram", "바람", "속도"], ["samdung", "삼둥", "콤보"]].map(([id, n, st]) =>
      `<button class="${sel.char === id ? "on" : ""}" data-v="g-char" data-c="${id}">${CH.pose(id === "him" ? "him_cheer" : id === "baram" ? "baram_best" : "trio_cheer", 44)}<b>${n}</b><small>${st}</small></button>`).join("")}
        </div>
      </div>

      <div class="v11-sec">
        <div class="v11-h"><h2>과목 · 단원</h2></div>
        <div class="v11-subjs">
          ${subs.map((s, i) => `<button class="v11-subj ${sel.si === i ? "on" : ""}" data-v="g-sub" data-i="${i}">${esc(s.n)}</button>`).join("")}
        </div>
        <select class="v11-select" data-v="g-unit">
          <option value="all" ${sel.unit === "all" ? "selected" : ""}>전체 단원 (섞어서)</option>
          ${units.map((u) => `<option value="${u.id}" ${sel.unit === u.id ? "selected" : ""}>${u.no}. ${esc(u.t)}</option>`).join("")}
        </select>
      </div>

      <div class="v11-sec">
        <button class="v11-btn primary" style="width:100%;height:46px;font-size:15px" data-v="g-start">⚔️ 게임 시작 (10문제)</button>
        <div class="v11-muted" style="text-align:center;margin-top:6px">맞히면 공격 · 틀리면 피해 · 연속 정답은 콤보 보너스</div>
      </div>`;
    return shell(body, { tab: "game", back: false, title: "학습게임" });
  }

  function gameQuestions(setup) {
    const g = me().grade;
    const pool = [];
    if (setup.unit !== "all") {
      const u = C.unit(setup.unit);
      if (u) [1, 2, 3].forEach((lv) => C.problems(u, lv).forEach((it) => pool.push(Object.assign({ uid: u.id, unit: u.t }, it))));
    } else {
      C.units(g, setup.si).forEach((u) => C.problems(u, 2).forEach((it) => pool.push(Object.assign({ uid: u.id, unit: u.t }, it))));
    }
    // 게임에는 보기가 짧은 문항을 우선 (390px 화면 가독성)
    const maxLen = (it) => Math.max.apply(null, it.ch.map((c) => String(c).length));
    pool.sort((a, b) => (maxLen(a) - maxLen(b)) || (Math.random() - 0.5));
    const shortPool = pool.filter((x) => maxLen(x) <= 26);
    const use = shortPool.length >= 10 ? shortPool : pool;
    for (let i = use.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = use[i]; use[i] = use[j]; use[j] = t; }
    const seen = {}, out = [];
    use.forEach((x) => { if (!seen[x.q] && out.length < 10) { seen[x.q] = 1; out.push(x); } });
    return out;
  }

  function startGame() {
    const setup = (G && G.setup) || { si: 0, unit: "all", char: "baram" };
    const qs = gameQuestions(setup);
    if (!qs.length) return;
    S.game = S.game || {};
    S.game.char = setup.char; save();
    G = { on: true, qs, i: 0, hp: 100, ehp: 100, combo: 0, maxCombo: 0, score: 0, picked: null, revealed: false, left: 15, timer: null, setup, correct: 0 };
    tickTimer();
    render();
  }
  function tickTimer() {
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      if (!G || !G.on || G.revealed) return;
      G.left -= 0.25;
      if (G.left <= 0) { answer(-1); }
      else { const bar = document.querySelector("[data-timer]"); if (bar) bar.style.width = Math.max(0, (G.left / 15) * 100) + "%"; }
    }, 250);
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function answer(idx) {
    if (!G || !G.on || G.revealed) return;
    const it = G.qs[G.i];
    G.picked = idx; G.revealed = true;
    const ok = idx === it.a;
    if (ok) {
      G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); G.correct++;
      const dmg = 12 + Math.min(18, G.combo * 3) + (G.i === 9 ? 10 : 0);
      G.ehp = Math.max(0, G.ehp - dmg);
      G.score += 60 + Math.min(60, G.combo * 6) + Math.round(G.left * 2);
    } else {
      G.combo = 0;
      G.hp = Math.max(0, G.hp - 16);
    }
    render();
  }

  function gameScreen() {
    const it = G.qs[G.i];
    const pct = Math.max(0, (G.left / 15) * 100);
    const foe = G.i === 9 ? "👑" : "👾";
    const body = `
      <div class="v11-battle">
        <div class="stage"><span>STAGE ${G.i + 1} / 10 ${G.i === 9 ? "· BOSS" : ""}</span><span>콤보 ${G.combo}</span></div>
        <div class="v11-hp enemy"><span class="lbl">적</span><div class="track"><i style="width:${G.ehp}%"></i></div><span style="font-size:10px">${G.ehp}</span></div>
        <div class="v11-field">
          <div class="me">${CH.pose(G.setup.char === "him" ? (G.revealed ? (G.picked === it.a ? "him_best" : "him_cry") : "him_cheer") : G.setup.char === "baram" ? (G.revealed ? (G.picked === it.a ? "baram_best" : "baram_wow") : "baram_best") : "trio_cheer", 74)}</div>
          ${G.combo >= 2 ? `<div class="v11-combo">${G.combo} COMBO!</div>` : ""}
          <div class="foe" style="font-size:${G.i === 9 ? 62 : 52}px;line-height:1">${foe}</div>
        </div>
        <div class="v11-hp"><span class="lbl">나</span><div class="track"><i style="width:${G.hp}%"></i></div><span style="font-size:10px">${G.hp}</span></div>
        <div style="height:8px"></div>
        <div class="v11-qcard">
          <div class="v11-timer"><i data-timer style="width:${pct}%"></i></div>
          <div class="q">${esc(it.q)}</div>
          <div class="v11-gopts">
            ${it.ch.map((c, i) => {
      let cls = "";
      if (G.revealed) cls = i === it.a ? "ok" : i === G.picked ? "no" : "";
      return `<button class="${cls}" data-v="g-answer" data-i="${i}" ${G.revealed ? "disabled" : ""}>${esc(c)}</button>`;
    }).join("")}
          </div>
          ${G.revealed ? `<div class="v11-feedback ${G.picked === it.a ? "ok" : "no"}" style="margin-top:7px">
            <b>${G.picked === it.a ? "공격 성공! +" + (60 + Math.min(60, G.combo * 6)) + "점" : G.picked < 0 ? "시간 초과!" : "빗나감!"}</b><br>${esc(it.ex || "")}</div>
          <div style="margin-top:7px"><button class="v11-btn primary" style="width:100%;height:36px" data-v="g-next">${G.i === 9 ? "결과 보기" : "다음 문제 ›"}</button></div>` : ""}
        </div>
      </div>`;
    return shell(body, { tab: "game", back: true, title: "삼둥 배틀" });
  }

  function gameResult() {
    const r = G.result;
    const acc = Math.round((r.correct / r.total) * 100);
    const ranks = rankData();
    const myRank = ranks.findIndex((x) => x.me) + 1;
    const body = `
      <div class="v11-card v11-result">
        ${CH.pose(r.correct >= 7 ? "baram_best" : "him_cheer", 80)}
        <h2>${r.correct >= 9 ? "보스 격파!" : r.correct >= 6 ? "잘 싸웠어요!" : "한 번 더!"}</h2>
        <div class="sc">${r.score.toLocaleString()}점</div>
        <div class="v11-stat">
          <div>정답<b>${r.correct}/${r.total}</b></div>
          <div>정확도<b>${acc}%</b></div>
          <div>최대 콤보<b>${r.maxCombo}</b></div>
        </div>
        ${myRank ? `<div class="v11-pill gold" style="margin-top:8px">현재 ${myRank}등</div>` : ""}
      </div>
      <div class="v11-sec">
        <div class="v11-h"><h2>랭킹</h2><small>1~3등</small></div>
        <div class="v11-card"><div class="v11-rank">
          ${ranks.slice(0, 3).map((x, i) => `<div class="v11-rank-row"><span class="v11-rank-no ${i === 0 ? "n1" : i === 1 ? "n2" : "n3"}">${i + 1}</span><b>${esc(x.n)}</b><span class="sc">${x.s.toLocaleString()}</span></div>`).join("")}
        </div></div>
      </div>
      <div class="v11-sec">
        <button class="v11-btn primary" style="width:100%" data-v="g-again">다시 도전</button>
        <button class="v11-btn" style="width:100%;margin-top:6px" data-v="g-setup">단원 바꾸기</button>
      </div>`;
    return shell(body, { tab: "game", back: true, title: "게임 결과" });
  }

  /* ---------------- 뉴스 ---------------- */
  function paintNews() {
    const tab = (G && G.newsTab) || "news";
    const list = tab === "news" ? NEWS.news : NEWS.issues;
    const body = `
      <div class="v11-row" style="justify-content:space-between">
        <div><b style="font-size:16px">뉴스 · 핫이슈</b>
          <div class="v11-muted">${NEWS.checked} 확인 · ${tab === "news" ? "교육 뉴스" : "대회·학습 이벤트"}</div></div>
        ${CH.pose("him_oh", 40)}
      </div>
      <div class="v11-seg" style="margin:8px 0 10px">
        <button class="${tab === "news" ? "on" : ""}" data-v="news-tab" data-t="news">뉴스</button>
        <button class="${tab === "issue" ? "on" : ""}" data-v="news-tab" data-t="issue">핫이슈</button>
      </div>
      <div class="v11-newslist">
        ${list.map((n) => `<a class="v11-newscard" href="${n.url}" target="_blank" rel="noopener">
          <div class="top"><span class="v11-pill ${tab === "issue" ? "gold" : ""}">${esc(n.tag)}</span><span class="src">${esc(n.src)}</span><span class="date">${esc(n.date)}</span></div>
          <b>${esc(n.title)}</b><p>${esc(n.sum)}</p>
          <span class="link">공식 페이지 열기 ↗</span></a>`).join("")}
      </div>
      <div class="v11-sec"><div class="v11-muted" style="padding:0 2px">※ 일정·접수는 주최 기관 공고에서 다시 확인하세요. 이 화면은 ${NEWS.checked}에 링크를 확인했습니다.</div></div>`;
    return shell(body, { tab: "news", back: false, title: "뉴스" });
  }

  /* ---------------- 도서관 ---------------- */
  function paintLibrary(q) {
    const lang = q && q.get && q.get("lang") === "en" ? "en" : (G && G.libLang) || "ko";
    G = G || {}; G.libLang = lang;
    const levels = BOOKS.levels;
    const body = `
      <div class="v11-row" style="justify-content:space-between">
        <div><b style="font-size:16px">삼둥 도서관</b>
          <div class="v11-muted">앱에서 바로 읽는 창작 책 · 단계별 2권씩</div></div>
        ${CH.pose("him_love", 40)}
      </div>
      <div class="v11-seg" style="margin:8px 0 10px">
        <button class="${lang === "ko" ? "on" : ""}" data-v="lib-lang" data-l="ko">한글책</button>
        <button class="${lang === "en" ? "on" : ""}" data-v="lib-lang" data-l="en">영어책</button>
      </div>
      ${levels.map((lv) => {
      const list = BOOKS.books.filter((b) => b.lang === lang && b.level === lv.n);
      return `<div class="v11-sec">
          <div class="v11-h"><h2>${lv.n}단계 · ${esc(lv.name)}</h2><small>${esc(lv.desc)}</small></div>
          <div class="v11-shelf">
            ${list.map((b) => `<a class="v11-bookcard" href="#/v/book/${b.id}/0">
              <div class="cover" style="background:linear-gradient(140deg,${b.color},${b.color}BB)">${b.emoji}<span>${b.pages.length}쪽</span></div>
              <div class="tx"><b>${esc(b.title)}</b><small>${esc(b.blurb)}</small></div></a>`).join("")}
          </div>
        </div>`;
    }).join("")}
      <div class="v11-sec"><div class="v11-card" style="display:flex;gap:9px;align-items:center">
        ${CH.pose("him_laugh", 44)}
        <div style="flex:1"><b style="font-size:12.5px">읽은 뒤에는 독후 질문 3개</b>
          <div class="v11-muted">책마다 질문이 있어요. 말로 답해 보면 독서록이 쉬워집니다.</div></div>
      </div></div>`;
    return shell(body, { tab: "home", back: true, title: "도서관" });
  }

  function paintReader(id, page) {
    const b = BOOKS.books.find((x) => x.id === id);
    if (!b) return paintLibrary();
    const i = Math.min(Math.max(0, page || 0), b.pages.length - 1);
    const pg = b.pages[i];
    const body = `
      <div class="v11-reader ${b.lang}">
        <div class="pt">${b.lang === "en" ? "ENGLISH READER" : "한글 동화"} · ${i + 1} / ${b.pages.length}</div>
        <h2>${esc(b.title)}</h2>
        <div class="v11-muted" style="margin-bottom:6px">${esc(b.blurb)}</div>
        <p style="font-size:15px">${esc(pg.p)}</p>
        ${pg.tr ? `<div class="tr">${esc(pg.tr)}</div>` : ""}
        <nav>
          <button data-v="book-prev" data-id="${b.id}" data-p="${i}" ${i === 0 ? "disabled" : ""}>‹ 이전</button>
          <span style="font-size:11px;color:#8A7A4A">${i + 1} / ${b.pages.length}</span>
          <button data-v="book-next" data-id="${b.id}" data-p="${i}" ${i === b.pages.length - 1 ? "disabled" : ""}>다음 ›</button>
        </nav>
      </div>
      ${i === b.pages.length - 1 ? `<div class="v11-sec">
        <div class="v11-h"><h2>독후 질문</h2><small>말로 답해 보기</small></div>
        <div class="v11-card"><ol style="margin:0;padding-left:18px;font-size:12.5px;line-height:1.7">
          ${b.qs.map((x) => `<li>${esc(x)}</li>`).join("")}
        </ol></div>
        <button class="v11-btn primary" style="width:100%;margin-top:8px" data-v="go" data-href="#/v/library">다른 책 보기</button>
      </div>` : ""}`;
    return shell(body, { tab: "home", back: true, title: b.title });
  }

  /* ---------------- MY / 로그인 ---------------- */
  function paintMe(mode) {
    const role = S.role;
    const g = me().grade, sem = me().sem || 1;
    const roles = [["parent", "학부모", "👩‍👧"], ["student", "학생", "🎒"], ["teacher", "교사", "🧑‍🏫"]];
    const body = `
      <div class="v11-card">
        <div class="v11-profile">
          <span class="av">${CH.pose(role === "teacher" ? "him_study" : "him_thanks", 44)}</span>
          <div style="flex:1">
            <b>${role === "guest" ? "로그인하고 시작해요" : esc(S.name || who())}</b>
            <small>${role === "guest" ? "학부모·학생·교사로 나누어 쓸 수 있어요" : roleName(role) + " · " + gname(g) + " " + sem + "학기"}</small>
          </div>
          ${role !== "guest" ? `<button class="v11-chip-btn" data-v="logout">로그아웃</button>` : ""}
        </div>
      </div>

      <div class="v11-sec">
        <div class="v11-h"><h2>역할 선택</h2><small>언제든 바꿀 수 있어요</small></div>
        <div class="v11-roles">
          ${roles.map(([k, n, ic]) => `<button class="${role === k ? "on" : ""}" data-v="role" data-r="${k}"><b>${ic}</b>${n}</button>`).join("")}
        </div>
      </div>

      <div class="v11-sec">
        <div class="v11-h"><h2>내 정보</h2></div>
        <div class="v11-form">
          <label>이름</label>
          <input class="v11-input" data-v="name" value="${esc(S.name)}" placeholder="이름을 적어 주세요" />
          <label>학년 (앱 전체 기본값)</label>
          <select class="v11-select" data-v="grade">
            ${C.grades().map((x) => `<option value="${x.id}" ${x.id === g ? "selected" : ""}>${esc(x.full)}</option>`).join("")}
          </select>
          <label>학기</label>
          <select class="v11-select" data-v="sem">
            <option value="1" ${sem === 1 ? "selected" : ""}>1학기</option>
            <option value="2" ${sem === 2 ? "selected" : ""}>2학기</option>
          </select>
        </div>
      </div>

      ${role === "parent" ? `<div class="v11-sec">
        <div class="v11-h"><h2>자녀 추가</h2><small>여러 명 등록 가능</small></div>
        <div class="v11-card" style="padding:9px">
          <div style="display:flex;gap:5px">
            <input class="v11-input" data-v="kid-name" placeholder="자녀 이름" style="flex:1;height:34px" />
            <select class="v11-select" data-v="kid-grade" style="width:112px;height:34px">
              ${C.grades().map((x) => `<option value="${x.id}">${x.n}</option>`).join("")}
            </select>
            <select class="v11-select" data-v="kid-sem" style="width:78px;height:34px"><option value="1">1학기</option><option value="2">2학기</option></select>
            <button class="v11-btn primary" style="height:34px;padding:0 10px;font-size:11.5px" data-v="kid-add">추가</button>
          </div>
          ${S.kids.map((k, i) => `<div class="v11-child ${i === S.active ? "on" : ""}" data-v="kid-pick" data-i="${i}">
            <span>${CH.pose(i % 3 === 0 ? "him_good" : i % 3 === 1 ? "baram_best" : "him_love", 30)}</span>
            <div style="flex:1"><b>${esc(k.name)}</b><small>${gname(k.grade)} · ${k.sem}학기</small></div>
            <button class="del" data-v="kid-del" data-i="${i}" aria-label="삭제">✕</button>
          </div>`).join("") || `<div class="v11-muted" style="margin-top:6px">아직 등록한 자녀가 없어요.</div>`}
        </div>
      </div>` : ""}

      <div class="v11-sec">
        <div class="v11-h"><h2>내 기록</h2></div>
        <div class="v11-card">
          <div class="v11-stat">
            <div>최근 학습<b>${(S.recent || []).length}단원</b></div>
            <div>게임 최고<b>${(S.game && S.game.best) || 0}점</b></div>
            <div>읽은 책<b>${(S.read || []).length}권</b></div>
          </div>
          <div class="v11-muted" style="margin-top:6px">기록은 이 기기에 저장됩니다.</div>
          ${window.OLKS ? `<div class="v11-muted" style="margin:9px 0 5px;font-weight:800;color:var(--ink)">국어·사회·과학 오답 공부방</div>
          <div class="v11-src">
            ${[["kor", "국어"], ["soc", "사회"], ["sci", "과학"]].map(([k, n]) => `<a href="#/v/${k}/room"><b>${n}</b>오답 ${window.OLKS.recordsOf(k).length}건</a>`).join("")}
          </div>` : ""}
          <div class="v11-muted" style="margin:9px 0 5px;font-weight:800;color:var(--ink)">전과목 단원 학습</div>
          <div class="v11-src">
            <a href="#/v12"><b>단원</b>311단원 · 18,660문항</a>
            <a href="#/v12/wrong"><b>오답</b>전과목 오답 노트 ${window.OLV12 ? window.OLV12.wrongCount() : 0}건</a>
          </div>
        </div>
      </div>

      <div class="v11-sec">
        <div class="v11-src">
          <a href="#/v/library"><b>책</b>도서관</a>
          <a href="#/v/game"><b>게임</b>학습게임</a>
          <a href="https://samdungolbaek.blogspot.com/" target="_blank" rel="noopener"><b>블로그</b>개념정리</a>
          <a href="#/studyroom"><b>기존</b>내 공부방</a>
        </div>
      </div>`;
    return shell(body, { tab: "me", back: false, title: "내 정보" });
  }
  function roleName(r) { return r === "parent" ? "학부모" : r === "student" ? "학생" : "교사"; }

  /* ---------------- 검색 ---------------- */
  function paintSearch(q) {
    const hits = q ? C.searchConcept(q) : [];
    const body = `
      <div class="v11-card"><div class="v11-form">
        <label>무엇을 찾을까요?</label>
        <input class="v11-input" data-v="search" value="${esc(q)}" placeholder="예: 분수의 나눗셈, 광합성, 8품사" />
      </div></div>
      ${q ? `<div class="v11-sec"><div class="v11-h"><h2>‘${esc(q)}’ 찾은 단원</h2><small>${hits.length}개</small></div>
        <div class="v11-units">${hits.map((x) => `<div class="v11-unit"><span class="no">${x.u.no}</span>
          <div class="tx"><b>${esc(x.u.t)}</b><small>${esc(x.u.gn)} ${esc(x.u.sname)} · ${esc(x.u.k)}</small></div>
          <div class="acts"><a href="#/v/unit/${x.u.id}/text">교재</a><a href="#/v/unit/${x.u.id}/note">개념</a><a href="#/v/unit/${x.u.id}/quiz">문제</a></div></div>`).join("") || `<div class="v11-empty">같은 이름의 단원을 찾지 못했어요.<br>봇교사에게 물어보면 백과사전에서도 찾아 드려요.</div>`}</div></div>` : ""}
      <div class="v11-sec"><div class="v11-muted">인물·역사·과학 상식은 오른쪽 위 <b>봇교사</b>에게 물어보세요.</div></div>`;
    return shell(body, { tab: "home", back: true, title: "검색" });
  }

  /* ---------------- 봇교사 ---------------- */
  function tutorHTML() {
    return `<div class="v11-bot" id="v11Bot">
      <button class="v11-bot-btn" data-v="tutor" aria-label="봇교사 열기">${CH.bot(30)}<span>봇교사</span></button>
      <div class="v11-bot-panel" hidden>
        <div class="v11-bot-head"><span class="v11-bot-av">${CH.pose("him_aha", 24)}</span><b>봇교사</b><span>학년·단원·개념·인물까지</span><button data-v="tutor-close" aria-label="닫기">✕</button></div>
        <div class="v11-bot-log" id="v11BotLog"></div>
        <div class="v11-bot-chips">
          ${["중1 수학", "중1 1단원 핵심요약", "분수의 나눗셈", "광합성", "세종대왕", "내 진도 어때?"].map((x) => `<button data-v="tutor-q" data-q="${esc(x)}">${esc(x)}</button>`).join("")}
        </div>
        <form class="v11-bot-form" data-v="tutor-form">
          <input class="v11-input" id="v11BotInput" placeholder="무엇이든 물어보세요" autocomplete="off" />
          <button class="v11-btn primary" type="submit">보내기</button>
        </form>
      </div>
    </div>`;
  }

  function addBot(html, mine) {
    const log = document.getElementById("v11BotLog");
    if (!log) return null;
    const d = document.createElement("div");
    d.className = "v11-msg " + (mine ? "me" : "bot");
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }

  async function askBot(text) {
    const t = String(text || "").trim();
    if (!t) return;
    addBot(esc(t), true);
    const input = document.getElementById("v11BotInput");
    if (input) input.value = "";
    const wait = addBot('<span class="v11-typing">답을 찾는 중…</span>', false);
    let html = "";
    try {
      html = curriculumAnswer(t);
      if (!html) {
        const local = window.TUTOR ? window.TUTOR.review(t, ctxForTutor()) : null;
        if (local && local.kind && !["unknown", "hello"].includes(local.kind)) html = local.html;
      }
      if (!html) {
        const w = await wikiAnswer(t);
        if (w) html = w;
      }
      if (!html && window.TUTOR) html = window.TUTOR.review(t, ctxForTutor()).html;
    } catch (e) { html = ""; }
    /* 어떤 경우에도 빈 말풍선이 뜨지 않게 합니다 */
    if (!stripTags(html)) html = unknownAnswer(t);
    if (wait) wait.innerHTML = html;
    const log = document.getElementById("v11BotLog");
    if (log) log.scrollTop = log.scrollHeight;
  }

  function stripTags(s) { return String(s || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, "").trim(); }

  /* 찾지 못한 질문에도 도움이 되는 다음 걸음을 제시합니다 (빈 답 금지) */
  function unknownAnswer(t) {
    const q = String(t || "").trim();
    return `<b>“${esc(q)}”는 아직 제 자료에서 못 찾았어요.</b><br><br>` +
      `이렇게 물어보면 바로 답해 드려요.<br>` +
      `· <b>학년·단원</b> — “중1 수학 1단원 핵심요약”<br>` +
      `· <b>개념</b> — “분수의 나눔셈”, “광합성”, “피타고라스 정리”<br>` +
      `· <b>인물·역사</b> — “세종대왕”, “이순신”, “삼국시대 순서”<br><br>` +
      `<span class="v11-muted">단어 하나만 넣어 주셔도 됩니다. (예: “끓는점”)</span>`;
  }

  function ctxForTutor() {
    const g = me().grade;
    const r = recUnit();
    return { grade: gname(g), name: who(), recommend: r ? { name: r.t || r.name, subject: r.sn || r.sname } : null, done: (S.recent||[]).length, total: 100, streak: 0, wrongCount: 0, pct: Math.min(99, (S.recent || []).length) };
  }

  function curriculumAnswer(t) {
    const q = t.replace(/\s+/g, " ").trim();
    // 학년: 초1~6, 중1~3, 고1~3, 유치
    let gid = null;
    let m = q.match(/(초|중|고)\s*([1-6])/);
    if (m) {
      const c = m[1] === "초" ? "e" : m[1] === "중" ? "m" : "h";
      gid = c + m[2];
      if (!C.grade(gid)) gid = null;
    }
    if (!gid && /유치|7세|6세|5세/.test(q)) gid = "k";
    const semM = q.match(/([12])\s*학기/);
    const sem = semM ? Number(semM[1]) : me().sem || 1;
    const noM = q.match(/(\d+)\s*단원/);
    const subs = gid ? C.subjects(gid) : [];
    const sub = subs.find((s) => q.indexOf(s.n.replace(/\(.*\)/, "")) >= 0 || q.indexOf(s.n) >= 0);
    if (gid && noM && C.subjects(gid).length) {
      const n = Number(noM[1]);
      if (sub) {
        const si = subs.indexOf(sub);
        const list = C.units(gid, si, sem);
        const u = list[n - 1];
        if (u) return `<b>${esc(u.t)}</b> 핵심요약입니다.<br><br>` + C.summary(u);
        return `<b>${esc(C.grade(gid).n)} ${esc(sub.n)} ${sem}학기</b>는 ${list.length}단원까지 있어요. ${n}단원은 없습니다.<br>` +
          list.map((x) => `${x.no}. <a href="${C.unitLink(x)}">${esc(x.t)}</a>`).join("<br>");
      } else {
        // 과목을 말하지 않았으면 모든 과목의 해당 단원을 한 번에
        const rows = subs.map((s, i) => {
          const u = C.units(gid, i, sem)[n - 1];
          return u ? `<a href="${C.unitLink(u)}">${esc(s.n)} · ${esc(u.t)}</a>` : `${esc(s.n)} · ${n}단원 없음`;
        });
        return `<b>${esc(C.grade(gid).full)} ${sem}학기 ${n}단원</b>입니다.<br>` + rows.map((r) => "· " + r).join("<br>") +
          `<br><br>과목을 함께 말하면 그 단원의 <b>핵심요약·교재·개념정리·문제</b>를 바로 열어 드려요. (예: “중1 수학 1단원”)`;
      }
    }
    if (gid && sub) {
      const list = C.units(gid, subs.indexOf(sub), sem);
      if (list.length) {
        return `<b>${esc(C.grade(gid).n)} ${esc(sub.n)} ${sem}학기</b> 단원입니다.<br>` +
          list.map((u) => `${u.no}. <a href="${C.unitLink(u)}">${esc(u.t)}</a> — ${esc(u.k)}`).join("<br>") +
          `<br><br>단원 이름을 누르면 <b>교재·개념정리·문제(20×3)</b>가 열립니다.`;
      }
    }
    if (gid && !sub) {
      return `<b>${esc(C.grade(gid).full)}</b> 과정입니다.<br>` +
        subs.map((s, i) => `<a href="#/v/grade/${gid}/${i}/${sem}">${esc(s.n)}</a>`).join(" · ") +
        `<br><br>과목을 고르면 ${sem}학기 단원이 나옵니다. "중1 수학"처럼 과목까지 말해 주세요.`;
    }
    // 개념 검색
    const hits = C.searchConcept(q.replace(/(어떻게|공부|알려줘|설명해|정리해|뭐야|무엇|인가요|일까요|\?)/g, "").trim());
    if (hits.length) {
      const best = hits[0];
      const u = best.u;
      return `<b>${esc(best.n)}</b> — ${esc(best.d || u.k)}<br>` +
        (best.ex ? (/해요|하세요|보세요|말해|구해|찾아|써 보/.test(best.ex) ? `확인 질문) ${esc(best.ex)}<br>` : `예) ${esc(best.ex)}<br>`) : "") +
        `<br>이 내용은 <b>${esc(u.gn)} ${esc(u.sname)} ${u.sem}학기 ${u.no}단원 ‘${esc(u.t)}’</b>에 나옵니다.<br>` +
        `<a href="${C.unitLink(u)}">교재·개념정리 보기</a> · <a href="#/v/unit/${u.id}/quiz">문제 풀기</a>`;
    }
    if (/수학|영어|국어|과학|사회|역사/.test(q) && q.length <= 12) {
      const subjName = q.replace(/[^가-힣]/g, "");
      const s = subs.find((x) => x.n.indexOf(subjName) >= 0);
      if (s) return `<b>${esc(C.grade(gid || me().grade).n)} ${esc(s.n)}</b> 단원을 열어 드릴게요. <a href="#/v/grade/${gid || me().grade}/${subs.indexOf(s)}/${sem}">바로 가기 ›</a>`;
    }
    return "";
  }

  async function wikiAnswer(t) {
    const clean = String(t || "")
      .replace(/[?？!~]/g, " ")
      .replace(/(알려줘|알려 줘|설명해줘|설명해 줘|정리해줘|정리해 줘|무엇인가요|무엇이야|무엇입니까|뭐야|뭐지|누구야|누구인가요|누구세요|어때|어때요|어떻게|공부|궁금해|궁금해요|에 대해|대해서|좀|지금|오늘)/g, " ")
      .replace(/[은는이가을를의에도와과]\)?\s*$/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    /* 자음·모음만 있거나 두 글자 미만이면 백과 검색을 하지 않습니다 */
    if (clean.replace(/\s/g, "").length < 2) return "";
    if (!/[가-힣]{2,}/.test(clean)) return "";
    try {
      const s = await fetch("https://ko.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(clean) + "&srlimit=3&format=json&origin=*", { cache: "no-store" });
      if (!s.ok) return "";
      const sj = await s.json();
      const hits = (sj && sj.query && sj.query.search) || [];
      /* 질문 낱말과 문서 제목이 실제로 겹치는 것만 사용합니다 (엉뚱한 백과 답 방지) */
      const squashed = clean.replace(/\s/g, "");
      const lcs = (a, b) => {
        let best = 0;
        const prev = new Array(b.length + 1).fill(0);
        for (let i = 1; i <= a.length; i++) {
          for (let j = b.length; j >= 1; j--) {
            prev[j] = a[i - 1] === b[j - 1] ? (prev[j - 1] || 0) + 1 : 0;
            if (prev[j] > best) best = prev[j];
          }
          prev[0] = 0;
        }
        return best;
      };
      const hit = hits.find((h) => {
        const title = String(h.title || "").replace(/\s/g, "");
        if (!title) return false;
        const L = lcs(squashed, title);
        if (L < 2) return false;
        return L >= Math.min(3, title.length) || L / title.length >= 0.5;
      });
      if (!hit) return "";
      const title = hit.title;
      const r = await fetch("https://ko.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title) + "?redirect=true", { cache: "no-store" });
      if (!r.ok) return "";
      const j = await r.json();
      const ext = (j.extract || "").trim();
      if (!ext) return "";
      const url = (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || ("https://ko.wikipedia.org/wiki/" + encodeURIComponent(title));
      return `<b>${esc(j.title || title)}</b><br><br>${esc(ext)}<br><br><span class="v11-muted">출처: 한국어 위키백과 (무료 백과) · 실시간 조회</span><br><a href="${url}" target="_blank" rel="noopener">백과사전에서 더 보기 ↗</a>`;
    } catch (e) { return ""; }
  }

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener("click", function (e) {
    const t = e.target.closest("[data-v]");
    if (!t) return;
    const act = t.dataset.v;
    if (act === "back") { e.preventDefault(); back(); return; }
    if (act === "go") { e.preventDefault(); go(t.dataset.href); return; }
    if (act === "print") { e.preventDefault(); window.print(); return; }
    if (act === "tutor") { e.preventDefault(); openBot(); return; }
    if (act === "tutor-close") { e.preventDefault(); closeBot(); return; }
    if (act === "tutor-q") { e.preventDefault(); askBot(t.dataset.q); return; }
    if (act === "unit-open") { go("#/v/unit/" + t.dataset.id); return; }
    if (act === "sem") { go(`#/v/grade/${t.dataset.g}/${t.dataset.s}/${t.dataset.n}`); return; }

    /* 문제 */
    if (act === "quiz-lv") { if (QZ) { QZ.lv = Number(t.dataset.lv); QZ.i = 0; QZ.picks = []; QZ.done = false; QZ.items = C.problems(C.unit(QZ.uid), QZ.lv); } render(); return; }
    if (act === "quiz-pick") { if (!QZ || QZ.picks[QZ.i] != null) return; QZ.picks[QZ.i] = Number(t.dataset.i); render(); return; }
    if (act === "quiz-next") { if (!QZ) return; if (QZ.i >= QZ.items.length - 1) QZ.done = true; else QZ.i++; render(); return; }
    if (act === "quiz-skip") {
      if (!QZ) return;
      QZ.picks[QZ.i] = -1;
      if (QZ.i >= QZ.items.length - 1) QZ.done = true; else QZ.i++;
      render(); return;
    }
    if (act === "quiz-retry") { if (QZ) { QZ.i = 0; QZ.picks = []; QZ.done = false; } render(); return; }

    /* 게임 */
    if (act === "g-char") { G.setup.char = t.dataset.c; render(); return; }
    if (act === "g-sub") { G.setup.si = Number(t.dataset.i); G.setup.unit = "all"; render(); return; }
    if (act === "g-start") { startGame(); return; }
    if (act === "g-answer") { answer(Number(t.dataset.i)); return; }
    if (act === "g-next") {
      if (G.i >= G.qs.length - 1) {
        stopTimer();
        const r = { score: G.score, correct: G.correct, total: G.qs.length, maxCombo: G.maxCombo, char: G.setup.char };
        S.game = S.game || {}; S.game.best = Math.max(S.game.best || 0, r.score); S.game.plays = (S.game.plays || 0) + 1;
        const cu = C.unit(G.setup.unit); S.game.bestUnit = cu ? cu.t : gname(me().grade) + " 전체";
        S.recent = S.recent || []; if (cu && !S.recent.includes(cu.id)) S.recent.push(cu.id);
        reward(Math.round(r.score / 10), cu ? cu.id : null);
        G = { state: "result", result: r };
        render();
      } else { G.i++; G.revealed = false; G.picked = null; G.left = 15; tickTimer(); render(); }
      return;
    }
    if (act === "g-again") { G = { setup: G && G.result ? G.setup : (G.setup || { si: 0, unit: "all", char: "baram" }), state: "setup" }; startGame(); return; }
    if (act === "g-setup") { stopTimer(); G = { state: "setup", setup: (G && G.setup) || { si: 0, unit: "all", char: "baram" } }; render(); return; }

    /* 뉴스 */
    if (act === "news-tab") { G = G || {}; G.newsTab = t.dataset.t; render(); return; }
    /* 도서관 */
    if (act === "lib-lang") { G = G || {}; G.libLang = t.dataset.l; render(); return; }
    if (act === "book-next") { go(`#/v/book/${t.dataset.id}/${Number(t.dataset.p) + 1}`); return; }
    if (act === "book-prev") { go(`#/v/book/${t.dataset.id}/${Math.max(0, Number(t.dataset.p) - 1)}`); return; }

    /* MY */
    if (act === "role") { S.role = t.dataset.r; if (S.role !== "guest" && !S.name) S.name = ""; save(); render(); return; }
    if (act === "logout") { S.role = "guest"; S.name = ""; save(); render(); return; }
    if (act === "kid-pick") { S.active = Number(t.dataset.i); save(); render(); return; }
    if (act === "kid-del") { S.kids.splice(Number(t.dataset.i), 1); if (S.active >= S.kids.length) S.active = Math.max(0, S.kids.length - 1); save(); render(); return; }
    if (act === "kid-add") {
      const nm = document.querySelector("[data-v='kid-name']");
      const gr = document.querySelector("[data-v='kid-grade']");
      const sm = document.querySelector("[data-v='kid-sem']");
      const n = nm ? nm.value.trim() : "";
      if (!n) { if (nm) nm.focus(); return; }
      S.kids.push({ name: n, grade: gr.value, sem: Number(sm.value) });
      S.active = S.kids.length - 1; save(); render(); return;
    }
  });

  document.addEventListener("change", function (e) {
    const t = e.target.closest("[data-v]");
    if (!t) return;
    const act = t.dataset.v;
    if (act === "name") { S.name = t.value.trim(); save(); }
    if (act === "grade") {
      if (S.role === "parent" && S.kids[S.active]) { S.kids[S.active].grade = t.value; }
      else S.grade = t.value;
      save(); go("#/v/me");
    }
    if (act === "sem") {
      if (S.role === "parent" && S.kids[S.active]) S.kids[S.active].sem = Number(t.value);
      else S.sem = Number(t.value);
      save(); go("#/v/me");
    }
    if (act === "g-unit") { if (G && G.setup) { G.setup.unit = t.value; } }
  });

  document.addEventListener("submit", function (e) {
    const f = e.target.closest("[data-v='tutor-form']");
    if (f) { e.preventDefault(); const i = document.getElementById("v11BotInput"); askBot(i ? i.value : ""); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.id !== "v11BotInput") {
      const t = e.target.closest("[data-v='search']");
      if (t) { e.preventDefault(); go("#/v/search?q=" + encodeURIComponent(t.value)); }
    }
    if (e.key === "Enter" && e.target && e.target.id === "v11BotInput") {
      e.preventDefault(); askBot(e.target.value);
    }
  });

  function openBot() {
    const p = document.querySelector(".v11-bot-panel");
    if (!p) return;
    p.hidden = false;
    const log = document.getElementById("v11BotLog");
    if (log && !log.dataset.init) {
      log.dataset.init = "1";
      addBot(`<b>안녕하세요, 삼둥 봇교사예요!</b><br>학년·단원·개념은 물론 인물·역사·과학 상식까지 찾아 답해 드려요.<br>예: “중1의 1단원 핵심요약”, “중1 수학”, “광합성”, “세종대왕”`, false);
    }
    const i = document.getElementById("v11BotInput"); if (i) i.focus();
  }
  function closeBot() { const p = document.querySelector(".v11-bot-panel"); if (p) p.hidden = true; }

  /* ---------------- 토스트 ---------------- */
  let toastT = null;
  function toast(msg) {
    const old = document.querySelector(".v11-toast"); if (old) old.remove();
    clearTimeout(toastT);
    const el = document.createElement("div");
    el.className = "v11-toast"; el.setAttribute("role", "status"); el.textContent = msg;
    document.body.appendChild(el);
    toastT = setTimeout(function () { el.remove(); }, 2200);
  }

  /* ---------------- 화면별 스크롤 기억 ---------------- */
  const SCROLL_KEY = "olbaek.v11.scroll";
  let scrollMap = {};
  try { scrollMap = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "{}") || {}; } catch (e) { scrollMap = {}; }
  let restoring = false;
  let saveT = null;
  let lastBack = 0;
  window.addEventListener("scroll", function () {
    if (restoring) return;
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      try {
        scrollMap[location.hash || "#/v/home"] = window.scrollY;
        sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scrollMap));
      } catch (e) { }
    }, 120);
  }, { passive: true });
  window.addEventListener("popstate", function () { lastBack = Date.now(); });

  /* ---------------- 안드로이드 시스템 뒤로가기 ---------------- */
  function olback() {
    try {
      if (window.OLGAMES && document.querySelector(".olg-wrap")) { window.OLGAMES.close(); return "handled"; }
      const bot = document.querySelector(".v11-bot-panel:not([hidden])");
      if (bot) { bot.hidden = true; return "handled"; }
      const sheet = document.querySelector(".sheet-backdrop");
      if (sheet) { sheet.remove(); return "handled"; }
      const tutor = document.querySelector(".tutor-backdrop");
      if (tutor) { tutor.remove(); return "handled"; }
      const h = location.hash || "#/v/home";
      const isHome = h === "" || h === "#" || h === "#/" || h === "#/home" || h === "#/v/home";
      if (!isHome) {
        if (history.length > 1) history.back();
        else location.hash = "#/v/home";
        return "handled";
      }
      return "exit";
    } catch (e) { return "exit"; }
  }
  window.OLBack = olback;

  /* 라우터 연결 */
  function render() { if (window.OLRender) window.OLRender(); }
  window.OLV11RenderNow = function () {
    const { parts, q } = parse();
    const name = parts[0] || "home";
    window.OLV11.render(name === "v" ? "v" : name, parts, q);
  };
})();
