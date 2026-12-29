/* ==========================================================
   삼둥올백 v11 — 새 앱 화면
   홈 · 학년/학기/단원 · 교재/개념정리/문제 · 뉴스 · 도서관 · 로그인
   ========================================================== */
(function () {
  "use strict";
  const C = window.OLV11C, CH = window.OLV11CHAR, NEWS = window.OLV11NEWS, BOOKS = window.OLV11BOOKS;
  const esc = C.esc;
  const app = () => document.getElementById("app");
  const KEY = ["olbaek", "v11"].join(".");
  const $ = (sel) => document.querySelector(sel);
  /* 2026-12-26 v232 — 피클 앱 밖(삼둥올백 앱 WebView·브라우저)에서 '삼둥올백 매일 영어' 미니앱을 여는 공식 딥링크.
     피클 공개 페이지의 [피클에서 열기] 버튼과 똑같은 주소입니다: pickle://mini-app-store?token=<공개 토큰>.
     ※ v230의 pickle://mini-app?id=<uuid>는 피클 앱 '안'의 카드에서만 쓰는 주소라 밖에서는 열리지 않았습니다. */
  const DAILY_ENGLISH_APP = "pickle://mini-app-store?token=_eAb7xoDKGrSilf4sNSoMg";
  /* 2026-12-25 v230 — 대표님 승인(#90642) 방식 A: 전상숙 대표님 개인 피클 초대장.
     ※ 삼둥올백 웹앱 안(설정 → 시작 안내)에만 사용. 피클 스토어 미니앱 파일은 건드리지 않습니다.
     ※ 2026-12-28 v245 — 스토어 공개 페이지로 빠지던 경로를 없애고 이 초대링크 하나로 통일.
        피클이 없으면 반드시 이 초대링크로 들어와야 대표님 초대 크레딧이 들어옵니다. */
  const DAILY_ENGLISH_INVITE = "https://pickle.com/i/W6DD2JD29KM2";
  /* 전화기 아이콘(흰 원·포인트 컬러 대비) — 홈 배너 버튼과 설정 시트 CTA에 함께 사용 */
  const DE_PHONE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';

  /* ---------------- 상태 ---------------- */
  /* 안드로이드 WebView(앱)에서는 상태바가 화면을 덮으므로 상단 여백을 따로 확보합니다. */
  try {
    const ua = navigator.userAgent || "";
    const cap = !!window.Capacitor || /Capacitor/i.test(ua) || /; wv\)/.test(ua) || /Version\/4\.0/.test(ua);
    if (cap) document.body.classList.add("v11-inapp");
  } catch (e) { }

  const DEF = { role: "guest", name: "", grade: "e6", sem: 1, kids: [], active: 0, seen: {}, recent: [] };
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
      delete out.game;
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
  function go(hash) { if (location.hash === hash) { render(); } else location.hash = hash; }
  /* 2026-12-21 대표님 지시(#76224·#76308) — 뒤로가기(`<`·폰 백버튼)는 항상 '왔던 길'(직전 화면)로.
     해시 기록마다 깊이(history.state.olbaekD)를 적어 두고, 앱 안에 돌아갈 기록이 있으면 history.back(), 길게 열었을 때만 홈으로. */
  let navDepth = 0;
  try { history.replaceState(Object.assign({}, history.state || {}, { olbaekD: 0 }), ""); } catch (e) { }
  window.addEventListener("hashchange", function () {
    const st = history.state;
    if (st && typeof st.olbaekD === "number") navDepth = st.olbaekD;
    else {
      navDepth += 1;
      try { history.replaceState(Object.assign({}, st || {}, { olbaekD: navDepth }), ""); } catch (e) { }
    }
  });
  function back() { if (navDepth > 0) history.back(); else go("#/v/home"); }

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
      if (name === "en-level-test") { if (window.OLENLEVEL && window.OLENLEVEL.render(p, q)) return true; }
      if (name === "home" || !name) return paintHome();
      if (name === "course") return paintGrade(p[1] || me().grade, Number(p[2] || 0), null);
      if (name === "unit") return paintGrade(p[1] || me().grade, 0, null);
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
    if (a === "news") return paintNews();
    if (a === "world") { if (window.OLWORLD && window.OLWORLD.render(p, q)) return true; }
    if (a === "library" || a === "book") {
      if (window.OLLIB && window.OLLIB.render && window.OLLIB.render(p, q)) return true;
    }
    if (a === "library") return paintLibrary();
    if (a === "book") return paintReader(p[2], Number(p[3] || 0));
    if (a === "me") return paintMe(p[2] || "");
    if (a === "math") { if (window.OLMATH && window.OLMATH.render(p, q)) return true; }
    if (a === "eng") { if (window.OLENG && window.OLENG.render(p, q)) return true; }
    if (a === "kor" || a === "soc" || a === "sci") { if (window.OLKS && window.OLKS.render(p, q)) return true; }
    if (a === "hanja") { if (window.OLHANJA && window.OLHANJA.render(p, q)) return true; }
    if (a === "en-library" || a === "en-book") { if (window.OLENLIB && window.OLENLIB.render(p, q)) return true; }
    if (a === "search") return paintSearch(q.get("q") || "");
    return paintHome();
  }

  /* ---------------- 공통 뼈대 ---------------- */
  function nav(active) {
    const items = [
      ["home", "홈", "⌂", "#/v/home"],
      ["grade", "공부", "▤", "#/v/grade/" + me().grade],
      ["library", "도서관", "📚", "#/v/library"],
      ["me", "내 정보", "☺", "#/v/me"]
    ];
    return `<nav class="v11-tabs" aria-label="주요 메뉴">${items.map(([k, n, ic, href]) =>
      `<a href="${href}" ${active === k ? 'aria-current="true"' : ""}><b>${ic}</b><span>${n}</span></a>`).join("")}</nav>`;
  }
  /* ---------- 배경음악 버튼 (뮤직티 정식 발매 5곡) ----------
     상단 헤더: [♪ 음악감상 ⏭] · 홈 상단: 작은 음표 버튼(길게 누르면 다음 곡)
     2026-12-09 · 글자는 곡 이름 대신 항상 '음악감상' — 곡이 바뀔 때마다 헤더 폭이 흔들리지 않게 */
  const BGM_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="16" r="2.2"/></svg>';
  function bgmMini(cls) {
    const m = window.OLMedia;
    const on = !!(m && m.bgm.on);
    const nm = m ? (m.TRACKS[m.bgm.i].s || m.TRACKS[m.bgm.i].t) : "음악";
    return `<button class="v11-bgm ${cls || ""}${on ? " is-on" : ""}" data-act="bgm-toggle" data-bgm-hold="1" type="button" aria-pressed="${on}" aria-label="음악감상 — 배경음악 켜기·끄기" title="뮤직티 · ${esc(nm)}">
      <span class="v11-bgm__ico">${BGM_ICO}</span>
      <span class="v11-bgm__nm">음악감상</span>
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

  const SUB_ICON = { "국어": "📖", "수학": "➗", "영어": "🔤", "과학": "🔬", "사회": "🌏", "도덕": "🤝", "역사": "🏛️", "음악": "🎵", "미술": "🎨", "체육": "⚽", "통합교과": "🧩", "한글": "가", "수·연산": "➗", "영어(파닉스)": "🔤", "영어(기초)": "🔤", "영어(심화)": "🔤", "동화·독서": "📚" };
  /* v12 전과목 단원 화면으로 이어지는 과목 (사회·한국사·세계사 분리) */
  const V12SUB = { "국어": "kor", "수학": "math", "영어": "eng", "사회": "soc", "과학": "sci", "한국사": "his", "세계사": "wh" };
  function v12sub(name) { const k = String(name || "").replace(/\(.*\)/, "").trim(); return V12SUB[k] || ""; }
  function paintHome() {
    const g = me().grade, sem = me().sem || 1;
    const rec = recUnit();
    const t = todayInfo();
    const xp = S.xp || 0;
    const streak = streakCount();
    const pct = Math.min(100, Math.round((t.units / t.target) * 100));
    const startAt = rec ? "#/v/unit/" + rec.id : "#/v/grade/" + g;
    /* 홈 12버튼 — 2026-12-21 #77263·#77325·#77365 대표님 지시, #77495 12번째 칸 '정보블로그'(삼둥올백 공식 블로그 새 창):
       사회·한국사 분리, 세계사는 과목 화면으로, 수학·한국사·사회 그림 아이콘, 12번째 칸 '정보블로그'
       국어 · 수학 · 사회 · 과학 / 영어 · 한국사 · 세계사 · 한자 / 도서관 · 영어도서관 · 스케줄짜기 / 정보블로그 (4열×3줄) */
    const ICO_MATH = '<img class="h2-svg" src="assets/images/v11/icon-math.svg" alt="">';
    const ICO_SOC = '<img class="h2-svg" src="assets/images/v11/icon-soc.svg" alt="">';
    const ICO_FLAG = '<img class="h2-svg" src="assets/images/v11/icon-flag.svg" alt="">';
    const ICO_BLOG = '<img class="h2-svg" src="assets/images/v11/icon-blog.svg" alt="">';
    const tileHTML = (href, icon, label, sub, iconCls, ext) =>
      `<a class="h2-tile" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ""}><b${iconCls ? ` class="${iconCls}"` : ""}>${icon}</b><span>${label}</span>${sub ? `<small class="h2-tsub">${sub}</small>` : ""}</a>`;
    const tiles =
      tileHTML("#/v12/kor", "📖", "국어") +
      tileHTML("#/v12/math", ICO_MATH, "수학") +
      tileHTML("#/v12/soc", ICO_SOC, "사회") +
      tileHTML("#/v12/sci", "🔬", "과학") +
      tileHTML("#/v12/eng", "🔤", "영어") +
      tileHTML("#/v12/his", ICO_FLAG, "한국사") +
      tileHTML("#/v12/wh", "🌍", "세계사") +
      tileHTML("#/v/hanja", "漢", "한자", "", "h2-hanja") +
      tileHTML("#/v/library", "📚", "도서관") +
      tileHTML("#/v/en-library", "📗", "영어도서관") +
      tileHTML("#/roadmap?mode=schedule", "🗓️", "스케줄짜기") +
      tileHTML("https://samdungolbaek.blogspot.com/", ICO_BLOG, "정보블로그", "", "", true);
    const body = `
      <div class="h2-home">
        <div class="h2-top">
          <div class="h2-brand"><i>백</i>삼둥올백</div>
          <div class="h2-stats">
            ${bgmMini("v11-bgm--home")}
            <span class="h2-stat">🔥 <b>${streak}</b>일</span>
            <span class="h2-stat">⭐ <b>${xp.toLocaleString()}</b> XP</span>
            <a class="h2-me" href="#/v/me">${S.role === "guest" ? "로그인" : esc(who())}</a>
          </div>
        </div>

        <section class="h2-today">
          <div class="h2-today-top">
            <div class="eyebrow">오늘도 올백 도전!</div>
          </div>
          <h1>전과목 올백이 쏟아진다!!</h1>
          <p>${esc(gname(g))} · ${sem}학기 · 오늘 ${t.units}단원 완료</p>
          <img class="h2-char" src="assets/images/v11/trio_cheer.png" alt="공부를 응원하는 삼둥이 캐릭터">
          <div class="h2-bar"><i style="width:${Math.max(6, pct)}%"></i></div>
          <div class="meta">오늘의 학습 진행률 ${pct}% · 목표 ${t.target}단원</div>
          <div class="h2-cta-row">
            <a class="h2-cta" href="${startAt}">${t.units ? "이어서 공부하기" : "공부 시작하기"} ›</a>
            <a class="h2-cta h2-cta--call" href="${DAILY_ENGLISH_INVITE}" target="_blank" rel="noopener noreferrer" data-v="daily-en" aria-label="전화영어 열기"><span class="h2-call-badge" aria-hidden="true">${DE_PHONE_SVG}</span><span class="h2-call-tx">전화영어</span><span class="h2-call-go" aria-hidden="true">›</span></a>
          </div>
        </section>

        ${(window.OLWORLD && window.OLWORLD.rankStrip) ? window.OLWORLD.rankStrip() : ""}

        <section class="h2-sec">
          <div class="h2-sec-head"><h2>무엇을 공부할까요?</h2><a href="#/v/grade/${g}">전체 ›</a></div>
          <div class="h2-grid">${tiles}</div>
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
          <div class="h2-sec-head"><h2>공부 도구 · 소식</h2><a href="#/v/news">뉴스 ›</a></div>
          <div class="h2-links">
            <a href="https://samdungolbaek.blogspot.com/" target="_blank" rel="noopener">✍️ 개념정리 블로그</a>
            <a href="https://www.youtube.com/@삼둥올백" target="_blank" rel="noopener">📺 삼둥올백 유튜브</a>
            <a href="${startAt}">✏️ 문제풀이</a>
            <a href="#/v/world">🌍 세계 독서 지도</a>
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
  /* 2026-12-21 대표님 지시(#76322) — 고3(수능): 과목 이름으로 수능·모평 영역을 찾습니다 */
  function csatAreaBySubject(name) {
    const n = String(name || "");
    if (/^국어/.test(n)) return "kor";
    if (/^수학/.test(n)) return "math";
    if (/^영어/.test(n)) return "eng";
    if (/^사회|^국사|^한국사|^세계사|^역사|^통합사회/.test(n)) return "his";
    if (/^과학/.test(n)) return "tamgu";
    return "";
  }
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
        ${courses.map((x) => `<a class="v11-sem ${x.id === g.id ? "on" : ""}" href="#/v/grade/${x.id}/0/${sems}">${x.id === "h3" ? "고3(수능)" : x.n}</a>`).join("")}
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
      ${g.id === "h3" ? `<a class="v11-card" href="#/v12/csat${csatAreaBySubject(s && s.n) ? "?area=" + csatAreaBySubject(s.n) : ""}" style="display:flex;align-items:center;gap:10px;margin-bottom:8px;background:#FFF7E6;border-color:#F3E2BC">
        <span style="font-size:22px">🎯</span>
        <span style="flex:1"><b style="font-size:14px">고3(수능) · 수능·모평</b>
          <span class="v11-muted" style="display:block">${esc(s ? s.n : "")} 수능 영역 문항·시간과 단원 문제</span></span>
        <span style="font-size:18px;opacity:.6">›</span></a>` : ""}
      ${(() => {
        if (!window.OLConcept || !s) return "";
        return OLConcept.rangesHTML(g.id, s.n, g.n);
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

  /* ---------------- 화면 상태 (뉴스 탭 · 도서관 언어) ---------------- */
  let G = null;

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
        <div class="v11-card olr-menu">
          <strong>과목별 학습 분석표</strong>
          <div class="olr-grid">
            ${[["kor","국어","📖"],["math","수학","🧮"],["eng","영어","🔤"],["soc","사회","🌏"],["sci","과학","🔬"],["his","한국사","🏛️"],["wh","세계사","🌍"]].map(([id,n,ic]) =>
              `<a href="#/v12/report/${id}"><span aria-hidden="true">${ic}</span>${n}</a>`).join("")}
          </div>
          <div class="v11-muted">이 기기에 저장된 단원 시험을 모아 보여 줍니다.</div>
        </div>
      </div>

      <div class="v11-sec">
        <div class="v11-src">
          <a href="#/v/library"><b>책</b>도서관</a>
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
          ${["사대문명", "중2 세계사", "중1 수학", "분수의 나눗셈", "광합성", "세종대왕", "내 진도 어때?"].map((x) => `<button data-v="tutor-q" data-q="${esc(x)}">${esc(x)}</button>`).join("")}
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
      /* 2026-12-26 — 봇교사: 위키·일반 답변보다 먼저 앱 안의 전과목 단원 자료에서 찾습니다 (사대문명 → 중1 세계사 문명의 발생) */
      html = (window.OLBOT ? window.OLBOT.answer(t) : "") || curriculumAnswer(t);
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
    if (act === "daily-en") { e.preventDefault(); openDailyEnglish(); return; }
    if (act === "daily-en-close") { e.preventDefault(); closeDailyEnglish(); return; }
    /* 2026-12-25 v230 — 전화영어 설정 시트(대상·수업 방식·맞춤 규칙·요약 복사 → 시작 안내) */
    if (act === "de-course") { e.preventDefault(); deSetCourse(t.dataset.val); return; }
    if (act === "de-day") { e.preventDefault(); deToggleDay(t.dataset.val); return; }
    if (act === "de-ampm") { e.preventDefault(); deSetAmpm(t.dataset.val); return; }
    if (act === "de-length") { e.preventDefault(); deSetLength(t.dataset.val); return; }
    if (act === "de-mode") { e.preventDefault(); deSetMode(t.dataset.val); return; }
    if (act === "de-rule") { e.preventDefault(); deToggleRule(t.dataset.key); return; }
    if (act === "de-copy") { e.preventDefault(); deCopy(); return; }
    if (act === "de-start") { e.preventDefault(); deStart(); return; }
    if (act === "de-open-setup") { e.preventDefault(); deOpenSetup(); return; }
    /* 2026-12-26 v232 — [피클에서 바로 열기]: 기본 링크 이동(피클 딥링크)은 그대로 두고, 안 열리면 공개 페이지로 넘긴다 */
    if (act === "de-open-app") { deOpenPickleApp(); return; }
    if (act === "de-back-setup") { e.preventDefault(); deBackSetup(); return; }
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

  /* 2026-12-27 — 봇교사 답변 안의 화면 링크를 누르면, 봇 패널 기록({olbaekBot})을 먼저 한 칸 닫고 그 화면으로 간다.
     (패널을 연 채 링크로 넘어가면 기록에 패널 칸이 남아, 뒤로가기를 한 번 눌러도 화면이 그대로인 '빈 뒤로가기'가 생김) */
  document.addEventListener("click", function (e) {
    const a = e.target.closest && e.target.closest(".v11-bot-panel a[href^='#']");
    if (!a) return;
    const st = history.state || {};
    const href = a.getAttribute("href");
    if (!st.olbaekBot || !href || href === location.hash) return;
    e.preventDefault();
    window.addEventListener("popstate", function () { location.hash = href; }, { once: true });
    history.back();
  });

  document.addEventListener("change", function (e) {
    const t = e.target.closest("[data-v]");
    if (!t) return;
    const act = t.dataset.v;
    if (act === "name") { S.name = t.value.trim(); save(); }
    /* 2026-12-29 v246 — 전화영어 설정: 시·분 선택과 전화번호 입력 */
    if (act === "de-hour") {
      const p = deHMParts(deHM()); const v = Number(t.value);
      if (v >= 1 && v <= 12) { deSetHM(p.ap, v, p.m); deSave(); deRender(); }
      return;
    }
    if (act === "de-min") {
      const p = deHMParts(deHM()); const v = Number(t.value);
      if (v >= 0 && v <= 59) { deSetHM(p.ap, p.h12, v); deSave(); deRender(); }
      return;
    }
    if (act === "de-phone") { DES.phone = String(t.value || "").replace(/[^0-9+\-() ]/g, "").slice(0, 20); deSave(); deUpdateSummary(); return; }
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
  });

  /* 2026-12-29 v246 — 전화번호 입력 중에도 예약 프롬프트를 바로 갱신(입력 칸은 그대로 두어 초점 유지) */
  document.addEventListener("input", function (e) {
    const t = e.target.closest("[data-v='de-phone']");
    if (!t) return;
    DES.phone = String(t.value || "").replace(/[^0-9+\-() ]/g, "").slice(0, 20);
    deSave(); deUpdateSummary();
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

  /* ==========================================================
     2026-12-25 v230 — 📞 삼둥올백 매일 영어 설정 시트 (대표님 승인 #90642 · 방식 A)
     ① 홈 배너 [전화영어] → 앱 안 설정 화면(대상 · 수업 방식 · 맞춤 규칙 · 요약 복사)
     ② [설정 완료 · 전화영어 시작하기] → 피클 있음(앱 딥링크 · 웹) / 피클 없음(대표님 초대장)
     설정값은 이 기기 localStorage(olbaek.de.setup.v1)에 저장됩니다.
     ========================================================== */
  const DE_KEY = "olbaek.de.setup.v1";
  const DE_COURSES = [
    { id: "phonics", label: "유아 파닉스", mode: "video", rules: ["warmup", "wait", "moretalk", "allwords"] },
    { id: "student", label: "초·중·고 학생", mode: "video", rules: ["wait", "allwords", "help", "recap"] },
    { id: "adult", label: "성인 회화", mode: "video", rules: ["moretalk", "help", "wait", "recap"] }
  ];
  /* 2026-12-29 v246 — 수업 방식 이름에서 '브리핑·화상'처럼 채팅/영상으로 오해되는 말을 빼고, 전화 통화로 진행한다는 점을 분명히 */
  const DE_MODES = [
    { id: "news", ico: "📰", label: "뉴스 토론", tag: "선택", desc: "전화 통화로 오늘 뉴스 주제 영어 토론", say: "오늘 뉴스 주제로 영어 토론" },
    { id: "photo", ico: "📷", label: "교재·사진 복습", tag: "선택", desc: "전화 통화로 교재·문제집 사진 본문·단어까지", say: "교재·문제집 사진으로 본문·단어 복습" },
    { id: "video", ico: "💬", label: "전화 프리토킹", tag: "추천", desc: "교재 없이 안부 수다 → 역할극 → 자유 대화", say: "교재 없이 안부 수다 → 역할극 → 자유 대화" }
  ];
  const DE_RULES = [
    { key: "warmup", label: "시작 2~3분 가벼운 안부 수다" },
    { key: "wait", label: "생각·멈춤도 끝까지 기다려 주기" },
    { key: "moretalk", label: "학생 발화량이 더 많게" },
    { key: "allwords", label: "교재 아래 단어까지 확인" },
    { key: "help", label: "막히면 문장 완성 돕기" },
    { key: "recap", label: "끝나면 표현·단어·원문+뜻 정리" }
  ];
  const DE_DAYS = [
    { k: "mon", t: "월" }, { k: "tue", t: "화" }, { k: "wed", t: "수" },
    { k: "thu", t: "목" }, { k: "fri", t: "금" }, { k: "sat", t: "토" }, { k: "sun", t: "일" }
  ];
  const DE_LENGTHS = ["5", "10", "15", "20"];
  function deDefaultDays() { return { mon: true, tue: true, wed: true, thu: true, fri: true, sat: false, sun: false }; }
  function deValidHM(s) { return typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s); }
  function deDefault(courseId) {
    const c = DE_COURSES.find(function (x) { return x.id === courseId; }) || DE_COURSES[0];
    const rules = {};
    DE_RULES.forEach(function (r) { rules[r.key] = c.rules.indexOf(r.key) !== -1; });
    return { course: c.id, mode: c.mode, rules: rules };
  }
  function deLoad() {
    const base = deDefault("phonics");
    base.days = deDefaultDays(); base.time = "07:00"; base.length = "10"; base.phone = "";
    try {
      const raw = JSON.parse(localStorage.getItem(DE_KEY) || "null");
      if (!raw || typeof raw !== "object") return base;
      const course = DE_COURSES.some(function (c) { return c.id === raw.course; }) ? raw.course : base.course;
      const d = deDefault(course);
      const mode = DE_MODES.some(function (m) { return m.id === raw.mode; }) ? raw.mode : d.mode;
      const rules = {};
      DE_RULES.forEach(function (r) { rules[r.key] = (raw.rules && typeof raw.rules[r.key] === "boolean") ? raw.rules[r.key] : d.rules[r.key]; });
      const days = {};
      DE_DAYS.forEach(function (x) { days[x.k] = (raw.days && typeof raw.days[x.k] === "boolean") ? raw.days[x.k] : base.days[x.k]; });
      if (!DE_DAYS.some(function (x) { return days[x.k]; })) days.mon = true;
      const time = deValidHM(raw.time) ? raw.time : "07:00";
      const length = DE_LENGTHS.indexOf(String(raw.length)) !== -1 ? String(raw.length) : "10";
      const phone = typeof raw.phone === "string" ? raw.phone.replace(/[^0-9+\-() ]/g, "").slice(0, 20) : "";
      return { course: course, mode: mode, rules: rules, days: days, time: time, length: length, phone: phone };
    } catch (e) { return base; }
  }
  let DES = deLoad();
  let deStep = 1;
  function deSave() { try { localStorage.setItem(DE_KEY, JSON.stringify(DES)); } catch (e) { } }
  function deCourse() { return DE_COURSES.find(function (c) { return c.id === DES.course; }) || DE_COURSES[0]; }
  function deMode() { return DE_MODES.find(function (m) { return m.id === DES.mode; }) || DE_MODES[0]; }
  function deHM() { return deValidHM(DES.time) ? DES.time : "07:00"; }
  function deHMParts(hm) {
    const p = hm.split(":"); const h = Number(p[0]), m = Number(p[1]);
    return { ap: h < 12 ? "am" : "pm", h12: (h % 12 === 0 ? 12 : h % 12), m: m };
  }
  function deSetHM(ap, h12, m) {
    if (!(h12 >= 1 && h12 <= 12) || !(m >= 0 && m <= 59)) return;
    const h24 = (h12 % 12) + (ap === "pm" ? 12 : 0);
    DES.time = (h24 < 10 ? "0" : "") + h24 + ":" + (m < 10 ? "0" : "") + m;
  }
  function deDayShort() {
    const on = DE_DAYS.filter(function (d) { return DES.days[d.k]; });
    if (on.length === 7) return "매일";
    if (on.length === 5 && DES.days.mon && DES.days.tue && DES.days.wed && DES.days.thu && DES.days.fri) return "월~금";
    return on.map(function (d) { return d.t; }).join("·");
  }
  function deDayFull() {
    const s = deDayShort();
    return (s === "매일" || s === "월~금") ? (s === "월~금" ? "월~금요일" : s) : (s + "요일");
  }
  function deTimeLabel() {
    const p = deHMParts(deHM());
    return (p.ap === "am" ? "오전 " : "오후 ") + p.h12 + "시" + (p.m ? " " + p.m + "분" : "");
  }
  function deHourOptions() {
    const p = deHMParts(deHM()); let s = "";
    for (let h = 1; h <= 12; h++) s += '<option value="' + h + '"' + (h === p.h12 ? " selected" : "") + '>' + h + '</option>';
    return s;
  }
  function deMinOptions() {
    const p = deHMParts(deHM()); let s = "";
    for (let m = 0; m < 60; m++) { const v = (m < 10 ? "0" : "") + m; s += '<option value="' + v + '"' + (m === p.m ? " selected" : "") + '>' + v + '</option>'; }
    return s;
  }
  /* 2026-12-29 v246 — 대표님 지시: 채팅 브리핑으로 잘못 예약되던 문제를 고쳐,
     어떤 새 피클이 읽어도 '지정 요일·시각에 이 번호로 실제 음성 전화(phone)'만 예약하도록 고친 프롬프트 */
  function deSummaryText() {
    const c = deCourse(), m = deMode();
    const on = DE_RULES.filter(function (r) { return DES.rules[r.key]; }).map(function (r) { return r.label; });
    const phone = String(DES.phone || "").trim();
    const hm = deHM();
    return "채팅 메시지/뉴스/텍스트 브리핑 절대 금지! 지정한 요일·시각(" + deDayShort() + " " + hm + ")에 아래 전화번호로 실제 음성 전화(phone)를 걸어 주세요.\n" +
      "\n" +
      "[전화 예약 정보]\n" +
      "· 내 전화번호: " + (phone ? phone : "아직 없음 → 먼저 내 전화번호를 물어본 뒤 저장해 주세요") + "\n" +
      "· 전화 거는 요일: " + deDayFull() + "\n" +
      "· 전화 거는 시각: " + deTimeLabel() + " (" + hm + ")\n" +
      "· 수업 대상·수준: " + c.label + "\n" +
      "· 수업 방식·주제: " + m.label + " — " + m.say + " (전화 통화로 진행)\n" +
      "· 수업 시간: " + DES.length + "분\n" +
      "· 맞춤 수업 규칙: " + (on.length ? on.join(" / ") : "선택 없음") + "\n" +
      "\n" +
      "[꼭 지켜 주세요]\n" +
      "1. 예약 시각이 되면 채팅으로 대본·뉴스를 보내지 말고, 반드시 그 번호로 실제 전화 통화를 걸어 영어로 대화(프리토킹/수업)해 주세요.\n" +
      "2. 채팅으로 영어 뉴스·질문지·텍스트 브리핑을 보내는 것은 절대 금지입니다. 전화 통화만 해 주세요.\n" +
      "3. 전화 예약 등록을 마친 뒤, 실제 전화 발신으로 설정됐는지(채팅 알림 아님!) 사용자에게 확인해 주세요." +
      (phone ? "" : "\n4. 전화번호가 비어 있으니 먼저 내 전화번호를 물어본 뒤 저장해 주세요.");
  }
  function deBodyHTML() {
    const onCount = DE_RULES.filter(function (r) { return DES.rules[r.key]; }).length;
    const hp = deHMParts(deHM());
    return '' +
      '<div class="de-sec">' +
        '<div class="de-sec-title"><h4>대상</h4><span>누구와 수업할까요?</span></div>' +
        '<div class="de-chips" role="group" aria-label="대상 선택">' +
          DE_COURSES.map(function (x) {
            return '<button type="button" class="de-chip" data-v="de-course" data-val="' + x.id + '" aria-pressed="' + (x.id === DES.course) + '">' + esc(x.label) + '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="de-sec">' +
        '<div class="de-sec-title"><h4>요일 · 시간</h4><span class="de-count">' + esc(deDayShort() + " " + deTimeLabel() + " · " + DES.length + "분") + '</span></div>' +
        '<div class="de-sch">' +
          '<div class="de-days" role="group" aria-label="전화 거는 요일">' +
            DE_DAYS.map(function (d) {
              return '<button type="button" class="de-day" data-v="de-day" data-val="' + d.k + '" aria-pressed="' + (!!DES.days[d.k]) + '" aria-label="' + d.t + '요일">' + d.t + '</button>';
            }).join("") +
          '</div>' +
          '<div class="de-timerow">' +
            '<div class="de-ampm" role="group" aria-label="오전 오후">' +
              '<button type="button" class="de-tchip" data-v="de-ampm" data-val="am" aria-pressed="' + (hp.ap === "am") + '">오전</button>' +
              '<button type="button" class="de-tchip" data-v="de-ampm" data-val="pm" aria-pressed="' + (hp.ap === "pm") + '">오후</button>' +
            '</div>' +
            '<select class="de-tsel" data-v="de-hour" aria-label="시">' + deHourOptions() + '</select><span class="de-tunit">시</span>' +
            '<select class="de-tsel" data-v="de-min" aria-label="분">' + deMinOptions() + '</select><span class="de-tunit">분</span>' +
          '</div>' +
          '<div class="de-lenrow">' +
            '<span class="de-tunit">수업</span>' +
            '<div class="de-len" role="group" aria-label="수업 시간">' +
              DE_LENGTHS.map(function (l) {
                return '<button type="button" class="de-tchip" data-v="de-length" data-val="' + l + '" aria-pressed="' + (DES.length === l) + '">' + l + '분</button>';
              }).join("") +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="de-sec">' +
        '<div class="de-sec-title"><h4>내 전화번호</h4><span>선택 · 비워 두면 피클이 먼저 물어봐요</span></div>' +
        '<input class="de-phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" data-v="de-phone" placeholder="예: 010-0000-0000" aria-label="내 전화번호" value="' + esc(DES.phone || "") + '">' +
      '</div>' +
      '<div class="de-sec">' +
        '<div class="de-sec-title"><h4>수업 방식</h4><span>하나를 골라 주세요</span></div>' +
        '<div class="de-modes" role="group" aria-label="수업 방식 선택">' +
          DE_MODES.map(function (x) {
            return '<button type="button" class="de-mode" data-v="de-mode" data-val="' + x.id + '" aria-pressed="' + (x.id === DES.mode) + '">' +
              '<span class="de-mico" aria-hidden="true">' + x.ico + '</span>' +
              '<span class="de-mtx"><b>' + esc(x.label) + '</b><small>' + esc(x.desc) + '</small></span>' +
              '<em class="de-badge de-badge--' + x.id + '">' + esc(x.tag) + '</em>' +
            '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="de-sec">' +
        '<div class="de-sec-title"><h4>맞춤 수업 규칙</h4><span class="de-count">' + onCount + '개 켜짐</span></div>' +
        '<div class="de-rules" role="group" aria-label="맞춤 수업 규칙">' +
          DE_RULES.map(function (r) {
            return '<button type="button" class="de-rule" data-v="de-rule" data-key="' + r.key + '" aria-pressed="' + (!!DES.rules[r.key]) + '">' +
              '<span class="de-sw" aria-hidden="true"></span>' +
              '<span class="de-rtx"><b>' + esc(r.label) + '</b></span>' +
            '</button>';
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="de-sec de-sumsec">' +
        '<div class="de-sec-title"><h4>피클에게 보낼 예약 프롬프트</h4><button type="button" class="de-copy" data-v="de-copy">프롬프트 복사</button></div>' +
        '<div class="de-summary" id="deSummary">' + esc(deSummaryText()) + '</div>' +
        '<p class="de-sumtip">복사해서 피클 채팅에 붙여 넣으면 실제 전화 예약으로 등록돼요.</p>' +
      '</div>';
  }
  /* 2026-12-28 v245 — 대표님 지시(#95574·#95590): "쓸데없는 글씨는 빼고 딱 버튼 2개"
     설정 완료 → [1. 피클 있어요 · 바로 시작](공식 딥링크, 1.8초 폴백도 대표님 초대링크)
     → 한 줄 안내 → [2. 피클 없어요 · 초대링크로 바로 시작](대표님 초대링크) → 맨 아래 작은 보안 안내 1줄 */
  function deQuickHTML(fromSetup) {
    return '' +
      '<div class="de-launch de-quick">' +
        '<a class="de-btn de-btn--app de-btn--big" href="' + DAILY_ENGLISH_APP + '" data-v="de-open-app" aria-label="피클 앱에서 삼둥올백 매일 영어 바로 시작">' + DE_PHONE_SVG + '피클 있어요 · 바로 시작</a>' +
        '<p class="de-apptip">열리면 <b>[지금 바로 영어 시작하기]</b> → <b>[보내기]</b> 누르면 바로 시작돼요</p>' +
        '<a class="de-btn de-btn--invite de-btn--big" href="' + DAILY_ENGLISH_INVITE + '" target="_blank" rel="noopener noreferrer">피클 없어요 · 초대링크로 바로 시작</a>' +
        '<p class="de-fineprint">피클 보안상 [보내기] 확인창이 한 번 뜰 수 있어요.</p>' +
        (fromSetup
          ? '<button type="button" class="de-back" data-v="de-back-setup">‹ 설정으로 돌아가기</button>'
          : '<div class="de-more"><button type="button" class="de-more-btn" data-v="de-open-setup">앱에서 미리 과정·시간 고르기 ›</button></div>') +
      '</div>';
  }
  function deSheetHTML() {
    const step1 = deStep === 1;
    const quick = (deStep === 0 || deStep === 2);
    return '' +
      '<div class="de-sheet-head">' +
        '<div class="modal-grip"></div>' +
        '<button type="button" class="de-x" data-v="daily-en-close" aria-label="닫기">✕</button>' +
        '<h3 id="deTitle">삼둥올백 매일 영어</h3>' +
      '</div>' +
      '<div class="de-body">' + (quick ? deQuickHTML(deStep === 2) : deBodyHTML()) + '</div>' +
      (step1
        ? '<div class="de-foot"><button type="button" class="de-cta" data-v="de-start">' + DE_PHONE_SVG + '설정 완료 · 전화영어 시작하기</button></div>'
        : '');
  }
  function openDailyEnglish() {
    const old = document.querySelector(".sheet-backdrop.de-backdrop");
    if (old) old.remove();
    DES = deLoad();
    deStep = 1;   /* v245 — 홈 [전화영어] → 바로 설정 화면 */
    const bd = document.createElement("div");
    bd.className = "sheet-backdrop de-backdrop";
    bd.innerHTML = '<div class="modal de-sheet" role="dialog" aria-modal="true" aria-labelledby="deTitle" tabindex="-1">' + deSheetHTML() + '</div>';
    bd.addEventListener("click", function (e) { if (e.target === bd) closeDailyEnglish(); });
    document.body.appendChild(bd);
    try { history.pushState({ olbaekModal: 1, de: 1, olbaekD: navDepth }, "", location.hash || "#/v/home"); } catch (e) { }
  }
  function closeDailyEnglish() {
    const bd = document.querySelector(".sheet-backdrop.de-backdrop");
    if (!bd) return;
    if (history.state && history.state.de) { history.back(); return; }
    bd.remove();
  }
  function deRender(scrollTop) {
    const sheet = document.querySelector(".de-sheet");
    if (!sheet) return;
    const body = sheet.querySelector(".de-body");
    const y = (scrollTop == null) ? (body ? body.scrollTop : 0) : scrollTop;
    sheet.innerHTML = deSheetHTML();
    const nb = sheet.querySelector(".de-body");
    if (nb) nb.scrollTop = y;
  }
  function deSetCourse(id) {
    const c = DE_COURSES.find(function (x) { return x.id === id; });
    if (!c || DES.course === id) return;
    const d = deDefault(id);   /* 과정을 바꾸면 그 과정에 맞는 추천 방식·규칙으로 (요일·시간·전화번호는 유지) */
    DES.course = d.course; DES.mode = d.mode; DES.rules = d.rules;
    deSave(); deRender();
  }
  function deToggleDay(k) {
    if (!DE_DAYS.some(function (d) { return d.k === k; })) return;
    const onCount = DE_DAYS.filter(function (d) { return DES.days[d.k]; }).length;
    if (DES.days[k] && onCount <= 1) return;
    DES.days[k] = !DES.days[k]; deSave(); deRender();
  }
  function deSetAmpm(ap) {
    const p = deHMParts(deHM());
    if (ap === p.ap) return;
    deSetHM(ap, p.h12, p.m); deSave(); deRender();
  }
  function deSetLength(v) {
    if (DE_LENGTHS.indexOf(v) === -1 || DES.length === v) return;
    DES.length = v; deSave(); deRender();
  }
  function deUpdateSummary() {
    const sum = document.getElementById("deSummary");
    if (sum) sum.textContent = deSummaryText();
  }
  function deSetMode(id) {
    if (!DE_MODES.some(function (m) { return m.id === id; })) return;
    DES.mode = id; deSave(); deRender();
  }
  function deToggleRule(key) {
    if (!DE_RULES.some(function (r) { return r.key === key; })) return;
    DES.rules[key] = !DES.rules[key]; deSave(); deRender();
  }
  function deCopy() {
    const txt = deSummaryText();
    const done = function () { toast("전화영어 예약 프롬프트를 복사했어요"); };
    const fail = function () {
      try {
        const ta = document.createElement("textarea");
        ta.value = txt; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.left = "-9999px";
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand("copy"); ta.remove();
        if (ok) done(); else toast("복사가 안 돼요. 요약을 길게 눌러 복사해 주세요");
      } catch (e) { toast("복사가 안 돼요. 요약을 길게 눌러 복사해 주세요"); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done).catch(fail);
    } else fail();
  }
  function deStart() {
    deSave();
    deStep = 2;
    deRender(0);
  }
  function deBackSetup() {
    deStep = 1;
    deRender(0);
  }
  function deOpenSetup() {
    deStep = 1;
    deRender(0);
  }
  /* 2026-12-26 v232 → 2026-12-28 v245 — [피클 있어요 · 바로 시작] 이 앱(WebView)·브라우저 모두에서 실제 피클 미니앱으로 열리게.
     ① 링크 기본 동작: 공식 딥링크(pickle://mini-app-store?token=…) → 피클 앱이 미니앱을 엽니다.
     ② 1.8초 안에 화면이 그대로면(피클 앱이 없거나 딥링크를 받지 못하면) 대표님 초대링크로 넘깁니다.
        (예전에는 스토어 공개 페이지로 빠져 초대 크레딧이 새는 원인이었음 → 초대링크로 통일) */
  let deOpenT = null;
  function deOpenPickleCancel() { if (deOpenT) { clearTimeout(deOpenT); deOpenT = null; } }
  function deOpenPickleApp() {
    deOpenPickleCancel();
    const leave = function () {
      deOpenT = null;
      if (document.hidden) return;
      try { window.location.href = DAILY_ENGLISH_INVITE; } catch (e) { }
    };
    deOpenT = setTimeout(leave, 1800);
    /* 다른 앱(피클)으로 넘어가 창이 흐려지거나 숨겨지면 대체 이동을 취소 */
    const cancel = function () { deOpenPickleCancel(); };
    document.addEventListener("visibilitychange", cancel, { once: true });
    window.addEventListener("blur", cancel, { once: true });
    window.addEventListener("pagehide", cancel, { once: true });
  }

  function openBot() {
    const p = document.querySelector(".v11-bot-panel");
    if (!p) return;
    /* 2026-12-21 — 봇교사 패널도 뒤로가기 한 칸: 열 때 기록을 남겨, 폰 뒤로가기·✕ 가 패널만 닫는다 */
    if (p.hidden) { try { history.pushState({ olbaekBot: 1, olbaekD: navDepth }, "", location.hash || "#/v/home"); } catch (e) { } }
    p.hidden = false;
    const log = document.getElementById("v11BotLog");
    if (log && !log.dataset.init) {
      log.dataset.init = "1";
      addBot(`<b>안녕하세요, 삼둥 봇교사예요!</b><br>학년·단원·개념은 물론 인물·역사·과학 상식까지 찾아 답해 드려요.<br>예: “사대문명”, “중2 세계사”, “중1 1단원 핵심요약”, “광합성”, “세종대왕”`, false);
    }
    const i = document.getElementById("v11BotInput"); if (i) i.focus();
  }
  function closeBot() {
    const p = document.querySelector(".v11-bot-panel");
    if (!p || p.hidden) return;
    /* 봇교사 기록을 쌓아 두었으면 history.back() 으로 닫는다(popstate 가 패널을 숨긴다) */
    if (history.state && history.state.olbaekBot) { history.back(); return; }
    p.hidden = true;
  }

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
  window.addEventListener("popstate", function (e) {
    lastBack = Date.now();
    /* 2026-12-21 — 봇교사 패널 기록에서 되돌아오면 패널을 닫는다(왔던 화면 그대로) */
    const botPanel = document.querySelector(".v11-bot-panel:not([hidden])");
    if (botPanel && !(e.state && e.state.olbaekBot)) botPanel.hidden = true;
    /* 2026-12-23 v221 — 📞 매일 전화영어 안내 시트도 뒤로가기로 닫는다 */
    const deSheet = document.querySelector(".sheet-backdrop.de-backdrop");
    if (deSheet && !(e.state && e.state.de)) deSheet.remove();
  });

  /* ---------------- 안드로이드 시스템 뒤로가기 ---------------- */
  function olback() {
    try {
      /* 2026-12-21 — 모달·봇교사 기록이 쌓여 있으면 history.back() 으로 되돌려 기록까지 함께 지운다 */
      const st = history.state || {};
      if (st.olbaekBot || st.olbaekModal) { history.back(); return "handled"; }
      const bot = document.querySelector(".v11-bot-panel:not([hidden])");
      if (bot) { bot.hidden = true; return "handled"; }
      const sheet = document.querySelector(".sheet-backdrop");
      if (sheet) { sheet.remove(); return "handled"; }
      const tutor = document.querySelector(".tutor-backdrop");
      if (tutor) { tutor.remove(); return "handled"; }
      /* 2026-12-27 — 문제지 '오답정리'·세계 지도 크게 보기·한자 크게 쓰기처럼 기록 없이 화면 위에 열리는 모달도 뒤로가기 한 칸:
         닫기 버튼을 눌러 닫기만 하고 화면은 그대로 둔다(모달을 연 화면으로 복귀). */
      const refModals = [["#ksBack", "[data-act='ks-close']"], ["#mlBack", "[data-act='ml-close']"], ["#egBack", "[data-act='eg-close']"], ["#wdZoom", ".wdz-x"], [".hj-write.on", "[data-hj='close']"]];
      for (let mi = 0; mi < refModals.length; mi++) {
        const box = document.querySelector(refModals[mi][0]);
        if (!box) continue;
        const x = box.querySelector(refModals[mi][1]);
        if (x) x.click(); else box.remove();
        return "handled";
      }
      const h = location.hash || "#/v/home";
      const isHome = h === "" || h === "#" || h === "#/" || h === "#/home" || h === "#/v/home";
      if (!isHome) {
        if (navDepth > 0) history.back();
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
