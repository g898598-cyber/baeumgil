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
    if (!s.rm.start) s.rm.start = "19:00";
    if (!s.rm.end) s.rm.end = "22:00";
    if (!s.rm.slot) s.rm.slot = 40;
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
  function timeSlots(m) {
    const r = timeRange(m), a = r[0], b = r[1];
    let len = Number(m.slot) || 40;
    if (SLOT_LENS.indexOf(len) < 0) len = 40;
    const out = [];
    for (let t = a; t < b && out.length < 14; t += len + 10) {
      const e = Math.min(t + len, b);
      out.push({ from: fmtMin(t), to: fmtMin(e), len: e - t });
    }
    return out;
  }
  function timeLabel(m) {
    const r = timeRange(m);
    return "시간 지정 " + fmtMin(r[0]) + " ~ " + fmtMin(r[1]);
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
    return { m, label, cid, gid, course, gradeObj, subjects: subjects.length ? subjects : [{ name: "국어", color: "#D8A32B", units: [] }] };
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
    const rows = o.subjects;
    const slots = timeSlots(o.m);
    const cells = {};
    rows.forEach((s) => { cells[s.name] = { n: 0, min: 0 }; });
    const grid = DAYS.map((d, di) => slots.map((sl, i) => {
      const s = rows[(i + di) % rows.length];
      const c = cells[s.name];
      if (c) { c.n++; c.min += sl.len; }
      return { s, sl };
    }));
    return { slots, grid, cells };
  }

  function timeTableHTML(o, forPrint) {
    const plan = timePlan(o);
    const slots = plan.slots;
    const daily = slots.reduce((n, s) => n + s.len, 0);
    const timetable = `<div class="rm-table-wrap"><table class="rm">
      <thead><tr><th style="width:74px">시간</th>${DAYS.map((d) => `<th>${d}</th>`).join("")}</tr></thead>
      <tbody>
        ${slots.map((sl, i) => `<tr>
          <td class="sj" style="font-size:10.5px">${sl.from}~${sl.to}</td>
          ${plan.grid.map((col) => {
            const c = col[i];
            return `<td>${esc(c.s.name)}<br><span style="color:#5b6f88;font-size:10.5px">${esc(taskOf(o.cid, c.s.name))}</span></td>`;
          }).join("")}
        </tr>`).join("")}
      </tbody></table></div>`;
    const perSubject = o.subjects.map((s) => ({ s, c: plan.cells[s.name] || { n: 0, min: 0 } }));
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
          <td style="text-align:center;font-weight:900">${daily * DAYS.length}분</td>
          <td style="text-align:center;font-weight:900">${slots.length * DAYS.length}회</td>
          <td style="font-size:10.5px;color:#5b6f88">하루 ${slots.length}칸 · ${daily}분 (${slots.length > 1 ? "10분 휴식 포함" : "한 칸"})</td>
        </tr>
      </tbody></table></div>`;
    return `<div class="rm-time-head">지정 시간 <b>${timeRange(o.m).map(fmtMin).join(" ~ ")}</b> · 하루 <b>${daily}분</b> · ${DAYS.length}일 기준 주 ${daily * DAYS.length}분</div>
      ${timetable}
      <div class="rm-time-sum" style="break-inside:avoid;page-break-inside:avoid">
        <div class="rm-sub">과목별 시간 배분 (지정 시간 기준)</div>
        ${summary}
      </div>`;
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
    const list = RATIO[o.cid] || RATIO.elem;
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
          const s = rows[(i + di) % rows.length];
          return `<div class="tt-c">${esc(s.name)}<br><span style="font-size:9.5px;color:#6a7d95">${esc(task)}</span></div>`;
        }).join("")}`).join("")}
    </div>`;
  }

  function cardsHTML(o) {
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
    const m = o.m;
    const unitName = { time: "시간 지정", day: "일별", week: "주별", month: "달별", year: "년도별" }[m.unit];
    const goal = m.goal || "목표 미입력";
    const subTitle = m.unit === "time" ? "지정 시간 학습 시간표" : `과목별 ${unitName} 계획`;
    return `<div class="rm-out" id="rmOut">
      <div class="rm-head">
        <h2>${esc(m.name || "우리 아이")} · ${esc(o.label)} ${unitName} 로드맵</h2>
        <p>${esc(o.course.name)} · ${esc(o.gradeObj ? o.gradeObj.name : o.label)} · ${esc(m.track || "일반고 진학")}</p>
        <div class="rm-badge"><span>목표 · ${esc(goal)}</span><span>과목 ${o.subjects.length}</span><span>${esc(unitName)}</span>${m.unit === "time" ? `<span>${esc(timeRange(m).map(fmtMin).join(" ~ "))}</span>` : ""}</div>
      </div>
      <div class="rm-sub">${esc(subTitle)}</div>
      ${tableHTML(o, false)}
      ${m.unit === "week" || m.unit === "day" ? `<div class="rm-sub">요일별 학습 스케줄 (가장 많이 쓰는 3일)</div>${weekTT(o)}` : ""}
      ${cardsHTML(o)}
      <div class="rm-actions">
        <button class="btn-ghost" data-act="rm-share">이미지 저장</button>
        <button class="btn-primary" data-act="rm-print">인쇄 · PDF</button>
      </div>
    </div>`;
  }

  function view(q) {
    const o = info();
    const m = o.m;
    const body = `<div class="pg-hero"><span class="ph-kicker">STUDY ROADMAP</span><h1>로드맵</h1>
      <p>아이의 학년과 목표를 넣으면 과목별 목표·시간표·공부 비율·체크리스트가 담긴 학업 스케줄표를 만들어 인쇄까지 한 번에.</p></div>

      <div class="rm-form">
        <div class="field"><label for="rmName">학생 이름</label>
          <input id="rmName" type="text" placeholder="예: 우리 아이" value="${esc(m.name)}" /></div>
        <div class="field"><label for="rmGrade">학년</label>
          <select id="rmGrade">${GRADES.map(([l]) => `<option value="${l}" ${l === m.grade ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="field"><label for="rmTrack">목표 대학 · 진로</label>
          <select id="rmTrack">${GOALS.map((g) => `<option value="${esc(g)}" ${g === m.track ? "selected" : ""}>${esc(g)}</option>`).join("")}</select></div>
        <div class="field"><label for="rmGoal">목표 한 줄 (대학·직업·다짐)</label>
          <input id="rmGoal" type="text" placeholder="예: 서울대 사범대 · 국어 교사" value="${esc(m.goal)}" /></div>
        <div class="field"><label>단위</label>
          <div class="seg seg5" id="rmSeg">
            ${[["time", "시간 지정"], ["day", "일별"], ["week", "주별"], ["month", "달별"], ["year", "년도별"]].map(([k, n]) => `<button type="button" data-act="rm-unit" data-u="${k}" class="${m.unit === k ? "is-on" : ""}">${n}</button>`).join("")}
          </div>
        </div>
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
                <select id="rmBreak" disabled><option>10분 (고정)</option></select>
              </label>
            </div>
            <div class="hint">지정한 시간 안에서 과목을 번갈아 넣은 주간 시간표가 만들어집니다. (월~토)</div>
          </div>
        </div>` : ""}
        <button class="rm-go" data-act="rm-go">로드맵 만들기</button>
      </div>

      ${resultHTML(o)}
      ${OL.blogCard("로드맵")}`;
    return { header: OL.headerHTML({ plain: true, title: "로드맵" }), body, section: "home" };
  }

  function printCustomRoadmap(o) {
    const m = o.m;
    const unitName = { time: "시간 지정", day: "일별", week: "주별", month: "달별", year: "년도별" }[m.unit];
    const goal = m.goal || "목표 미입력";
    const head = `<div class="rm-print">
      <div style="border:2px solid #17324f;border-radius:8px;padding:9px 12px;margin-bottom:9px">
        <div style="font-size:20px;font-weight:900;letter-spacing:-.6px">${esc(m.name || "우리 아이")} · ${esc(o.label)} ${unitName} 로드맵</div>
        <div style="font-size:11px;font-weight:700;color:#3b4f68;margin-top:2px">${esc(o.course.name)} · ${esc(m.track || "")} · 목표: ${esc(goal)}${m.unit === "time" ? ` · ${esc(timeRange(m).map(fmtMin).join(" ~ "))}` : ""}</div>
      </div>
      ${tableHTML(o, true)}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">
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
      </div>
    </div>`;
    OL.printCustom({
      id: "roadmap", subject: "로드맵", grade: o.label, stage: o.cid, tone: "#17324f",
      title: (m.name || "우리 아이") + " " + o.label + " " + unitName + " 로드맵",
      sub: (o.course.name || "") + " · " + (m.track || "") + " · 목표 " + goal + (m.unit === "time" ? " · " + timeRange(m).map(fmtMin).join(" ~ ") : ""),
      sections: [{ t: "html", html: head }]
    });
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
    OL.save();
  }

  Object.assign(window.OLH, {
    "rm-unit": (t) => { readForm(); meta().unit = t.dataset.u; OL.save(); OL.render(); return true; },
    "rm-time": (t) => {
      const m = meta();
      m.unit = "time";
      m.start = t.dataset.s;
      m.end = t.dataset.e;
      OL.save(); OL.render(); return true;
    },
    "rm-go": () => {
      readForm();
      OL.render();
      const out = document.getElementById("rmOut");
      if (out && out.scrollIntoView) out.scrollIntoView({ behavior: "smooth", block: "start" });
      OL.toast("로드맵을 만들었어요");
      return true;
    },
    "rm-print": () => { readForm(); printCustomRoadmap(info()); return true; },
    "rm-share": () => { OL.toast("인쇄 · PDF로 저장한 뒤 이미지로 쓸 수 있어요"); return true; }
  });

  window.OLRoadmap = { view, info, tableHTML, printCustomRoadmap };
})();
