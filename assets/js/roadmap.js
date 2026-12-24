/* ==========================================================
   삼둥올백 — 로드맵 (roadmap.js)
   학생 이름·학년·목표(대학/진로)를 넣고 일별/주별/달별/년도별 단위를 고르면
   과목별 목표·시간표·공부 비율·체크리스트가 담긴 표를 만들고 인쇄합니다.
   ========================================================== */
(function () {
  const OL = window.OL;
  const esc = OL.esc, I = OL.ICONS;

  const STORE_KEY = "rm";
  const meta = () => {
    const s = OL.store;
    if (!s.rm) s.rm = { name: "", grade: "초6", goal: "", unit: "week", track: "일반고 진학" };
    if (!s.rm.type) s.rm.type = "all";
    if (!s.rm.sunit) s.rm.sunit = "week";
    if (!s.rm.start) s.rm.start = "19:00";
    if (!s.rm.end) s.rm.end = "22:00";
    if (!s.rm.slot) s.rm.slot = 40;
    if (s.rm.brk == null) s.rm.brk = 10;
    if (!Array.isArray(s.rm.meals) || !s.rm.meals.length) s.rm.meals = MEAL_DEF.map(([k, f, t]) => ({ key: k, on: true, from: f, to: t }));
    if (!Array.isArray(s.rm.ex)) s.rm.ex = [];
    return s.rm;
  };

  /* 시간 지정: 프리셋과 시간 선택 */
  const TIME_PRESETS = [
    ["종일", "09:00", "21:00"],
    ["방과 후 · 오후", "15:00", "22:00"],
    ["저녁", "19:00", "22:00"],
    ["아침", "06:00", "08:00"],
    ["주말 오전", "10:00", "13:00"]
  ];
  const SLOT_LENS = [20, 30, 40, 50, 60, 90];
  /* 밥 먹는 시간 기본값 (아침 · 점심 · 저녁) */
  const MEAL_DEF = [["아침", "07:30", "08:10"], ["점심", "12:00", "13:00"], ["저녁", "18:00", "19:00"]];
  const DAYS = ["월", "화", "수", "목", "금", "토"];
  const TASK = {
    kids: { "한글": "글자 익히기 · 따라 쓰기", "수": "숫자 놀이 · 세기", "영어": "동요 · 알파벳", "놀이": "놀이 활동" },
    elem: { "수학": "개념 + 문제 10문항", "영어": "단어 + 듣기", "국어": "교과서 읽기 + 독서", "과학": "개념 + 실험 정리", "사회": "교과서 정리 · 용어", "예체능": "실기 · 감상 정리", "음악": "감상 · 리듬", "미술": "그리기 · 작품", "체육": "기록 · 활동" },
    mid: { "수학": "개념 + 유형 문제", "영어": "본문 + 단어", "국어": "지문 독해", "과학": "개념 + 문제", "사회": "교과서 정리", "예체능": "실기 · 감상 정리" },
    high: { "수학": "개념 + 기출", "영어": "독해 + 어휘", "국어": "문학 · 독서", "탐구": "개념 + 문제", "생활·진로": "기록 · 정리", "예체능": "실기 · 감상 정리" }
  };
  function taskOf(cid, name) {
    const t = TASK[cid] || TASK.elem;
    if (t[name]) return t[name];
    const k = Object.keys(t).find((x) => name.indexOf(x) === 0 || x.indexOf(name) === 0);
    return k ? t[k] : "개념 + 문제";
  }
  function toMin(v) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(v || ""));
    if (!m) return null;
    const h = Math.min(23, Number(m[1])), mi = Math.min(59, Number(m[2]));
    return h * 60 + mi;
  }
  function fmtMin(v) {
    const h = Math.floor(v / 60), m = v % 60;
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }
  /* 00:00 ~ 23:30, 30분 단위 */
  const TIME_OPTS = Array.from({ length: 48 }, (_, i) => fmtMin(i * 30));
  function timeSelect(id, value) {
    const v = toMin(value) == null ? "" : fmtMin(Math.round(toMin(value) / 30) * 30);
    const list = TIME_OPTS.indexOf(v) >= 0 ? TIME_OPTS : (v ? TIME_OPTS.concat([v]).sort() : TIME_OPTS);
    return `<select id="${id}">${list.map((t) => `<option value="${t}" ${t === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  }
  function timeRange(m) {
    let a = toMin(m.start), b = toMin(m.end);
    if (a == null) a = 9 * 60;
    if (b == null) b = 21 * 60;
    if (b <= a) b = Math.min(a + 60, 23 * 60 + 50);
    return [a, b];
  }
  /* 매 식사·휴식·예외 일정 ---------------------------------------------- */
  const ALL_DAYS = [0, 1, 2, 3, 4, 5];
  const BREAK_LENS = [0, 5, 10, 15, 20, 30];

  function mealList(m) {
    const src = Array.isArray(m.meals) ? m.meals : [];
    m.meals = MEAL_DEF.map(([k, f, t]) => {
      const e = src.find((x) => x && x.key === k) || null;
      return { key: k, on: !(e && e.on === false), from: (e && e.from) || f, to: (e && e.to) || t };
    });
    return m.meals;
  }
  function exList(m) {
    const src = Array.isArray(m.ex) ? m.ex : [];
    m.ex = src.filter((x) => x && typeof x === "object").map((x, i) => ({
      id: x.id || "ex" + i,
      title: x.title == null ? "" : String(x.title),
      from: x.from || "16:30",
      to: x.to || "18:00",
      days: (Array.isArray(x.days) && x.days.length ? x.days.filter((d) => ALL_DAYS.indexOf(d) >= 0) : ALL_DAYS.slice())
    }));
    return m.ex;
  }
  /* 식사·예외 일정(체크한 것 전부) — 지정 시간과 관계없이 실제 시각 그대로 잡는다.
     예전에는 지정 시간 밖의 식사·예외 일정을 잘라 없애 버려서(18:00~19:00 저녁 + 지정 19:00~22:00)
     만들기를 눌러도 표에 전혀 나오지 않았다. */
  function blockList(m) {
    const out = [];
    const push = (kind, id, label, s, e, days) => {
      if (s == null || e == null || e <= s) return;
      out.push({ kind, id, label, from: s, to: e, days });
    };
    mealList(m).forEach((mn) => {
      if (!mn.on) return;
      push("meal", "meal-" + mn.key, "🍚 " + mn.key + " 식사", toMin(mn.from), toMin(mn.to), ALL_DAYS.slice());
    });
    exList(m).forEach((x) => {
      push("ex", x.id, "📌 " + (x.title || "예외 일정"), toMin(x.from), toMin(x.to), x.days.slice());
    });
    return out.sort((p, q) => p.from - q.from || p.to - q.to);
  }
  /* 시간표의 한 줄: 식사·예외 시간은 그 칸으로 비우고, 남는 시간만 공부 칸으로 나눈다.
     식사·예외 일정이 시간 지정(공부 시간) 밖에 있어도 표에서 빠지지 않고 자기 줄로 나오고,
     시간 지정 밖의 빈 시간에는 공부 과목을 넣지 않는다. */
  function planRows(m) {
    const r = timeRange(m), a = r[0], b = r[1];
    const blocks = blockList(m);
    const cuts = [a, b];
    blocks.forEach((bl) => { cuts.push(bl.from, bl.to); });
    const pts = Array.from(new Set(cuts.filter((t) => t >= 0 && t <= 24 * 60))).sort((x, y) => x - y);
    const slot = SLOT_LENS.indexOf(Number(m.slot)) >= 0 ? Number(m.slot) : 40;
    const brk = BREAK_LENS.indexOf(Number(m.brk)) >= 0 ? Number(m.brk) : 10;
    const rows = [];
    const pushStudy = (s, e) => {
      let t = s;
      while (t < e && rows.length < 200) {
        const ce = Math.min(t + slot, e);
        rows.push({ from: t, to: ce, kind: "study" });
        t = ce;
        if (t >= e || brk <= 0) continue;
        const be = Math.min(t + brk, e);
        rows.push({ from: t, to: be, kind: "break" });
        t = be;
      }
    };
    for (let i = 0; i < pts.length - 1 && rows.length < 200; i++) {
      const s = pts[i], e = pts[i + 1];
      if (e <= s) continue;
      const cover = blocks.filter((bl) => bl.from <= s && bl.to >= e);
      if (cover.length) { rows.push({ from: s, to: e, kind: "block", blocks: cover }); continue; }
      /* 지정 시간 밖의 빈 시간은 줄로 그리지 않는다 (공부 과목이 들어가지 않게) */
      if (s >= a && e <= b) pushStudy(s, e);
    }
    rows.sort((p, q) => p.from - q.from || p.to - q.to);
    return { rows, blocks };
  }
  /* 일별 표에서 그 날·그 시간에 걸치는 식사·예외 일정 */
  function blockAt(m, di, from, to) {
    const s = toMin(from), e = toMin(to);
    if (s == null || e == null) return null;
    return blockList(m).find((bl) => bl.days.indexOf(di) >= 0 && bl.from < e && bl.to > s) || null;
  }
  function timeLabel(m) {
    const r = timeRange(m);
    return "시간 지정 " + fmtMin(r[0]) + " ~ " + fmtMin(r[1]);
  }

  /* 10분 단위 시간 고르기 (식사·예외 일정) */
  const TIME_OPTS10 = Array.from({ length: 144 }, (_, i) => fmtMin(i * 10));
  function timeOpts10(value) {
    const raw = toMin(value);
    const v = raw == null ? "" : fmtMin(Math.round(raw / 10) * 10);
    const list = TIME_OPTS10.indexOf(v) >= 0 ? TIME_OPTS10 : (v ? TIME_OPTS10.concat([v]).sort() : TIME_OPTS10);
    return list.map((t) => `<option value="${t}" ${t === v ? "selected" : ""}>${t}</option>`).join("");
  }

  const GRADES = [
    ["유치", "kids", "k"], ["초1", "elem", "e1"], ["초2", "elem", "e2"], ["초3", "elem", "e3"],
    ["초4", "elem", "e4"], ["초5", "elem", "e5"], ["초6", "elem", "e6"],
    ["중1", "mid", "m1"], ["중2", "mid", "m2"], ["중3", "mid", "m3"],
    ["고1", "high", "h1"], ["고2", "high", "h2"], ["고3", "high", "h3"]
  ];

  const GOALS = ["일반고 진학", "특목고 진학", "명문대 진학", "의약·계열 진학", "예체능 진학", "검정고시", "진로 탐색"];

  const RATIO = {
    kids: [["한글", 40, "#2B7FD4"], ["수", 30, "#2F9E8A"], ["영어", 20, "#D8A32B"], ["놀이", 10, "#6D4BC4"]],
    elem: [["수학", 30, "#2B7FD4"], ["영어", 25, "#2F9E8A"], ["국어", 20, "#D8A32B"], ["과학", 15, "#6D4BC4"], ["사회", 10, "#A3407C"]],
    mid: [["수학", 30, "#2B7FD4"], ["영어", 25, "#2F9E8A"], ["국어", 15, "#D8A32B"], ["과학", 15, "#6D4BC4"], ["사회·역사", 15, "#A3407C"]],
    high: [["수학", 30, "#2B7FD4"], ["영어", 25, "#2F9E8A"], ["국어", 15, "#D8A32B"], ["탐구", 20, "#6D4BC4"], ["생활·진로", 10, "#A3407C"]]
  };

  const SLOTS = {
    kids: [["09:00~09:40", "한글 놀이"], ["09:50~10:20", "숫자 놀이"], ["10:30~11:00", "영어 동요"], ["11:10~11:40", "책 읽기"]],
    elem: [["16:00~16:40", "오늘 배운 것 정리"], ["16:50~17:40", "수학 개념 + 문제"], ["17:50~18:40", "영어 단어·듣기"], ["19:30~20:20", "국어·독서"], ["20:30~21:10", "과학·사회"], ["21:20~21:50", "오답·정리"]],
    mid: [["17:00~17:50", "수학 교과서 개념"], ["18:00~18:50", "영어 본문·단어"], ["19:30~20:20", "국어·사회"], ["20:30~21:20", "과학·문제풀이"], ["21:30~22:20", "오답·다음 예습"]],
    high: [["17:00~18:20", "수학 개념·기출"], ["18:30~19:30", "영어 독해"], ["20:00~21:00", "국어·탐구"], ["21:10~22:20", "오답·취약 보강"], ["22:30~23:00", "정리·암기"]]
  };

  /* ==========================================================
     2026-12-21 대표님 지시(#77566) — 과목별(수학·영어·국어) 주별·달별·연도별 로드맵
     · 실제 단원명·핵심 개념어는 v12 단원 데이터(초5~고3, OLBAEK_V12_INDEX.units)와
       학년별 교육과정(초1~4·유치, OLC)에서 가져온다. (data.js COURSES 는 안전망)
     ========================================================== */
  const SJ_TYPES = [["all", "전체 종합"], ["math", "수학"], ["eng", "영어"], ["kor", "국어"]];
  const SUBJ_DEF = {
    math: { name: "수학", sub: "math", color: "#0B8A76" },
    eng: { name: "영어", sub: "eng", color: "#B4345F" },
    kor: { name: "국어", sub: "kor", color: "#1B44B8" }
  };
  const SJ_UNITS = [["week", "주별"], ["month", "달별"], ["year", "연도별"]];
  const SJ_UNIT_NAME = { week: "주별", month: "달별", year: "연도별" };
  const SJ_UNIT_HINT = {
    week: "이번 학년 전체 단원을 1주차부터 주차별로 — 핵심 단원 · 학습 목표 · 문제·복습 루틴",
    month: "1월~12월 — 1월 기초 진단 · 2~6월 1학기 · 7월 총정리 · 8~12월 2학기 (개념 → 유형 → 심화·총정리)",
    year: "초등 기초(초1~4)부터 고3 수능까지 — 학년별 핵심 단원 · 영역 · 목표 마스터 로드맵"
  };
  const SJ_YEAR_GRADES = [
    ["elem", "초등 기초", "초1~4"],
    ["e5", "초5", "초등"], ["e6", "초6", "초등"],
    ["m1", "중1", "중학"], ["m2", "중2", "중학"], ["m3", "중3", "중학"],
    ["h1", "고1", "고등"], ["h2", "고2", "고등"], ["h3", "고3", "수능"]
  ];
  const SJ_GRADE_LABEL = { elem: "초1~4", e5: "초5", e6: "초6", m1: "중1", m2: "중2", m3: "중3", h1: "고1", h2: "고2", h3: "고3" };
  const SJ_GOAL_VERB = {
    math: "원리를 이해하고 계산·활용 문제 풀기",
    eng: "구조를 이해하고 문장에 적용하기",
    kor: "개념을 파악하고 지문에 적용하기"
  };
  /* 학년별 핵심 영역 · 목표 · 문제·복습 루틴 (삼둥올백 실제 단원을 바탕으로 정리) */
  const SJ_META = {
    math: {
      elem: { area: "수 세기·자리값 · 덧셈·뺄셈 · 곱셈·나눗셈 · 분수와 소수 · 도형 · 규칙과 그래프", goal: "연산 속도와 수 감각을 잡고 분수·소수·도형의 첫 개념을 완성", routine: "매일 연산 5분 + 개념 확인 20문항, 틀린 문제 3개 다시 풀기" },
      e5: { area: "약수·배수 · 약분·통분 · 분수·소수 곱셈 · 다각형의 넓이 · 직육면체", goal: "약분·통분으로 분수 연산을 정복하고 도형 넓이·부피 공식을 이해", routine: "개념 확인 20 → 유형 연습 20, 오답 3회 다시 풀기" },
      e6: { area: "분수·소수 나눗셈 · 비와 비율 · 원의 넓이 · 원기둥·원뿔·구", goal: "중1 대비: 분수 나눗셈·비율 계산과 입체도형 공식을 빈틈없이", routine: "개념 확인 20 → 유형 연습 20 → 심화 20, 주 1회 오답 총정리" },
      m1: { area: "소인수분해 · 정수와 유리수 · 일차방정식 · 좌표평면과 그래프 · 도형의 기초", goal: "수와 식의 기초 체력 + 방정식 풀이 습관 잡기", routine: "매일 계산 10문항 + 개념 확인 20 → 유형 연습 20 → 오답 노트" },
      m2: { area: "지수법칙 · 일차부등식·연립방정식 · 일차함수 · 도형의 닮음·피타고라스 정리", goal: "함수 그래프와 도형 성질을 연결해 내신 서술형까지", routine: "개념 확인 20 → 유형 연습 20 → 심화 20, 그래프 직접 그리기" },
      m3: { area: "제곱근과 실수 · 인수분해 · 이차방정식·이차함수 · 삼각비 · 원의 성질", goal: "고1 공통수학 직결 — 이차방정식·이차함수 완성 + 삼각비", routine: "유형 연습 20 → 심화 20, 2주 1회 실전 모의 20문항" },
      h1: { area: "다항식·나머지정리 · 인수분해·복소수 · 이차방정식·도형의 방정식 · 집합과 명제·함수", goal: "고1 내신·모의 1등급 발판: 계산 정확도와 개념 증명", routine: "개념 확인 20 → 유형 연습 20 → 기출 10문항, 주 1회 오답 복습" },
      h2: { area: "지수와 로그 · 삼각함수 · 등차·등비수열 · 함수의 극한·미분 · 정적분", goal: "수학Ⅰ·Ⅱ 완성 — 수능 2·3점 유형 정복", routine: "매일 기출 10문항 + 단원 유형 20문항, 오답 재풀이" },
      h3: { area: "경우의 수·확률 · 확률분포·통계적 추정 · 이차곡선 · 평면벡터·공간도형", goal: "수능 실전 완성: 선택 과목 만점 + 6·9월 모평 약점 보완", routine: "실전 모의 주 2회, 오답 유형 집중 정리 + EBS 연계" }
    },
    eng: {
      elem: { area: "알파벳과 소리 · 인사와 자기소개 · 숫자·색·가족 · 하루 일과 · 날씨와 기분", goal: "소리 내어 읽는 습관과 파닉스로 영어 읽어 내기", routine: "매일 10분 소리 내어 읽기 + 낱말 5개" },
      e5: { area: "be동사·일반동사 현재형 · 의문문 · 전치사와 명사 · 과거시제 · 진행형·미래 표현", goal: "주어+동사 문장 뼈대와 시제 첫걸음", routine: "단어 10개 + 문장 5개 쓰기, 개념 확인 20 → 유형 연습 20" },
      e6: { area: "비교급·현재완료 · 조동사 should·must · to부정사·동명사 · 관계대명사 입문", goal: "중1 문법 대비: 문장을 구조로 읽기", routine: "개념 확인 20 → 유형 연습 20 + 매일 지문 1개" },
      m1: { area: "문장의 형식 · 시제 총정리 · 조동사 · 관사·대명사 · 수동태·관계대명사", goal: "문장 형식과 시제를 완벽히 — 내신 서술형 대비", routine: "어휘 20개 + 문법 20문항, 본문 5회 읽기" },
      m2: { area: "분사·분사구문 · 간접의문문 · 비교·현재완료 심화 · 관계대명사 II · 가정법·화법 전환", goal: "복문 구조 해석 + 내신 고난도 문법", routine: "유형 연습 20 → 심화 20, 오답 문장 통째로 암기" },
      m3: { area: "동사·준동사 어법 · 관계사·접속사 · 빈칸·순서·주제 · 분사구문 · 가정법·화법 실전", goal: "고1 독해·어법 직결 — 수능 유형 첫 훈련", routine: "고1 기출 유형 3지문 + 어법 10문항" },
      h1: { area: "글의 목적·주장 · 주제·제목 · 어법 판단 · 빈칸·순서·삽입 · 요약문 완성", goal: "수능 유형 1회독: 지문에서 근거 찾기", routine: "매일 지문 2개 + 어휘 20개 + 듣기 10분" },
      h2: { area: "함의·추론 · 어법 심화 · 빈칸 심화 · 어휘 추론 · 요약·도표 · 다중 지문", goal: "1·2등급 도약: 어휘 추론과 다중 지문 정복", routine: "매일 지문 3개 + 어법 20문항, 오답 근거 정리" },
      h3: { area: "수능 유형 전략 · 어휘·어법 실전 · 빈칸·주제·요지 실전 · 다중 지문 · 고난도 빈칸", goal: "수능 실전 완성: 시간 배분과 1등급 유형 공략", routine: "실전 모의 주 2회, 오답 유형 집중 + EBS 연계 정리" }
    },
    kor: {
      elem: { area: "낱말과 문장 · 이야기와 시 · 띄어쓰기·맞춤법 · 중심 생각 찾기 · 높임말", goal: "소리 내어 읽기와 맞춤법 습관, 중심 생각 말하기", routine: "매일 1장 읽고 3문장 요약 + 받아쓰기 5문장" },
      e5: { area: "문장 성분 · 중심 생각과 요약 · 비유하는 표현 · 글의 구조 · 토의·주장과 근거", goal: "글의 짜임 파악과 근거 들어 말하기", routine: "개념 확인 20 → 유형 연습 20, 지문 1편 읽고 요약" },
      e6: { area: "문학 작품 감상 · 근거의 타당성 · 글쓰기 과정 · 비유와 상징 · 토론의 절차", goal: "중1 대비 독해·표현력: 근거를 들어 글 쓰기", routine: "개념 확인 20 + 주 1편 서평, 받아쓰기 5문장" },
      m1: { area: "시의 표현과 운율 · 소설의 구성 요소 · 설명하는 글 · 음운 체계 · 품사의 종류", goal: "문학·문법 기본기 — 중1 내신 서술형", routine: "개념 확인 20 → 유형 연습 20 → 심화 20, 본문 요약 노트" },
      m2: { area: "매체의 표현 · 설득의 전략 · 형태소와 단어의 형성 · 문장의 구조 · 음운의 변동", goal: "설득·문법 영역 완성 — 내신 고득점", routine: "개념 확인 20 → 유형 연습 20, 오답 어휘 정리" },
      m3: { area: "문학의 갈등과 해결 · 논증 방법과 오류 · 어휘 체계 · 고전 문학의 가치 · 맞춤법과 어문 규정", goal: "고등 대비 비문학 독해력 + 어문 규정 정리", routine: "고1 지문 1편씩 요약, 어휘 10개 정리" },
      h1: { area: "독서의 방법 · 문학 갈래와 표현 · 음운과 문법 · 비문학 독해 전략 · 고전 읽기", goal: "고1 국어 내신·모의 기초: 지문 요약과 어휘", routine: "매일 지문 1편 + 어휘 10개, 개념 확인 20" },
      h2: { area: "시의 표현과 해석 · 소설의 인물과 시점 · 극과 시나리오 · 고전 문학 · 비평문 읽기와 쓰기", goal: "문학 1등급: 근거 있는 감상과 비평", routine: "지문 1편 + 기출 10문항, 오답 근거 정리" },
      h3: { area: "독서의 방법과 과정 · 주제 통합적 읽기 · 언어와 매체 · 비판적 읽기와 토론 · 실전 독해·논술", goal: "수능 국어 실전: 시간 배분과 약점 유형 집중", routine: "실전 모의 주 2회, 오답 유형 정리 + EBS 연계" }
    }
  };
  const SJ_RATIO = {
    math: [["개념", 30, "#2B7FD4"], ["유형 문제", 40, "#0B8A76"], ["심화", 20, "#6D4BC4"], ["오답·복습", 10, "#D8A32B"]],
    eng: [["어휘", 25, "#B4345F"], ["문법·개념", 25, "#2B7FD4"], ["독해·유형", 35, "#0B8A76"], ["복습·오답", 15, "#D8A32B"]],
    kor: [["개념·독해", 40, "#1B44B8"], ["문학·어휘", 30, "#D8A32B"], ["문법", 15, "#0B8A76"], ["쓰기·복습", 15, "#6D4BC4"]]
  };
  const SJ_CARDS = {
    math: {
      daily: ["개념 확인 20문항 (그날 배운 단원)", "유형 연습 20문항 풀고 채점", "오답 3문항 다시 풀기", "공식·용어 1분 말로 설명"],
      weekend: ["토: 이번 주 오답 다시 풀기", "토: 심화 사고 20문항 도전", "일: 다음 주 단원 개념장 미리 읽기", "일: 한 주 학습량 체크"],
      checks: ["오늘 배울 단원 확인", "개념장 먼저 읽기", "문제 풀고 채점하기", "오답 이유 한 줄 쓰기", "틀린 문제 다시 풀기"]
    },
    eng: {
      daily: ["어휘 10~20개 외우고 확인", "개념 확인 20문항 (문법)", "지문 1개 소리 내어 읽기", "오늘 배운 문장 3개 쓰기"],
      weekend: ["토: 이번 주 문법 유형 다시 풀기", "토: 오답 문장 통째로 암기", "일: 다음 주 지문 미리 읽기", "일: 누적 어휘 테스트"],
      checks: ["어휘 10개 외우기", "문법 개념 확인 20", "지문 소리 내어 읽기", "틀린 문장 다시 쓰기", "배운 문장 말해 보기"]
    },
    kor: {
      daily: ["개념 확인 20문항", "지문 1편 읽고 3문장 요약", "낱말·어휘 10개 정리", "교과서 본문 소리 내어 읽기"],
      weekend: ["토: 이번 주 지문 요약 노트 복습", "토: 오답·어휘 정리", "일: 다음 주 단원 미리 읽기", "일: 한 주 독서 기록 체크"],
      checks: ["오늘 지문 끝까지 읽기", "중심 생각 한 줄 쓰기", "낱말 뜻 확인", "틀린 문제 근거 찾기", "배운 내용 말로 요약"]
    }
  };

  function sjTypeOf(m) { return m && SUBJ_DEF[m.type] ? m.type : "all"; }
  function sjUnitOf(m) { return m && SJ_UNIT_NAME[m.sunit] ? m.sunit : "week"; }
  function sjYearGid(gid) { return /^e[1-4]$/.test(gid) ? "elem" : gid; }

  /* 한 학년·과목의 실제 단원 — v12(초5~고3) → OLC(초1~4·유치) → courses(안전망) */
  function sjGradeUnits(type, gid) {
    const sd = SUBJ_DEF[type];
    if (!sd) return [];
    const idx = window.OLBAEK_V12_INDEX;
    const fromV12 = (g) => {
      if (!idx || !Array.isArray(idx.units)) return [];
      return idx.units
        .filter((u) => u.sub === sd.sub && u.g === g)
        .slice()
        .sort((a, b) => (a.sem - b.sem) || (a.no - b.no))
        .map((u) => ({ t: u.t, keys: (u.keys || []).slice(), desc: "", sem: u.sem || 1, no: u.no || 0 }));
    };
    const fromOLC = (g) => {
      const olc = window.OLC;
      if (!olc || !Array.isArray(olc.grades)) return [];
      const gr = olc.grades.find((x) => x.id === g);
      if (!gr || !Array.isArray(gr.subs)) return [];
      const KW = type === "math" ? ["수학", "수·연산"] : type === "eng" ? ["영어"] : ["국어", "한글"];
      const sub = gr.subs.find((s) => KW.some((k) => String(s.n || "").indexOf(k) >= 0));
      if (!sub || !Array.isArray(sub.sems)) return [];
      const out = [];
      sub.sems.forEach((sem, si) => (sem || []).forEach((u, i) => out.push({
        t: u.t, keys: [], desc: u.k || "", sem: si + 1, no: u.no || i + 1
      })));
      return out;
    };
    if (gid === "elem") { const v = fromV12("elem"); if (v.length) return v; }
    if (/^e[1-4]$/.test(gid) || gid === "k") { const o = fromOLC(gid); if (o.length) return o; }
    const v = fromV12(gid);
    if (v.length) return v;
    const o = fromOLC(gid);
    if (o.length) return o;
    /* data.js COURSES 안전망 */
    const row = GRADES.find((x) => x[2] === gid);
    if (row) {
      const course = OL.COURSES[row[1]];
      const raw = course ? (course.subjectsByGrade ? (course.subjectsByGrade[gid] || []) : (course.subjects || [])) : [];
      const KW = type === "math" ? ["수학", "수 개념", "수·연산"] : type === "eng" ? ["영어"] : ["국어", "한글"];
      const s = raw.find((x) => KW.some((k) => String(x.name || "").indexOf(k) >= 0));
      if (s && Array.isArray(s.units) && s.units.length) {
        const n = s.units.length, half = Math.ceil(n / 2);
        return s.units.map((u, i) => ({
          t: Array.isArray(u) ? u[0] : String(u), keys: [],
          desc: Array.isArray(u) ? (u[1] || "") : "",
          sem: i < half ? 1 : 2, no: i < half ? i + 1 : i - half + 1
        }));
      }
    }
    return [];
  }

  function sjSplitEven(arr, k) {
    const out = [], n = arr.length;
    let at = 0;
    for (let j = 0; j < k; j++) {
      const take = Math.floor(n / k) + (j < n % k ? 1 : 0);
      out.push(arr.slice(at, at + take));
      at += take;
    }
    return out;
  }
  function sjKeysOf(units) {
    const out = [];
    units.forEach((u) => (u.keys || []).forEach((k) => { if (k && out.indexOf(k) < 0) out.push(k); }));
    return out;
  }
  function sjPrevGid(gid) {
    const cur = sjYearGid(gid);
    const i = SJ_YEAR_GRADES.findIndex((x) => x[0] === cur);
    return i > 0 ? SJ_YEAR_GRADES[i - 1][0] : "";
  }
  function sjPrevUnits(type, gid) {
    const p = sjPrevGid(gid);
    if (!p) return [];
    if (p === "elem") {
      const e4 = sjGradeUnits(type, "e4");
      return e4.length ? e4 : sjGradeUnits(type, "elem");
    }
    return sjGradeUnits(type, p);
  }

  /* 과목별 로드맵 한 벌 만들기 — 주별 / 달별 / 연도별 */
  function sjRoadmap(o, unit) {
    const type = o.type, sd = SUBJ_DEF[type] || SUBJ_DEF.math, m = o.m;
    const gid = o.gid, label = o.label;
    const units = sjGradeUnits(type, gid);
    const nowGid = sjYearGid(gid);
    let rows = [], cols = [], range = "", subTitle = "";

    if (unit === "year") {
      /* 연도별 — 초등 기초(초1~4) ~ 고3(수능) 전체 학년 마스터 로드맵 */
      rows = SJ_YEAR_GRADES.map(([g, tag, tagSub]) => {
        const us = sjGradeUnits(type, g);
        const meta = (SJ_META[type] || {})[g] || null;
        const sem1 = us.filter((u) => u.sem === 1), sem2 = us.filter((u) => u.sem === 2);
        const semParts = [];
        if (sem1.length) semParts.push({ sem: "1학기", titles: sem1.map((u) => u.t) });
        if (sem2.length) semParts.push({ sem: "2학기", titles: sem2.map((u) => u.t) });
        return {
          tag, tagSub, now: g === nowGid,
          semParts, title: us.map((u) => u.t).join(" · "),
          keysText: meta ? meta.area : sjKeysOf(us).slice(0, 5).join(" · "),
          goal: meta ? meta.goal : "", routine: meta ? meta.routine : ""
        };
      }).filter((r) => r.title || r.keysText);
      cols = ["학년", "핵심 단원 (1 · 2학기)", "핵심 영역 · 목표", "문제 · 복습 루틴"];
      range = "초등 기초 ~ 고3 · 9개 학년";
      subTitle = `${sd.name} 연도별 마스터 로드맵 — 초등 기초(초1~4)부터 고3 수능까지 학년별 핵심 단원과 목표`;
    } else if (unit === "month") {
      /* 달별 — 1월 기초 진단, 2~6월 1학기, 7월 총정리, 8~12월 2학기 */
      const sem1 = units.filter((u) => u.sem === 1), sem2 = units.filter((u) => u.sem === 2);
      const g1 = sem1.length ? sem1 : units, g2 = sem2.length ? sem2 : units;
      const P5 = [
        ["개념", "개념을 이해하고 말로 설명하기", "개념장 읽기 → 개념 확인 20문항 → 오답 3문항 다시 풀기"],
        ["개념·유형", "개념 확인 후 대표 유형 풀기", "개념 확인 20 → 유형 연습 20문항"],
        ["유형", "대표 유형 20문항으로 손에 익히기", "유형 연습 20문항 → 오답 노트에 이유 쓰기"],
        ["유형·심화", "유형에서 심화 사고 문제로 넘어가기", "유형 연습 20 → 심화 사고 20문항"],
        ["심화·총정리", "심화 문제 + 총정리로 단원 마무리", "심화 사고 20 → 오답 다시 풀기 + 실전 모의 1회"]
      ];
      const push = (mo, tagSub, title, keysText, goal, routine) => rows.push({ tag: mo + "월", tagSub, title, keysText, goal, routine });
      const first = units[0];
      const prev = sjPrevUnits(type, gid);
      push(1, "기초 진단",
        `기초 진단 — ${first ? first.t : sd.name + " 기초"} 들어가기 전`,
        prev.length ? sjKeysOf(prev.slice(-2)).slice(0, 5).join(" · ") : "",
        prev.length
          ? `${SJ_GRADE_LABEL[sjPrevGid(gid)] || "지난 학년"} ${prev.slice(-2).map((u) => u.t).join(" · ")} 점검 + ${first ? first.t : "첫 단원"} 맛보기`
          : `${first ? first.t : "첫 단원"} 기초 개념 맛보기 + 기본 진단`,
        "진단 20문항 풀고 약한 단원 표시 → 오답은 3일 뒤 다시 풀기");
      const addSem = (arr, start, semName) => {
        const groups = sjSplitEven(arr, 5);
        groups.forEach((grp, j) => {
          const mo = start + j, ph = P5[j];
          if (!grp.length) {
            push(mo, "총정리", `${semName} 전체 복습·총정리`, sjKeysOf(arr).slice(0, 4).join(" · "),
              `${semName} ${arr.length}단원 전체 점검 — ${arr.map((u) => u.t).join(" · ")}`,
              "전 단원 오답 다시 풀기 + 실전 모의 20문항");
            return;
          }
          const keys = sjKeysOf(grp).slice(0, 4).join(" · ");
          const single = grp.length === 1 ? grp[0] : null;
          push(mo, ph[0], grp.map((u) => u.t).join(" · "), keys,
            single && single.desc ? single.desc : ph[1], ph[2]);
        });
      };
      addSem(g1, 2, "1학기");
      push(7, "여름 심화", `1학기 전체 총정리 — ${g1.map((u) => u.t).join(" · ")}`, sjKeysOf(g1).slice(0, 4).join(" · "),
        "1학기 전체 단원 연결 + 취약 단원 집중 보완", "1학기 오답 재풀이 → 심화 사고 20문항 → 실전 모의 1회");
      addSem(g2, 8, "2학기");
      cols = ["월 · 단계", "이 달의 단원", "학습 목표", "문제 · 복습 루틴"];
      range = "1월 ~ 12월 · 12개월";
      subTitle = `${label} ${sd.name} 달별 로드맵 — 1월 기초 진단 → 2~6월 1학기 → 7월 총정리 → 8~12월 2학기 (개념 → 유형 → 심화·총정리)`;
    } else {
      /* 주별 — 이번 학년 전체 단원을 1주차부터 주차별로 */
      const phases = [
        "개념장 읽기 → 개념 확인 20문항 → 오답 3문항 다시 풀기",
        "개념 확인 20문항 → 유형 연습 20문항 → 오답 노트",
        "유형 연습 20 → 심화 사고 20문항 → 오답 다시 풀기"
      ];
      const goals = [
        "개념을 이해하고 말로 설명하기",
        "대표 유형 20문항 풀기",
        "심화·응용 문제까지 풀기"
      ];
      const cut = Math.max(1, Math.ceil(units.length / 3));
      rows = units.map((u, i) => {
        const ph = i < cut ? 0 : i < cut * 2 ? 1 : 2;
        return {
          tag: (i + 1) + "주차", tagSub: u.sem === 2 ? "2학기" : "1학기",
          title: u.t, keysText: (u.keys || []).join(" · "),
          goal: u.desc || goals[ph],
          routine: phases[ph]
        };
      });
      if (rows.length) rows.push({
        tag: (rows.length + 1) + "주차", tagSub: "총정리", title: "학년 총정리 · 취약 단원", keysText: "",
        goal: `${label} ${sd.name} 전체 단원 중 틀린 문제가 많은 단원 다시 잡기`,
        routine: "전 단원 오답 다시 풀기 + 실전 모의 20문항"
      });
      cols = ["주차", "핵심 단원", "학습 목표", "문제 · 복습 루틴"];
      range = "총 " + rows.length + "주";
      subTitle = `${label} ${sd.name} 주별 로드맵 — ${label} ${sd.name} 단원 ${units.length}개를 1주차부터 주차별로 (핵심 단원 · 학습 목표 · 문제·복습 루틴)`;
    }
    return { unit, unitName: SJ_UNIT_NAME[unit], rows, cols, range, subTitle, type, sd, label, nowLabel: label };
  }

  function sjRowHTML(rd, r) {
    const nowChip = r.now ? `<span class="rm-sj-now">현재 ${esc(rd.nowLabel || "학년")}</span>` : "";
    if (rd.unit === "year") {
      return `<div class="rm-sj-row${r.now ? " is-now" : ""}">
        <div class="rm-sj-tag"><b>${esc(r.tag)}</b><small>${esc(r.tagSub)}</small>${nowChip}</div>
        <div class="rm-sj-body">
          <div class="rm-sj-title">${r.semParts.map((p) => `<span class="rm-sj-sem"><em>${esc(p.sem)}</em>${esc(p.titles.join(" · "))}</span>`).join("")}</div>
          <div class="rm-sj-line"><em>핵심 영역</em>${esc(r.keysText)}</div>
          <div class="rm-sj-line"><em>목표</em>${esc(r.goal)}</div>
          <div class="rm-sj-line"><em>문제·복습</em>${esc(r.routine)}</div>
        </div>
      </div>`;
    }
    return `<div class="rm-sj-row">
      <div class="rm-sj-tag"><b>${esc(r.tag)}</b><small>${esc(r.tagSub)}</small></div>
      <div class="rm-sj-body">
        <div class="rm-sj-title">${esc(r.title)}</div>
        ${r.keysText ? `<div class="rm-sj-keys">${esc(r.keysText)}</div>` : ""}
        <div class="rm-sj-line"><em>학습 목표</em>${esc(r.goal)}</div>
        <div class="rm-sj-line"><em>문제·복습</em>${esc(r.routine)}</div>
      </div>
    </div>`;
  }

  function sjPrintRow(rd, r) {
    const nowP = r.now ? `<i class="rm-sj-now-p">현재</i>` : "";
    const tag = `<td class="c-tag"><b>${esc(r.tag)}</b><em>${esc(r.tagSub || "")}</em>${nowP}</td>`;
    if (rd.unit === "year") {
      const units = r.semParts.map((p) => `<div class="rm-sj-sem-p"><em>${esc(p.sem)}</em> ${esc(p.titles.join(" · "))}</div>`).join("");
      return `<tr${r.now ? ' class="is-now"' : ""}>${tag}<td class="c-unit">${units}</td><td class="c-goal"><b>${esc(r.keysText)}</b>${r.goal ? `<span>${esc(r.goal)}</span>` : ""}</td><td class="c-rout">${esc(r.routine)}</td></tr>`;
    }
    return `<tr>${tag}<td class="c-unit"><b>${esc(r.title)}</b>${r.keysText ? `<em>${esc(r.keysText)}</em>` : ""}</td><td class="c-goal">${esc(r.goal)}</td><td class="c-rout">${esc(r.routine)}</td></tr>`;
  }

  function sjPrintHTML(o, rd) {
    const sv = SUBJ_DEF[o.type] || SUBJ_DEF.math, c = SJ_CARDS[o.type] || SJ_CARDS.math;
    const ratio = SJ_RATIO[o.type] || SJ_RATIO.math;
    return `<div class="rm-print rm-sj-print sj-${rd.unit}">
      <table class="rm rm-sj-table sj-${rd.unit}">
        <colgroup><col class="c-tagw" /><col class="c-unitw" /><col class="c-goalw" /><col class="c-routw" /></colgroup>
        <thead><tr>${rd.cols.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead>
        <tbody>${rd.rows.map((r) => sjPrintRow(rd, r)).join("")}</tbody>
      </table>
      <div class="rm-sj-pfoot">
        <div class="rm-sj-pf"><b>${esc(sv.name)} 학습 비율 (권장)</b><div class="rm-sj-ratio">${ratio.map(([n, p, col]) => `<span><i style="background:${col}"></i>${esc(n)} ${p}%</span>`).join("")}</div></div>
        <div class="rm-sj-pf"><b>체크리스트</b><div class="rm-sj-chk">${c.checks.map((x) => `<span><i></i>${esc(x)}</span>`).join("")}</div></div>
      </div>
      <div class="rm-sj-pfline"><b>주말 포커스</b> ${esc(c.weekend.join(" / "))}</div>
    </div>`;
  }

  /* 2026-12-21 대표님 지시(#78458) — 결과 상단에 🖨️ 인쇄 · 📤 공유 버튼을 나란히, 그 아래 A4 한 장 미리보기 시트.
     미리보기 시트는 인쇄와 똑같은 fitRoadmapSheet 결과를 화면 폭에 맞춰 축소해 보여 준다. */
  function rmBarHTML() {
    return `<div class="rm-bar" id="rmBar">
      <button type="button" class="rm-act rm-act-print" data-act="rm-print">🖨️ 인쇄</button>
      <button type="button" class="rm-act rm-act-share" data-act="rm-share">${I.share || ""}공유하기</button>
    </div>`;
  }
  function rmPreviewHTML(o) {
    let sheet = "";
    try {
      if (OL.fitRoadmapSheet) sheet = OL.fitRoadmapSheet(roadmapPrintPayload(o));
    } catch (e) { sheet = ""; }
    if (!sheet) return "";
    return `<div class="rm-preview" id="rmPreview"><div class="rm-preview-in"><div class="rm-preview-inner doc">${sheet}</div></div></div>`;
  }
  function fitRmPreview() {
    const box = document.getElementById("rmPreview");
    if (!box) return;
    const wrap = box.querySelector(".rm-preview-in");
    const inner = box.querySelector(".rm-preview-inner");
    if (!wrap || !inner) return;
    const w = box.clientWidth - 16;   /* .rm-preview 좌우 패딩 8px씩 */
    if (w <= 0) return;
    const s = w / 688;
    inner.style.transform = `scale(${s})`;
    wrap.style.height = Math.ceil(1012 * s) + "px";
  }
  /* 공유를 지원하지 않을 때 같은 A4 PNG blob을 바로 저장 */
  function downloadRmBlob(blob, base) {
    const a = document.createElement("a");
    a.download = base + ".png";
    a.href = URL.createObjectURL(blob);
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    OL.toast("A4 PNG 이미지를 저장했어요 🖼");
  }

  function sjResultHTML(o) {
    const m = o.m, sv = SUBJ_DEF[o.type];
    const unit = sjUnitOf(m);
    const rd = sjRoadmap(o, unit);
    return `<div class="rm-out" id="rmOut">
      ${rmBarHTML()}
      ${rmPreviewHTML(o)}
      <div class="rm-head">
        <div class="rm-head-top">
          <div>
            <h2>${esc(m.name || "우리 아이")} · ${esc(o.label)} ${esc(sv.name)} ${esc(rd.unitName)} 로드맵</h2>
            <p>${esc(sv.name)} · ${esc(o.label)}${m.track ? " · " + esc(m.track) : ""}</p>
          </div>
        </div>
        <div class="rm-badge"><span>${esc(sv.name)}</span><span>${esc(rd.unitName)}</span><span>${esc(rd.range)}</span>${m.goal ? `<span>목표 · ${esc(m.goal)}</span>` : ""}</div>
      </div>
      <div class="rm-sub">${esc(rd.subTitle)}</div>
      <div class="rm-sj-list sj-${unit}">${rd.rows.map((r) => sjRowHTML(rd, r)).join("")}</div>
      ${cardsHTML(o)}
    </div>`;
  }

  function subjectPrintPayload(o) {
    const unit = sjUnitOf(o.m);
    const rd = sjRoadmap(o, unit);
    const sv = SUBJ_DEF[o.type] || SUBJ_DEF.math;
    return {
      id: "roadmap", subject: "로드맵", grade: o.label, stage: o.cid, tone: "#17324f", a4one: true,
      title: (o.m.name || "우리 아이") + " " + o.label + " " + sv.name + " " + rd.unitName + " 로드맵",
      sub: sv.name + " · " + o.label + (o.m.goal ? " · 목표 " + o.m.goal : "") + " · " + rd.range,
      sections: [{ t: "html", html: sjPrintHTML(o, rd) }]
    };
  }
  function printSubjectRoadmap(o) {
    OL.printCustom(subjectPrintPayload(o));
  }

  function info() {
    const m = meta();
    const row = GRADES.find((g) => g[0] === m.grade) || GRADES[6];
    const [label, cid, gid] = row;
    const course = OL.COURSES[cid];
    const gradeObj = course && course.grades ? (course.grades.find((g) => g.id === gid) || course.grades[0]) : null;
    const raw = course ? (course.subjectsByGrade ? (course.subjectsByGrade[gid] || []) : (course.subjects || [])) : [];
    const subjects = raw.map((s) => ({
      name: s.name,
      color: s.color || "#2B7FD4",
      units: (s.units || []).map((u) => (Array.isArray(u) ? u[0] : String(u)))
    }));
    return { m, label, cid, gid, course, gradeObj, subjects: subjects.length ? subjects : [{ name: "국어", color: "#D8A32B", units: [] }], type: sjTypeOf(m) };
  }

  function subjectPlan(subject, count) {
    const u = subject.units;
    if (!u.length) return ["개념 정리", "기본 문제", "실전 문제", "오답 정리"].slice(0, count);
    const out = [];
    for (let i = 0; i < count; i++) {
      const start = Math.floor((u.length * i) / count);
      const end = Math.floor((u.length * (i + 1)) / count);
      const part = u.slice(start, Math.max(start + 1, end));
      out.push(part.join(" · "));
    }
    return out;
  }

  function periodLabels(unit) {
    if (unit === "day") return ["월", "화", "수", "목", "금", "토"];
    if (unit === "week") return ["1주차", "2주차", "3주차", "4주차"];
    if (unit === "month") {
      const now = new Date();
      return Array.from({ length: 6 }).map((_, i) => {
        const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
        return (d.getMonth() + 1) + "월";
      });
    }
    return ["1분기", "2분기", "3분기", "4분기"];
  }

  function subjectRows(o) {
    const labels = periodLabels(o.m.unit);
    const n = labels.length;
    return o.subjects.map((s) => ({ name: s.name, color: s.color, parts: subjectPlan(s, n) }));
  }

  /* -------- 표 만들기 -------- */
  /* 시간 지정: 시작~종료 시간 안에서 수업(과목)과 휴식 칸을 배치한 주간 시간표 */
  function timePlan(o) {
    const built = planRows(o.m);
    const rows = built.rows, blocks = built.blocks;
    const wr = timeRange(o.m);
    const subs = o.subjects;
    const cells = {};
    subs.forEach((s) => { cells[s.name] = { n: 0, min: 0 }; });
    const turn = DAYS.map((_, di) => di % subs.length);
    const dayMin = DAYS.map(() => 0);
    const dayBlock = DAYS.map(() => 0);
    const grid = DAYS.map((d, di) => rows.map((r) => {
      if (r.kind === "block") {
        const hit = r.blocks.find((bl) => bl.days.indexOf(di) >= 0);
        if (hit) { dayBlock[di]++; return { kind: hit.kind, label: hit.label }; }
        /* 이 요일에는 없는 예외 일정 → 시간 지정 밖이면 빈 칸, 안이면 공부 칸 */
        if (r.from < wr[0] || r.to > wr[1]) return { kind: "out", label: "" };
      } else if (r.kind === "break") {
        return { kind: "break", label: "☕ 휴식" };
      }
      const s = subs[turn[di]++ % subs.length];
      const c = cells[s.name];
      if (c) { c.n++; c.min += r.to - r.from; }
      dayMin[di] += r.to - r.from;
      return { kind: "study", s };
    }));
    return { rows, blocks, grid, cells, dayMin, dayBlock };
  }

  function timeCellHTML(c, o) {
    if (c.kind === "meal") return `<td class="rm-cell-meal">${esc(c.label)}</td>`;
    if (c.kind === "ex") return `<td class="rm-cell-ex">${esc(c.label)}</td>`;
    if (c.kind === "break") return `<td class="rm-cell-rest">${esc(c.label)}</td>`;
    if (c.kind === "out") return `<td style="background:#fbfbfc;color:#c3cfdd;text-align:center">·</td>`;
    return `<td>${esc(c.s.name)}<br><span style="color:#5b6f88;font-size:10.5px">${esc(taskOf(o.cid, c.s.name))}</span></td>`;
  }

  /* 표 줄 목록 — 시간이 비는 구간(지정 시간 밖)에는 안내 줄을 끼운다 */
  function tableRowList(plan) {
    const list = [];
    plan.rows.forEach((r, k) => {
      if (k > 0 && r.from > plan.rows[k - 1].to) list.push({ gap: [plan.rows[k - 1].to, r.from] });
      list.push({ k });
    });
    return list;
  }
  function timeTableBlock(o, plan, from, count) {
    const list = tableRowList(plan).slice(from, from + count);
    return `<div class="rm-table-wrap"><table class="rm">
      <thead><tr><th style="width:74px">시간</th>${DAYS.map((d) => `<th>${d}</th>`).join("")}</tr></thead>
      <tbody>
        ${list.map((it) => it.gap
          ? `<tr class="rm-gap-row"><td colspan="7">지정 시간 밖 · ${fmtMin(it.gap[0])}~${fmtMin(it.gap[1])}</td></tr>`
          : (() => { const r = plan.rows[it.k]; return `<tr${r.kind === "study" ? "" : ` class="rm-block-row"`}>
          <td class="sj" style="font-size:10.5px">${fmtMin(r.from)}~${fmtMin(r.to)}</td>
          ${plan.grid.map((col) => timeCellHTML(col[it.k], o)).join("")}
        </tr>`; })()).join("")}
      </tbody></table></div>`;
  }

  /* 시간 지정 표를 머리·표(여러 장)·요약으로 나눠 만든다 (인쇄는 표를 장마다 끊어 쪽 넘김) */
  function timeParts(o, chunkSize) {
    const m = o.m;
    const plan = timePlan(o);
    const total = plan.dayMin.reduce((n, v) => n + v, 0);
    const avg = Math.round(total / DAYS.length);
    const brk = BREAK_LENS.indexOf(Number(m.brk)) >= 0 ? Number(m.brk) : 10;
    const chips = [];
    const inBlocks = plan.blocks;
    const inRange = (kind, id) => inBlocks.some((b) => b.kind === kind && b.id === id);
    mealList(m).forEach((mn) => {
      if (mn.on && inRange("meal", "meal-" + mn.key)) chips.push(`<span class="rm-chip meal">🍚 ${esc(mn.key)} ${esc(mn.from)}~${esc(mn.to)}</span>`);
    });
    chips.push(`<span class="rm-chip rest">☕ 휴식 ${brk ? brk + "분" : "없음"}</span>`);
    exList(m).forEach((x) => {
      if (!inRange("ex", x.id)) return;
      const days = x.days.length === ALL_DAYS.length ? "매일" : x.days.map((d) => DAYS[d]).join("·");
      chips.push(`<span class="rm-chip ex">📌 ${esc(x.title || "예외 일정")} ${esc(x.from)}~${esc(x.to)} · ${esc(days)}</span>`);
    });
    const head = `<div class="rm-time-head">지정 시간 <b>${timeRange(m).map(fmtMin).join(" ~ ")}</b> · 공부 하루 평균 <b>${avg}분</b> · 월~토 주 <b>${total}분</b></div>
      ${total === 0 ? `<div class="hint" style="color:#a3407c;font-weight:800">지정 시간이 식사·예외 일정으로 가득 차 공부 칸이 없습니다. 시간 지정을 넓히거나 식사·예외 시간을 줄여 주세요.</div>` : ""}
      <div class="rm-chips">${chips.join("")}</div>`;
    const listLen = tableRowList(plan).length;
    const size = chunkSize || listLen || 1;
    const blocks = [];
    for (let i = 0; i < listLen; i += size) blocks.push(timeTableBlock(o, plan, i, size));
    const perSubject = o.subjects.map((s) => ({ s, c: plan.cells[s.name] || { n: 0, min: 0 } }));
    const totalCells = perSubject.reduce((n, x) => n + x.c.n, 0);
    const summary = `<div class="rm-table-wrap"><table class="rm">
      <thead><tr><th style="width:74px">과목</th><th style="width:74px">주당 시간</th><th style="width:62px">주당 횟수</th><th>학습 내용</th></tr></thead>
      <tbody>
        ${perSubject.map(({ s, c }) => `<tr>
          <td class="sj" style="color:${s.color}">${esc(s.name)}</td>
          <td style="text-align:center;font-weight:800">${c.min}분</td>
          <td style="text-align:center">${c.n}회</td>
          <td style="font-size:10.5px;color:#5b6f88">${esc(taskOf(o.cid, s.name))}</td>
        </tr>`).join("")}
        <tr>
          <td class="sj">합계</td>
          <td style="text-align:center;font-weight:900">${total}분</td>
          <td style="text-align:center;font-weight:900">${totalCells}회</td>
          <td style="font-size:10.5px;color:#5b6f88">하루 평균 ${avg}분 · 식사·예외 시간은 비움</td>
        </tr>
      </tbody></table></div>`;
    const tail = `<div class="rm-day-line">요일별 공부 시간 · ${DAYS.map((d, i) => `${d} <b>${plan.dayMin[i]}분</b>`).join(" · ")}</div>
      <div class="rm-time-sum" style="break-inside:avoid;page-break-inside:avoid">
        <div class="rm-sub">과목별 시간 배분 (지정 시간 기준)</div>
        ${summary}
      </div>`;
    return { head, blocks, tail, total, avg };
  }

  function timeTableHTML(o) {
    const p = timeParts(o);
    return `${p.head}${p.blocks.join("")}${p.tail}`;
  }
  function tableHTML(o, forPrint) {
    if (o.m.unit === "time") return timeTableHTML(o, forPrint);
    const labels = periodLabels(o.m.unit);
    const rows = subjectRows(o);
    const points = o.subjects.map((s) => [
      s.name,
      o.m.unit === "day" ? "매일 20~50분" : o.m.unit === "year" ? "분기별 단원 완성" : "단원 완성 후 문제풀이"
    ]);
    if (o.m.unit === "day") {
      const slots = SLOTS[o.cid] || SLOTS.elem;
      return `<div class="rm-table-wrap"><table class="rm">
        <thead><tr><th style="width:86px">시간</th>${labels.map((l) => `<th>${l}요일</th>`).join("")}</tr></thead>
        <tbody>
          ${slots.map(([time, task], i) => `<tr>
            <td class="sj">${esc(time)}</td>
            ${labels.map((d, di) => {
              if (d === "토" && i > 2) return `<td style="background:#fbfbfc;color:#8a97a8;text-align:center">주간 정리 · 휴식</td>`;
              const tf = String(time).split("~")[0], tt = String(time).split("~")[1];
              const bl = blockAt(o.m, DAYS.indexOf(d), tf, tt);
              if (bl) return `<td class="${bl.kind === "meal" ? "rm-cell-meal" : "rm-cell-ex"}">${esc(bl.label)}</td>`;
              const sub = rows[i % rows.length];
              return `<td>${esc(sub.name)}<br><span style="color:#5b6f88;font-size:10.5px">${esc(task)}</span></td>`;
            }).join("")}
          </tr>`).join("")}
        </tbody></table></div>`;
    }
    return `<div class="rm-table-wrap"><table class="rm">
      <thead><tr><th style="width:74px">과목</th>${labels.map((l) => `<th>${l}</th>`).join("")}<th style="width:104px">학습 포인트</th></tr></thead>
      <tbody>
        ${rows.map((r, i) => `<tr>
          <td class="sj" style="color:${r.color}">${esc(r.name)}</td>
          ${r.parts.map((p) => `<td>${esc(p)}</td>`).join("")}
          <td style="font-size:10.5px;color:#5b6f88">${esc(points[i][1])}</td>
        </tr>`).join("")}
      </tbody></table></div>`;
  }

  function ratioHTML(o, small) {
    const list = (o.type && o.type !== "all" && SJ_RATIO[o.type]) ? SJ_RATIO[o.type] : (RATIO[o.cid] || RATIO.elem);
    return `<div class="ratio-bar">${list.map(([n, p, c]) => `<i style="width:${p}%;background:${c}"></i>`).join("")}</div>
      <div class="ratio-legend">${list.map(([n, p, c]) => `<span><em style="background:${c}"></em>${esc(n)} ${p}%</span>`).join("")}</div>`;
  }

  function weekTT(o) {
    const slots = SLOTS[o.cid] || SLOTS.elem;
    const rows = subjectRows(o);
    const days = ["월", "화", "수"];
    return `<div class="tt-week">
      <div></div>${days.map((d) => `<div class="tt-h">${d}</div>`).join("")}
      ${slots.slice(0, 5).map(([time, task], i) => `<div class="tt-t">${esc(time.split("~")[0])}</div>
        ${days.map((d, di) => {
          if (i === 3 && d === "수") return `<div class="tt-c rest">학원·휴식</div>`;
          const tf = String(time).split("~")[0], tt = String(time).split("~")[1];
          const bl = blockAt(o.m, DAYS.indexOf(d), tf, tt);
          if (bl) return `<div class="tt-c rest">${esc(bl.label)}</div>`;
          const s = rows[(i + di) % rows.length];
          return `<div class="tt-c">${esc(s.name)}<br><span style="font-size:9.5px;color:#6a7d95">${esc(task)}</span></div>`;
        }).join("")}`).join("")}
    </div>`;
  }

  function cardsHTML(o) {
    if (o.type && o.type !== "all" && SUBJ_DEF[o.type]) {
      const sd = SUBJ_DEF[o.type], sc = SJ_CARDS[o.type] || SJ_CARDS.math;
      return `<div class="rm-cards">
        <div class="rm-mini"><h3>매일 반드시</h3><ul>${sc.daily.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="rm-mini"><h3>${esc(sd.name)} 학습 비율 (권장)</h3>${ratioHTML(o)}</div>
        <div class="rm-mini"><h3>주말 포커스</h3><ul>${sc.weekend.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="rm-mini"><h3>체크리스트</h3>
          ${sc.checks.map((x) => `<div class="rm-check"><i></i><span>${esc(x)}</span></div>`).join("")}
        </div>
      </div>`;
    }
    const cid = o.cid;
    const daily = cid === "kids"
      ? ["한글 20분 · 책 읽기 15분", "숫자 놀이 10분", "영어 동요 10분"]
      : cid === "elem"
        ? ["수학 40분 (개념+문제)", "영어 30분 (단어+듣기)", "국어·독서 25분", "과학·사회 20분"]
        : cid === "mid"
          ? ["수학 50분", "영어 40분 (본문+단어)", "국어 20분 · 과학 25분", "오답 정리 20분"]
          : ["수학 70분 (개념+기출)", "영어 45분 (독해)", "국어·탐구 40분", "오답·암기 25분"];
    return `<div class="rm-cards">
      <div class="rm-mini"><h3>매일 반드시</h3><ul>${daily.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <div class="rm-mini"><h3>공부 비율 (권장)</h3>${ratioHTML(o)}</div>
      <div class="rm-mini"><h3>주말 포커스</h3><ul>
        <li>토: 이번 주 취약 단원 다시 풀기</li>
        <li>토: 오답 노트 20분</li>
        <li>일: 다음 주 예습 + 교과서 훑기</li>
        <li>일: 한 주 돌아보기 체크</li></ul></div>
      <div class="rm-mini"><h3>체크리스트</h3>
        ${["오늘 계획 세우기", "학교 수업 그날 복습", "문제 풀이 후 채점", "오답 이유 한 줄 쓰기", "잠들기 전 5분 정리"].map((x) => `<div class="rm-check"><i></i><span>${esc(x)}</span></div>`).join("")}
      </div>
    </div>`;
  }

  function resultHTML(o) {
    if (isSubjectRoadmap(o)) return sjResultHTML(o);
    /* 스케줄 짜기(시간 지정)에서는 과목별 유형(수학·영어·국어) 선택과 관계없이 전체 종합 시간표로 만든다 */
    if (o.type && o.type !== "all") o = Object.assign({}, o, { type: "all" });
    const m = o.m;
    const unitName = { time: "시간 지정", day: "일별", week: "주별", month: "달별", year: "년도별" }[m.unit];
    const goal = m.goal || "목표 미입력";
    const subTitle = m.unit === "time" ? "지정 시간 학습 시간표" : `과목별 ${unitName} 계획`;
    const tBlocks = m.unit === "time" ? blockList(m) : [];
    const mealCnt = tBlocks.filter((b) => b.kind === "meal").length;
    const exCnt = tBlocks.filter((b) => b.kind === "ex").length;
    return `<div class="rm-out" id="rmOut">
      ${rmBarHTML()}
      ${rmPreviewHTML(o)}
      <div class="rm-head">
        <div class="rm-head-top">
          <div>
            <h2>${esc(m.name || "우리 아이")} · ${esc(o.label)} ${unitName} 로드맵</h2>
            <p>${esc(o.course.name)} · ${esc(o.gradeObj ? o.gradeObj.name : o.label)} · ${esc(m.track || "일반고 진학")}</p>
          </div>
        </div>
        <div class="rm-badge"><span>목표 · ${esc(goal)}</span><span>과목 ${o.subjects.length}</span><span>${esc(unitName)}</span>${m.unit === "time" ? `<span>${esc(timeRange(m).map(fmtMin).join(" ~ "))}</span>${mealCnt ? `<span>🍚 식사 ${mealCnt}</span>` : ""}${exCnt ? `<span>📌 예외 ${exCnt}</span>` : ""}` : ""}</div>
      </div>
      <div class="rm-sub">${esc(subTitle)}</div>
      ${tableHTML(o, false)}
      ${m.unit === "week" || m.unit === "day" ? `<div class="rm-sub">요일별 학습 스케줄 (가장 많이 쓰는 3일)</div>${weekTT(o)}` : ""}
      ${cardsHTML(o)}
    </div>`;
  }

  function view(q) {
    /* 2026-12-21 대표님 지시(#76308) — 홈 '스케줄짜기' 버튼 하나로 스케줄 짜기(시간 지정)와 학습 로드맵 만들기(일·주·달·년도별)를 바로 전환 */
    const mode = q && q.get ? q.get("mode") : "";
    const mm = meta();
    if (mode === "schedule" && mm.unit !== "time") { mm.unit = "time"; OL.save(); }
    if (mode === "plan" && mm.unit === "time") { mm.unit = "week"; OL.save(); }
    const o = info();
    const m = o.m;
    const sjType = o.type;
    const sjSunit = sjUnitOf(m);
    const body = `<div class="rm-page"><div class="pg-hero"><span class="ph-kicker">STUDY ROADMAP</span><h1>로드맵</h1>
      <p>아이의 학년과 목표를 넣으면 과목별 목표·시간표·공부 비율·체크리스트가 담긴 학업 스케줄표를 만들어 인쇄까지 한 번에.</p></div>

      <div class="rm-modes" role="group" aria-label="스케줄 짜기 · 학습 로드맵">
        <a class="rm-mode ${m.unit === "time" ? "is-on" : ""}" href="#/roadmap?mode=schedule">🗓️ 스케줄 짜기</a>
        <a class="rm-mode ${m.unit !== "time" ? "is-on" : ""}" href="#/roadmap?mode=plan">🧭 학습 로드맵 만들기</a>
      </div>

      <div class="rm-form">
        <div class="rm-grid2">
          <div class="field"><label for="rmName">학생 이름</label>
            <input id="rmName" type="text" placeholder="예: 우리 아이" value="${esc(m.name)}" /></div>
          <div class="field"><label for="rmGrade">학년</label>
            <select id="rmGrade">${GRADES.map(([l]) => `<option value="${l}" ${l === m.grade ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        </div>
        <div class="rm-grid2">
          <div class="field"><label for="rmTrack">목표 대학 · 진로</label>
            <select id="rmTrack">${GOALS.map((g) => `<option value="${esc(g)}" ${g === m.track ? "selected" : ""}>${esc(g)}</option>`).join("")}</select></div>
          <div class="field"><label for="rmGoal">목표 한 줄</label>
            <input id="rmGoal" type="text" placeholder="예: 서울대 사범대 · 국어 교사" value="${esc(m.goal)}" /></div>
        </div>
        ${m.unit === "time" ? `<div class="field"><label>단위</label>
          <div class="seg seg5" id="rmSeg">
            ${[["time", "시간 지정"], ["day", "일별"], ["week", "주별"], ["month", "달별"], ["year", "년도별"]].map(([k, n]) => `<button type="button" data-act="rm-unit" data-u="${k}" class="${m.unit === k ? "is-on" : ""}">${n}</button>`).join("")}
          </div>
        </div>` : `<div class="field"><label>로드맵 유형</label>
          <div class="seg seg4 rm-type-seg" id="rmTypeSeg" role="group" aria-label="로드맵 유형">
            ${SJ_TYPES.map(([k, n]) => `<button type="button" data-act="rm-type" data-t="${k}" class="${sjType === k ? "is-on" : ""}">${n}</button>`).join("")}
          </div>
        </div>
        ${sjType === "all" ? `<div class="field"><label>단위</label>
          <div class="seg seg5" id="rmSeg">
            ${[["time", "시간 지정"], ["day", "일별"], ["week", "주별"], ["month", "달별"], ["year", "년도별"]].map(([k, n]) => `<button type="button" data-act="rm-unit" data-u="${k}" class="${m.unit === k ? "is-on" : ""}">${n}</button>`).join("")}
          </div>
        </div>` : `<div class="field"><label>기간 단위</label>
          <div class="seg seg3" id="rmSeg" role="group" aria-label="기간 단위">
            ${SJ_UNITS.map(([k, n]) => `<button type="button" data-act="rm-sunit" data-u="${k}" class="${sjSunit === k ? "is-on" : ""}">${n}</button>`).join("")}
          </div>
          <div class="hint rm-sunit-hint" id="rmSunitHint">${esc(SJ_UNIT_HINT[sjSunit])}</div>
        </div>`}`}
        ${m.unit === "time" ? `<div class="field"><label>시간 지정</label>
          <div class="rm-time" id="rmTime">
            <div class="presets">
              ${TIME_PRESETS.map(([n, s, e]) => `<button type="button" data-act="rm-time" data-s="${s}" data-e="${e}" class="${m.start === s && m.end === e ? "is-on" : ""}">${n} ${s}~${e}</button>`).join("")}
            </div>
            <div class="row">
              <label>시작 시간${timeSelect("rmStart", m.start)}</label>
              <label>종료 시간${timeSelect("rmEnd", m.end)}</label>
            </div>
            <div class="row">
              <label>한 칸 길이
                <select id="rmSlot">${SLOT_LENS.map((v) => `<option value="${v}" ${Number(m.slot) === v ? "selected" : ""}>${v}분</option>`).join("")}</select>
              </label>
              <label>쉬는 시간
                <select id="rmBreak">${BREAK_LENS.map((v) => `<option value="${v}" ${Number(m.brk) === v ? "selected" : ""}>${v ? v + "분" : "없음"}</option>`).join("")}</select>
              </label>
            </div>
            <div class="rm-meals">
              <div class="rm-mini-h">🍚 밥 먹는 시간 <span>그 시간은 공부 대신 식사 칸</span></div>
              ${mealList(m).map((mn) => `<div class="rm-meal-row ${mn.on ? "" : "is-off"}">
                <label class="rm-chk"><input type="checkbox" id="rmMealOn_${mn.key}" data-act="rm-meal-on" ${mn.on ? "checked" : ""} /><span>${mn.key}</span></label>
                <select id="rmMealFrom_${mn.key}" class="rm-t" aria-label="${mn.key} 시작 시간">${timeOpts10(mn.from)}</select>
                <span class="rm-wave">~</span>
                <select id="rmMealTo_${mn.key}" class="rm-t" aria-label="${mn.key} 종료 시간">${timeOpts10(mn.to)}</select>
              </div>`).join("")}
            </div>
            <div class="rm-ex">
              <div class="rm-mini-h">📌 예외 일정 <span>학원·과외·운동</span></div>
              ${exList(m).map((x, i) => `<div class="rm-ex-item">
                <input type="text" class="rm-ex-title" value="${esc(x.title)}" placeholder="예: 수학 학원 · 영어 과외 · 태권도" />
                <div class="rm-ex-times">
                  <select class="rm-ex-from rm-t" aria-label="예외 시작 시간">${timeOpts10(x.from)}</select>
                  <span class="rm-wave">~</span>
                  <select class="rm-ex-to rm-t" aria-label="예외 종료 시간">${timeOpts10(x.to)}</select>
                  <button type="button" class="rm-ex-del" data-act="rm-ex-del" data-i="${i}" aria-label="예외 일정 삭제">✕</button>
                </div>
                <div class="rm-ex-days">
                  ${DAYS.map((d, di) => `<button type="button" data-act="rm-ex-day" data-i="${i}" data-d="${di}" class="${x.days.indexOf(di) >= 0 ? "is-on" : ""}">${d}</button>`).join("")}
                  <button type="button" data-act="rm-ex-day" data-i="${i}" data-all="1" class="rm-ex-all ${x.days.length === ALL_DAYS.length ? "is-on" : ""}">매일</button>
                </div>
              </div>`).join("")}
              <button type="button" class="rm-ex-add" data-act="rm-ex-add">＋ 예외 시간 추가</button>
            </div>
            <div class="hint">지정한 시간 안에서 식사·예외 일정 시간은 비우고 나머지에 공부 과목을 넣어 주간 시간표를 만듭니다. (월~토)</div>
          </div>
        </div>` : ""}
        <button class="rm-go" data-act="rm-go">로드맵 만들기</button>
      </div>

      ${resultHTML(o)}
      ${OL.blogCard("로드맵")}</div>`;
    /* 화면에 붙은 뒤 A4 미리보기 시트를 폰 화면 폭에 맞춰 축소한다 */
    setTimeout(fitRmPreview, 30);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(fitRmPreview, 30));
    return { header: OL.headerHTML({ plain: true, title: "로드맵" }), body, section: "home" };
  }

  /* A4 인쇄용 셀 (글자·패딩을 인쇄 전용 CSS로 조절) */
  function printCellHTML(o, c) {
    if (c.kind === "meal") return `<td class="rm-cell-meal">${esc(c.label)}</td>`;
    if (c.kind === "ex") return `<td class="rm-cell-ex">${esc(c.label)}</td>`;
    if (c.kind === "break") return `<td class="rm-cell-rest">☕ 휴식</td>`;
    if (c.kind === "out") return `<td class="rm-cell-out">·</td>`;
    return `<td><b>${esc(c.s.name)}</b><em>${esc(taskOf(o.cid, c.s.name))}</em></td>`;
  }
  /* 시간 지정 시간표를 A4 한 장에 한눈에 — 시간 + 월~토 7열 전체(토요일까지 안 잘림).
     2026-12-21 #77673: 줄이 많아도 쪽을 나누지 않고 한 장에 담는다(A4 맞춤은 buildPrintRoot 가 자동
     스케일로 맞춘다). */
  function printTimePage(o) {
    const m = o.m;
    const plan = timePlan(o);
    const wr = timeRange(m);
    const total = plan.dayMin.reduce((n, v) => n + v, 0);
    const avg = Math.round(total / DAYS.length);
    const brk = BREAK_LENS.indexOf(Number(m.brk)) >= 0 ? Number(m.brk) : 10;
    const list = tableRowList(plan);
    const n = list.length;
    const density = n <= 15 ? "s1" : n <= 21 ? "s2" : n <= 27 ? "s3" : "s4";
    const info = [`지정 시간 <b>${fmtMin(wr[0])} ~ ${fmtMin(wr[1])}</b>`, `공부 하루 평균 <b>${avg}분</b>`, `월~토 주 <b>${total}분</b>`];
    mealList(m).forEach((mn) => { if (mn.on) info.push(`🍚 ${esc(mn.key)} ${esc(mn.from)}~${esc(mn.to)}`); });
    info.push(`☕ 휴식 ${brk ? brk + "분" : "없음"}`);
    exList(m).forEach((x) => {
      const days = x.days.length === ALL_DAYS.length ? "매일" : x.days.map((d) => DAYS[d]).join("·");
      info.push(`📌 ${esc(x.title || "예외 일정")} ${esc(x.from)}~${esc(x.to)} ${esc(days)}`);
    });
    const tableOf = (items) => `<table class="rm rm-pt-table">
      <colgroup><col class="c-t" />${DAYS.map(() => `<col />`).join("")}</colgroup>
      <thead><tr><th>시간</th>${DAYS.map((d) => `<th>${d}</th>`).join("")}</tr></thead>
      <tbody>${items.map((it) => it.gap
        ? `<tr class="rm-gap-row"><td colspan="7">지정 시간 밖 · ${fmtMin(it.gap[0])}~${fmtMin(it.gap[1])}</td></tr>`
        : (() => { const r = plan.rows[it.k]; return `<tr class="${r.kind === "study" ? "" : "rm-block-row"}"><td class="sj">${fmtMin(r.from)}~${fmtMin(r.to)}</td>${plan.grid.map((col) => printCellHTML(o, col[it.k])).join("")}</tr>`; })()).join("")}</tbody>
    </table>`;
    const ratio = RATIO[o.cid] || RATIO.elem;
    const foot = `<div class="rm-pt-foot">요일별 공부 시간 · ${DAYS.map((d, i) => `${d} <b>${plan.dayMin[i]}분</b>`).join(" · ")}</div>
      <div class="rm-pt-foot">과목별 주당 시간 · ${o.subjects.map((s) => { const c = plan.cells[s.name] || { n: 0, min: 0 }; return `${esc(s.name)} <b>${c.min}분</b>(${c.n}회)`; }).join(" · ")} · 합계 <b>${total}분</b></div>
      <div class="rm-pt-foot">공부 비율(권장) · ${ratio.map(([nm, p]) => `${esc(nm)} ${p}%`).join(" · ")}${total === 0 ? " · <b>지정 시간이 식사·예외 일정으로 가득 차 공부 칸이 없습니다.</b>" : ""}</div>`;
    return `<div class="rm-print rm-pt rm-pr-${density}"><div class="rm-pt-info">${info.join(" <i>·</i>")}</div>${tableOf(list)}${foot}</div>`;
  }

  function allPrintPayload(o) {
    const m = o.m;
    const unitName = { time: "시간 지정", day: "일별", week: "주별", month: "달별", year: "년도별" }[m.unit];
    const goal = m.goal || "목표 미입력";
    const foot = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">
        <div style="border:1.3px solid #333;border-radius:6px;padding:7px 9px">
          <div style="font-size:11px;font-weight:900;color:#17324f;margin-bottom:3px">공부 비율 (권장)</div>
          ${ratioHTML(o)}
        </div>
        <div style="border:1.3px solid #333;border-radius:6px;padding:7px 9px">
          <div style="font-size:11px;font-weight:900;color:#17324f;margin-bottom:3px">체크리스트</div>
          ${["오늘 계획 세우기", "그날 수업 복습", "문제 풀이 후 채점", "오답 이유 한 줄", "잠들기 전 5분 정리"].map((x) => `<div style="font-size:10.5px;line-height:1.7"><span style="display:inline-block;width:9px;height:9px;border:1.2px solid #666;margin-right:4px"></span>${esc(x)}</div>`).join("")}
        </div>
      </div>
      <div style="border:1.3px solid #333;border-radius:6px;padding:7px 9px;margin-top:8px">
        <div style="font-size:11px;font-weight:900;color:#17324f;margin-bottom:3px">주말 포커스</div>
        <div style="font-size:10.5px;line-height:1.7">토 · 이번 주 취약 단원 다시 풀기 / 오답 노트 20분 　 일 · 다음 주 예습과 교과서 훑기 / 한 주 돌아보기</div>
      </div>`;
    /* 시간 지정: 시간 + 월~토 7열 전체를 A4 한 장에 한눈에 담는다 */
    const html = m.unit === "time"
      ? printTimePage(o)
      : `<div class="rm-print">${tableHTML(o, true)}${foot}</div>`;
    return {
      id: "roadmap", subject: "로드맵", grade: o.label, stage: o.cid, tone: "#17324f", a4one: true,
      title: (m.name || "우리 아이") + " " + o.label + " " + unitName + " 로드맵",
      sub: (o.course.name || "") + " · " + (m.track || "") + " · 목표 " + goal + (m.unit === "time" ? " · " + timeRange(m).map(fmtMin).join(" ~ ") : ""),
      sections: [{ t: "html", html }]
    };
  }

  function roadmapPrintPayload(o) {
    if (isSubjectRoadmap(o)) return subjectPrintPayload(o);
    if (o.type && o.type !== "all") o = Object.assign({}, o, { type: "all" });
    return allPrintPayload(o);
  }

  function printCustomRoadmap(o) {
    if (isSubjectRoadmap(o)) return printSubjectRoadmap(o);
    if (o.type && o.type !== "all") o = Object.assign({}, o, { type: "all" });
    OL.printCustom(allPrintPayload(o));
  }
  /* 과목별(수학·영어·국어) 로드맵인지 — 스케줄 짜기(시간 지정)는 항상 전체 종합 시간표 */
  function isSubjectRoadmap(o) {
    return !!(o && o.m && o.m.unit !== "time" && o.type && o.type !== "all" && SUBJ_DEF[o.type]);
  }

  function readForm() {
    const m = meta();
    const name = document.getElementById("rmName");
    const grade = document.getElementById("rmGrade");
    const track = document.getElementById("rmTrack");
    const goal = document.getElementById("rmGoal");
    if (name) m.name = name.value.trim();
    if (grade) m.grade = grade.value;
    if (track) m.track = track.value;
    if (goal) m.goal = goal.value.trim();
    const start = document.getElementById("rmStart");
    const end = document.getElementById("rmEnd");
    const slot = document.getElementById("rmSlot");
    if (start && start.value) m.start = start.value;
    if (end && end.value) m.end = end.value;
    if (slot && slot.value) m.slot = Number(slot.value);
    const brk = document.getElementById("rmBreak");
    if (brk) m.brk = Number(brk.value) || 0;
    if (document.getElementById("rmTime")) {
      m.meals = mealList(m).map((mn) => {
        const on = document.getElementById("rmMealOn_" + mn.key);
        const f = document.getElementById("rmMealFrom_" + mn.key);
        const t = document.getElementById("rmMealTo_" + mn.key);
        return {
          key: mn.key,
          on: on ? !!on.checked : mn.on,
          from: (f && f.value) || mn.from,
          to: (t && t.value) || mn.to
        };
      });
      if (document.querySelector(".rm-ex")) {
        const prev = exList(m);
        m.ex = Array.from(document.querySelectorAll(".rm-ex-item")).map((it, i) => {
          const p = prev[i] || {};
          const title = it.querySelector(".rm-ex-title");
          const f = it.querySelector(".rm-ex-from");
          const t = it.querySelector(".rm-ex-to");
          const days = Array.from(it.querySelectorAll(".rm-ex-days button[data-d].is-on")).map((b) => Number(b.dataset.d)).sort();
          return {
            id: p.id || "ex" + i,
            title: title ? title.value.trim() : (p.title || ""),
            from: (f && f.value) || p.from || "16:30",
            to: (t && t.value) || p.to || "18:00",
            days: days.length ? days : (p.days && p.days.length ? p.days : ALL_DAYS.slice())
          };
        });
      }
    }
    OL.save();
  }

  /* 폼을 다시 그려도 보던 자리를 유지한다 */
  function keepScroll(fn) {
    const y = window.scrollY || window.pageYOffset || 0;
    fn();
    window.scrollTo(0, y);
  }

  Object.assign(window.OLH, {
    "rm-type": (t) => {
      readForm();
      const m = meta();
      m.type = SUBJ_DEF[t.dataset.t] ? t.dataset.t : "all";
      if (m.type !== "all" && m.unit === "time") m.unit = "week";
      if (!SJ_UNIT_NAME[m.sunit]) m.sunit = "week";
      OL.save();
      keepScroll(() => OL.render());
      return true;
    },
    "rm-sunit": (t) => {
      readForm();
      const m = meta();
      m.sunit = SJ_UNIT_NAME[t.dataset.u] ? t.dataset.u : "week";
      OL.save();
      keepScroll(() => OL.render());
      return true;
    },
    "rm-unit": (t) => { readForm(); meta().unit = t.dataset.u; OL.save(); OL.render(); return true; },
    "rm-time": (t) => {
      readForm();
      const m = meta();
      m.unit = "time";
      m.start = t.dataset.s;
      m.end = t.dataset.e;
      OL.save(); OL.render(); return true;
    },
    "rm-go": () => {
      readForm();
      OL.render();
      fitRmPreview();
      const out = document.getElementById("rmOut");
      if (out) {
        /* 스티키 상단바에 제목·인쇄 버튼이 가리지 않게 그 높이만큼 띄운다 */
        const bar = document.querySelector(".topbar");
        const off = (bar ? bar.getBoundingClientRect().height : 0) + 8;
        const y = out.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - off;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
      OL.toast("로드맵을 만들었어요");
      return true;
    },
    "rm-print": () => { readForm(); printCustomRoadmap(info()); return true; },
    "rm-share": () => {
      readForm();
      const p = roadmapPrintPayload(info());
      const base = (p.title || "삼둥올백_로드맵").replace(/[\\/:*?"<>|]/g, "_").slice(0, 80);
      const rtitle = (p.title || "우리 아이 학습 로드맵");
      const link = location.href;
      const ogUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "assets/og-share.png?v=5";
      const makeBlob = () => {
        const run = () => OL.customPngBlob(p);
        return document.fonts && document.fonts.ready ? document.fonts.ready.then(run) : run();
      };
      /* 2026-12-24 · 공유 통일 — 3대 앱 공용 공유 시트(BDShare): 카톡 피드 카드(그림+[공부하러 가기])·이미지 보내기·링크 복사·저장 */
      if (window.BDShare && OL.customPngBlob) {
        let blobP = null;
        const getBlob = () => { if (!blobP) blobP = makeBlob(); return blobP; };
        window.BDShare.open({
          title: "공유하기",
          sub: rtitle + " · 삼둥올백",
          accent: "#2B5CE6",
          link: link,
          card: { title: rtitle + " · 삼둥올백", description: "주·달·연도별 학습 로드맵 A4 한 장 — 버튼을 누르면 로드맵 화면이 앱으로 열려요", link: link, buttonTitle: "공부하러 가기", imageUrl: ogUrl },
          getFile: () => getBlob().then((b) => new File([b], base + ".png", { type: "image/png" })),
          onSave: (file) => { downloadRmBlob(file, base); return true; },
          saveLabel: "이미지 저장",
          saveSub: "A4 로드맵 PNG로 저장해요",
          photoLabel: "이미지로 보내기",
          photoSub: "휴대폰 공유창(카톡·문자·인스타)에 이미지로 보내요",
          photoTitle: rtitle + " · 삼둥올백",
          photoText: rtitle + " · 삼둥올백\n" + link,
          toast: (m) => OL.toast(m)
        });
        return true;
      }
      if (!(navigator.share && navigator.canShare && window.File && OL.customPngBlob)) {
        if (OL.saveCustomPng) OL.saveCustomPng(p);
        else OL.toast("인쇄 · PDF로 저장한 뒤 이미지로 쓸 수 있어요");
        return true;
      }
      OL.toast("공유할 이미지를 만드는 중…");
      makeBlob().then((blob) => {
        const file = new File([blob], base + ".png", { type: "image/png" });
        if (!navigator.canShare({ files: [file] })) { downloadRmBlob(blob, base); return; }
        return navigator.share({ files: [file], title: p.title }).catch((err) => {
          if (err && err.name === "AbortError") return; /* 공유 시트를 그냥 닫음 */
          downloadRmBlob(blob, base);
        });
      }).catch(() => {
        if (OL.saveCustomPng) OL.saveCustomPng(p);
        else OL.toast("PNG 저장이 안 되면 🖨 A4 인쇄를 눌러 주세요");
      });
      return true;
    },
    /* 밥 먹는 시간 켜기/끄기 · 예외 일정 추가/삭제/요일 */
    "rm-meal-on": () => { readForm(); keepScroll(() => OL.render()); return true; },
    "rm-ex-add": () => {
      readForm();
      exList(meta()).push({ id: "ex" + Date.now().toString(36), title: "", from: "16:30", to: "18:00", days: ALL_DAYS.slice() });
      OL.save();
      OL.render();
      const titles = document.querySelectorAll(".rm-ex-title");
      if (titles.length) titles[titles.length - 1].focus({ preventScroll: false });
      return true;
    },
    "rm-ex-del": (t) => {
      readForm();
      exList(meta()).splice(Number(t.dataset.i), 1);
      OL.save();
      keepScroll(() => OL.render());
      return true;
    },
    "rm-ex-day": (t) => {
      readForm();
      const x = exList(meta())[Number(t.dataset.i)];
      if (x) {
        if (t.dataset.all === "1") x.days = ALL_DAYS.slice();
        else {
          const d = Number(t.dataset.d);
          const next = x.days.indexOf(d) >= 0 ? x.days.filter((v) => v !== d) : x.days.concat([d]).sort();
          x.days = next.length ? next : x.days;
        }
      }
      OL.save();
      keepScroll(() => OL.render());
      return true;
    }
  });

  window.OLRoadmap = { view, info, tableHTML, printCustomRoadmap, sjRoadmap, roadmapPrintPayload };

  /* 새 버전이 배포되면 열려 있던 로드맵 화면도 새 코드로 바로 바뀌게 한다.
     (폰에서 앱을 안 닫고 쓰면 옛 roadmap.js가 그대로 남아 수정이 안 보이는 일이 있어서)
     로드맵 화면(#/roadmap)일 때만 동작하며, sw.js의 CACHE 버전(samdung-olbaek-vN)과 비교한다. */
  const APP_BUILD = 204;
  let updBusy = false, updReloaded = false, updLast = 0;
  function checkFreshBuild(force) {
    if (updBusy || updReloaded || !window.fetch) return;
    if (!/^#\/roadmap(?:\/|\?|$)/.test(location.hash || "")) return;
    const now = Date.now();
    if (!force && now - updLast < 45000) return;
    updLast = now; updBusy = true;
    fetch("sw.js?ts=" + now, { cache: "no-store" })
      .then((r) => (r && r.ok ? r.text() : ""))
      .then((txt) => {
        updBusy = false;
        const mm = /samdung-olbaek-v(\d+)/.exec(txt || "");
        if (mm && Number(mm[1]) > APP_BUILD && !updReloaded) {
          const v = Number(mm[1]);
          /* 같은 버전으로 막 새로고침했는데도 옛 코드면(부분 배포 등) 다시 새로고침하지 않는다 — 무한 반복 방지 */
          let dup = false;
          try {
            const prev = JSON.parse(sessionStorage.getItem("rm-upd-v") || "null");
            if (prev && prev.v === v && Date.now() - prev.t < 60000) dup = true;
            else sessionStorage.setItem("rm-upd-v", JSON.stringify({ v, t: Date.now() }));
          } catch (e) {}
          if (!dup) {
            updReloaded = true;
            try { if (document.getElementById("rmName")) readForm(); } catch (e) {}
            location.reload();
          }
        }
      })
      .catch(() => { updBusy = false; });
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkFreshBuild(false); });
  window.addEventListener("pageshow", () => checkFreshBuild(false));
  window.addEventListener("hashchange", () => checkFreshBuild(true));
  window.addEventListener("resize", fitRmPreview);
  setTimeout(() => checkFreshBuild(true), 1500);
})();
