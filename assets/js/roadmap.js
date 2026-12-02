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
    return s.rm;
  };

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
  function tableHTML(o, forPrint) {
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
    const unitName = { day: "일별", week: "주별", month: "달별", year: "년도별" }[m.unit];
    const goal = m.goal || "목표 미입력";
    return `<div class="rm-out" id="rmOut">
      <div class="rm-head">
        <h2>${esc(m.name || "우리 아이")} · ${esc(o.label)} ${unitName} 로드맵</h2>
        <p>${esc(o.course.name)} · ${esc(o.gradeObj ? o.gradeObj.name : o.label)} · ${esc(m.track || "일반고 진학")}</p>
        <div class="rm-badge"><span>목표 · ${esc(goal)}</span><span>과목 ${o.subjects.length}</span><span>${esc(unitName)}</span></div>
      </div>
      <div class="rm-sub">과목별 ${unitName} 계획</div>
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
          <div class="seg" id="rmSeg">
            ${[["day", "일별"], ["week", "주별"], ["month", "달별"], ["year", "년도별"]].map(([k, n]) => `<button type="button" data-act="rm-unit" data-u="${k}" class="${m.unit === k ? "is-on" : ""}">${n}</button>`).join("")}
          </div>
        </div>
        <button class="rm-go" data-act="rm-go">로드맵 만들기</button>
      </div>

      ${resultHTML(o)}
      ${OL.blogCard("로드맵")}`;
    return { header: OL.headerHTML({ plain: true, title: "로드맵" }), body, section: "home" };
  }

  function printCustomRoadmap(o) {
    const m = o.m;
    const unitName = { day: "일별", week: "주별", month: "달별", year: "년도별" }[m.unit];
    const goal = m.goal || "목표 미입력";
    const head = `<div class="rm-print">
      <div style="border:2px solid #17324f;border-radius:8px;padding:9px 12px;margin-bottom:9px">
        <div style="font-size:20px;font-weight:900;letter-spacing:-.6px">${esc(m.name || "우리 아이")} · ${esc(o.label)} ${unitName} 로드맵</div>
        <div style="font-size:11px;font-weight:700;color:#3b4f68;margin-top:2px">${esc(o.course.name)} · ${esc(m.track || "")} · 목표: ${esc(goal)}</div>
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
      sub: (o.course.name || "") + " · " + (m.track || "") + " · 목표 " + goal,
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
    OL.save();
  }

  Object.assign(window.OLH, {
    "rm-unit": (t) => { readForm(); meta().unit = t.dataset.u; OL.save(); OL.render(); return true; },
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
