/* ==========================================================
   삼둥올백 — 앱 로직
   ========================================================== */
(function () {
  "use strict";

  /* ---------------- 유틸 ---------------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const el = (id) => document.getElementById(id);

  const ICONS = {
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    ext: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
    heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z"/></svg>',
    heartOn: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-9.3A4 4 0 0 1 12 8a4 4 0 0 1 7 2.7C19 15.6 12 20 12 20z"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>',
    print: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="1.6"/><path d="M7 16h10v4H7z"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5A1.5 1.5 0 0 0 20 18.5z"/></svg>',
    chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-5"/><path d="M13 16V7"/><path d="M18 16v-3"/></svg>',
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
    sound: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h3l5 4V5L7 9z"/><path d="M16 8.5a5 5 0 0 1 0 7"/><path d="M18.6 6a8 8 0 0 1 0 12"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    home: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5L12 4l8 6.5"/><path d="M6 10v9a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-9"/></svg>',
    lecture: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="12" rx="1.8"/><path d="M8 21h8"/><path d="M10 9.5l4 2-4 2z"/></svg>',
    user: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M5 19.5a7 7 0 0 1 14 0"/></svg>',
    pencil: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 4.5l3 3L8 19H5v-3z"/><path d="M14.5 6.5l3 3"/></svg>',
    star: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M12 4l2.4 5 5.6.8-4 3.9 1 5.5L12 16.6 6.9 19.2l1-5.5-4-3.9 5.6-.8z"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    grid: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>',
    quiz: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h9"/><path d="M4 12h9"/><path d="M4 17.5h5"/><path d="M15.5 16.5l2.2 2.2 4-4.4"/></svg>',
    ai: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.4 15.6l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>',
    rotate: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.2V9h-4.8"/></svg>',
    doc: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3h7l4.5 4.5V21h-11.5z"/><path d="M13.5 3v4.5H18"/><path d="M9.5 12.5h5"/><path d="M9.5 16h5"/></svg>',
    bookOpen: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.6C10.4 5.2 7.9 4.6 4 4.6v12.8c3.9 0 6.4.6 8 2 1.6-1.4 4.1-2 8-2V4.6c-3.9 0-6.4.6-8 2z"/><path d="M12 6.6v12.8"/></svg>',
    exam: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8.5h8"/><path d="M8 12.5h8"/><path d="M8 16.5h4"/></svg>',
    flame: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5c.6 3 2.3 4.2 3.7 6 1.2 1.5 1.8 3 1.8 4.9a5.5 5.5 0 0 1-11 0c0-2 .8-3.6 2.2-5.2.2 1.3.7 2.2 1.6 2.7 0-3 .6-5.6 1.7-8.4z"/></svg>',
    /* 2026-12-24 · [공유하기] 버튼 아이콘 — 점 3개 연결(공유) 스티커 */
    share: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.35 10.7l7.3-4.4M8.35 13.3l7.3 4.4"/></svg>'
  };

  /* ---------------- 저장소 ---------------- */
  const KEY = "baeumgil.v1";
  const DEFAULT_STORE = () => ({
    children: [
      { id: "one", name: "첫째", grade: "초6", color: "#D9532A" },
      { id: "two", name: "둘째", grade: "초6", color: "#2B5CE6" },
      { id: "three", name: "셋째", grade: "초6", color: "#0B8A76" }
    ],
    activeChild: "one",
    fav: [], read: [], done: [], tt: [], tests: {}, childRecords: {},
    doneLog: {}, wrong: [], quizLog: [], printLog: [],
    streak: { last: "", count: 0, best: 0 }
  });
  let store = DEFAULT_STORE();

  /* 예전 저장값의 자녀 id·이름을 일반 호칭(첫째·둘째·셋째)으로 옮깁니다. 가족 실명은 남기지 않습니다. */
  const FIRSTS = ["첫째", "둘째", "셋째", "넷째", "다섯째"];
  const KID_NAME = /^(\uAE40)?(\uBBFC)?(\uC124|\uC728|\uACB0|\uC874)$/;
  function safeKidName(name, i) {
    const n = String(name || "").trim();
    if (KID_NAME.test(n)) return FIRSTS[i] || "우리 아이";
    return name;
  }
  function migrateNames(st) {
    try {
      const ids = {};
      st.children = (st.children || []).map((c, i) => {
        const id = /^(one|two|three)$/.test(c.id) ? c.id : (["one", "two", "three"][i] || "c" + i);
        ids[c.id] = id;
        return Object.assign({}, c, { id, name: safeKidName(c.name, i) });
      });
      if (ids[st.activeChild]) st.activeChild = ids[st.activeChild];
      if (st.childRecords && typeof st.childRecords === "object") {
        const out = {};
        Object.keys(st.childRecords).forEach((k) => { out[ids[k] || k] = st.childRecords[k]; });
        st.childRecords = out;
      }
      st.fav = (st.fav || []).map((f) => (ids[f.child] ? Object.assign({}, f, { child: ids[f.child] }) : f));
      st.tt = (st.tt || []).map((t) => (ids[t.child] ? Object.assign({}, t, { child: ids[t.child] }) : t));
      return st;
    } catch (e) { return st; }
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      store = Object.assign(DEFAULT_STORE(), p);
      if (!store.children || !store.children.length) store.children = DEFAULT_STORE().children;
      const before = JSON.stringify((p.children || []).map((c) => [c.id, c.name]));
      store = migrateNames(store);
      if (JSON.stringify(store.children.map((c) => [c.id, c.name])) !== before) save();
      if (!store.children.some((c) => c.id === store.activeChild)) store.activeChild = store.children[0].id;
      if (!p.childRecords) {
        store.childRecords = { [store.activeChild]: { read: store.read || [], done: store.done || [], tests: store.tests || {} } };
        save();
      }
      ["fav", "read", "done", "tt", "wrong", "quizLog", "printLog"].forEach((k) => { if (!Array.isArray(store[k])) store[k] = []; });
      if (!store.tests || typeof store.tests !== "object") store.tests = {};
      if (!store.doneLog || typeof store.doneLog !== "object") store.doneLog = {};
      if (!store.streak || typeof store.streak !== "object") store.streak = { last: "", count: 0, best: 0 };
    } catch (e) { /* 저장소를 못 쓰는 환경이면 기본값으로 동작 */ }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  const child = () => store.children.find((c) => c.id === store.activeChild) || store.children[0];

  function records() {
    if (!store.childRecords || typeof store.childRecords !== "object") store.childRecords = {};
    if (!store.childRecords[child().id]) store.childRecords[child().id] = { read: [], done: [], tests: {} };
    return store.childRecords[child().id];
  }
  const isFav = (key) => store.fav.some((f) => f.key === key && f.child === child().id);

  /* ---------------- 날짜 · 연속 학습 ---------------- */
  function shiftDay(s, by) {
    const d = new Date(s + "T00:00:00");
    d.setDate(d.getDate() + by);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function touchStudy() {
    const t = todayStr();
    if (!store.streak || !store.streak.last) store.streak = { last: "", count: 0, best: 0 };
    if (store.streak.last === t) return;
    store.streak.count = store.streak.last === shiftDay(t, -1) ? (store.streak.count || 0) + 1 : 1;
    store.streak.last = t;
    store.streak.best = Math.max(store.streak.best || 0, store.streak.count);
    save();
  }
  function streakCount() {
    if (!store.streak || !store.streak.last) return 0;
    const t = todayStr();
    if (store.streak.last === t || store.streak.last === shiftDay(t, -1)) return store.streak.count || 0;
    return 0;
  }
  function todayDoneCount() {
    const t = todayStr();
    return Object.keys(store.doneLog || {}).filter((k) => store.doneLog[k] === t).length;
  }

  /* ---------------- 단원 색인 · 학습자료 연결 ---------------- */
  function gradeShort(courseId, gname) {
    if (courseId === "kids") return "유치";
    const n = (String(gname).match(/\d/) || ["1"])[0];
    return (courseId === "elem" ? "초" : courseId === "mid" ? "중" : "고") + n;
  }

  const ALL_UNITS = (() => {
    const out = [];
    Object.values(COURSES).forEach((c) => {
      (c.grades || []).forEach((g) => {
        const subs = c.subjectsByGrade ? (c.subjectsByGrade[g.id] || []) : c.subjects;
        subs.forEach((s, si) => {
          s.units.forEach(([name, key], ui) => {
            out.push({
              uid: `${c.id}:${g.id}:${s.name}:${ui}`, courseId: c.id, courseName: c.name,
              gid: g.id, gname: g.name, si, ui, sname: s.name, name, key, tip: s.tip,
              color: s.color, bg: s.bg, icon: s.icon
            });
          });
        });
      });
    });
    return out;
  })();
  const UNIT_BY_UID = {};
  ALL_UNITS.forEach((u) => { UNIT_BY_UID[u.uid] = u; });
  function unitRef(courseId, gid, si, ui) {
    return ALL_UNITS.find((u) => u.courseId === courseId && u.gid === gid && Number(u.si) === Number(si) && Number(u.ui) === Number(ui)) || null;
  }
  function unitsOf(courseId, gid) {
    return ALL_UNITS.filter((u) => u.courseId === courseId && (gid == null || u.gid === gid));
  }
  function isDone(u) { return records().done.indexOf(u.uid) >= 0; }
  function doneCount(list) { return list.reduce((n, u) => n + (isDone(u) ? 1 : 0), 0); }
  function pctOf(done, total) { return total ? Math.round((done / total) * 100) : 0; }
  function wrongsOf(uid) { return (store.wrong || []).filter((w) => w.uid === uid && w.child === child().id && !w.resolved); }

  /* 단원 → A4 교재(요약) 연결: 단원 내용에 맞는 자료만 연결하고, 없으면 단원 학습지 */
  const MAT_RULES = [
    [/(약수|배수|최대공약수|최소공배수|약분|통분)/, "math5_div"],
    [/(곱셈|나눗셈|곱셈구구)/, "math3_mul"],
    [/(분수의 덧셈|분모가 같은|대분수)/, "math4_frac"],
    [/(비와 비율|비율|백분율|비례식)/, "math6_ratio"],
    [/(정수와 유리수|소인수분해)/, "math_m1_int"],
    [/(일차함수|기울기)/, "math_m2_linear"],
    [/(품사|문장 성분)/, "kor_m1_pos"],
    [/(맞춤법|띄어쓰기|받아쓰기|높임말)/, "kor3_spell"],
    [/(용해|용액)/, "sci5_solution"],
    [/(지역의 생활|지역 문제|우리 고장|중심지)/, "soc4_region"],
    [/(be동사|일반동사)/, "eng_elem_gram"],
    [/(시제|현재진행|과거|미래)/, "eng_m1_tense"],
    [/(독후|그림책|영어책)/, "eng_bookreport"],
    [/(자음|모음| 글자|글자 만들)/, "kids_hangul"],
    [/(수 세기|1~10|숫자)/, "kids_count"],
    [/(선긋기|따라 그리기|크레파스|종이접기|자연물)/, "kids_trace"]
  ];
  function materialOf(u) {
    const text = `${u.name} ${u.key}`;
    for (let i = 0; i < MAT_RULES.length; i++) {
      const [re, pid] = MAT_RULES[i];
      if (!re.test(text)) continue;
      const p = PRINTS.find((x) => x.id === pid);
      if (!p) continue;
      const sameSubject = p.subject === u.sname || (u.courseId === "kids" && /유치/.test(p.subject));
      if (!sameSubject) continue;
      const gs = gradeShort(u.courseId, u.gname);
      const gradeOk = p.grade === gs || p.grade === "초등" || /유아/.test(p.grade);
      if (gradeOk) return { type: "print", id: pid };
    }
    return { type: "sheet" };
  }
  function materialHref(u) {
    const m = materialOf(u);
    return m.type === "print" ? `#/print/${m.id}` : `#/sheet/${u.courseId}/${u.gid}/${u.si}/${u.ui}`;
  }
  function quizItemsOf(u) {
    const bank = typeof UNIT_QUIZ !== "undefined" ? UNIT_QUIZ[`${u.courseId}:${u.gid}:${u.sname}`] : null;
    return bank && bank[u.ui] && bank[u.ui].length ? bank[u.ui] : null;
  }

  /* 강의·블로그: 실제 확인한 공식 채널 검색 링크만 사용 */
  const CHANNELS = {
    ebsE: { name: "EBS Learning", url: "https://www.youtube.com/@EBSLearning" },
    ebsi: { name: "EBSi", url: "https://www.youtube.com/@EBSi" },
    ebse: { name: "EBS English", url: "https://www.youtube.com/@ebse" },
    ebskids: { name: "EBS 키즈", url: "https://www.youtube.com/@ebskids" },
    khan: { name: "칸아카데미 한국어", url: "https://www.youtube.com/@khanacademykorean" },
    kkaebong: { name: "깨봉수학", url: "https://www.youtube.com/@Kkaebong" },
    oliver: { name: "올리버쌤", url: "https://www.youtube.com/@oliverssam" }
  };
  function chSearch(ch, q) { return `${ch}/search?query=${encodeURIComponent(q)}`; }
  function lectureSources(u) {
    const q = `${u.gname === "유치" ? "유아" : u.gname} ${u.sname} ${u.name}`.replace(/\s+/g, " ").trim();
    const list = [];
    const c = COURSES[u.courseId];
    const s = (c.subjectsByGrade ? c.subjectsByGrade[u.gid] : c.subjects)[u.si];
    const official = s && s.res ? RESOURCES.find((r) => r.id === s.res) : null;
    if (official) list.push({ tag: "공식", label: official.title, sub: official.free, url: official.url });
    if (u.courseId === "kids") list.push({ tag: "유튜브", label: "EBS 키즈에서 보기", sub: "공식 무료 영상", url: chSearch(CHANNELS.ebskids.url, q) });
    else if (u.courseId === "high") list.push({ tag: "유튜브", label: "EBSi 강의 검색", sub: "수능·내신 공식 강의", url: chSearch(CHANNELS.ebsi.url, q) });
    else list.push({ tag: "유튜브", label: `EBS ${u.courseId === "mid" ? "중학" : "초등"} 강의 검색`, sub: `${u.gname} ${u.sname}`, url: chSearch(CHANNELS.ebsE.url, q) });
    if (/영어/.test(u.sname)) list.push({ tag: "유튜브", label: "EBS English 검색", sub: "수준별 영어 강의", url: chSearch(CHANNELS.ebse.url, q) });
    if (u.sname === "수학") {
      list.push({ tag: "유튜브", label: "칸아카데미 한국어", sub: "개념을 그림으로", url: chSearch(CHANNELS.khan.url, q) });
      list.push({ tag: "유튜브", label: "깨봉수학", sub: "원리로 이해하는 수학", url: chSearch(CHANNELS.kkaebong.url, q) });
    }
    if (/영어/.test(u.sname) && u.courseId !== "kids") list.push({ tag: "유튜브", label: "올리버쌤 영어", sub: "회화·표현", url: chSearch(CHANNELS.oliver.url, q) });
    list.push({
      tag: "블로그", label: "개념 정리 글 찾기", sub: "네이버 블로그 검색",
      url: `https://search.naver.com/search.naver?where=blog&query=${encodeURIComponent(`${u.sname} ${u.name} 개념 정리`)}`
    });
    return list;
  }
  function childCourseGrade(k) {
    const g = String(k.grade || "");
    if (/유치/.test(g)) return ["kids", "k"];
    const n = (g.match(/[1-6]/) || ["1"])[0];
    if (/초/.test(g)) return ["elem", "e" + n];
    if (/중/.test(g)) return ["mid", "m" + (n > 3 ? "1" : n)];
    if (/고/.test(g)) return ["high", "h" + (n > 3 ? "1" : n)];
    return ["elem", "e6"];
  }
  function recommendUnit() {
    const [cid, gid] = dash.course && dash.gid ? [dash.course, dash.gid] : childCourseGrade(child());
    const list = unitsOf(cid, gid);
    if (!list.length) return null;
    const undone = list.filter((u) => !isDone(u));
    if (!undone.length) return list[0];
    const seed = Math.floor(Date.now() / 864e5) % undone.length;
    return undone[seed];
  }
  function badgeFor(done, total) {
    const pct = pctOf(done, total);
    if (!done) return { label: "시작 전", tone: "#5C6E83", bg: "#F1F4FA" };
    if (pct >= 100) return { label: "완주", tone: "#8A4B00", bg: "#FFF1E2" };
    if (pct >= 75) return { label: "우등", tone: "#0A6B4F", bg: "#E4F6EE" };
    if (pct >= 50) return { label: "성장", tone: "#21409A", bg: "#EAF0FF" };
    if (pct >= 25) return { label: "새싹", tone: "#513C9A", bg: "#F2ECFB" };
    return { label: "첫걸음", tone: "#9C3A16", bg: "#FDEDE6" };
  }
  let dash = { course: null, gid: null, open: "" };


  /* ---------------- 토스트 ---------------- */
  let toastTimer = null;
  function toast(msg) {
    const old = $(".toast"); if (old) old.remove();
    clearTimeout(toastTimer);
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    toastTimer = setTimeout(() => t.remove(), 2400);
  }

  /* ---------------- 라우팅 ---------------- */
  let route = { name: "home", parts: [] };
  let lt = null;
  let qz = null; // 단원 3문항 퀴즈 세션
  let wq = null; // 오답 다시 풀기 세션 // 레벨테스트 세션
  let currentPrint = null;
  let includeAnswers = true;
  let installPrompt = null;

  function parseHash() {
    const h = (location.hash || "#/home").replace(/^#\/?/, "");
    const [pathPart, queryPart] = h.split("?");
    const parts = pathPart.split("/").filter(Boolean);
    const q = new URLSearchParams(queryPart || "");
    if (!parts.length) return { name: "home", parts: [], q };
    return { name: parts[0], parts: parts.slice(1), q };
  }

  function go(href) {
    if (location.hash === href) { render(); return; }
    location.hash = href;
  }

  /* 2026-12-21 대표님 지시(#76224·#76308) — 뒤로가기(`<`·폰 백버튼)는 항상 '왔던 길'(직전 화면)로 복귀.
     해시 기록마다 깊이(history.state.olbaekD)를 적어 두고, 앱 안에 돌아갈 기록이 있으면 history.back(), 바로 열었을 때만 지정한 화면으로. */
  let navDepth = 0;
  try { history.replaceState(Object.assign({}, history.state || {}, { olbaekD: 0 }), ""); } catch (e) { }
  function goBackOr(href) {
    if (navDepth > 0) { history.back(); return; }
    go(href || "#/home");
  }

  /* 안드로이드 뒤로가기: 화면 이동은 해시 기록으로, 모달·AI 교사 패널은 별도 기록으로 닫는다.
     - 화면: location.hash 가 쌓이므로 뒤로가기 = 이전 화면
     - 모달: 열 때 history.pushState 로 기록을 하나 남겨, 뒤로가기가 앱 종료가 아니라 모달 닫기가 되게 한다. */
  let modalDepth = 0;
  let modalThen = null;
  function anyModalOpen() { return !!$(".sheet-backdrop") || !!$(".tutor-backdrop"); }
  function removeModalDOM() { const a = $(".sheet-backdrop"); if (a) a.remove(); const b = $(".tutor-backdrop"); if (b) b.remove(); }
  function pushModalHistory() {
    modalDepth += 1;
    try { history.pushState({ olbaekModal: modalDepth, olbaekD: navDepth }, "", location.hash || "#/home"); }
    catch (e) { modalDepth -= 1; }
  }

  window.addEventListener("hashchange", () => {
    const st = history.state;
    if (st && typeof st.olbaekD === "number") navDepth = st.olbaekD;
    else {
      navDepth += 1;
      try { history.replaceState(Object.assign({}, st || {}, { olbaekD: navDepth }), ""); } catch (e) { }
    }
    // 모달이 열린 채 다른 화면으로 이동하면 모달은 닫고 새 화면을 그린다.
    if (anyModalOpen()) { removeModalDOM(); modalDepth = 0; modalThen = null; }
    route = parseHash(); render();
  });

  window.addEventListener("popstate", (e) => {
    if (anyModalOpen()) {
      modalDepth = Math.max(0, (e.state && e.state.olbaekModal) || 0);
      removeModalDOM();
      const after = modalThen; modalThen = null;
      if (after) after();
      return;
    }
    modalDepth = Math.max(0, (e.state && e.state.olbaekModal) || 0);
  });

  /* ---------------- 공통 조각 ---------------- */
  const CHIPS = [
    ["공교육", "track/공교육"], ["대안학교", "track/대안학교"], ["홈스쿨", "track/홈스쿨"],
    ["검정고시", "track/검정고시"], ["무료강의", "track/무료강의"], ["교육정보", "track/교육정보"],
    ["내 공부방", "studyroom"]
  ];


  function searchHTML(q = "", context = "search-form") {
    return `<form class="searchbox" data-act="${context}" role="search">
      ${ICONS.search}<input id="q" name="q" type="search" inputmode="search" placeholder="학년, 과목, 문제, 무료 강의 검색" value="${esc(q)}" aria-label="학습 자료 검색" />
      <button class="go" type="submit">검색</button></form>`;
  }

  // One fixed illustration atlas keeps the faces and drawing style consistent.
  function mascotHTML(scene, extra = "") {
    const scenes = ["together", "think", "read", "write", "listen", "celebrate", "explore", "plan"];
    const safeScene = scenes.includes(scene) ? scene : "together";
    return `<span class="study-mascot mascot-${safeScene} ${extra}" aria-hidden="true"></span>`;
  }

  function headerHTML(opts) {
    return `<header class="topbar ${opts.plain ? "is-plain" : ""}">
      <div class="brand-row">
        <a class="brand-link" href="#/home" aria-label="삼둥올백 홈"><span class="brand-symbol" aria-hidden="true">${ICONS.book}</span><span class="brand-mark">삼둥올백</span></a>
        <span class="brand-tagline">배움이 쌓이는 곳</span>
        <a class="header-study" href="#/studyroom">${ICONS.user}<span>내 학습</span></a>
      </div>
      <nav class="desktop-nav" aria-label="주요 메뉴">
        ${[["홈","home"],["무료강의","track/무료강의"],["레벨테스트","leveltest"],["영어책","library"],["출력자료","print"],["내 공부방","studyroom"]].map(([n,h])=>`<a href="#/${h}" ${((route.name === h.split("/")[0]) && (h !== "track/무료강의" || decodeURIComponent(route.parts[0] || "") === "무료강의"))?'aria-current="page"':''}>${n}</a>`).join("")}
      </nav>
      ${opts.plain ? `<div class="page-toolbar"><button class="back-btn" data-act="back" aria-label="이전 화면">${ICONS.back}<span>뒤로</span></button><strong>${esc(opts.title || "")}</strong>${opts.right || `<button class="icon-btn" data-act="focus-search" aria-label="자료 검색">${ICONS.search}</button>`}</div>` : ""}
      ${!opts.plain || opts.search ? searchHTML(opts.q || "") : ""}
    </header>`;
  }

  function tabbarHTML(section) {
    const items = [
      ["home", "홈", "home", "#/home"],
      ["study", "공부", "bookOpen", "#/study"],
      ["bank", "문제풀기", "quiz", "#/bank"],
      ["studyroom", "나의 학습", "user", "#/studyroom"]
    ];
    return `<nav class="tabbar" aria-label="하단 메뉴">${items.map(([k, n, ic, href]) =>
      `<a href="${href}" ${section === k ? 'aria-current="true"' : ""}>${ICONS[ic]}<span>${n}</span></a>`).join("")}</nav>`;
  }

  /* ---------------- 삼둥올백 블로그 연동 ----------------
     samdungolbaek.blogspot.com 의 카테고리(라벨)와 발행된 개념정리 글로 바로 연결합니다. */
  const BLOG = {
    base: "https://samdungolbaek.blogspot.com",
    label: (l) => `https://samdungolbaek.blogspot.com/search/label/${encodeURIComponent(l)}`
  };
  const BLOG_CARDS = {
    한자:      { label: "한자",      title: "한자, 부수부터 시작하는 법", desc: "급수보다 부수가 먼저인 이유와 하루 3자 30일 루틴" },
    독서논술:  { label: "독서논술",  title: "독후감 ‘네 칸’ 틀", desc: "주장-근거-사례-정리로 20분에 끝내는 독서록" },
    도서관:    { label: "도서관",    title: "동네 도서관 100% 활용법", desc: "사서 선생님께 물어볼 세 가지와 아이 책 고르는 기준" },
    영어도서관:{ label: "영어도서관",title: "영어책 5단계 고르기", desc: "파닉스부터 챕터북까지 아이 수준에 맞추는 법" },
    개념정리:  { label: "개념정리",  title: "개념정리 글 모음", desc: "분수의 나눗셈·8품사·광합성처럼 시험에 나오는 개념" },
    문제집:    { label: "문제집",    title: "문제집 고르는 법", desc: "교과서 출판사 확인부터 기본서·유형서 순서까지" },
    로드맵:    { label: "로드맵",    title: "초1~고3 한 장 로드맵", desc: "학년마다 꼭 잡아야 할 것만 정리한 표" },
    유치:      { label: "유치",      title: "6·7세 한글과 수, 이 순서로", desc: "하루 15분으로 한글·수 감각 잡는 법" },
    초등:      { label: "초등",      title: "초등 공부 습관 만들기", desc: "숙제 검사 대신 시간표를 만드는 이유" },
    중등:      { label: "중등",      title: "중1 첫 시험 준비 4주 계획", desc: "범위 정리부터 오답까지 과목별 순서" },
    고등:      { label: "고등",      title: "고1 내신과 모의고사", desc: "둘을 같이 가져가는 평일·주말 루틴" }
  };
  function blogCard(where) {
    const m = BLOG_CARDS[where] || BLOG_CARDS.개념정리;
    return `<div class="section"><div style="border:1px solid #DDE7F3;background:linear-gradient(180deg,#F7FAFF,#FFFFFF);border-radius:16px;padding:14px 15px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <span style="display:inline-block;padding:3px 8px;border-radius:999px;background:#EAF1FE;color:#1F4E8C;font-size:11.5px;font-weight:800">삼둥올백 블로그</span>
        <span style="font-size:11.5px;color:#7A8B9A">엄마가 직접 정리한 학습 노트</span>
      </div>
      <div style="font-size:14.5px;font-weight:850;color:#16324A;line-height:1.4">${esc(m.title)}</div>
      <div style="font-size:12.5px;color:#5A6B7B;line-height:1.6;margin-top:3px">${esc(m.desc)}</div>
      <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
        <a class="mini-btn pri" style="text-decoration:none" href="${BLOG.label(m.label)}" target="_blank" rel="noopener">${esc(where)} 자료 더 보기 ${ICONS.ext}</a>
        <a class="mini-btn" style="text-decoration:none" href="${BLOG.base}/" target="_blank" rel="noopener">블로그 전체</a>
      </div>
    </div></div>`;
  }

  function layout({ header, body, tab = true, section = "home", extra = "" }) {
    return `${header}
      <main id="main-content" class="main" tabindex="-1">${body}</main>
      ${extra}
      ${tab ? tabbarHTML(section) : ""}
      ${tab ? `<button class="tutor-fab bot-fab" data-act="tutor-open" aria-label="봇교사 열기"><img src="assets/images/bot-teacher-round.png" alt="" /><span class="tf-txt">봇교사</span></button>` : ""}`;
  }

  function resCard(r) {
    const logo = r.logo || "ebs";
    const key = "res:" + r.id;
    const on = isFav(key);
    const badgeCls = (t) => {
      if (/무료/.test(t)) return "free";
      if (/유료|교재비|저가/.test(t)) return "paid";
      if (/회원가입 필요/.test(t)) return "need";
      if (/^대상/.test(t)) return "target";
      if (/^지역/.test(t)) return "region";
      return "need";
    };
    return `<div class="res-wrap">
      <a class="res" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">
        <div class="res-top">
          <div class="res-logo lg-${logo}">${logo === "ebs" ? "EBS" : logo === "oxf" ? "OX" : logo === "sto" ? "SL" : logo === "yt" ? "▶" : logo === "lib" ? "도" : "정"}</div>
          <div class="res-body">
            <div class="res-title">${esc(r.title)}</div>
            <div class="res-org">${esc(r.org)}</div>
            <div class="res-desc">${esc(r.desc)}</div>
            <div class="badges">
              <span class="badge free">${esc(r.free)}</span>
              ${r.tags.slice(0, 3).map((t) => `<span class="badge ${badgeCls(t)}">${esc(t)}</span>`).join("")}
              <span class="badge check">확인 ${CHECKED}</span>
            </div>
            <span class="res-link">공식 사이트 열기 ${ICONS.ext}</span>
          </div>
        </div>
      </a>
      <button class="fav-btn ${on ? "on" : ""}" data-act="fav-add" data-key="${key}"
        data-title="${esc(r.title)}" data-sub="${esc(r.org)}" data-href="${esc(r.url)}"
        aria-label="${on ? "찜 해제" : "찜하기"}" aria-pressed="${on}">${on ? ICONS.heartOn : ICONS.heart}</button>
    </div>`;
  }

  function linkBadge(r) {
    return `<span class="badge free">${esc(r.free)}</span>`;
  }

  /* ---------------- 홈 ---------------- */

  function weekLog() {
    const base = new Date(); base.setHours(12, 0, 0, 0);
    const idx = (base.getDay() + 6) % 7;
    const monday = new Date(base); monday.setDate(base.getDate() - idx);
    const labels = ["월", "화", "수", "목", "금", "토", "일"];
    const out = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday); d.setDate(monday.getDate() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const n = Object.keys(store.doneLog || {}).filter((k) => store.doneLog[k] === key).length;
      out.push({ key, label: labels[i], n, today: key === todayStr() });
    }
    return out;
  }

  function gradeTiles() {
    const rows = [
      ["kids", "k", "유치", "4~7세 · 한글·수·놀이", "star"],
      ["elem", "e1", "초등", "1~6학년 · 국·수·영", "pencil"],
      ["mid", "m1", "중등", "1~3학년 · 내신 대비", "book"],
      ["high", "h1", "고등", "1~3학년 · 수능·내신", "chart"]
    ];
    return rows.map(([k, g, name, sub, ic]) => `<a class="grade-tile g-${k}" href="#/course/${k}/${g}">
      <span class="gt-ico">${ICONS[ic]}</span>
      <span class="gt-txt"><b>${name}</b><small>${sub}</small></span></a>`).join("");
  }

  function toolTiles() {
    const items = [
      ["track/무료강의", "무료 강의", "lecture"],
      ["#tutor", "AI 질문", "ai"],
      ["bank", "문제은행", "quiz"],
      ["leveltest", "레벨테스트", "chart"],
      ["print", "요점정리", "doc"],
      ["library", "영어도서관", "bookOpen"],
      ["studyroom", "오답노트", "rotate"],
      ["track/검정고시", "기출문제", "exam"]
    ];
    return items.map(([href, name, ic]) => {
      if (href === "#tutor") return `<button class="tool-tile" data-act="tutor-open"><span class="tt-ico">${ICONS[ic]}</span><b>${name}</b></button>`;
      return `<a class="tool-tile" href="#/${href}"><span class="tt-ico">${ICONS[ic]}</span><b>${name}</b></a>`;
    }).join("");
  }

  function viewHome() {
    const featured = ["ebs-primary", "ebs-mid", "ebsi"].map((id) => RESOURCES.find((r) => r.id === id)).filter(Boolean);
    const c = child();
    const rec = recommendUnit();
    const streak = streakCount();
    const today = todayStr();
    const todayDone = todayDoneCount();
    const todayQuiz = (store.quizLog || []).filter((q) => q.at === today && q.child === c.id);
    const todayTest = Object.values(records().tests || {}).filter((t) => t && t.at === today).length;
    const missions = [
      { on: rec ? isDone(rec) : todayDone > 0, title: rec ? rec.name : "오늘의 추천 단원", sub: rec ? `${rec.gname} ${rec.sname} · 3단으로 공부` : "한 단원부터 시작해 보세요", href: rec ? `#/unit/${rec.courseId}/${rec.gid}/${rec.si}/${rec.ui}` : "#/study" },
      { on: todayQuiz.length > 0, title: "확인 퀴즈 1회 풀기", sub: todayQuiz.length ? `오늘 ${todayQuiz.length}회 · ${todayQuiz.reduce((n, q) => n + q.ok, 0)}/${todayQuiz.reduce((n, q) => n + q.total, 0)} 정답` : "단원마다 3문항, 자동 채점", href: rec && quizItemsOf(rec) ? `#/quiz/${rec.courseId}/${rec.gid}/${rec.si}/${rec.ui}` : "#/bank" },
      { on: todayTest > 0, title: "레벨테스트로 실력 확인", sub: todayTest ? "오늘 진단을 마쳤어요" : "영어 15문항 · 약 7분", href: "#/leveltest" }
    ];
    const mDone = missions.filter((m) => m.on).length;

    const week = weekLog();
    const weekTotal = week.reduce((n, d) => n + d.n, 0);
    const maxN = Math.max(1, ...week.map((d) => d.n));
    const [cid, gid] = childCourseGrade(c);
    const gradeUnits = unitsOf(cid, gid);
    const names = [];
    gradeUnits.forEach((u) => { if (names.indexOf(u.sname) < 0) names.push(u.sname); });
    const mastery = names.slice(0, 4).map((sn) => {
      const list = gradeUnits.filter((u) => u.sname === sn);
      const dn = doneCount(list);
      return { name: sn, pct: pctOf(dn, list.length) };
    });

    const body = `<div class="home-v2">
      <section class="hero-v2" aria-labelledby="hero-title">
        <div class="hv-copy">
          <span class="hv-kicker">대한민국 무료 공부의 시작</span>
          <h1 id="hero-title">공부에 필요한 모든 것!</h1>
          <p class="hv-sub">오늘도 한 걸음, 올백을 향해.</p>
        </div>
        <span class="hero-buddy" aria-hidden="true"></span>
      </section>

      <div class="grade-grid">${gradeTiles()}</div>

      <section class="section" aria-labelledby="tool-title">
        <div class="sec-head"><h2 class="sec-title" id="tool-title">오늘 무엇을 공부할까?</h2><a class="sec-more" href="#/study">전체 보기</a></div>
        <div class="tool-grid">${toolTiles()}</div>
      </section>

      <section class="section" aria-labelledby="mission-title">
        <div class="sec-head"><h2 class="sec-title" id="mission-title">오늘의 공부</h2><span class="sec-desc">${esc(c.name)} · ${esc(c.grade)}</span></div>
        <div class="mission">
          <div class="mission-head">
            <span class="mh-title">하루 세 가지</span>
            ${streak ? `<span class="mh-streak">${streak}일 연속</span>` : ""}
            <span class="mh-count">${mDone}/3</span>
          </div>
          <div class="mission-bar"><i style="width:${Math.round((mDone / 3) * 100)}%"></i></div>
          ${missions.map((m) => `<a class="mission-task ${m.on ? "on" : ""}" href="${m.href}">
            <span class="tick">${ICONS.check}</span>
            <span class="mt-txt"><b>${esc(m.title)}</b><small>${esc(m.sub)}</small></span>
            <span class="mt-go">${ICONS.chev}</span></a>`).join("")}
        </div>
      </section>

      <section class="section" aria-labelledby="path-title">
        <div class="sec-head"><div><h2 class="sec-title" id="path-title">배우는 길은 다양하니까</h2><p class="sec-desc">학교 밖에서도 이어지는 공부</p></div><a class="sec-more" href="#/track/교육정보">교육정보</a></div>
        <div class="path-chips">
          ${[["공교육", "book"], ["대안학교", "book"], ["홈스쿨", "home"], ["검정고시", "exam"]].map(([n, ic]) => `<a class="path-chip" href="#/track/${n}">${ICONS[ic]}<span>${n}</span></a>`).join("")}
        </div>
      </section>

      <section class="section" aria-labelledby="week-title">
        <div class="sec-head"><h2 class="sec-title" id="week-title">이번 주 학습</h2><a class="sec-more" href="#/studyroom">내 학습</a></div>
        <div class="week-card">
          <div class="week-top">
            <span class="wk-num">${weekTotal}<small>단원</small></span>
            <span class="wk-cap">이번 주 완료</span>
            <a href="#/studyroom">자세히</a>
          </div>
          <div class="week-bars">
            ${week.map((d) => `<div class="wb ${d.today ? "today" : ""} ${d.n ? "has" : ""}"><i style="height:${Math.max(6, Math.round((d.n / maxN) * 100))}%"></i><span>${d.label}</span></div>`).join("")}
          </div>
          ${mastery.length ? `<div class="mastery">
            ${mastery.map((m) => `<div class="mastery-row"><span class="mr-n">${esc(m.name)}</span><span class="mr-bar"><i style="width:${Math.max(2, m.pct)}%"></i></span><span class="mr-v">${m.pct}%</span></div>`).join("")}
          </div>` : ""}
        </div>
      </section>

      <section class="section" aria-labelledby="lecture-title">
        <div class="sec-head"><div><h2 class="sec-title" id="lecture-title">학년별 무료강의</h2><p class="sec-desc">공식 강의로 기초부터</p></div><a class="sec-more" href="#/track/무료강의">모두 보기</a></div>
        <div class="resource-grid">${featured.map(resCard).join("")}</div>
      </section>

      <section class="section" aria-labelledby="print-mini-title">
        <div class="sec-head"><div><h2 class="sec-title" id="print-mini-title">한 장으로 정리하는 오늘</h2><p class="sec-desc">A4 · 흑백 인쇄 · 정답 별도</p></div><a class="sec-more" href="#/print">자료실</a></div>
        <div class="print-grid">${["math6_ratio", "kor_m1_pos", "eng_bookreport"].map((id) => printItem(PRINTS.find((p) => p.id === id))).filter(Boolean).join("")}</div>
      </section>

      <footer class="site-footer"><b>삼둥올백</b><span>배움의 기회가 모든 아이에게.</span><button class="text-btn" data-act="install">홈 화면에 추가하는 방법</button><a class="text-btn" href="privacy.html">개인정보처리방침</a><small>학습 기록은 현재 기기에 저장됩니다. 외부 자료는 제공 기관에서 열립니다.</small></footer>
    </div>`;
    return { header: headerHTML({}), body, section: "home" };
  }

  /* ---------------- 공부 탭 ---------------- */
  function viewStudyHub() {
    const rows = [
      ["kids", "k", "유치", "4~7세 · 한글·수 개념·파닉스·그림책", "star"],
      ["elem", "e1", "초등", "1~6학년 · 국어·수학·영어·통합교과", "pencil"],
      ["mid", "m1", "중등", "1~3학년 · 내신·서술형·영문법·수학 심화", "book"],
      ["high", "h1", "고등", "1~3학년 · 내신·수능·모의고사·진로", "chart"]
    ];
    const c = child();
    const [cid, gid] = childCourseGrade(c);
    const all = unitsOf(cid, gid);
    const done = doneCount(all);
    const body = `<div class="course-hero">
      <div class="uh-crumb">학습 과정</div>
      <h1>어디부터 공부할까요?</h1>
      <p>학년을 고르면 과목별 단원, 무료 강의, A4 학습지, 확인 퀴즈가 이어집니다.</p>
      <div class="hero-acts">
        <a class="hero-act" href="#/leveltest">${ICONS.chart} 레벨테스트</a>
        <a class="hero-act" href="#/track/무료강의">${ICONS.lecture} 무료강의</a>
      </div>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">학습 과정</h2><span class="sec-desc">2022 개정 교육과정 기준</span></div>
      <div class="hub-list">
        ${rows.map(([k, g, name, sub, ic]) => `<a class="hub-item g-${k}" href="#/course/${k}/${g}">
          <span class="hi-ico">${ICONS[ic]}</span>
          <span class="hi-txt"><b>${name}</b><small>${esc(sub)}</small></span>
          <span class="hi-go">${ICONS.chev}</span></a>`).join("")}
      </div>
    </div>

    <div class="section">
      <div class="sec-head"><div><h2 class="sec-title">${esc(c.name)}의 진도</h2><p class="sec-desc">${esc(c.grade)} · 완료 ${done}/${all.length}단원</p></div><a class="sec-more" href="#/studyroom">내 학습</a></div>
      <div class="hub-links">
        <a class="hub-link" href="#/leveltest">${ICONS.chart} 레벨테스트</a>
        <a class="hub-link" href="#/library">${ICONS.bookOpen} 영어도서관</a>
        <a class="hub-link" href="#/print">${ICONS.doc} 출력자료</a>
        <a class="hub-link" href="#/bank">${ICONS.quiz} 문제은행</a>
        <a class="hub-link" href="#/track/검정고시">${ICONS.exam} 검정고시</a>
        <a class="hub-link" href="#/track/교육정보">${ICONS.book} 교육정보</a>
      </div>
    </div>

    <div class="section">
      <div class="notice"><b>단원 표기 안내</b><br>2022 개정 교육과정의 대표 단원을 학부모님이 보기 쉽게 정리했습니다. 학교 진도와 순서가 다를 수 있습니다. 외부 강의·자료는 제공 기관에서 열립니다.</div>
    </div>`;
    return { header: headerHTML({ plain: true, title: "공부" }), body, section: "study" };
  }

  /* ---------------- 문제풀기(문제은행) ---------------- */
  let bank = { course: null, gid: null, open: "" };

  function viewBank() {
    const c = child();
    const [cid, gid] = childCourseGrade(c);
    if (!bank.course) { bank.course = cid; bank.gid = gid; }
    const course = COURSES[bank.course] || COURSES.elem;
    const grades = course.grades || [];
    const curGid = grades.some((g) => g.id === bank.gid) ? bank.gid : (grades[0] || {}).id;
    bank.gid = curGid;
    const list = unitsOf(bank.course, curGid);
    const names = [];
    list.forEach((u) => { if (names.indexOf(u.sname) < 0) names.push(u.sname); });
    const groups = names.map((sn) => {
      const units = list.filter((u) => u.sname === sn);
      const withQuiz = units.filter((u) => quizItemsOf(u));
      return { name: sn, units: withQuiz, color: units[0].color, bg: units[0].bg, icon: units[0].icon, total: withQuiz.length };
    }).filter((g) => g.total);
    const totalQ = groups.reduce((n, g) => n + g.total * 3, 0);
    const wrongs = (store.wrong || []).filter((w) => w.child === c.id && !w.resolved);
    const gname = (grades.find((g) => g.id === curGid) || {}).name || "";

    const body = `<div class="bank-hero">
      <div class="bh-top"><b>문제은행</b><small>단원별 3문항 · 자동 채점</small></div>
      <div class="bank-acts">
        ${wrongs.length ? `<a class="btn primary" href="#/wrong/run">${ICONS.rotate} 틀린 문제 다시 풀기 ${wrongs.length}</a>` : `<span class="btn" style="color:#8b98ab;background:#f6f8fc">${ICONS.rotate} 틀린 문제 없음</span>`}
        <a class="btn" href="#/leveltest">${ICONS.chart} 레벨테스트</a>
      </div>
      <div class="chip-row" style="margin-top:11px">
        ${Object.values(COURSES).map((cc) => `<button class="chip ${cc.id === bank.course ? "is-on" : ""}" data-act="bank-course" data-cid="${cc.id}">${cc.name}</button>`).join("")}
      </div>
      ${grades.length > 1 ? `<div class="bank-grades">${grades.map((g) => `<button class="chip ${g.id === curGid ? "is-on" : ""}" data-act="bank-grade" data-gid="${g.id}">${g.name}</button>`).join("")}</div>` : ""}
    </div>

    <div class="section">
      <div class="sec-head"><div><h2 class="sec-title">${esc(course.name)} ${esc(gname)}</h2><p class="sec-desc">${groups.length}과목 · ${totalQ}문항</p></div></div>
      ${groups.length ? groups.map((g) => `<div class="bank-subj ${bank.open === g.name ? "open" : ""}">
        <button class="bank-subj-head" data-act="bank-open" data-key="${esc(g.name)}" aria-expanded="${bank.open === g.name}">
          <span class="bs-ico" style="background:${g.bg};color:${g.color}">${esc(g.icon)}</span>
          <b>${esc(g.name)}</b>
          <span class="bs-n">${g.total}단원 · ${g.total * 3}문항</span>
          <span class="bs-chev">${ICONS.chev}</span>
        </button>
        ${bank.open === g.name ? `<div class="bank-units">
          ${g.units.map((u) => `<a class="bank-unit ${isDone(u) ? "done" : ""}" href="#/quiz/${u.courseId}/${u.gid}/${u.si}/${u.ui}">
            <b>${esc(u.name)}</b><span class="bu-n">3문항</span><span class="bu-go">풀기</span></a>`).join("")}
        </div>` : ""}
      </div>`).join("") : `<div class="bank-subj"><div class="bank-empty">이 학년의 문제가 아직 없습니다.<br>다른 학년이나 과목을 골라 주세요.</div></div>`}
    </div>

    <div class="section">
      <div class="notice"><b>채점은 기기에서</b><br>문항을 고르면 바로 채점되고 해설이 나옵니다. 틀린 문제는 오답 노트에 저장되어 ‘틀린 문제 다시 풀기’로 복습할 수 있습니다. 기록은 이 기기에만 저장됩니다.</div>
    </div>`;
    return { header: headerHTML({ plain: true, title: "문제풀기" }), body, section: "bank" };
  }

  /* ---------------- 과정 화면 ---------------- */
  function viewCourse(courseId, gradeId, subjIdx) {
    const c = COURSES[courseId];
    if (!c) return viewHome();
    const grades = c.grades;
    const gid = gradeId || grades[0].id;
    const subjects = c.subjectsByGrade ? c.subjectsByGrade[gid] || [] : c.subjects;
    const gname = (grades.find((g) => g.id === gid) || grades[0]).name;

    if (subjIdx != null) {
      const s = subjects[Number(subjIdx)];
      if (!s) return viewCourse(courseId, gid);
      return viewSubject(c, gid, gname, s, Number(subjIdx));
    }

    const hero = `<div class="course-hero ${c.tone} illustrated-hero">
      <div class="hero-copy"><h1>${esc(c.name)} ${esc(gname === "유치" ? "" : gname)}</h1>
      <p>${esc(c.heroSub)}</p></div>
      ${mascotHTML(({kids:"explore",elem:"write",mid:"read",high:"think"})[courseId], "hero-mascot")}
      <div class="hero-acts">
        <a class="hero-act" href="#/leveltest">${ICONS.chart} 레벨테스트</a>
        <a class="hero-act" href="#/print">${ICONS.print} 요점정리 인쇄</a>
      </div>
    </div>`;

    const gradeTabs = c.subjectsByGrade ? `<div class="grade-tabs">
      ${grades.map((g) => `<button class="gtab" data-act="grade" data-g="${g.id}" aria-selected="${g.id === gid}">${g.name}</button>`).join("")}
    </div>` : "";

    const subjList = subjects.map((s, i) => `
      <button class="subj" data-act="subject" data-g="${gid}" data-i="${i}">
        <span class="subj-ico" style="background:${s.bg};color:${s.color}">${s.icon}</span>
        <span style="flex:1;min-width:0">
          <span class="subj-name" style="display:block">${esc(s.name)}</span>
          <span class="subj-meta" style="display:block">${s.units.length}개 단원 · ${esc(s.units[0][0])} 외</span>
        </span>
        <span class="subj-go">${ICONS.chev}</span>
      </button>`).join("");

    const vids = (window.OLMedia && OLMedia.VIDEOS[courseId]) || [];
    const body = `${hero}${gradeTabs}${subjList}
      ${vids.length ? `<div class="section"><div class="sec-head"><div><h2 class="sec-title">${esc(c.name)} 무료 강의</h2><p class="sec-desc">일반 강의는 이 화면에서, 유치·아동용 영상은 유튜브에서 열립니다</p></div><a class="sec-more" href="#/track/무료강의">강의실</a></div>${OLMedia.videoGrid(vids.slice(0, 4))}</div>` : ""}
      <div class="section">
        <div class="notice"><div><b>단원 표기 안내</b><br>2022 개정 교육과정의 대표 단원을 학부모님이 보기 쉽게 정리했습니다. 학교 진도와 순서가 다를 수 있습니다.</div></div>
      </div>
      ${blogCard(({ kids: "유치", elem: "초등", mid: "중등", high: "고등" })[courseId])}`;

    return {
      header: headerHTML({ plain: true, title: `${c.name} 과정` }),
      body, section: "home", courseId
    };
  }

  function viewSubject(c, gid, gname, s, si) {
    const units = s.units.map(([name, key], i) => {
      const uid = `${c.id}:${gid}:${s.name}:${i}`;
      const u = unitRef(c.id, gid, si, i) || { uid, courseId: c.id, gid, gname, si, ui: i, sname: s.name, name, key, color: s.color };
      const done = records().done.includes(uid);
      const wc = wrongsOf(uid).length;
      const hasQuiz = !!quizItemsOf(u);
      return `<div class="unit unit-card2 ${done ? "is-done" : ""}">
        <div class="uc-row">
          <span class="unit-no">${i + 1}</span>
          <div class="unit-main">
            <a class="unit-head" href="#/unit/${c.id}/${gid}/${si}/${i}">
              <div>
                <span class="unit-name">${esc(name)}</span>
                <span class="unit-key">${esc(key)}</span>
              </div>
              ${wc ? `<span class="u-flag">오답 ${wc}</span>` : ""}
            </a>
          </div>
          <button class="done-dot ${done ? "on" : ""}" data-act="done" data-uid="${esc(uid)}" aria-label="완료 체크">${ICONS.check}</button>
        </div>
        <div class="unit-acts">
          <a class="u-act mat" href="${materialHref(u)}">교재·요약</a>
          <a class="u-act lec" href="#/unit/${c.id}/${gid}/${si}/${i}" data-act="lec" data-href="#/unit/${c.id}/${gid}/${si}/${i}">강의 영상</a>
          ${hasQuiz ? `<a class="u-act qz" href="#/quiz/${c.id}/${gid}/${si}/${i}">3문항</a>` : `<a class="u-act note" href="#/unit/${c.id}/${gid}/${si}/${i}">단원 정리</a>`}
        </div>
      </div>`;
    }).join("");

    const print = s.print ? PRINTS.find((p) => p.id === s.print) : null;
    const res = s.res ? RESOURCES.find((r) => r.id === s.res) : null;
    const totalDone = doneCount(unitsOf(c.id, gid).filter((x) => x.sname === s.name));

    const body = `
      <div class="course-hero ${c.tone}">
        <h1>${esc(s.name)}</h1>
        <p>${esc(gname)} · ${s.units.length}개 단원 · 완료 ${totalDone}/${s.units.length}</p>
        <div class="hero-acts">
          ${res ? `<a class="hero-act" href="${esc(res.url)}" target="_blank" rel="noopener">${ICONS.ext} 공식 사이트</a>` : ""}
          <a class="hero-act" href="#/studyroom">${ICONS.chart} 내 공부방 진도</a>
        </div>
      </div>
      <div class="card is-flat" style="background:#F8FAFE">
        <div class="card-title">${ICONS.pencil} 학습 포인트</div>
        <div class="card-desc">${esc(s.tip)}</div>
      </div>
      ${window.OLConcept ? OLConcept.rangesHTML(gid, s.name, gname) : ""}
      <div class="section" style="margin-top:12px">${units}</div>
      <div class="section"><div class="notice"><div><b>단원별로 바로 공부하세요</b><br>단원마다 <b>교재·요약 · 강의 영상 · 3문항 확인 퀴즈</b>가 붙어 있습니다. 동그라미를 누르면 ‘내 공부방’ 진도와 연결됩니다.</div></div></div>
    `;
    return { header: headerHTML({ plain: true, title: `${s.name} · ${gname}` }), body, section: "home" };
  }

  /* ---------------- 특화 트랙 ---------------- */
  function viewTrack(id) {
    const T = {
      "공교육": {
        title: "공교육 과정", sub: "학년 → 학기 → 과목 → 단원 순서로",
        body: `
          <div class="card">
            <div class="card-title">학교 수업 그대로 따라가기</div>
            <div class="card-desc">학년과 과목을 고르면 단원별 핵심과 무료 강의, 요점정리로 이어집니다. 학교 진도표와 함께 쓰면 좋습니다.</div>
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">학년별로 바로 가기</div></div>
            <div class="course-grid">
              ${["elem", "mid", "high"].map((k) => `<a class="course-btn ${COURSES[k].tone}" href="#/course/${k}" style="min-height:88px">
                <span class="c-ico">${ICONS.book}</span><span class="c-name">${COURSES[k].name}</span>
                <span class="c-desc">${esc(COURSES[k].tagline)}</span></a>`).join("")}
            </div>
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">공교육 무료 자료</div></div>
            ${["edunet", "ebs-primary", "ebs-mid", "ebsi"].map((rid) => resCard(RESOURCES.find((r) => r.id === rid))).join("")}
          </div>`
      },
      "대안학교": {
        title: "대안학교 과정", sub: "기초 교과 · 독서·토론 · 탐구·프로젝트",
        body: `
          <div class="card">
            <div class="card-title">학교 수업에 맞춰 조합하기</div>
            <div class="card-desc">국어·수학 같은 기초 교과에 독서·토론·글쓰기·탐구·프로젝트를 더해 한 주를 짭니다. 아래 과목별 단원을 골라 '내 공부방' 주간 시간표에 담아 보세요.</div>
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">4개 영역 조합</div></div>
            ${[
              ["기초 교과", "국어·수학·영어는 학년 단원으로", "course/elem"],
              ["독서·토론", "한 달 한 권 + 토론 질문 3개", "library"],
              ["글쓰기", "독후감 → 주장 글 순서로", "print/eng_bookreport"],
              ["탐구·프로젝트", "질문 정하기 → 조사 → 발표", "track/교육정보"]
            ].map(([t, d, h], i) => `<a class="unit" href="#/${h}" style="text-decoration:none"><span class="unit-no">${i + 1}</span><span style="flex:1"><span class="unit-name" style="display:block">${t}</span><span class="unit-key" style="display:block">${d}</span></span><span class="subj-go">${ICONS.chev}</span></a>`).join("")}
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">공식 정보</div><div class="sec-desc">대안교육 기관 안내</div></div>
            ${["sen-alt", "sen"].map((rid) => resCard(RESOURCES.find((r) => r.id === rid))).join("")}
          </div>
          <div class="section"><div class="notice"><div><b>알아 두세요</b><br>대안교육 위탁은 재학 중인 학교의 학적이 유지되어야 신청할 수 있습니다. 상담은 서울시교육청 02-3999-068~9로 문의하세요.</div></div></div>`
      },
      "홈스쿨": {
        title: "홈스쿨 과정", sub: "과목마다 다른 수준 · 주간 시간표",
        body: `
          <div class="card">
            <div class="card-title">과목마다 수준을 따로</div>
            <div class="card-desc">수학은 1학년, 영어는 3학년처럼 과목별로 시작점을 다르게 잡을 수 있습니다. 아래에서 과목별 학년을 골라 단원을 확인하세요.</div>
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">과목별 수준 고르기</div></div>
            ${["수학", "국어", "영어", "과학", "사회"].map((sub) => {
              const href = sub === "영어" ? "#/library" : `#/course/elem`;
              return `<a class="subj" href="${href}" style="text-decoration:none">
                <span class="subj-ico" style="background:#E9F0FF;color:#2B5CE6">${sub[0]}</span>
                <span style="flex:1"><span class="subj-name" style="display:block">${sub}</span>
                <span class="subj-meta" style="display:block">${sub === "영어" ? "수준별 도서관에서 단계 선택" : "학년 선택 → 단원 보기"}</span></span>
                <span class="subj-go">${ICONS.chev}</span></a>`;
            }).join("")}
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">주간 시간표 짜기</div></div>
            <a class="card" href="#/studyroom" style="display:block">
              <div class="card-title">내 공부방에서 시간표 만들기 ${ICONS.chev}</div>
              <div class="card-desc">요일·시간·과목을 넣으면 주간 표에 바로 쌓입니다. 자녀별로 따로 저장됩니다.</div>
            </a>
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">홈스쿨에 쓰는 무료 자료</div></div>
            ${["ebs-primary", "edunet", "oxford-owl", "nl"].map((rid) => resCard(RESOURCES.find((r) => r.id === rid))).join("")}
          </div>`
      },
      "검정고시": {
        title: "검정고시", sub: "초졸 · 중졸 · 고졸 기출과 학습 계획",
        body: `
          <div class="card">
            <div class="card-title">기출문제가 가장 정확한 교재</div>
            <div class="card-desc">한국교육과정평가원이 과목별 문제와 확정 정답을 공개합니다. 최근 3회분을 시간을 재고 풀어 본 뒤, 틀린 단원만 교과 화면에서 다시 정리하세요.</div>
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">3단계 학습 계획</div></div>
            ${[
              ["1단계 · 범위 잡기", "과목 수와 시험일을 확인하고 하루 2과목씩 배분"],
              ["2단계 · 기출 1회독", "최근 회차부터 시간 재고 풀고, 오답만 표시"],
              ["3단계 · 오답 정리", "틀린 단원을 요점정리로 3장씩 인쇄해 반복"]
            ].map(([t, d], i) => `<div class="unit"><span class="unit-no">${i + 1}</span><span style="flex:1"><span class="unit-name" style="display:block">${t}</span><span class="unit-key" style="display:block">${d}</span></span></div>`).join("")}
          </div>
          <div class="section">
            <div class="sec-head"><div class="sec-title" style="font-size:16px">공식 기출 · 강의</div></div>
            ${["kice-gumjung", "ebsi", "edunet"].map((rid) => resCard(RESOURCES.find((r) => r.id === rid))).join("")}
          </div>
          <div class="section"><div class="notice"><div><b>응시 안내</b><br>검정고시는 시도교육청이 시행하며 원서 접수 기간이 따로 있습니다. 거주지 교육청 공고를 꼭 확인하세요.</div></div></div>`
      },
      "무료강의": { title: "무료 강의", sub: `무료로 확인된 자료 ${RESOURCES.filter((r) => /무료/.test(r.free) && (r.cat === "강의" || r.cat === "영어")).length}곳`, body: "" },
      "교육정보": { title: "교육정보", sub: "지역 도서관 · 평생학습 · 진로", body: "" }
    };

    if (id === "무료강의" || id === "교육정보") {
      const ids = id === "무료강의"
        ? ["ebs-primary", "ebs-mid", "ebsi", "ebse-fun", "ebse-lvl", "edunet", "kmooc", "yt-ebslearning", "yt-ebse", "ebsmath", "ebs-onair"]
        : ["sen", "sen-alt", "sll", "gangnam-lll", "gangnam-lib", "seoul-lib", "nl", "museum", "science", "career", "ingang"];
      if (id === "무료강의") ["yt-ebskids", "ebse", "ebse-book", "oxford-owl", "storyline", "yt-storyline"].forEach(rid => { if (!ids.includes(rid)) ids.push(rid); });
      const stage = route.q.get("stage") || "";
      const all = ids.map((rid) => RESOURCES.find((r) => r.id === rid)).filter(Boolean);
      const list = all.filter(r => !stage || r.stage.includes(stage));
      const filters = [["전체",""],["유치","kids"],["초등","elem"],["중등","mid"],["고등","high"]].map(([n,v])=>`<a class="chip ${stage===v?"is-on":""}" href="#/track/${id}${v?"?stage="+v:""}" ${stage===v?'aria-current="true"':''}>${n}</a>`).join("");
      const body = `
        ${id === "무료강의" && window.OLMedia ? `<div class="section" style="margin-top:4px"><div class="sec-head"><div><h2 class="sec-title">무료 강의 영상</h2><p class="sec-desc">유치·아동용 영상은 유튜브에서 열립니다 · 초등·중등·고등은 이 화면에서 재생</p></div></div>
          ${[["kids","유치"],["elem","초등"],["mid","중등"],["high","고등"]].map(([k, n]) => `<div style="margin-bottom:10px"><div class="badge-lv" style="margin-bottom:6px">${n}</div>${OLMedia.videoGrid(OLMedia.VIDEOS[k].slice(0, 2))}</div>`).join("")}
        </div>` : ""}
        <div class="card">
          <div class="card-title">${id === "무료강의" ? "수강료 무료로 확인된 곳" : "지역·공공 교육정보"}</div>
          <div class="card-desc">${id === "무료강의"
            ? "모두 공식 사이트이며, 수강료 무료 여부와 회원가입·교재비 조건을 함께 표시했습니다. 확인일 " + CHECKED + "."
            : "서울·강남 기준 공공 교육정보입니다. 강좌 수강료는 강좌마다 다르므로 신청 전에 확인하세요."}</div>
          <div class="badges"><span class="badge free">${id === "무료강의" ? "수강료 무료 우선" : "무료 정보"}</span><span class="badge check">확인 ${CHECKED}</span></div>
        </div>
        <div class="section"><div class="chip-row">${filters}</div><div class="list-count">${list.length}개 자료</div><div class="resource-grid">${list.map(resCard).join("")}</div></div>
        <div class="section"><div class="notice"><div><b>무료 여부 표시 기준</b><br>'수강료 무료'는 강의 시청 자체가 무료라는 뜻입니다. 교재·평가 응시는 별도일 수 있어 '교재비 별도'로 표시했습니다.</div></div></div>`;
      return { header: headerHTML({ plain: true, title: T[id].title }), body, section: "lecture" };
    }

    const t = T[id];
    if (!t) return viewHome();
    return { header: headerHTML({ plain: true, title: t.title }), body: `<div class="course-hero t-elem illustrated-hero" style="margin-top:4px"><div class="hero-copy"><h1>${esc(t.title)}</h1><p>${esc(t.sub)}</p></div>${mascotHTML(id === "홈스쿨" ? "plan" : id === "검정고시" ? "think" : "explore", "hero-mascot")}</div>${t.body}`, section: "home" };
  }

  /* ---------------- 레벨테스트 ---------------- */
  function viewLevelIntro() {
    const last = records().tests;
    const body = `
      <div class="card lt-intro">
        <div style="display:flex;gap:10px;align-items:center">
          <div style="flex:1">
            <div class="card-title">영어 레벨테스트</div>
            <div class="card-desc">파닉스 · 어휘 · 문장 · 독해 · 듣기 5영역, 각 3문항. 듣기는 발음 재생 버튼으로 들을 수 있습니다.</div>
          </div>
          ${mascotHTML("think", "intro-mascot")}
        </div>
      </div>
      <div class="section">
        <div class="sec-head"><div class="sec-title">단계를 고르세요</div><div class="sec-desc">학년이 아니라 지금 실력 기준으로</div></div>
        <div class="lt-pick">
          ${LEVELS.map((L, i) => {
            const r = last[L.id];
            return `<a class="lt-pick-btn" href="#/leveltest/${L.id}" style="text-decoration:none">
              <span class="lt-emo" style="background:${["#E9F0FF", "#E2F5F0", "#EEEAFB"][i]};color:${["#2B5CE6", "#0B8A76", "#5A46C0"][i]}">${["초", "초", "중"][i]}</span>
              <span style="flex:1"><b>${L.name}</b><span>${L.range}</span>
                ${r ? `<span style="display:block;color:#0B8A76;font-weight:800;margin-top:3px">최근 결과 ${r.score}점</span>` : ""}
              </span>
              <span class="arrow">${ICONS.chev}</span></a>`;
          }).join("")}
        </div>
      </div>
      <div class="section">
        <div class="notice"><div><b>자체 진단입니다</b><br>이 테스트는 삼둥올백이 자체 제작한 학습용 진단이며, 공인 성적이 아닙니다. EBS English 레벨테스트(외부 기준)와 함께 보면 더 정확합니다.</div></div>
      </div>
      <div class="section">
        <div class="sec-head"><div class="sec-title" style="font-size:16px">외부 공식 레벨테스트</div></div>
        ${resCard(RESOURCES.find((r) => r.id === "ebse-lvl"))}
      </div>`;
    return { header: headerHTML({ plain: true, title: "영어 레벨테스트" }), body, section: "leveltest" };
  }

  function viewLevelRun(levelId) {
    const L = LEVELS.find((l) => l.id === levelId);
    if (!L) return viewLevelIntro();
    if (!lt || lt.level !== levelId || lt.child !== child().id || lt.done) {
      lt = { child: child().id, level: levelId, i: 0, picks: [], revealed: false, done: false };
    }
    const qs = QUESTIONS[levelId];
    if (lt.i >= qs.length) { finishTest(); return viewLevelResult(levelId); }
    const q = qs[lt.i];
    const area = AREAS.find((a) => a.id === q.area);
    const pick = lt.picks[lt.i];
    const revealed = lt.revealed;
    const pct = Math.round((lt.i / qs.length) * 100);

    const body = `
      <div class="lt-top">
        <button class="back-btn" data-act="lt-quit" style="min-height:32px;padding:0 4px 0 0">${ICONS.back}</button>
        <div class="lt-bar"><i style="width:${Math.max(6, pct)}%"></i></div>
        <div class="lt-count">${lt.i + 1} / ${qs.length}</div>
      </div>
      <div class="card">
        <div class="question-banner"><span class="q-area">${esc(area.name)}</span>${mascotHTML(q.audio ? "listen" : q.area === "reading" ? "read" : "think", "question-mascot")}</div>
        ${q.passage ? `<div class="q-passage"><span class="ps-label">READING</span>${esc(q.passage)}</div>` : ""}
        <div class="q-text">${esc(q.q)}</div>
        ${q.audio ? `<div class="mt10">
            <button class="tts-btn" data-act="tts" data-text="${esc(q.audio)}">${ICONS.sound}<span>발음 듣기</span></button>
            <div class="hint mt6">버튼을 누르면 문장을 읽어 줍니다. 필요하면 여러 번 들으세요.</div>
          </div>` : ""}
        <div class="choices">
          ${q.choices.map((c, i) => {
            let cls = "";
            if (revealed) {
              if (i === q.a) cls = "is-right";
              else if (i === pick) cls = "is-wrong";
            } else if (i === pick) cls = "is-pick";
            return `<button class="choice ${cls}" data-act="answer" data-i="${i}" ${revealed ? "disabled" : ""}>
              <span class="no">${i + 1}</span><span>${esc(c)}</span></button>`;
          }).join("")}
        </div>
        ${revealed ? `<div class="feedback ${pick === q.a ? "ok" : "no"}">
          <b>${pick === q.a ? "정답이에요!" : "아쉬워요, 정답은 " + (q.a + 1) + "번"}</b>
          ${esc(q.ex)}
        </div>
        <div class="mt14"><button class="btn primary" data-act="lt-next">${lt.i === qs.length - 1 ? "결과 보기" : "다음 문제"}</button></div>` : ""}
      </div>
      <div class="section"><div class="hint" style="text-align:center">${esc(L.name)} · ${esc(q.area === "listening" ? "듣기는 소리로만 판단해 보세요" : "정답을 고르면 바로 해설이 나옵니다")}</div></div>
    `;
    return { header: headerHTML({ plain: true, title: `레벨테스트 · ${L.name}` }), body, section: "leveltest" };
  }

  function todayStr() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function finishTest() {
    if (!lt || lt.done) return;
    const qs = QUESTIONS[lt.level];
    const per = {};
    AREAS.forEach((a) => (per[a.id] = { ok: 0, total: 0 }));
    qs.forEach((q, i) => {
      per[q.area].total++;
      if (lt.picks[i] === q.a) per[q.area].ok++;
    });
    const ok = qs.reduce((n, q, i) => n + (lt.picks[i] === q.a ? 1 : 0), 0);
    const score = Math.round((ok / qs.length) * 100);

    // 틀린 문항을 오답 노트에 저장
    const L = LEVELS.find((l) => l.id === lt.level) || { name: lt.level };
    const wrongs = [];
    qs.forEach((q, i) => {
      if (lt.picks[i] === q.a) return;
      const area = AREAS.find((a) => a.id === q.area) || { name: q.area };
      wrongs.push({
        id: "w" + Date.now() + "-" + i, child: child().id, at: todayStr(), src: "level",
        level: lt.level, levelName: L.name, sname: area.name, unitName: L.name + " · " + area.name,
        q: q.q, choices: q.choices, a: q.a, pick: lt.picks[i], ex: q.ex, passage: q.passage || "", resolved: false
      });
    });
    if (wrongs.length) store.wrong = store.wrong.concat(wrongs).slice(-80);

    records().tests[lt.level] = { score, ok, total: qs.length, per, at: todayStr(), wrong: wrongs.length };
    touchStudy();
    save();
    lt.done = true;
  }

  function viewLevelResult(levelId) {
    const L = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const r = records().tests[levelId];
    if (!r) return viewLevelIntro();
    const band = BANDS.find((b) => r.score >= b.min);
    const rows = AREAS.map((a) => {
      const p = r.per[a.id] || { ok: 0, total: 1 };
      const pct = Math.round((p.ok / p.total) * 100);
      return `<div class="area-row">
        <span class="an">${a.short}</span>
        <span class="ab"><i style="width:${Math.max(2, pct)}%;background:${pct >= 67 ? "#0B8A76" : pct >= 34 ? "#F0A22E" : "#D9532A"}"></i></span>
        <span class="av">${p.ok}/${p.total}</span>
      </div>`;
    }).join("");

    const sorted = AREAS.map((a) => {
      const p = r.per[a.id] || { ok: 0, total: 1 };
      return { a, pct: (p.ok / p.total) * 100 };
    }).sort((x, y) => y.pct - x.pct);
    const strong = sorted.filter((s) => s.pct >= 67);
    const weak = sorted.filter((s) => s.pct < 67).slice(-2).reverse();
    const weakest = (weak[0] || sorted[sorted.length - 1]).a;
    const reco = weak.length ? RECO_BY_AREA[weakest.id] : {
      tip: "모든 영역을 탄탄하게 이해했어요. 조금 더 긴 글을 읽고, 새 낱말을 문장으로 써 보세요.",
      res: ["ebse-fun", "oxford-owl"], print: "eng_bookreport"
    };
    const bookIds = levelId === "low"
      ? (weakest.id === "phonics" && weak.length ? ["b1", "b2"] : ["b4", "b7"])
      : levelId === "high" ? (r.score < 55 ? ["b7", "b9"] : ["b8", "b10"])
      : (r.score < 55 ? ["b8", "b10"] : ["b11", "b13"]);
    const books = bookIds.map(id => BOOKS.find(b => b.id === id)).filter(Boolean);
    const ress = (reco.res || []).map((id) => RESOURCES.find((x) => x.id === id)).filter(Boolean);
    const pr = PRINTS.find((p) => p.id === reco.print);

    const body = `
      <div class="result-hero">
        <div class="result-heading">${mascotHTML("celebrate", "result-mascot")}
        <div class="score-ring" style="background:conic-gradient(${band.tone} ${r.score * 3.6}deg, #E8EEF7 0deg)">
          <div class="inner"><div style="text-align:center"><div class="num">${r.score}<small>점</small></div><div class="cap">${r.ok} / ${r.total} 정답</div></div></div>
        </div>
        </div><div class="band" style="background:${band.tone}1a;color:${band.tone}">${band.label}</div>
        <div class="band-note">${esc(band.note)}</div>
      </div>

      <div class="card mt14">
        <div class="card-title">영역별 결과</div>
        ${rows}
        <div class="tag-list">
          ${strong.length ? strong.map((s) => `<span class="tag good">강점 · ${s.a.short}</span>`).join("") : `<span class="tag need">아직 강점 영역이 뚜렷하지 않아요</span>`}
          ${weak.map((s) => `<span class="tag need">보충 · ${s.a.short}</span>`).join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-title">${ICONS.pencil} ${weak.length ? "보충 포인트" : "다음 학습 포인트"}</div>
        <div class="card-desc">${esc(reco.tip)}</div>
      </div>

      <div class="section">
        <div class="sec-head"><div class="sec-title" style="font-size:16px">바로 추천하는 자료</div><div class="sec-desc">${weak.length ? esc(weakest.name)+" 연습" : "다음 읽기 단계"} · ${esc(L.name)} 기준</div></div>
        ${books.map((b) => `<a class="book" href="#/library?cat=${b.cat}" style="text-decoration:none">
          <span class="book-cover" style="background:${b.color}">${esc(b.mark)}</span>
          <span style="flex:1"><span class="book-title" style="display:block">${esc(b.title)}</span>
          <span class="book-meta" style="display:block">${esc(b.level)}</span></span></a>`).join("")}
        ${pr ? `<a class="print-item mt10" href="#/print/${pr.id}" style="text-decoration:none">
          <span class="print-thumb">${esc(pr.grade)}</span>
          <span style="flex:1"><span class="print-title" style="display:block">${esc(pr.title)}</span>
          <span class="print-meta" style="display:block">${esc(pr.sub)} · 인쇄 가능</span></span></a>` : ""}
        ${ress.map(resCard).join("")}
      </div>

      <div class="section">
        <div class="notice"><div><b>결과 저장</b><br>'${esc(child().name)}' 공부방에 ${esc(L.name)} 결과가 저장되었습니다. 자체 진단이므로 참고용으로만 활용하세요.</div></div>
      </div>
      <div class="section" style="display:flex;gap:8px">
        <a class="btn" href="#/leveltest">다른 단계 보기</a>
        <a class="btn primary" href="#/leveltest/${levelId}">다시 테스트</a>
      </div>
    `;
    return { header: headerHTML({ plain: true, title: "레벨테스트 결과" }), body, section: "leveltest" };
  }

  function speak(text) {
    try {
      if (window.OLSAY) { window.OLSAY.say(text, { rate: 0.9 }); return; }
      if (!("speechSynthesis" in window)) { toast("이 기기에서 음성을 찾지 못했어요. 설정에서 음성 합성(TTS)을 켜 주세요."); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.9;
      const v = window.speechSynthesis.getVoices().find((x) => /en[-_]/i.test(x.lang));
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    } catch (e) { toast("발음 재생을 시작하지 못했습니다."); }
  }

  /* ---------------- 영어 도서관 ---------------- */
  function viewLibrary(cat) {
    const cur = cat || "phonics";
    const c = LIB_CATS.find((x) => x.id === cur) || LIB_CATS[0];
    const list = BOOKS.filter((b) => b.cat === cur);
    const body = `
      <div class="course-hero t-int illustrated-hero">
        <div class="hero-copy"><h1>영어 도서관</h1>
        <p>파닉스부터 비문학까지,<br>수준별 추천 도서와 무료 읽기 사이트</p></div>
        ${mascotHTML("read", "hero-mascot")}
      </div>
      <div class="lib-cats">
        ${LIB_CATS.map((x) => `<a class="lib-cat" href="#/library?cat=${x.id}" style="text-decoration:none" ${x.id === cur ? 'aria-current="true"' : ""}>
          <b>${x.name}</b><small>${esc(x.desc)}</small><span class="lv">${x.level0 || x.lv}</span></a>`).join("")}
      </div>
      <div class="section">
        <div class="sec-head"><div class="sec-title">${c.name}</div><div class="sec-desc">${esc(c.desc)} · 추천 ${list.length}종</div></div>
        <p class="hint" style="margin-bottom:12px">버튼은 제공 기관으로 연결됩니다. 책·시리즈 제목을 검색해 열람 가능 여부를 확인하세요.</p>
        ${list.map((b) => {
          const read = records().read.includes(b.id);
          const favBook = isFav("book:" + b.id);
          return `<div class="book">
            <span class="book-cover" style="background:${b.color}">${esc(b.mark)}</span>
            <span style="flex:1;min-width:0">
              <span class="book-title" style="display:block">${esc(b.title)}</span>
              <span class="book-meta" style="display:block">${esc(b.level)} · ${esc(b.src)}</span>
              <span class="book-desc" style="display:block">${esc(b.desc)}</span>
              <span class="book-acts">
                <button class="mini-btn ${read ? "on" : ""}" data-act="read" data-bid="${b.id}">${read ? ICONS.check + " 읽었어요" : "읽은 책 표시"}</button>
                <button class="mini-btn ${favBook ? "on" : ""}" data-act="fav-add" data-key="book:${b.id}" data-title="${esc(b.title)}" data-sub="${esc(b.level)}" data-href="#/library?cat=${b.cat}">${ICONS.heart} 찜</button>
                <a class="mini-btn pri" href="${esc((RESOURCES.find((r) => r.id === b.res) || {}).url || "#")}" target="_blank" rel="noopener">제공처에서 찾기 ${ICONS.ext}</a>
              </span>
            </span>
          </div>`;
        }).join("")}
      </div>
      <div class="section">
        <div class="sec-head"><div class="sec-title" style="font-size:16px">함께 쓰는 무료 사이트</div></div>
        ${["ebse-fun", "oxford-owl", "storyline"].map((rid) => resCard(RESOURCES.find((r) => r.id === rid))).join("")}
      </div>
      <div class="section"><div class="notice"><div><b>Oxford Owl 이용 팁</b><br>무료 전자책은 회원가입(무료) 후 볼 수 있고, 태블릿·PC에서 보기 좋습니다. 휴대폰에서는 글자가 작을 수 있어요.</div></div></div>
      ${blogCard("영어도서관")}
    `;
    return { header: headerHTML({ plain: true, title: "영어 도서관" }), body, section: "home" };
  }

  /* ---------------- 출력자료실 ---------------- */

  function viewPrintList() {
    const cur = route.q.get("stage") || "";
    const subject = route.q.get("subject") || "";
    const query = route.q.get("q") || "";
    const list = PRINTS.filter(p => (!cur || (cur === "eng" ? p.subject === "영어" : p.stage === cur)) && (!subject || p.subject === subject) && matchesQuery(`${p.title} ${p.sub} ${p.subject} ${p.grade}`, query));
    const href = (stage, subj) => "#/print?" + new URLSearchParams({ ...(stage?{stage}:{}), ...(subj?{subject:subj}:{}), ...(query?{q:query}:{}) }).toString();
    const body = `<div class="course-hero t-mid illustrated-hero"><div class="hero-copy"><span class="eyebrow">한 장으로 쌓는 실력</span><h1>출력자료실</h1><p>요점은 또렷하게,<br>인쇄는 간편하게.</p></div>${mascotHTML("write", "hero-mascot")}<div class="badges hero-badges"><span class="badge need">세로</span><span class="badge need">흑백 인쇄</span><span class="badge need">학생용·정답 분리</span></div></div>
      <div class="filter-panel"><div class="chip-row" aria-label="학습 단계">${[["전체",""],["유치","kids"],["초등","elem"],["중등","mid"],["고등","high"]].map(([n,v])=>`<a class="chip ${v===cur?"is-on":""}" href="${href(v,subject)}" ${v===cur?'aria-current="true"':''}>${n}</a>`).join("")}</div>
      <div class="chip-row subject-filters" aria-label="과목">${["","국어","수학","영어","사회","과학"].map(v=>`<a class="chip ${v===subject?"is-on":""}" href="${href(cur,v)}" ${v===subject?'aria-current="true"':''}>${v||"전체 과목"}</a>`).join("")}</div>
      ${searchHTML(query,"print-search")}</div><div class="list-count">${list.length}개 자료${query?` · ‘${esc(query)}’ 검색`:""}</div>
      <div class="print-grid">${list.length?list.map(printItem).join(""):`<div class="empty card"><p>선택한 조건의 자료는 아직 준비 중이에요.</p><a class="mini-btn pri mt10" href="#/print">전체 자료 보기</a></div>`}</div>
      <div class="section"><div class="notice"><div><b>PDF·인쇄 안내</b><br>자료를 고른 뒤 미리보기를 확인하세요. 용지는 A4, 배율은 100%, 브라우저 머리글·바닥글은 해제해 주세요. PDF 저장은 인쇄 화면에서 선택합니다.</div></div></div>
      ${blogCard("개념정리")}`;
    return { header: headerHTML({ plain: true, title: "출력자료실" }), body, section: "print" };
  }

  function printItem(p) {
    return `<a class="print-item" href="#/print/${p.id}" style="text-decoration:none">
      <span class="print-thumb" style="border-color:${p.tone}55"><b style="font-size:11px">${esc(p.grade)}</b></span>
      <span style="flex:1;min-width:0">
        <span class="print-title" style="display:block">${esc(p.title)}</span>
        <span class="print-meta" style="display:block">${esc(p.sub)}</span>
        <span class="badges"><span class="badge free">무료 인쇄</span><span class="badge need">${p.sections.some(s=>s.t === "answer")?"정답 별도 제공":"활동지"}</span></span>
      </span>
      <span class="subj-go" style="align-self:center">${ICONS.chev}</span>
    </a>`;
  }

  function viewPrintDetail(id, preview) {
    try { id = decodeURIComponent(id); } catch (e) { }
    const p = PRINTS.find((x) => x.id === id);
    if (!p) return viewPrintList();
    if (!currentPrint || currentPrint.id !== p.id) includeAnswers = true;
    currentPrint = p;
    buildPrintRoot(p);
    const tday = todayStr();
    if (!store.printLog.some((x) => x.id === p.id && x.at === tday)) {
      store.printLog.unshift({ id: p.id, title: p.title, at: tday });
      store.printLog = store.printLog.slice(0, 20);
      save();
    }

    if (preview) {
      const body = `
        <div class="card" style="display:flex;align-items:center;gap:10px">
          <div style="flex:1">
            <div class="card-title" style="font-size:15px">${esc(p.title)}</div>
            <div class="card-desc">세로 · 총 <span id="pgCount">1</span>쪽 · 여백 14mm</div>
          </div>
          <span class="badge free">미리보기</span>
        </div>
        <div class="doc-wrap" id="docWrap"></div>
        <div class="action-bar">
          <a class="btn" href="#/print/${p.id}">요약으로</a>
          <button class="btn" data-act="pdf">${ICONS.print} PDF 저장</button>
          <button class="btn dark" data-act="print">인쇄</button>
        </div>`;
      setTimeout(() => {
        const paint = () => {
          const wrap = el("docWrap");
          if (!wrap) return;
          try { if (currentPrint === p) buildPrintRoot(p); } catch (e) {}
          const sheets = $$(".print-sheet", el("printRoot"));
          wrap.innerHTML = sheets.map((s) => `<div class="sheet-scale"><div class="sheet-inner doc">${s.innerHTML}</div></div>`).join("");
          const cnt = el("pgCount"); if (cnt) cnt.textContent = String(sheets.length);
          fitSheets();
        };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint); else paint();
      }, 0);
      return { header: headerHTML({ plain: true, title: "미리보기" }), body, tab: false };
    }

    const body = `
      <div class="card">
        <div style="display:flex;align-items:flex-start;gap:8px">
          <div class="badges" style="margin-top:0;flex:1"><span class="badge target">${esc(p.subject)}</span><span class="badge need">${esc(p.grade)}</span><span class="badge free">무료</span></div>
          <button class="fav-btn" style="position:static;flex:none" data-act="fav-add" data-key="print:${p.id}" data-title="${esc(p.title)}" data-sub="${esc(p.subject + " " + p.grade)}" data-href="#/print/${p.id}" aria-label="찜하기">${isFav("print:" + p.id) ? ICONS.heartOn : ICONS.heart}</button>
        </div>
        <div class="card-title mt6" style="font-size:19px">${esc(p.title)}</div>
        <div class="card-desc">${esc(p.sub)}</div>
        <div class="doc-name-line" style="display:flex;gap:12px;margin-top:10px;font-size:11.5px;color:#5C6E83;font-weight:700">
          <span>210×297mm</span><span>흑백 인쇄 가능</span><span>확인 ${CHECKED}</span>
        </div>
      </div>
      ${p.sections.some(s=>s.t === "answer") ? `<label class="answer-toggle"><input type="checkbox" data-act="toggle-answers" ${includeAnswers?"checked":""} /> 정답·해설도 별도 쪽으로 인쇄</label>` : ""}
      <div class="section">
        <div class="sec-head"><div class="sec-title" style="font-size:16px">이 자료에 담긴 것</div></div>
        ${p.sections.map((s) => `<div class="unit">
          <span class="unit-no">${secIcon(s.t)}</span>
          <span style="flex:1"><span class="unit-name" style="display:block">${esc(s.title)}</span>
          <span class="unit-key" style="display:block">${sectionPreview(s)}</span></span></div>`).join("")}
      </div>
      <div class="section">
        <div class="action-bar" style="margin:0;border:0;padding:0;background:none">
          <a class="btn" href="#/print/${p.id}/preview">${ICONS.book} 미리보기</a>
          <button class="btn primary" data-act="pdf">PDF 저장</button>
          <button class="btn dark" data-act="print">인쇄</button>
        </div>
      </div>
      <div class="section"><div class="notice"><div><b>PDF 저장 방법</b><br>PDF 저장을 누르면 인쇄 화면이 열립니다. 프린터 대신 'PDF로 저장'을 선택하면 파일로 받을 수 있습니다.</div></div></div>
    `;
    return { header: headerHTML({ plain: true, title: "출력자료" }), body, tab: false };
  }

  const INFO_COLORS = ["#2F7FD4", "#E8873A", "#2F9E8A", "#D8A32B", "#E85D4A", "#6D4BC4", "#5EA23B", "#A3407C"];
  function noColor(n) { return INFO_COLORS[(Number(n) - 1) % INFO_COLORS.length]; }
  function paleColor(n) { const c = noColor(n); return c + "14"; }

  /* 새 모듈이 만든 인쇄물을 자료실에 넣고 바로 미리보기·인쇄로 넘긴다 */
  function printCustom(p) {
    if (!p || !p.id) return;
    const i = PRINTS.findIndex((x) => x.id === p.id);
    if (i >= 0) PRINTS[i] = p; else PRINTS.push(p);
    currentPrint = p; includeAnswers = true;
    const href = "#/print/" + encodeURIComponent(p.id) + "/preview";
    if (location.hash === href) render(); else go(href);
    setTimeout(() => {
      /* 웹글꼴(Pretendard) 로딩이 늦으면 글자 폭이 달라져 A4 맞춤이 어긋나므로, 글꼴 준비 후에 맞추고 인쇄한다 */
      const run = () => { try { buildPrintRoot(p); window.print(); } catch (e) {} };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
    }, 520);
  }

  function secIcon(t) {
    return ({ concept: "개", formula: "식", memo: "암", example: "예", quiz: "문", answer: "답", table: "표", trace: "선", glyph: "글", write: "쓰", count: "수", draw: "그", words: "단", guide: "안", "memo-lines": "메" })[t] || "·";
  }
  function sectionPreview(s) {
    if (s.items) {
      if (s.t === "quiz") return `${s.items.length}문항`;
      if (s.t === "answer") return `정답 ${s.items.length}줄`;
      if (s.t === "memo") return `${s.items.length}개 암기 포인트`;
      const first = s.items[0] || "";
      return `${s.items.length}개 항목 · ${first.length > 24 ? first.slice(0, 24) + "…" : first}`;
    }
    if (s.rows) {
      if (s.t === "trace" || s.t === "glyph") return `${s.rows.length}종 따라 쓰기`;
      if (s.t === "count") return `${s.rows.length}문제`;
      if (s.t === "words") return `${s.rows}칸 단어장`;
      return `${s.rows.length}행 표`;
    }
    if (s.count) return `${s.count}줄 쓰기`;
    if (s.h) return "그림 칸";
    return "";
  }

  /* ---------------- 인쇄 문서 만들기 ---------------- */
  function docBlockHTML(s) {
    const H = (t) => `<h2>${esc(t)}</h2>`;
    switch (s.t) {
      case "concept":
        return `<section>${H(s.title)}<ul class="bul">${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`;
      case "formula":
        return `<section>${H(s.title)}<div class="box"><div class="bt">FORMULA</div><div class="fml">${s.items.map((i) => esc(i)).join("<br>")}</div></div></section>`;
      case "memo":
        return `<section>${H(s.title)}<ul class="bul">${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`;
      case "example":
        return `<section>${H(s.title)}${s.items.map((i) => `<div class="ex">${esc(i)}</div>`).join("")}</section>`;
      case "quiz":
        return `<section>${H(s.title)}<ol class="quiz-list">${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ol></section>`;
      case "answer":
        return `<section>${H(s.title)}<div class="ans"><b>정답</b><br>${s.items.map((i) => esc(i)).join("  ·  ")}</div></section>`;
      case "table":
        return `<section>${H(s.title)}<table><thead><tr>${s.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
          <tbody>${s.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></section>`;
      case "trace":
        return `<section>${H(s.title)}${s.rows.map((g) => `<div class="trace-row"><span class="tl">${esc(g)}</span><span class="cells">${Array.from({ length: 7 }).map(() => `<span class="cell">${esc(g)}</span>`).join("")}</span></div>`).join("")}</section>`;
      case "glyph":
        return `<section>${H(s.title)}${s.rows.map((g) => `<div class="trace-row"><span class="tl">${esc(g)}</span><span class="cells">${Array.from({ length: 6 }).map(() => `<span class="cell">${esc(g)}</span>`).join("")}</span></div>`).join("")}</section>`;
      case "write":
        return `<section>${H(s.title)}${Array.from({ length: s.count }).map(() => `<div class="write-line"></div>`).join("")}</section>`;
      case "count":
        return `<section>${H(s.title)}${s.rows.map((r) => `<div class="trace-row"><span class="cells" style="gap:2px">${Array.from({ length: r.dots }).map(() => `<span style="width:14px;height:14px;border-radius:50%;background:#111;display:inline-block"></span>`).join("")}</span><span style="width:56px;border:1.2px solid #111;border-radius:3px;height:28px"></span></div>`).join("")}</section>`;
      case "draw":
        return `<section>${H(s.title)}<div style="height:${s.h || 120}px;border:1.2px solid #111;border-radius:4px"></div></section>`;
      case "words":
        return `<section>${H(s.title)}<table><thead><tr><th>English</th><th>뜻</th><th>English</th><th>뜻</th></tr></thead><tbody>
          ${Array.from({ length: s.rows }).map(() => `<tr><td>&nbsp;</td><td></td><td>&nbsp;</td><td></td></tr>`).join("")}</tbody></table></section>`;
      case "memo-lines":
        return `<section>${H(s.title)}<div class="memo-lines"></div></section>`;
      case "guide":
        return `<section>${H(s.title)}<ul class="bul">${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`;
      case "infohero":
        return `<div class="info-hero"><div class="ih-t">${esc(s.title)}</div><div class="ih-s">${esc(s.sub || "")}</div></div>`;
      case "info":
        return `<section>${H(s.title)}<div class="info-grid">${s.items.map((it) => `<div class="info-card" style="background:${paleColor(it.no)}">
          <div class="ic-h"><span class="ic-no" style="background:${noColor(it.no)}">${it.no}</span>
            <span class="ic-name">${esc(it.name)}</span><span class="ic-en">(${esc(it.en || "")})</span></div>
          <div class="ic-d">${esc(it.desc)}</div><div class="ic-ex">${esc(it.ex || "")}</div></div>`).join("")}</div></section>`;
      case "roles":
        return `<section>${H(s.title)}${s.items.map((it) => `<div class="role-card">
          <div class="role-top"><span class="role-no" style="background:${it.color || "#2F7FD4"}">${it.no}</span>
            <span class="role-name">${esc(it.name)}</span><span class="role-verbs">: ${esc(it.verbs || "")}</span></div>
          <div class="role-grid"><span class="role-k">역할</span><span class="role-v">${esc(it.role)}</span>
            <span class="role-k">쓰임</span><span class="role-v">${esc(it.usage)}</span></div>
          <div class="role-ex"><b>예문</b><br>${(it.ex || []).map((x) => esc(x)).join("<br>")}</div></div>`).join("")}</section>`;
      case "html":
        return s.html || "";
      case "exam":
        return `<section>${H(s.title)}<div class="exam-grid">${s.items.map((it) => `<div class="exam-item">
          <div class="eq-q"><b>${it.no}.</b> ${esc(it.q)}</div>
          <div class="eq-ch">${it.choices.map((c2, k) => `<span>${["①", "②", "③", "④", "⑤"][k] || ""} ${esc(c2)}</span>`).join("")}</div>
          <div class="eq-box"></div></div>`).join("")}</div></section>`;
      case "examans":
        return `<section>${H(s.title)}<div class="exam-ans-grid">${s.items.map((it) => `<div><b>${it.no}.</b> ${esc(it.a)}${it.why ? " · " + esc(it.why) : ""}</div>`).join("")}</div></section>`;
      default:
        return "";
    }
  }

  function sheetHeadHTML(p) {
    return `<div class="doc-head">
      <div class="doc-kicker">삼둥올백 · ${esc(p.subject === p.grade ? p.grade : p.subject + " " + p.grade)} · 세로</div>
      <div class="doc-title">${esc(p.title)}</div>
      <div class="doc-sub">${esc(p.sub)}</div>
      <div class="doc-name-line"><span>이름</span><span>날짜</span></div>
    </div>`;
  }


  function fitFootHTML(p) {
    return `<div class="doc-foot"><span>삼둥올백 · ${esc(p.subject === p.grade ? p.grade : p.subject + " " + p.grade)}</span><span>1/1쪽</span></div>`;
  }

  /* 2026-12-21 대표님 지시(#77673) — 로드맵은 모든 과목이 정확한 A4 한 장(210×297mm, 여백 14mm):
     안쪽 688×1012px에 본문을 자동으로 키우거나 줄여 딱 맞춘다(글꼴·줄바꿈이 달라도 실제 화면에서 측정). */
  const A4PAGE_W = 688, A4PAGE_LIMIT = 1004, A4FIT_MIN = 0.25, A4FIT_MAXUP = 1.7;
  function fitRoadmapSheet(p) {
    const head = sheetHeadHTML(p);
    const foot = fitFootHTML(p);
    const bodyHTML = (p.sections && p.sections[0] && p.sections[0].html) || "";
    if (!bodyHTML) return "";
    const meas = document.createElement("div");
    meas.className = "doc rm-a4page";
    meas.style.cssText = `position:absolute;left:-10000px;top:0;width:${A4PAGE_W}px;height:auto;visibility:hidden;overflow:visible;pointer-events:none;`;
    meas.innerHTML = head + `<div class="rm-fit"><div class="rm-fit-in">${bodyHTML}</div></div>` + foot;
    document.body.appendChild(meas);
    const fit = meas.querySelector(".rm-fit"), inner = meas.querySelector(".rm-fit-in");
    const totalAt = (s) => {
      inner.style.width = (A4PAGE_W / s).toFixed(2) + "px";
      inner.style.transform = `scale(${s})`;
      inner.style.transformOrigin = "top left";
      // 첫 자식의 위쪽 여백이 .rm-fit-in 으로 밀려나는 만큼까지 포함해 실제 차지 높이를 잰다
      const fr = fit.getBoundingClientRect();
      const bottom = inner.getBoundingClientRect().bottom - fr.top;
      fit.style.height = Math.ceil(Math.max(0, bottom)) + "px";
      return meas.getBoundingClientRect().height;
    };
    let lo, hi;
    if (totalAt(1) <= A4PAGE_LIMIT) { lo = 1; hi = A4FIT_MAXUP; }
    else { lo = A4FIT_MIN; hi = 1; }
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (totalAt(mid) <= A4PAGE_LIMIT) lo = mid; else hi = mid;
    }
    let s = Math.max(A4FIT_MIN, Math.floor(lo * 1000) / 1000);
    let total = totalAt(s);
    /* 줄바꿈 경계에서는 글자폭이 아주 조금만 달라져도 표 높이가 한 줄씩 튈 수 있어(비단조),
       선택한 배율에서 실제 높이를 확인하고 넘치면 맞을 때까지 조금씩 줄인다 */
    let guard0 = 0;
    while (total > A4PAGE_LIMIT && s > A4FIT_MIN && guard0++ < 80) {
      s = Math.max(A4FIT_MIN, Math.round((s - 0.002) * 1000) / 1000);
      total = totalAt(s);
    }
    /* 확대 상한(1.7배)에 걸려 아래가 비면, 표 행 높이를 늘려 A4 한 장을 고르게 채운다 */
    const table = inner.querySelector("table");
    if (table && total <= A4PAGE_LIMIT && total < A4PAGE_LIMIT - 10) {
      const baseH = table.offsetHeight;
      let add = Math.floor((A4PAGE_LIMIT - total - 2) / s);
      if (add > 4) {
        table.style.height = (baseH + add) + "px";
        total = totalAt(s);
        let guard = 0;
        while (total > A4PAGE_LIMIT && add > 0 && guard++ < 8) {
          add -= Math.ceil((total - A4PAGE_LIMIT) / s) + 1;
          if (add < 0) add = 0;
          table.style.height = (baseH + add) + "px";
          total = totalAt(s);
        }
      }
    }
    const bodyOut = inner.innerHTML;
    const fitH = fit.style.height, innerW = inner.style.width;
    meas.remove();
    return `<div class="rm-a4page">${head}<div class="rm-fit" style="height:${fitH}"><div class="rm-fit-in" style="width:${innerW};transform:scale(${s});transform-origin:top left">${bodyOut}</div></div>${foot}</div>`;
  }

  function buildPrintRoot(p) {
    const root = el("printRoot");
    if (!root) return;
    if (p && p.a4one) {
      root.innerHTML = `<section class="print-sheet doc rm-a4sheet">${fitRoadmapSheet(p)}</section>`;
      return 1;
    }
    const W = 688, H = 950;
    const meas = document.createElement("div");
    meas.className = "doc";
    meas.style.cssText = `position:absolute;left:-10000px;top:0;width:${W}px;visibility:hidden;`;
    document.body.appendChild(meas);
    const pages = [];
    function paginate(sections, answer) {
      const head = sheetHeadHTML(p).replace("세로", answer ? "정답·해설" : "학생용 · 세로");
      let page = document.createElement("div");
      meas.appendChild(page);
      page.innerHTML = head;
      sections.forEach(section => {
        const template = document.createElement("div"); template.innerHTML = docBlockHTML(section);
        const node = template.firstElementChild;
        if (!node) return;
        page.appendChild(node);
        if (page.scrollHeight > H && page.children.length > 2) {
          page.removeChild(node); pages.push(page.innerHTML);
          page = document.createElement("div"); meas.appendChild(page); page.innerHTML = head; page.appendChild(node);
        }
      });
      pages.push(page.innerHTML);
    }
    const isAns = (s) => s.t === "answer" || s.t === "examans";
    paginate(p.sections.filter((s) => !isAns(s)), false);
    const answers = p.sections.filter(isAns);
    if (includeAnswers && answers.length) paginate(answers, true);
    meas.remove();
    root.innerHTML = pages.map((html,i)=>`<section class="print-sheet doc">${html}<div class="doc-foot"><span>삼둥올백 · ${esc(p.subject === p.grade ? p.grade : p.subject+" "+p.grade)}</span><span>${i+1}/${pages.length}쪽</span></div></section>`).join("");
    return pages.length;
  }

  function fitSheets() {
    $$(".sheet-scale").forEach((wrap) => {
      const inner = $(".sheet-inner", wrap);
      if (!inner) return;
      const s = wrap.clientWidth / 688;
      inner.style.transform = `scale(${s})`;
      wrap.style.height = Math.round(1016 * s) + "px";
    });
  }
  window.addEventListener("resize", fitSheets);

  /* 2026-12-21 대표님 지시(#77673) — 로드맵 '이미지 저장': 인쇄와 똑같은 A4 한 장을
     A4 용지 비율(210×297mm, 794×1123px의 3배 = 2382×3369px) PNG로 저장한다. */
  let rmPngCss = null;
  const RM_PNG_CSSS = ["assets/css/app.css", "assets/css/refresh.css", "assets/css/design.css", "assets/css/v11.css", "assets/css/upgrade.css"];
  function rmPngSheetCss() {
    if (rmPngCss != null) return Promise.resolve(rmPngCss);
    return Promise.all(RM_PNG_CSSS.map((u) => fetch(u, { credentials: "same-origin" }).then((r) => (r.ok ? r.text() : "")).catch(() => "")))
      .then((arr) => {
        let t = arr.join("\n");
        return fetch("assets/fonts/PretendardVariable.woff2", { credentials: "same-origin" })
          .then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null)
          .then((buf) => {
            if (buf) {
              const bytes = new Uint8Array(buf);
              let bin = "", CH = 0x8000;
              for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
              const u = "data:font/woff2;base64," + btoa(bin);
              t = t.replace(/url\(["']?(?:\.\.\/fonts\/|assets\/fonts\/)?PretendardVariable\.woff2["']?\)/g, "url(" + u + ")");
              t = "@font-face{font-family:'Pretendard';src:url(" + u + ") format('woff2');font-weight:45 920;font-display:block;}\n" + t;
            }
            rmPngCss = t;
            return t;
          });
      });
  }
  function saveCustomPng(p) {
    /* 웹글꼴 로딩이 끝난 뒤 인쇄와 같은 A4 맞춤을 계산한다 */
    const run = () => saveCustomPngNow(p);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
  }
  function saveCustomPngNow(p) {
    toast("A4 이미지를 만드는 중…");
    customPngBlob(p).then((b) => {
      const a = document.createElement("a");
      a.download = ((p.title || "삼둥올백_로드맵").replace(/[\\/:*?"<>|]/g, "_").slice(0, 80)) + ".png";
      a.href = URL.createObjectURL(b);
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toast("A4 용지 비율 PNG를 저장했어요 🖼");
    }).catch(() => toast("PNG 저장이 안 되면 🖨 A4 인쇄를 눌러 주세요"));
  }
  /* 인쇄·이미지 저장·공유가 같이 쓰는 A4 한 장 PNG blob (2026-12-21 #78458: 저장/공유 분리) */
  function customPngBlob(p) {
    const root = el("printRoot");
    if (!root) return Promise.reject(new Error("no printRoot"));
    // 화면에서 바로 눌러도 인쇄와 같은 A4 한 장을 먼저 만든다 (실제 글꼴로 측정)
    try { root.innerHTML = `<section class="print-sheet doc rm-a4sheet">${fitRoadmapSheet(p)}</section>`; } catch (e) { return Promise.reject(e); }
    const page = root.querySelector(".rm-a4page");
    if (!page) return Promise.reject(new Error("no page"));
    const pageHtml = page.outerHTML
      /* SVG foreignObject 는 XML이라 <col>·<br> 같은 빈 태그를 <col /> 로 닫아야 한다 */
      .replace(/<(col|br|img|hr|input|meta|link)(\b[^>]*?)(?<!\/)>/gi, "<$1$2 />");
    return rmPngSheetCss().then((css) => new Promise((ok, no) => {
      const w = 794, h = 1123, scale = 3;   /* A4 210×297mm @96dpi → 3배 = 2382×3369px */
      const inner = `<div xmlns='http://www.w3.org/1999/xhtml' class='doc rm-pngsheet' style='width:${w}px;height:${h}px;background:#fff;box-sizing:border-box;padding:55px 53px;font-family:Pretendard,"Noto Sans KR","Malgun Gothic",sans-serif;transform:scale(${scale});transform-origin:0 0;overflow:hidden'>` +
        (css ? `<style>${css}</style>` : "") + pageHtml + `</div>`;
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w * scale}' height='${h * scale}'><foreignObject x='0' y='0' width='${w * scale}' height='${h * scale}'>${inner}</foreignObject></svg>`;
      const img = new Image();
      img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = w * scale; c.height = h * scale;
          const g = c.getContext("2d");
          g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
          g.drawImage(img, 0, 0, c.width, c.height);
          c.toBlob((b) => { if (!b) { no(new Error("blob")); return; } ok(b); }, "image/png");
        } catch (e) { no(e); }
      };
      img.onerror = (e) => no(e);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    }));
  }

  /* ---------------- 내 공부방 ---------------- */
  function viewStudyRoom() {
    const c = child();
    const [cid, gid] = childCourseGrade(c);
    if (!dash.course) { dash.course = cid; dash.gid = gid; }
    const D = { course: dash.course || cid, gid: dash.gid || gid };
    const course = COURSES[D.course] || COURSES.elem;
    const grades = course.grades || [];
    const curGid = grades.some((g) => g.id === D.gid) ? D.gid : (grades[0] || {}).id;
    D.gid = curGid;

    const favs = store.fav.filter((f) => f.child === c.id);
    const reads = records().read.map((id) => BOOKS.find((b) => b.id === id)).filter(Boolean);
    const tt = store.tt.filter((t) => t.child === c.id);
    const test = records().tests;
    const days = ["월", "화", "수", "목", "금", "토", "일"];
    const subjColors = { "국어": "#2B5CE6", "수학": "#0B8A76", "영어": "#B4345F", "과학": "#5A46C0", "사회": "#9A6206", "독서": "#D9532A", "기타": "#5C6E83" };
    const today = todayStr();
    const streak = streakCount();
    const myWrongs = (store.wrong || []).filter((w) => w.child === c.id && !w.resolved);

    /* 전체(모든 과정) 누적 진도 */
    const allDone = doneCount(ALL_UNITS);
    const allPct = pctOf(allDone, ALL_UNITS.length);

    /* 선택한 과정·학년의 과목별 진도 */
    const gradeUnits = unitsOf(D.course, curGid);
    const gradeDone = doneCount(gradeUnits);
    const gradePct = pctOf(gradeDone, gradeUnits.length);
    const subjectRows = [];
    const subjNames = [];
    gradeUnits.forEach((u) => { if (subjNames.indexOf(u.sname) < 0) subjNames.push(u.sname); });
    subjNames.forEach((sn) => {
      const list = gradeUnits.filter((u) => u.sname === sn);
      const dn = doneCount(list);
      const b = badgeFor(dn, list.length);
      subjectRows.push({ name: sn, list, done: dn, total: list.length, pct: pctOf(dn, list.length), badge: b, color: list[0].color });
    });
    subjectRows.sort((a, b) => b.total - a.total);
    const topBadges = subjectRows.filter((s) => s.done > 0).sort((a, b) => b.pct - a.pct).slice(0, 3);

    /* 취약 단원 */
    const weakMap = {};
    myWrongs.forEach((w) => { if (!w.uid) return; weakMap[w.uid] = (weakMap[w.uid] || 0) + 1; });
    const weak = Object.keys(weakMap)
      .map((uid) => ({ uid, count: weakMap[uid], u: UNIT_BY_UID[uid] }))
      .filter((x) => x.u).sort((a, b) => b.count - a.count).slice(0, 3);

    /* 오늘의 추천 단원 */
    const rec = recommendUnit();

    /* 오늘 요약 */
    const todayDoneUids = Object.keys(store.doneLog).filter((k) => store.doneLog[k] === today);
    const todayQuiz = store.quizLog.filter((q) => q.at === today && q.child === c.id);
    const todayQuizOk = todayQuiz.reduce((n, q) => n + q.ok, 0);
    const todayQuizTotal = todayQuiz.reduce((n, q) => n + q.total, 0);
    const prints = store.printLog.slice(0, 5);

    const week = `<div class="week">
      ${days.map((d, i) => `<div class="wday ${i === 6 ? "sun" : ""}">${d}</div>`).join("")}
      ${days.map((d, i) => {
        const blocks = tt.filter((t) => Number(t.day) === i).sort((a, b) => a.start.localeCompare(b.start));
        return `<div class="wcell">
          ${blocks.map((b) => `<button class="wblock" data-act="tt-del" data-id="${b.id}" style="background:${subjColors[b.subject] || "#5C6E83"}">
            <span class="wt">${esc(b.start)}</span>${esc(b.subject)}</button>`).join("")}
          <button class="wadd" data-act="tt-add" data-day="${i}" aria-label="${d}요일 추가">+</button>
        </div>`;
      }).join("")}
    </div>`;

    const body = `
      <div class="course-hero t-high" style="background:linear-gradient(140deg,#F2EEFD,#E5DDFA);color:#43308F">
        <div class="uh-crumb">내 공부방 · ${esc(c.grade)}</div>
        <h1>${esc(c.name)}의 공부방</h1>
        <p>${streak ? `${streak}일 연속 학습 중` : "오늘 한 단원부터 시작해 볼까요?"} · 찜 ${favs.length} · 완료 ${allDone}단원</p>
        <div class="hero-acts">
          <a class="hero-act" href="#/leveltest">${ICONS.chart} 레벨테스트</a>
          ${topBadges.length ? topBadges.map((s) => `<span class="hero-act" style="background:${s.badge.bg};color:${s.badge.tone}">${esc(s.name)} ${esc(s.badge.label)}</span>`).join("") : `<span class="hero-act">오늘 첫 배지에 도전</span>`}
        </div>
      </div>

      <div class="child-row">
        ${store.children.map((k) => `<button class="child" data-act="pick-child" data-cid="${k.id}" aria-current="${k.id === c.id}">
          <span class="av" style="background:${k.color}">${esc(k.name[0])}</span>
          <span class="nm">${esc(k.name)}</span><span class="gd">${esc(k.grade)}</span></button>`).join("")}
        <button class="child" data-act="add-child" style="display:flex;flex-direction:column;justify-content:center;align-items:center">
          <span class="av" style="background:#EEF2F8;color:#5C6E83">${ICONS.plus}</span>
          <span class="nm" style="font-size:12.5px">자녀 추가</span></button>
      </div>

      <div class="section">
        <div class="stat-grid">
          <div class="stat"><div class="v">${allPct}<small>%</small></div><div class="l">전체 진도</div></div>
          <div class="stat"><div class="v">${myWrongs.length}</div><div class="l">남은 오답</div></div>
          <div class="stat"><div class="v">${streak}<small>일</small></div><div class="l">연속 학습</div></div>
        </div>
      </div>

      ${rec ? `<div class="section">
        <div class="sec-head"><div><div class="sec-title">오늘의 추천 학습</div><div class="sec-desc">딱 10분, 이 단원부터</div></div></div>
        <div class="rec-card">
          <div class="rec-top">
            <span class="rec-chip" style="background:${rec.bg};color:${rec.color}">${esc(rec.sname)}</span>
            <span class="rec-meta">${esc(rec.gname)} · ${esc(rec.courseName)}</span>
          </div>
          <div class="rec-title">${esc(rec.name)}</div>
          <div class="rec-desc">${esc(rec.key)}</div>
          <div class="rec-acts">
            <a class="btn primary" href="#/unit/${rec.courseId}/${rec.gid}/${rec.si}/${rec.ui}">3단으로 공부하기</a>
            ${quizItemsOf(rec) ? `<a class="btn" href="#/quiz/${rec.courseId}/${rec.gid}/${rec.si}/${rec.ui}">3문항</a>` : ""}
          </div>
        </div>
      </div>` : ""}

      <div class="section">
        <div class="sec-head">
          <div><div class="sec-title">오답 노트</div><div class="sec-desc">틀린 문제는 자동으로 모입니다 · ${myWrongs.length}건</div></div>
          ${myWrongs.length ? `<a class="sec-more" href="#/wrong/run">다시 풀기 ${ICONS.chev}</a>` : ""}
        </div>
        ${weak.length ? `<div class="weak-box">
          <div class="weak-head">${ICONS.star} 취약 단원</div>
          ${weak.map((w) => `<a class="weak-row" href="#/unit/${w.u.courseId}/${w.u.gid}/${w.u.si}/${w.u.ui}">
            <span class="weak-name">${esc(w.u.sname)} · ${esc(w.u.name)}</span>
            <span class="weak-n">오답 ${w.count}</span>
            <span class="weak-go">다시 복습 ${ICONS.chev}</span></a>`).join("")}
        </div>` : ""}
        ${myWrongs.length ? `<div class="card">
          ${myWrongs.slice(0, 6).map((w) => `<div class="wrong-row">
            <div class="wrong-top">
              <span class="wrong-tag">${w.src === "level" ? "레벨테스트" : esc(w.sname || "단원")}</span>
              <span class="wrong-date">${esc(w.at || "")}</span>
              <button class="wrong-del" data-act="wrong-del" data-id="${esc(w.id)}" aria-label="오답 삭제">${ICONS.trash}</button>
            </div>
            <div class="wrong-q">${esc(w.q)}</div>
            <div class="wrong-a">정답 <b>${esc(Array.isArray(w.choices) && w.choices[w.a] != null ? w.choices[w.a] : String(w.a + 1) + "번")}</b>${w.pick != null && Array.isArray(w.choices) && w.choices[w.pick] ? ` · 내 답 <s>${esc(w.choices[w.pick])}</s>` : ""}</div>
            ${w.ex ? `<div class="wrong-ex">${esc(w.ex)}</div>` : ""}
          </div>`).join("")}
          ${myWrongs.length > 6 ? `<div class="hint mt6">최근 6건만 보여 줍니다. ‘다시 풀기’로 한 번에 복습해 보세요.</div>` : ""}
        </div>` : `<div class="empty"><img src="assets/images/trio.png" alt="" /><p>아직 오답이 없어요.<br>단원 카드의 ‘3문항’을 풀면 틀린 문제가 여기에 쌓입니다.</p></div>`}
      </div>

      <div class="section">
        <div class="sec-head"><div><div class="sec-title">토탈 학습 진도</div><div class="sec-desc">과목별 완료 단원 · 눌러서 단원 체크</div></div></div>
        <div class="prog-hero">
          <div class="prog-head"><span>${esc(course.name)} ${esc((grades.find((g) => g.id === curGid) || {}).name || "")}</span><b>${gradePct}%</b></div>
          <div class="prog-bar"><i style="width:${Math.max(2, gradePct)}%"></i></div>
          <div class="prog-foot">완료 <b>${gradeDone}</b> / ${gradeUnits.length}단원 · 전체 누적 ${allDone}/${ALL_UNITS.length}단원 (${allPct}%)</div>
        </div>
        <div class="chip-row" style="margin-top:10px">
          ${Object.values(COURSES).map((cc) => `<button class="chip prog-chip ${cc.id === D.course ? "is-on" : ""}" data-act="prog-course" data-cid="${cc.id}">${cc.name}</button>`).join("")}
        </div>
        ${grades.length > 1 ? `<div class="chip-row" style="margin-top:6px">
          ${grades.map((g) => `<button class="chip prog-chip ${g.id === curGid ? "is-on" : ""}" data-act="prog-grade" data-gid="${g.id}">${g.name}</button>`).join("")}
        </div>` : ""}
        <div class="mt10">
          ${subjectRows.map((s) => `<div class="prog-sub">
            <button class="prog-sub-head" data-act="prog-open" data-key="${esc(s.name)}">
              <span class="prog-dot" style="background:${s.color}"></span>
              <span class="prog-name">${esc(s.name)}</span>
              <span class="prog-badge" style="background:${s.badge.bg};color:${s.badge.tone}">${esc(s.badge.label)}</span>
              <span class="prog-val">${s.done}/${s.total}</span>
              <span class="prog-chev ${dash.open === s.name ? "up" : ""}">${ICONS.chev}</span>
            </button>
            <div class="prog-bar sm"><i style="width:${Math.max(s.done ? 3 : 0, s.pct)}%;background:${s.color}"></i></div>
            ${dash.open === s.name ? `<div class="prog-units">
              ${s.list.map((u) => `<button class="prog-unit ${isDone(u) ? "on" : ""}" data-act="done" data-uid="${esc(u.uid)}" data-rerender="1">
                <span class="pu-tick">${isDone(u) ? ICONS.check : ""}</span>
                <span class="pu-name">${esc(u.name)}</span>
              </button>`).join("")}
            </div>` : ""}
          </div>`).join("") || `<div class="card is-flat"><div class="card-desc">이 과정은 아직 단원이 없습니다.</div></div>`}
        </div>
      </div>

      <div class="section">
        <div class="sec-head"><div><div class="sec-title">오늘의 학습 요약</div><div class="sec-desc">${today} · 자동 기록</div></div></div>
        <div class="card">
          <div class="task"><span class="tick ${todayDoneUids.length ? "on" : ""}">${ICONS.check}</span><span class="tx"><b>완료한 단원 ${todayDoneUids.length}개</b><small>${todayDoneUids.slice(0, 3).map((k) => (UNIT_BY_UID[k] ? UNIT_BY_UID[k].name : "")).filter(Boolean).join(" · ") || "아직 없음 — 오늘의 추천 단원으로 시작"}</small></span></div>
          <div class="task"><span class="tick ${todayQuiz.length ? "on" : ""}">${ICONS.check}</span><span class="tx"><b>확인 퀴즈 ${todayQuiz.length}회 · ${todayQuizOk}/${todayQuizTotal} 정답</b><small>${todayQuiz.slice(0, 2).map((q) => q.title).join(" · ") || "퀴즈 기록 없음"}</small></span></div>
          <div class="task"><span class="tick ${streak ? "on" : ""}">${ICONS.check}</span><span class="tx"><b>연속 학습 ${streak}일</b><small>최고 기록 ${store.streak.best || 0}일</small></span></div>
        </div>
        <div class="card">
          <div class="card-title" style="font-size:15px">${ICONS.print} 출력 이력</div>
          ${prints.length ? prints.map((p) => `<div class="task">
            <span class="tick on">${ICONS.check}</span>
            <span class="tx"><b>${esc(p.title)}</b><small>${esc(p.at)}</small></span>
            <a class="mini-btn" href="#/print/${esc(p.id)}">열기</a></div>`).join("")
            : `<div class="card-desc">아직 출력한 자료가 없어요. 단원의 ‘교재·요약’에서 A4로 인쇄할 수 있습니다.</div>`}
        </div>
      </div>

      ${Object.keys(test).length ? `<div class="section">
        <div class="sec-head"><div class="sec-title" style="font-size:16px">최근 레벨테스트</div><a class="sec-more" href="#/leveltest">다시 ${ICONS.chev}</a></div>
        <div class="card">
          ${Object.entries(test).map(([lid, r]) => {
            const L = LEVELS.find((x) => x.id === lid);
            return `<div class="task"><span class="tick on">${ICONS.check}</span><span class="tx"><b>${esc(L ? L.name : lid)} · ${r.score}점</b><small>${r.ok}/${r.total} 정답 · ${esc(r.at)}${r.wrong ? " · 오답 " + r.wrong + "건 저장" : ""}</small></span></div>`;
          }).join("")}
        </div>
      </div>` : ""}

      <div class="section">
        <div class="sec-head">
          <div><div class="sec-title">주간 시간표</div><div class="sec-desc">칸을 눌러 추가, 과목을 눌러 삭제</div></div>
          <button class="mini-btn pri" data-act="tt-add" data-day="0">${ICONS.plus} 추가</button>
        </div>
        ${week}
      </div>

      <div class="section">
        <div class="sec-head"><div class="sec-title">찜한 자료</div><div class="sec-desc">${favs.length}개</div></div>
        ${favs.length ? favs.map((f) => `<div class="task">
          <button class="mini-btn" data-act="unfav" data-key="${esc(f.key)}" aria-label="찜 해제" style="padding:0;width:34px;justify-content:center;color:#D9532A">${ICONS.heartOn}</button>
          <span class="tx"><b>${esc(f.title)}</b><small>${esc(f.sub)}</small></span>
          <a class="mini-btn" href="${esc(f.href)}">열기</a></div>`).join("")
          : `<div class="empty"><img src="assets/images/trio.png" alt="" /><p>아직 찜한 자료가 없어요.<br>자료의 ‘찜’ 버튼을 누르면 여기에 모입니다.</p></div>`}
      </div>

      <div class="section">
        <div class="sec-head"><div class="sec-title">읽은 책</div><div class="sec-desc">${reads.length}권</div></div>
        ${reads.length ? reads.map((b) => `<div class="task">
          <button class="tick on" data-act="read" data-bid="${b.id}" aria-label="읽음 취소">${ICONS.check}</button>
          <span class="tx"><b>${esc(b.title)}</b><small>${esc(b.level)}</small></span></div>`).join("")
          : `<div class="card is-flat"><div class="card-desc">영어 도서관에서 '읽은 책 표시'를 누르면 여기에 쌓입니다. <a href="#/library" style="color:#2B5CE6;font-weight:800">도서관 열기</a></div></div>`}
      </div>

      <div class="section">
        <div class="notice"><div><b>저장 안내</b><br>진도·오답·시간표·연속 학습일은 이 휴대폰(브라우저 저장소)에 저장됩니다. 브라우저 데이터를 지우면 함께 사라집니다.</div></div>
      </div>
    `;
    return { header: headerHTML({ plain: true, title: "내 공부방" }), body, section: "studyroom" };
  }

  /* ---------------- 단원 허브 · 3문항 퀴즈 · 학습지 ---------------- */
  function viewUnitHub(courseId, gid, si, ui) {
    const u = unitRef(courseId, gid, si, ui);
    if (!u) return viewHome();
    const done = isDone(u);
    const items = quizItemsOf(u);
    const wrongs = wrongsOf(u.uid);
    const lec = lectureSources(u);
    const ws = (window.OLConcept && OLConcept.sheetSubject(u.sname)) ? OLConcept.setForUnit(u.gid, u.sname, u.name) : null;

    const body = `
      <div class="course-hero" style="background:linear-gradient(140deg,${u.bg},#FFFFFF);color:${u.color};border-color:${u.color}22">
        <div class="uh-crumb">${esc(u.courseName)} · ${esc(u.gname)} · ${esc(u.sname)}</div>
        <h1>${esc(u.name)}</h1>
        <p>${esc(u.key)}</p>
        <div class="hero-acts">
          <button class="hero-act" data-act="done" data-uid="${esc(u.uid)}" data-rerender="1">${done ? ICONS.check + " 완료됨" : "완료 체크"}</button>
          <a class="hero-act" href="#/studyroom">${ICONS.chart} 내 진도</a>
        </div>
      </div>

      <div class="section" style="margin-top:10px">
        <div class="sec-head"><div><div class="sec-title">3단 원스톱 학습</div><div class="sec-desc">개념 → 강의 → 확인 순서로 10분</div></div></div>
        <a class="step-card" href="${materialHref(u)}">
          <span class="step-no">1</span>
          <span class="step-body"><b>핵심 교재·요약</b><small>${materialOf(u).type === "print" ? "A4 요점정리 인쇄·미리보기" : "이 단원 학습지 A4로 인쇄"}</small></span>
          <span class="subj-go">${ICONS.chev}</span>
        </a>
        <a class="step-card" href="#lec-anchor" data-act="scroll-lec">
          <span class="step-no">2</span>
          <span class="step-body"><b>강의 영상</b><small>EBS·칸아카데미·깨봉·올리버쌤 무료 강의</small></span>
          <span class="subj-go">${ICONS.chev}</span>
        </a>
        ${items
          ? `<a class="step-card" href="#/quiz/${u.courseId}/${u.gid}/${u.si}/${u.ui}">
          <span class="step-no">3</span>
          <span class="step-body"><b>3문항 확인 퀴즈</b><small>틀린 문항은 오답 노트에 자동 저장</small></span>
          <span class="subj-go">${ICONS.chev}</span></a>`
          : `<div class="step-card is-off"><span class="step-no">3</span><span class="step-body"><b>확인 퀴즈</b><small>이 단원 퀴즈는 준비 중이에요. 학습지의 연습 문제를 먼저 풀어 보세요.</small></span></div>`}
      </div>

      ${ws ? `<div class="section" style="margin-top:6px">
        <a class="cc-row" href="#/read10/${esc(ws.id)}">
          <span class="cc-row-ico">${ICONS.doc}</span>
          <span class="cc-row-b"><b>지문 + 10문항</b><small>${esc(ws.title)} · A4 3쪽 인쇄</small></span>
          <span class="subj-go">${ICONS.chev}</span>
        </a>
      </div>` : ""}

      <div class="card">
        <div class="card-title">${ICONS.pencil} 학습 포인트</div>
        <div class="card-desc">${esc(u.tip)}</div>
        <div class="badges">
          <span class="badge ${done ? "free" : "need"}">${done ? "완료한 단원" : "아직 안 한 단원"}</span>
          ${wrongs.length ? `<span class="badge new">오답 ${wrongs.length}건</span>` : `<span class="badge check">오답 없음</span>`}
        </div>
      </div>

      <div class="section" id="lec-anchor">
        <div class="sec-head"><div><div class="sec-title" style="font-size:16px">강의 · 개념 정리 모음</div><div class="sec-desc">공식 사이트와 공개 채널만 연결했습니다</div></div></div>
        ${lec.map((l) => `<a class="lec-row" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">
          <span class="lec-tag">${esc(l.tag)}</span>
          <span class="lec-body"><b>${esc(l.label)}</b><small>${esc(l.sub)}</small></span>
          <span class="lec-ext">${ICONS.ext}</span>
        </a>`).join("")}
      </div>

      ${wrongs.length ? `<div class="section">
        <div class="sec-head"><div class="sec-title" style="font-size:16px">이 단원 오답 ${wrongs.length}건</div><a class="sec-more" href="#/wrong/run">다시 풀기 ${ICONS.chev}</a></div>
        ${wrongs.slice(0, 3).map((w) => `<div class="unit"><span class="unit-no">?</span><span style="flex:1;min-width:0"><span class="unit-name" style="display:block">${esc(w.q)}</span><span class="unit-key" style="display:block">정답: ${esc(Array.isArray(w.choices) ? w.choices[w.a] : String(w.a))}</span></span></div>`).join("")}
      </div>` : ""}
    `;
    return { header: headerHTML({ plain: true, title: u.name }), body, section: "home" };
  }

  function unitSheetObject(u) {
    return {
      id: "sheet:" + u.uid, subject: u.sname, stage: u.courseId, grade: u.gname, tone: u.color,
      title: `${u.name} 학습지`, sub: `${u.gname} ${u.sname} · ${u.key}`,
      sections: [
        { t: "guide", title: "학습 목표", items: [u.key, u.tip] },
        { t: "memo-lines", title: "오늘 배운 것 3가지" },
        { t: "write", title: "한 줄 요약", count: 2 },
        { t: "memo-lines", title: "틀린 문제 · 다시 풀기" }
      ]
    };
  }

  function viewUnitSheet(courseId, gid, si, ui) {
    const u = unitRef(courseId, gid, si, ui);
    if (!u) return viewPrintList();
    const p = unitSheetObject(u);
    currentPrint = p;
    buildPrintRoot(p);
    const body = `
      <div class="card" style="display:flex;align-items:center;gap:10px">
        <div style="flex:1;min-width:0">
          <div class="card-title" style="font-size:15px">${esc(p.title)}</div>
          <div class="card-desc">A4 세로 · 총 <span id="pgCount">1</span>쪽 · 여백 14mm</div>
        </div>
        <span class="badge free">무료</span>
      </div>
      <div class="doc-wrap" id="docWrap"></div>
      <div class="action-bar" style="margin:0">
        <a class="btn" href="#/unit/${u.courseId}/${u.gid}/${u.si}/${u.ui}">단원으로</a>
        <button class="btn" data-act="pdf">${ICONS.print} PDF 저장</button>
        <button class="btn dark" data-act="print">인쇄</button>
      </div>
    `;
    setTimeout(() => {
      const wrap = el("docWrap");
      if (!wrap) return;
      const sheets = $$(".print-sheet", el("printRoot"));
      wrap.innerHTML = sheets.map((s) => `<div class="sheet-scale"><div class="sheet-inner doc">${s.innerHTML}</div></div>`).join("");
      const cnt = el("pgCount"); if (cnt) cnt.textContent = String(sheets.length);
      fitSheets();
    }, 0);
    return { header: headerHTML({ plain: true, title: "단원 학습지" }), body, tab: false };
  }

  function viewUnitQuiz(courseId, gid, si, ui) {
    const u = unitRef(courseId, gid, si, ui);
    if (!u) return viewHome();
    const items = quizItemsOf(u);
    if (!items) return viewUnitHub(courseId, gid, si, ui);
    if (!qz || qz.key !== u.uid || qz.done) qz = { key: u.uid, i: 0, picks: [], revealed: false, done: false };
    if (qz.i >= items.length) { finishUnitQuiz(u); return viewQuizResult(courseId, gid, si, ui); }
    const [q, choices, a] = items[qz.i];
    const pick = qz.picks[qz.i];
    const rv = qz.revealed;
    const pct = Math.round((qz.i / items.length) * 100);
    const body = `
      <div class="lt-top">
        <button class="back-btn" data-act="quiz-quit" style="min-height:32px;padding:0 4px 0 0">${ICONS.back}</button>
        <div class="lt-bar"><i style="width:${Math.max(6, pct)}%"></i></div>
        <div class="lt-count">${qz.i + 1} / ${items.length}</div>
      </div>
      <div class="quiz-crumb">${esc(u.sname)} · ${esc(u.gname)} · ${esc(u.name)}</div>
      <div class="card">
        <span class="q-area">단원 확인 ${qz.i + 1}번</span>
        <div class="q-text">${esc(q)}</div>
        <div class="choices">
          ${choices.map((c, i) => {
            let cls = "";
            if (rv) { if (i === a) cls = "is-right"; else if (i === pick) cls = "is-wrong"; }
            else if (i === pick) cls = "is-pick";
            return `<button class="choice ${cls}" data-act="qa" data-i="${i}" ${rv ? "disabled" : ""}>
              <span class="no">${i + 1}</span><span>${esc(c)}</span></button>`;
          }).join("")}
        </div>
        ${rv ? `<div class="feedback ${pick === a ? "ok" : "no"}">
          <b>${pick === a ? "정답이에요!" : "아쉬워요, 정답은 " + (a + 1) + "번"}</b>
          ${esc(items[qz.i][3] || ("정답은 " + (a + 1) + "번 " + choices[a] + "입니다."))}
        </div>
        <div class="mt14"><button class="btn primary" data-act="qn">${qz.i === items.length - 1 ? "결과 보기" : "다음 문제"} ${ICONS.chev}</button></div>` : ""}
      </div>
      <div class="section"><div class="hint" style="text-align:center">틀린 문항은 ‘내 공부방 → 오답 노트’에 자동으로 저장됩니다.</div></div>
    `;
    return { header: headerHTML({ plain: true, title: "3문항 확인 퀴즈" }), body, section: "home" };
  }

  function finishUnitQuiz(u) {
    if (!qz || qz.done) return;
    const items = quizItemsOf(u) || [];
    let ok = 0;
    const wrong = [];
    items.forEach(([q, choices, a, ex], i) => {
      if (qz.picks[i] === a) ok++;
      else wrong.push({
        id: "w" + Date.now() + "-" + i, child: child().id, at: todayStr(), src: "unit",
        uid: u.uid, courseId: u.courseId, gid: u.gid, si: u.si, ui: u.ui,
        unitName: u.name, sname: u.sname, gname: u.gname, courseName: u.courseName,
        q, choices, a, pick: qz.picks[i], ex: ex || u.tip, resolved: false
      });
    });
    if (wrong.length) store.wrong = store.wrong.concat(wrong).slice(-80);
    store.quizLog.unshift({ at: todayStr(), uid: u.uid, title: `${u.sname} · ${u.name}`, ok, total: items.length, child: child().id });
    store.quizLog = store.quizLog.slice(0, 40);
    qz.done = true; qz.score = ok; qz.total = items.length;
    touchStudy(); save();
  }

  function viewQuizResult(courseId, gid, si, ui) {
    const u = unitRef(courseId, gid, si, ui);
    if (!u) return viewHome();
    const total = qz.total || 3;
    const ok = qz.score || 0;
    const pct = pctOf(ok, total);
    const tone = pct >= 100 ? "#0B8A76" : pct >= 34 ? "#2B5CE6" : "#D9532A";
    const next = unitRef(u.courseId, u.gid, u.si, u.ui + 1);
    const body = `
      <div class="result-hero">
        <div class="score-ring" style="background:conic-gradient(${tone} ${pct * 3.6}deg, #E8EEF7 0deg)">
          <div class="inner"><div style="text-align:center"><div class="num">${ok}<small>/${total}</small></div><div class="cap">정답</div></div></div>
        </div>
        <div class="band" style="background:${tone}1a;color:${tone}">${pct === 100 ? "완벽해요!" : pct >= 67 ? "아주 좋아요!" : "한 번 더 보면 좋아요"}</div>
        <div class="band-note">${esc(u.sname)} · ${esc(u.name)}</div>
      </div>
      <div class="card">
        <div class="card-title">${ICONS.check} 다음 할 일</div>
        <div class="card-desc">${total - ok ? `틀린 ${total - ok}문항은 오답 노트에 저장했습니다. 3일 안에 다시 풀면 훨씬 오래 기억합니다.` : "모든 문항을 맞혔어요. 다음 단원으로 넘어가도 좋아요."}</div>
        <div class="badges"><span class="badge free">연속 학습 ${streakCount()}일</span><span class="badge check">${total - ok}문항 오답 저장</span></div>
      </div>
      <div class="section" style="display:grid;gap:8px">
        <a class="btn primary" href="#/studyroom">오답 노트 확인하기</a>
        <div style="display:flex;gap:8px">
          <a class="btn" href="#/unit/${u.courseId}/${u.gid}/${u.si}/${u.ui}">이 단원 다시</a>
          ${next ? `<a class="btn" href="#/quiz/${next.courseId}/${next.gid}/${next.si}/${next.ui}">다음 단원 ${ICONS.chev}</a>` : `<a class="btn" href="#/course/${u.courseId}/${u.gid}/${u.si}">목록으로</a>`}
        </div>
      </div>
    `;
    return { header: headerHTML({ plain: true, title: "퀴즈 결과" }), body, section: "home" };
  }

  function viewWrongRun() {
    const pool = (store.wrong || []).filter((w) => w.child === child().id && !w.resolved);
    if (!wq) wq = { items: pool.slice(0, 10), i: 0, picks: [], revealed: false, done: false, ok: 0 };
    if (!wq.items.length) {
      return {
        header: headerHTML({ plain: true, title: "오답 다시 풀기" }),
        body: `<div class="empty"><img src="assets/images/trio.png" alt="" /><p>지금 다시 풀 오답이 없어요.<br>단원 확인 퀴즈를 풀면 자동으로 모입니다.</p></div>`,
        section: "studyroom"
      };
    }
    const it = wq.items[wq.i];
    if (!it) {
      const body = `
        <div class="result-hero">
          <div class="score-ring" style="background:conic-gradient(#0B8A76 ${pctOf(wq.ok, wq.items.length) * 3.6}deg, #E8EEF7 0deg)">
            <div class="inner"><div style="text-align:center"><div class="num">${wq.ok}<small>/${wq.items.length}</small></div><div class="cap">정답</div></div></div>
          </div>
          <div class="band" style="background:#E4F6EE;color:#0A6B4F">다시 풀기 완료!</div>
          <div class="band-note">맞힌 문항은 오답 노트에서 ‘해결’로 바뀌었습니다.</div>
        </div>
        <div class="section" style="display:grid;gap:8px">
          <a class="btn primary" href="#/studyroom">내 공부방으로</a>
        </div>`;
      return { header: headerHTML({ plain: true, title: "오답 다시 풀기" }), body, section: "studyroom" };
    }
    const pick = wq.picks[wq.i];
    const rv = wq.revealed;
    const body = `
      <div class="lt-top">
        <button class="back-btn" data-act="wq-quit" style="min-height:32px;padding:0 4px 0 0">${ICONS.back}</button>
        <div class="lt-bar"><i style="width:${Math.max(6, Math.round((wq.i / wq.items.length) * 100))}%"></i></div>
        <div class="lt-count">${wq.i + 1} / ${wq.items.length}</div>
      </div>
      <div class="quiz-crumb">${esc(it.sname || "")} · ${esc(it.unitName || "오답")}</div>
      <div class="card">
        <span class="q-area">오답 다시 풀기</span>
        ${it.passage ? `<div class="q-passage"><span class="ps-label">READING</span>${esc(it.passage)}</div>` : ""}
        <div class="q-text">${esc(it.q)}</div>
        <div class="choices">
          ${(it.choices || []).map((c, i) => {
            let cls = "";
            if (rv) { if (i === it.a) cls = "is-right"; else if (i === pick) cls = "is-wrong"; }
            else if (i === pick) cls = "is-pick";
            return `<button class="choice ${cls}" data-act="wa" data-i="${i}" ${rv ? "disabled" : ""}>
              <span class="no">${i + 1}</span><span>${esc(c)}</span></button>`;
          }).join("")}
        </div>
        ${rv ? `<div class="feedback ${pick === it.a ? "ok" : "no"}">
          <b>${pick === it.a ? "정답! 이제 기억할 거예요" : "정답은 " + (it.a + 1) + "번"}</b>${esc(it.ex || "")}
        </div>
        <div class="mt14"><button class="btn primary" data-act="wn">${wq.i === wq.items.length - 1 ? "결과 보기" : "다음"} ${ICONS.chev}</button></div>` : ""}
      </div>`;
    return { header: headerHTML({ plain: true, title: "오답 다시 풀기" }), body, section: "studyroom" };
  }

    /* ---------------- 검색 ---------------- */
  function buildIndex() {
    const idx = [];
    Object.values(COURSES).forEach((c) => {
      if (c.subjectsByGrade) {
        Object.entries(c.subjectsByGrade).forEach(([gid, subs]) => {
          const gname = (c.grades.find((g) => g.id === gid) || {}).name || "";
          subs.forEach((s, si) => {
            s.units.forEach(([n, k]) => idx.push({
              type: "단원", title: n, sub: `${c.name} ${gname} · ${s.name}`, key: k, href: `#/course/${c.id}/${gid}/${si}`
            }));
          });
        });
      } else {
        c.subjects.forEach((s, si) => {
          s.units.forEach(([n, k]) => idx.push({
            type: "단원", title: n, sub: `${c.name} · ${s.name}`, key: k, href: `#/course/${c.id}/k/${si}`
          }));
        });
      }
    });
    RESOURCES.forEach((r) => idx.push({ type: /강의|영어/.test(r.cat) ? "무료강의" : "교육정보", title: r.title, sub: r.org, key: r.desc, href: r.url, ext: true }));
    BOOKS.forEach((b) => idx.push({ type: "영어책", title: b.title, sub: b.level, key: b.desc, href: `#/library?cat=${b.cat}` }));
    PRINTS.forEach((p) => idx.push({ type: "출력자료", title: p.title, sub: `${p.subject} ${p.grade}`, key: `${p.sub} 요점정리 인쇄 출력 활동지`, href: `#/print/${p.id}` }));
    return idx;
  }
  const INDEX = buildIndex();

  function matchesQuery(text, query) {
    const normalize = x => String(x).normalize("NFKC").toLowerCase().replace(/\s+/g, "")
      .replace(/초등([1-6])학년/g, "초$1").replace(/중등?([1-3])학년/g, "중$1").replace(/고등?([1-3])학년/g, "고$1");
    const hay = normalize(text);
    return String(query).trim().split(/\s+/).filter(Boolean).every(word => hay.includes(normalize(word)));
  }

  function viewSearch(q) {
    const query = (q || "").trim().toLowerCase();
    const ORDER = { "무료강의": 0, "출력자료": 1, "영어책": 2, "교육정보": 3, "단원": 4 };
    let hits = [];
    if (query) {
      hits = INDEX.filter((x) => matchesQuery(x.title + " " + x.sub + " " + x.key, query))
        .sort((a, b) => (ORDER[a.type] === undefined ? 9 : ORDER[a.type]) - (ORDER[b.type] === undefined ? 9 : ORDER[b.type]));
    }
    const groups = {};
    let shown = 0;
    hits.forEach((h) => {
      const g = (groups[h.type] = groups[h.type] || []);
      if (g.length < 12 && shown < 36) { g.push(h); shown++; }
    });
    const body = `
      <div class="card">
        <div class="card-title">${query?`‘${esc(q)}’ 검색 결과`:"무엇을 배우고 싶으세요?"}</div>
        <div class="card-desc">${query?hits.length+"건 · ":""}단원·강의·영어책·출력자료를 함께 찾습니다.</div>
      </div>
      ${hits.length ? Object.entries(groups).map(([t, arr]) => `<div class="section">
        <div class="sec-head"><div class="sec-title" style="font-size:16px">${t} ${arr.length}</div></div>
        ${arr.map((h) => h.ext
          ? `<a class="res" href="${esc(h.href)}" target="_blank" rel="noopener"><div class="res-top"><div class="res-logo lg-ebs">링</div><div class="res-body"><div class="res-title">${esc(h.title)}</div><div class="res-org">${esc(h.sub)}</div><div class="res-desc">${esc(String(h.key).slice(0, 70))}</div><span class="res-link">공식 사이트 ${ICONS.ext}</span></div></div></a>`
          : `<a class="unit" href="${esc(h.href)}" style="text-decoration:none"><span class="unit-no">${t[0]}</span><span style="flex:1"><span class="unit-name" style="display:block">${esc(h.title)}</span><span class="unit-key" style="display:block">${esc(h.sub)} · ${esc(String(h.key).slice(0, 40))}</span></span><span class="subj-go">${ICONS.chev}</span></a>`).join("")}
      </div>`).join("")
        : `${query?`<div class="empty">${mascotHTML("explore", "empty-mascot")}<p>찾는 자료가 없어요.<br>‘수학’, ‘파닉스’, ‘EBS’로 다시 검색해 보세요.</p></div>`:""}`}
      <div class="section">
        <div class="sec-head"><div class="sec-title" style="font-size:16px">많이 찾는 검색어</div></div>
        <div class="chip-row" style="margin:0">
          ${["곱셈", "분수", "파닉스", "EBS", "검정고시", "요점정리"].map((w) => `<a class="chip" href="#/search?q=${encodeURIComponent(w)}">${w}</a>`).join("")}
        </div>
      </div>`;
    return { header: headerHTML({ plain: true, title: "검색", search: true, q }), body, section: "home" };
  }

  /* ---------------- 렌더 ---------------- */
  function render() {
    /* v12 전과목 단원 화면(#/v12/…)이 먼저 처리합니다. */
    if (window.OLV12) {
      const rv = parseHash();
      if (rv.name === "v12" && window.OLV12.render(["v12"].concat(rv.parts), rv.q)) { route = rv; return; }
    }
    document.body.classList.remove("v12-active", "v12-printmode");
    /* v11 화면(홈·학년·단원·게임·뉴스·도서관·로그인)이 먼저 처리합니다. */
    if (window.OLV11) {
      const r0 = parseHash();
      if (window.OLV11.render(r0.name, r0.parts, r0.q)) { route = r0; return; }
    }
    route = route.name ? route : parseHash();
    const { name, parts, q } = route;
    let v;
    if (name === "wrong" && lastRoute !== "wrong" && wq && wq.i >= wq.items.length) wq = null;
    switch (name) {
      case "course": v = viewCourse(parts[0], parts[1], parts[2]); break;
      case "study": v = viewStudyHub(); break;
      case "bank": v = viewBank(); break;
      case "track": v = viewTrack(decodeURIComponent(parts[0] || "공교육")); break;
      case "leveltest":
        if (parts[0] === "result") v = viewLevelResult(parts[1] || Object.keys(records().tests)[0] || "low");
        else if (parts[0]) v = viewLevelRun(parts[0]);
        else v = viewLevelIntro();
        break;
      case "library": v = viewLibrary(q.get("cat")); break;
      case "english":
        if (!window.OLEnglish) { v = viewLibrary(q.get("cat")); break; }
        if (parts[0] === "book") v = OLEnglish.viewBook(parts[1]);
        else if (parts[0] === "study") v = OLEnglish.viewStudy(parts[1]);
        else if (parts[0] === "phonics") v = OLEnglish.viewPhonics();
        else if (parts[0] === "videos") v = OLEnglish.viewVideos(parts[1]);
        else v = OLEnglish.view(parts[0]);
        break;
      case "hanja": v = window.OLLearn ? OLLearn.viewHanja(q) : viewHome(); break;
      case "reading": v = window.OLLearn ? OLLearn.viewReading(q) : viewHome(); break;
      case "books": v = window.OLLearn ? OLLearn.viewBooks(q) : viewHome(); break;
      case "roadmap": v = window.OLRoadmap ? OLRoadmap.view(q) : viewHome(); break;
      case "exam": v = window.OLExam ? OLExam.view(q) : viewHome(); break;
      case "print": v = viewPrintDetail(parts[0], parts[1] === "preview") || viewPrintList(); break;
      case "unit": v = viewUnitHub(parts[0], parts[1], parts[2], parts[3]); break;
      case "quiz": v = viewUnitQuiz(parts[0], parts[1], parts[2], parts[3]); break;
      case "sheet": v = viewUnitSheet(parts[0], parts[1], parts[2], parts[3]); break;
      case "concept": v = window.OLConcept ? OLConcept.viewCard(parts[0], parts[1], parts[2]) : viewHome(); break;
      case "read10": v = window.OLConcept ? (OLConcept.viewSheet(parts[0]) || viewHome()) : viewHome(); break;
      case "wrong": v = viewWrongRun(); break;
      case "studyroom": v = viewStudyRoom(); break;
      case "search": v = viewSearch(q.get("q") || ""); break;
      default: v = window.OLHome ? window.OLHome.view() : viewHome();
    }
    el("app").innerHTML = layout({
      header: v.header, body: v.body, tab: v.tab !== false, section: v.section
    });
    el("app").className = store.mascotMotion === false ? "mascot-motion-off" : "";
    window.scrollTo(0, 0);
    if (name === "print" && parts[1] === "preview") setTimeout(fitSheets, 30);
    lastRoute = name;
  }
  let lastRoute = "";
  window.OLRender = render;

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (!t) {
      const close = e.target.closest("[data-close]");
      if (close) closeModal();
      return;
    }
    const act = t.dataset.act;
    /* 새 모듈(영상·영어도서관·로드맵·한자·문제집)의 동작을 먼저 넘겨받는다 */
    if (window.OLH && typeof window.OLH[act] === "function") { if (window.OLH[act](t, e) !== false) return; }

    if (act === "back") {
      /* 2026-12-21 대표님 지시 — '<' 버튼도 폰 뒤로가기와 똑같이: 홈으로 튕기지 않고 직전 화면(왔던 길)으로.
         앱 안에 돌아갈 기록이 있으면 history.back(), 바로 열었을 때만 부모 화면으로. */
      if (navDepth > 0) { history.back(); return; }
      let parent;
      if (route.name === "print") parent = route.parts[1] ? "#/print/" + route.parts[0] : "#/print";
      else if (route.name === "concept" && window.OLConcept) parent = OLConcept.backHref(route.parts[0], route.parts[1]);
      else if (route.name === "read10") { const rs = window.OLConcept && OLConcept.setById(route.parts[0]); parent = rs && window.OLConcept ? OLConcept.backHref(rs.grade, rs.subject) : "#/home"; }
      else if (route.name === "course") parent = route.parts.length > 1 ? "#/course/" + route.parts.slice(0, -1).join("/") : "#/home";
      else parent = "#/home";
      go(parent === location.hash ? "#/home" : parent); return;
    }
    if (act === "focus-search") { go("#/search?q="); setTimeout(() => { const i = el("q"); if (i) i.focus(); }, 60); return; }

    if (act === "install") { showInstall(); return; }
    if (act === "mascot-motion") {
      store.mascotMotion = store.mascotMotion === false;
      save();
      el("app").className = store.mascotMotion ? "" : "mascot-motion-off";
      t.setAttribute("aria-pressed", String(store.mascotMotion));
      t.textContent = "캐릭터 움직임 " + (store.mascotMotion ? "끄기" : "켜기");
      return;
    }
    if (act === "skip") { e.preventDefault(); const main = el("main-content"); main.focus(); main.scrollIntoView(); return; }
    if (act === "toggle-answers") { includeAnswers = t.checked; if (currentPrint) buildPrintRoot(currentPrint); return; }
    if (act === "grade") { go(`#/course/${route.parts[0]}/${t.dataset.g}`); return; }
    if (act === "subject") { go(`#/course/${route.parts[0]}/${t.dataset.g}/${t.dataset.i}`); return; }

    if (act === "done") {
      const uid = t.dataset.uid;
      const i = records().done.indexOf(uid);
      if (i >= 0) { records().done.splice(i, 1); delete store.doneLog[uid]; }
      else { records().done.push(uid); store.doneLog[uid] = todayStr(); touchStudy(); }
      save();
      toast(i >= 0 ? "완료 취소" : `완료로 저장했어요 · 연속 ${streakCount()}일`);
      if (t.dataset.rerender) render(); else t.classList.toggle("on");
      return;
    }

    if (act === "qa") {
      if (!qz || qz.revealed) return;
      qz.picks[qz.i] = Number(t.dataset.i); qz.revealed = true; render(); return;
    }
    if (act === "qn") { if (!qz) return; qz.i++; qz.revealed = false; render(); return; }
    if (act === "quiz-quit") {
      openConfirm("퀴즈를 그만둘까요?", "지금까지 답한 내용은 저장되지 않습니다.", () => { qz = null; goBackOr("#/home"); });
      return;
    }
    if (act === "wa") { if (!wq || wq.revealed) return; wq.picks[wq.i] = Number(t.dataset.i); wq.revealed = true; render(); return; }
    if (act === "wn") {
      if (!wq) return;
      const it = wq.items[wq.i];
      if (it && wq.picks[wq.i] === it.a) {
        wq.ok++;
        const rec = store.wrong.find((w) => w.id === it.id);
        if (rec) rec.resolved = true;
        save();
      }
      wq.i++; wq.revealed = false; render(); return;
    }
    if (act === "wq-quit") { wq = null; goBackOr("#/studyroom"); return; }
    if (act === "prog-course") {
      dash.course = t.dataset.cid;
      const c2 = COURSES[dash.course];
      dash.gid = (c2.grades[0] || {}).id; dash.open = ""; render(); return;
    }
    if (act === "prog-grade") { dash.gid = t.dataset.gid; dash.open = ""; render(); return; }
    if (act === "prog-open") { dash.open = dash.open === t.dataset.key ? "" : t.dataset.key; render(); return; }
    if (act === "wrong-del") {
      store.wrong = store.wrong.filter((w) => w.id !== t.dataset.id); save(); render(); toast("오답을 정리했어요"); return;
    }
    if (act === "lec") {
      e.preventDefault();
      const h = t.dataset.href;
      const jump = () => { const box = el("lec-anchor"); if (box) box.scrollIntoView({ behavior: "smooth", block: "start" }); };
      if (location.hash === h) jump(); else { go(h); setTimeout(jump, 140); }
      return;
    }
    if (act === "scroll-lec") {
      e.preventDefault();
      const box = el("lec-anchor");
      if (box) box.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (act === "tutor-open") { openTutor(); return; }
    if (act === "bank-course") { bank.course = t.dataset.cid; bank.gid = null; bank.open = ""; render(); return; }
    if (act === "bank-grade") { bank.gid = t.dataset.gid; bank.open = ""; render(); return; }
    if (act === "bank-open") { bank.open = bank.open === t.dataset.key ? "" : t.dataset.key; render(); return; }
    if (act === "tutor-close") { closeTutor(); return; }
    if (act === "tutor-chip") { tutorSend(t.dataset.q || ""); return; }

    if (act === "read") {
      const bid = t.dataset.bid;
      const i = records().read.indexOf(bid);
      if (i >= 0) records().read.splice(i, 1); else records().read.push(bid);
      save();
      if (route.name === "studyroom") render();
      else { t.classList.toggle("on", i < 0); t.innerHTML = i < 0 ? ICONS.check + " 읽었어요" : "읽은 책 표시"; }
      toast(i >= 0 ? "읽은 책에서 뺐어요" : "읽은 책에 담았어요");
      return;
    }

    if (act === "fav-add") {
      const key = t.dataset.key;
      const i = store.fav.findIndex((f) => f.key === key && f.child === child().id);
      if (i >= 0) store.fav.splice(i, 1);
      else store.fav.push({ key, child: child().id, title: t.dataset.title, sub: t.dataset.sub, href: t.dataset.href });
      save();
      t.classList.toggle("on", i < 0);
      t.innerHTML = t.classList.contains("mini-btn") ? (i < 0 ? ICONS.heartOn+" 찜 해제" : ICONS.heart+" 찜") : (i < 0 ? ICONS.heartOn : ICONS.heart);
      t.setAttribute("aria-pressed", String(i < 0));
      t.setAttribute("aria-label", i < 0 ? "찜 해제" : "찜하기");
      toast(i >= 0 ? "찜을 해제했어요" : (child().name + " 공부방에 찜했어요"));
      return;
    }
    if (act === "unfav") {
      store.fav = store.fav.filter((f) => f.key !== t.dataset.key || f.child !== child().id);
      save(); render(); toast("찜을 해제했어요"); return;
    }

    if (act === "pick-child") { lt = null; store.activeChild = t.dataset.cid; save(); render(); return; }
    if (act === "add-child") { openChildModal(); return; }

    if (act === "tt-add") { openTTModal(Number(t.dataset.day || 0)); return; }
    if (act === "tt-del") {
      const id = t.dataset.id;
      const item = store.tt.find((x) => x.id === id);
      if (!item) return;
      openConfirm("시간표를 지울까요?", `${item.subject} · ${["월", "화", "수", "목", "금", "토", "일"][item.day]}요일 ${item.start}`, () => {
        store.tt = store.tt.filter((x) => x.id !== id); save(); render(); toast("지웠어요");
      });
      return;
    }

    if (act === "answer") { pickAnswer(Number(t.dataset.i)); return; }
    if (act === "lt-next") {
      lt.i++; lt.revealed = false;
      if (lt.i >= QUESTIONS[lt.level].length) { finishTest(); go(`#/leveltest/result/${lt.level}`); }
      else render();
      return;
    }
    if (act === "lt-quit") { openConfirm("테스트를 그만둘까요?", "지금까지 답한 내용은 저장되지 않습니다.", () => { lt = null; goBackOr("#/leveltest"); }); return; }
    if (act === "tts") { speak(t.dataset.text); t.classList.add("is-play"); setTimeout(() => t.classList.remove("is-play"), 900); return; }

    if (act === "pdf" || act === "print") {
      if (!currentPrint) { toast("출력할 자료를 먼저 골라 주세요"); return; }
      buildPrintRoot(currentPrint);
      setTimeout(() => window.print(), 120);
      if (act === "pdf") toast("인쇄 화면에서 'PDF로 저장'을 선택하세요");
      return;
    }
  });

  document.addEventListener("submit", (e) => {
    const tf = e.target.closest("#tutorForm");
    if (tf) {
      e.preventDefault();
      const inp = el("tutorInput");
      const txt = inp ? inp.value : "";
      if (inp) inp.value = "";
      tutorSend(txt);
      return;
    }
    const f = e.target.closest('[data-act="search-form"], [data-act="print-search"]');
    if (!f) return;
    e.preventDefault();
    const q = (new FormData(f).get("q") || "").toString().trim();
    if (f.dataset.act === "print-search") {
      const params = new URLSearchParams(route.q); params.set("q",q); go("#/print?"+params.toString());
    } else go(`#/search?q=${encodeURIComponent(q)}`);
  });

  function pickAnswer(i) {
    if (!lt || lt.revealed) return;
    lt.picks[lt.i] = i;
    lt.revealed = true;
    render();
  }

  /* ---------------- 모달 ---------------- */
  function openSheet(html) {
    const wasOpen = anyModalOpen();
    removeModalDOM();
    const bd = document.createElement("div");
    bd.className = "sheet-backdrop";
    bd.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="안내" tabindex="-1"><div class="modal-grip"></div>${html}</div>`;
    bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(); });
    document.body.appendChild(bd);
    if (!wasOpen) pushModalHistory();
  }
  /* closeModal(after) — 뒤로가기 기록이 있으면 history.back() 으로 닫고, after 는 닫힌 뒤에 실행한다. */
  function closeModal(after) {
    if (!anyModalOpen()) { if (after) after(); return; }
    if (modalDepth > 0) { modalThen = after || null; history.back(); return; }
    removeModalDOM();
    if (after) after();
  }

  function openConfirm(title, desc, onOk) {
    openSheet(`<h3>${esc(title)}</h3><div class="m-sub">${esc(desc)}</div>
      <div class="modal-acts"><button class="btn" data-close="1">취소</button><button class="btn primary" id="okBtn">확인</button></div>`);
    el("okBtn").addEventListener("click", () => { closeModal(onOk); });
  }

  function openChildModal() {
    openSheet(`<h3>자녀 추가</h3><div class="m-sub">이름과 학년을 적으면 공부방이 하나 더 생깁니다.</div>
      <div class="field"><label>이름</label><input id="cName" placeholder="예: 첫째" maxlength="10" /></div>
      <div class="field"><label>학년</label>
        <select id="cGrade">
          ${["유치", "초1", "초2", "초3", "초4", "초5", "초6", "중1", "중2", "중3", "고1", "고2", "고3"].map((g) => `<option ${g === "초6" ? "selected" : ""}>${g}</option>`).join("")}
        </select>
      </div>
      <div class="modal-acts"><button class="btn" data-close="1">취소</button><button class="btn primary" id="cSave">추가</button></div>`);
    el("cSave").addEventListener("click", () => {
      const name = (el("cName").value || "").trim();
      if (!name) { toast("이름을 적어 주세요"); return; }
      const colors = ["#D9532A", "#2B5CE6", "#0B8A76", "#5A46C0", "#B4345F", "#9A6206"];
      const id = "c" + Date.now();
      store.children.push({ id, name, grade: el("cGrade").value, color: colors[store.children.length % colors.length] });
      store.activeChild = id; save(); closeModal(); render(); toast(name + " 공부방을 만들었어요");
    });
  }

  function openTTModal(day) {
    const days = ["월", "화", "수", "목", "금", "토", "일"];
    const times = [];
    for (let h = 8; h <= 22; h++) times.push(String(h).padStart(2, "0") + ":00");
    openSheet(`<h3>시간표 추가</h3><div class="m-sub">${esc(child().name)}의 주간 계획에 넣습니다.</div>
      <div class="field-row">
        <div class="field"><label>요일</label><select id="tDay">${days.map((d, i) => `<option value="${i}" ${i === day ? "selected" : ""}>${d}요일</option>`).join("")}</select></div>
        <div class="field"><label>시작</label><select id="tTime">${times.map((t) => `<option ${t === "16:00" ? "selected" : ""}>${t}</option>`).join("")}</select></div>
      </div>
      <div class="field"><label>과목</label><select id="tSub">${Object.keys({ "국어": 1, "수학": 1, "영어": 1, "과학": 1, "사회": 1, "독서": 1, "기타": 1 }).map((s) => `<option>${s}</option>`).join("")}</select></div>
      <div class="field"><label>메모 (선택)</label><input id="tMemo" placeholder="예: 분수 복습" maxlength="20" /></div>
      <div class="modal-acts"><button class="btn" data-close="1">취소</button><button class="btn primary" id="tSave">저장</button></div>`);
    el("tSave").addEventListener("click", () => {
      store.tt.push({ id: "t" + Date.now(), child: child().id, day: Number(el("tDay").value), start: el("tTime").value, subject: el("tSub").value, memo: el("tMemo").value });
      save(); closeModal(); render(); toast("시간표에 넣었어요");
    });
  }

  function showInstall() {
    if (installPrompt) {
      installPrompt.prompt(); installPrompt = null; return;
    }
    openSheet(`<h3>홈 화면에서 바로 열기</h3><p class="card-desc">삼둥올백을 앱처럼 편하게 사용하세요.</p><div class="install-steps"><b>안드로이드 · 크롬</b><p>브라우저 오른쪽 위 ⋮ 메뉴에서 ‘홈 화면에 추가’ 또는 ‘앱 설치’를 선택하세요.</p><b>아이폰 · 사파리</b><p>공유 버튼을 누르고 ‘홈 화면에 추가’를 선택하세요.</p></div><div class="modal-acts"><button class="btn primary" data-close="1">확인</button></div>`);
  }
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

  /* ---------------- AI 교사 패널 ---------------- */
  let tutorMsgs = [];

  function tutorCtx() {
    const c = child();
    const [cid, gid] = childCourseGrade(c);
    const list = unitsOf(cid, gid);
    const dn = doneCount(list);
    const wrongs = (store.wrong || []).filter((w) => w.child === c.id && !w.resolved);
    const wm = {};
    wrongs.forEach((w) => { if (w.uid) wm[w.uid] = (wm[w.uid] || 0) + 1; });
    const weak = Object.keys(wm)
      .map((uid) => ({ uid, count: wm[uid], u: UNIT_BY_UID[uid] }))
      .filter((x) => x.u).sort((a, b) => b.count - a.count)
      .map((x) => ({ name: x.u.name, subject: x.u.sname, count: x.count }));
    const subs = [];
    list.forEach((u) => {
      let s = subs.find((x) => x.name === u.sname);
      if (!s) { s = { name: u.sname, done: 0, total: 0 }; subs.push(s); }
      s.total++; if (isDone(u)) s.done++;
    });
    const lvl = Object.keys(records().tests)
      .map((k) => ({ k, r: records().tests[k] }))
      .sort((a, b) => String(b.r.at || "").localeCompare(String(a.r.at || "")))[0];
    const rec = recommendUnit();
    return {
      name: c.name, grade: c.grade,
      pct: pctOf(dn, list.length), done: dn, total: list.length,
      wrongCount: wrongs.length, streak: streakCount(), weak, subjects: subs,
      recommend: rec ? { name: rec.name, subject: rec.sname } : null,
      lastTest: lvl ? { score: lvl.r.score, at: lvl.r.at } : null
    };
  }

  function openTutor() {
    if ($(".tutor-backdrop")) return;
    const bd = document.createElement("div");
    bd.className = "tutor-backdrop";
    bd.innerHTML = `<div class="tutor-panel" role="dialog" aria-label="봇교사">
      <div class="tutor-head">
        <span class="tutor-av bot-av"><img src="assets/images/bot-teacher.png" alt="삼둥이 봇교사" /></span>
        <div class="tutor-ht"><b>봇교사</b><small>삼둥이 봇교사가 로봇 선생님이 되었어요</small></div>
        <button class="tutor-x" data-act="tutor-close" aria-label="닫기">✕</button>
      </div>
      <div class="tutor-log" id="tutorLog"></div>
      <div class="tutor-chips" id="tutorChips"></div>
      <form class="tutor-form" id="tutorForm" autocomplete="off">
        <input id="tutorInput" type="text" placeholder="궁금한 것이나 글을 적어 주세요" aria-label="AI 교사에게 보낼 내용" />
        <button type="submit">보내기</button>
      </form>
      <div class="tutor-foot">로그인 없이, 기기 안에서만 답합니다 · 외부로 보내지 않습니다</div>
    </div>`;
    bd.addEventListener("click", (ev) => { if (ev.target === bd) closeTutor(); });
    const wasOpen = anyModalOpen();
    removeModalDOM();
    document.body.appendChild(bd);
    if (!wasOpen) pushModalHistory();

    const log = el("tutorLog");
    log.innerHTML = tutorMsgs.length
      ? tutorMsgs.map((m) => `<div class="tmsg ${m.role}">${m.html}</div>`).join("")
      : "";
    if (!tutorMsgs.length) tutorBot(TUTOR.greeting(tutorCtx()));
    renderTutorChips();

    /* 2026-12-01 · 외부 AI(OpenAI·Gemini) 키 입력 기능을 없앴습니다 — 완전 로컬 동작 */
    setTimeout(() => { const i = el("tutorInput"); if (i) i.focus({ preventScroll: true }); }, 80);
  }

  function closeTutor() {
    if (!$(".tutor-backdrop")) return;
    if (modalDepth > 0) { modalThen = null; history.back(); return; }
    removeModalDOM();
  }

  function tutorBot(html) {
    tutorMsgs.push({ role: "bot", html });
    if (tutorMsgs.length > 40) tutorMsgs = tutorMsgs.slice(-40);
    const log = el("tutorLog");
    if (!log) return;
    const d = document.createElement("div");
    d.className = "tmsg bot";
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }

  function tutorMe(html) {
    tutorMsgs.push({ role: "me", html });
    if (tutorMsgs.length > 40) tutorMsgs = tutorMsgs.slice(-40);
    const log = el("tutorLog");
    if (!log) return;
    const d = document.createElement("div");
    d.className = "tmsg me";
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }

  function renderTutorChips() {
    const box = el("tutorChips");
    if (!box) return;
    const chips = TUTOR.suggest(tutorCtx());
    box.innerHTML = chips.map((t) => `<button type="button" class="tchip" data-act="tutor-chip" data-q="${esc(t)}">${esc(t)}</button>`).join("");
  }

  function tutorSend(text) {
    const v = String(text || "").trim();
    if (!v) return;
    tutorMe(esc(v));
    const ctx = tutorCtx();
    let r;
    try { r = TUTOR.review(v, ctx); } catch (err) { r = { kind: "hello", html: "잠시 길을 잃었어요. 다시 한 번 말해 줄래요?" }; }
    tutorBot(r.html);
    renderTutorChips();
    /* 2026-12-01 · 외부 AI 전송 없음 — 첨삭은 위의 로컬 엔진 결과만 보여 줍니다 */
  }

  /* ---------------- 새 모듈에 넘겨주는 공용 도구 ---------------- */
  window.OL = {
    esc, ICONS, go, render, toast, speak, save,
    get route() { return route; },
    get store() { return store; },
    get COURSES() { return COURSES; },
    get RESOURCES() { return RESOURCES; },
    get PRINTS() { return PRINTS; },
    get BOOKS() { return BOOKS; },
    get LIB_CATS() { return LIB_CATS; },
    child, records, todayStr, streakCount, isDone, isFav, recommendUnit, quizItemsOf,
    headerHTML, layout, mascotHTML, printItem, openSheet, printCustom, saveCustomPng, customPngBlob, fitRoadmapSheet,
    BLOG, blogCard,
    rerenderPills: () => { }
  };

  /* ---------------- 시작 ---------------- */
  load();
  route = parseHash();
  /* 이 파일 뒤에 로드되는 새 모듈(홈·영어도서관·로드맵 등)이 모두 준비된 뒤 첫 화면을 그린다 */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else setTimeout(render, 0);

  // PWA 서비스 워커 — 2026-12-23 v221: 자동 최신 반영
  //  · 앱 열림 / 다시 보임(visibilitychange) 때마다 reg.update() 로 새 sw.js 확인
  //  · 새 워커가 화면을 넘겨받으면(controllerchange) 한 번만 location.reload()
  //    (sessionStorage.reloading 플래그로 무한 새로고침 방지)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
        const ask = () => { try { reg.update(); } catch (e) { } };
        ask();
        document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") ask(); });
        window.addEventListener("focus", ask);
        window.addEventListener("pageshow", (ev) => { if (ev.persisted) ask(); });
        const hadController = !!navigator.serviceWorker.controller;
        let reloading = false;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (!hadController || reloading) return;
          try { if (sessionStorage.getItem("olbaek.sw.reloading") === "1") return; } catch (e) { }
          /* 2026-12-27 — 도서관 오디오북·낭독이 재생 중이면 끊지 않도록 재생이 끝난 뒤에 새로고침합니다 */
          const reloadNow = () => {
            if (reloading) return;
            reloading = true;
            try { sessionStorage.setItem("olbaek.sw.reloading", "1"); } catch (e) { }
            location.reload();
          };
          const abPlaying = () => { try { return !!(window.OLAbPlaying && window.OLAbPlaying()); } catch (e) { return false; } };
          if (abPlaying()) {
            const t = setInterval(() => { if (!abPlaying()) { clearInterval(t); reloadNow(); } }, 2000);
            return;
          }
          reloadNow();
        });
        try { setTimeout(() => { sessionStorage.removeItem("olbaek.sw.reloading"); }, 4000); } catch (e) { }
        if (reg.waiting) { try { reg.waiting.postMessage({ type: "SKIP_WAITING" }); } catch (e) { } }
      }).catch(() => { });
    });
  }
})();

