/* ==========================================================
   삼둥올백 — 새 홈 (home.js)
   · 히어로 한 줄 문구 + 4칸 버튼 2줄 (과정 / 한자·독서논술·도서관·영어도서관)
   · 학습도구 4열 + 맨 아래 로드맵
   · 카페 배경음악 토글(곡명 표시), 앱 안에서 바로 재생되는 무료 강의
   ========================================================== */
(function () {
  const OL = window.OL;
  const esc = OL.esc, I = OL.ICONS;

  const ICO = {
    kids: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.2"/><path d="M6 20a6 6 0 0 1 12 0"/></svg>',
    elem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5A1.5 1.5 0 0 1 5.5 5H11v14H5.5A1.5 1.5 0 0 1 4 17.5z"/><path d="M20 6.5A1.5 1.5 0 0 0 18.5 5H13v14h5.5A1.5 1.5 0 0 0 20 17.5z"/></svg>',
    mid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5 12 4l9 3.5-9 3.5z"/><path d="M7 10v5.5c0 1 2.2 2 5 2s5-1 5-2V10"/></svg>',
    high: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V6"/><path d="M4 20h16"/><path d="M8 17v-5"/><path d="M13 17V8"/><path d="M18 17v-3"/></svg>',
    hanja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M9 9h6"/><path d="M12 9v6"/><path d="M9.5 15h5"/></svg>',
    reading: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h7.5A2.5 2.5 0 0 1 14 8v11a2 2 0 0 0-2-2H4z"/><path d="M20 5.5h-4.5A2.5 2.5 0 0 0 13 8v11a2 2 0 0 1 2-2h5z"/></svg>',
    books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6" height="16" rx="1.4"/><rect x="12" y="4" width="6" height="16" rx="1.4"/><path d="M19.5 6.5l1.6 13"/></svg>',
    enlib: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h9a3 3 0 0 1 3 3v9a2.4 2.4 0 0 0-2.4-2.4H4z"/><path d="M20 8.5v9.5"/><path d="M17 5.5h1.5"/></svg>',
    road: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20c0-4 10-4 10-8S7 8 7 4"/><circle cx="7" cy="4" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M11 10h2"/></svg>',
    examp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8"/><path d="M8 12h3"/><path d="M14 12h2"/><path d="M8 16h3"/><path d="M14 16h2"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.2"/><circle cx="17" cy="16" r="2.2"/></svg>'
  };

  function musicPill() {
    const tr = window.OLMedia && OLMedia.TRACKS[OLMedia.bgm.i];
    const t = tr ? (tr.s || tr.t) : "카페 음악";
    const on = window.OLMedia && OLMedia.bgm.on;
    return `<span class="music-pill ${on ? "is-on" : ""}">
      <button class="mp-main" data-act="bgm-toggle" aria-pressed="${on ? "true" : "false"}" aria-label="배경음악 켜기·끄기">
        <span class="mp-ico">${ICO.music}</span>
        <span data-bgm-name>${esc(t)}</span>
        <span class="mp-eq" aria-hidden="true"><i></i><i></i><i></i></span>
      </button>
      <button class="mp-next" data-act="bgm-next" aria-label="다음 곡" title="다음 곡">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5.6 15 12l-9 6.4z" fill="currentColor" stroke="none"/><rect x="16.4" y="5.6" width="2.4" height="12.8" rx="1" fill="currentColor" stroke="none"/></svg>
      </button>
    </span>`;
  }

  function tile(href, ic, name, sub, cls = "") {
    return `<a class="h3-btn ${cls}" href="#/${href}"><span class="hb-ico">${ic}</span><b>${name}</b>${sub ? `<small>${sub}</small>` : ""}</a>`;
  }

  function toolTiles() {
    const items = [
      ["track/무료강의", "무료 강의", "lecture", ""],
      ["bank", "문제은행", "quiz", ""],
      ["leveltest", "레벨테스트", "chart", ""],
      ["print", "요점정리", "doc", ""],
      ["track/검정고시", "기출문제", "exam", ""],
      ["studyroom", "오답노트", "rotate", ""],
      ["exam", "인쇄 문제집", "examp", ""],
      ["roadmap", "로드맵", "road", "is-road"]
    ];
    return items.map(([href, name, ic, cls]) =>
      `<a class="tool-tile ${cls}" href="#/${href}"><span class="tt-ico">${ic === "examp" ? ICO.examp : ic === "road" ? ICO.road : I[ic]}</span><b>${name}</b></a>`).join("");
  }

  /* 오늘의 공부 */
  function missions() {
    const c = OL.child();
    const rec = OL.recommendUnit();
    const today = OL.todayStr();
    const todayQuiz = (OL.store.quizLog || []).filter((q) => q.at === today && q.child === c.id);
    const todayTest = Object.values(OL.records().tests || {}).filter((t) => t && t.at === today).length;
    const list = [
      { on: rec ? OL.isDone(rec) : false, t: rec ? rec.name : "오늘의 추천 단원", s: rec ? `${rec.gname} ${rec.sname} · 3단으로 공부` : "한 단원부터 시작해 보세요", href: rec ? `#/unit/${rec.courseId}/${rec.gid}/${rec.si}/${rec.ui}` : "#/study" },
      { on: todayQuiz.length > 0, t: "확인 퀴즈 1회 풀기", s: todayQuiz.length ? `오늘 ${todayQuiz.length}회 · ${todayQuiz.reduce((n, q) => n + q.ok, 0)}/${todayQuiz.reduce((n, q) => n + q.total, 0)} 정답` : "단원마다 3문항, 자동 채점", href: rec ? `#/quiz/${rec.courseId}/${rec.gid}/${rec.si}/${rec.ui}` : "#/bank" },
      { on: todayTest > 0, t: "레벨테스트로 실력 확인", s: todayTest ? "오늘 진단을 마쳤어요" : "영어 15문항 · 약 7분", href: "#/leveltest" }
    ];
    const done = list.filter((m) => m.on).length;
    return `<div class="mission">
      <div class="mission-head"><span class="mh-title">하루 세 가지</span>
        ${OL.streakCount() ? `<span class="mh-streak">${OL.streakCount()}일 연속</span>` : ""}
        <span class="mh-count">${done}/3</span></div>
      <div class="mission-bar"><i style="width:${Math.round((done / 3) * 100)}%"></i></div>
      ${list.map((m) => `<a class="mission-task ${m.on ? "on" : ""}" href="${m.href}">
        <span class="tick">${I.check}</span>
        <span class="mt-txt"><b>${esc(m.t)}</b><small>${esc(m.s)}</small></span>
        <span class="mt-go">${I.chev}</span></a>`).join("")}
    </div>`;
  }

  function view() {
    const c = OL.child();
    const featured = (window.OLMedia ? [OLMedia.VIDEOS.elem[0], OLMedia.VIDEOS.elem[2], OLMedia.VIDEOS.mid[1]] : []);

    const body = `<div class="home-v2 home3">
      <section class="hero3" aria-labelledby="hero-title">
        <div class="h3-top">
          <span class="h3-badge">대한민국 무료 공부의 시작</span>
          ${musicPill()}
        </div>
        <h1 class="h3-title" id="hero-title">공부에 필요한 <em>모든 것!</em></h1>
        <p class="h3-sub">유치부터 고등까지 · 오늘도 한 걸음, 올백을 향해.</p>
        <div class="h3-row">
          ${tile("course/kids/k", ICO.kids, "유치", "4~7세")}
          ${tile("course/elem/e1", ICO.elem, "초등", "1~6학년")}
          ${tile("course/mid/m1", ICO.mid, "중등", "1~3학년")}
          ${tile("course/high/h1", ICO.high, "고등", "1~3학년")}
        </div>
        <div class="h3-row r2">
          ${tile("hanja", ICO.hanja, "한자", "8급~5급")}
          ${tile("reading", ICO.reading, "독서논술", "질문·글쓰기")}
          ${tile("books", ICO.books, "도서관", "학년별 추천")}
          ${tile("library", ICO.enlib, "영어도서관", "미국식 레벨")}
        </div>
      </section>

      <section class="section" aria-labelledby="tool-title">
        <div class="sec-head"><h2 class="sec-title" id="tool-title">오늘 무엇을 공부할까?</h2><a class="sec-more" href="#/study">전체 보기</a></div>
        <div class="tool-grid-4">${toolTiles()}</div>
      </section>

      <section class="section" aria-labelledby="mission-title">
        <div class="sec-head"><h2 class="sec-title" id="mission-title">오늘의 공부</h2><span class="sec-desc">${esc(c.name)} · ${esc(c.grade)}</span></div>
        ${missions()}
      </section>

      <section class="section" aria-labelledby="lect-video-title">
        <div class="sec-head"><div><h2 class="sec-title" id="lect-video-title">앱에서 바로 보는 강의</h2><p class="sec-desc">누르면 이 화면에서 그대로 재생됩니다</p></div><a class="sec-more" href="#/track/무료강의">강의실</a></div>
        <div class="vid-grid">${featured.map((v) => OLMedia.videoCard(v)).join("")}</div>
      </section>

      <section class="section" aria-labelledby="print-mini-title">
        <div class="sec-head"><div><h2 class="sec-title" id="print-mini-title">한 장으로 정리하는 오늘</h2><p class="sec-desc">A4 · 흑백 인쇄 · 정답 별도</p></div><a class="sec-more" href="#/print">자료실</a></div>
        <div class="print-grid">${["math6_ratio", "kor_m1_pos", "eng_pos8"].map((id) => {
          const p = OL.PRINTS.find((x) => x.id === id);
          return p ? OL.printItem(p) : "";
        }).join("")}</div>
      </section>

      ${OL.blogCard("개념정리")}

      <footer class="site-footer"><b>삼둥올백</b><span>배움의 기회가 모든 아이에게.</span>
        <a class="text-btn" href="https://samdungolbaek.blogspot.com/" target="_blank" rel="noopener">삼둥올백 블로그</a>
        <button class="text-btn" data-act="install">홈 화면에 추가하는 방법</button>
        <a class="text-btn" href="privacy.html">개인정보처리방침</a>
        <small>학습 기록은 현재 기기에 저장됩니다. 외부 자료는 제공 기관에서 열립니다.</small></footer>
    </div>`;
    return { header: OL.headerHTML({}), body, section: "home" };
  }

  window.OLHome = { view, musicPill };
})();
