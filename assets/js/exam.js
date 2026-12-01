/* ==========================================================
   삼둥올백 — 문제집(시험지) 만들기 (exam.js)
   학교·학원 시험지처럼 2단 문항·①②③④ 선지·정답 분리 인쇄
   ========================================================== */
(function () {
  const OL = window.OL;
  const esc = OL.esc, I = OL.ICONS;

  const CIRCLED = ["①", "②", "③", "④", "⑤"];

  function bankKeys(cid, gid) {
    if (typeof UNIT_QUIZ === "undefined") return [];
    const pre = cid + ":" + gid + ":";
    return Object.keys(UNIT_QUIZ).filter((k) => k.indexOf(pre) === 0).map((k) => k.slice(pre.length));
  }

  function itemsOf(cid, gid, subject) {
    const list = (typeof UNIT_QUIZ !== "undefined" && UNIT_QUIZ[cid + ":" + gid + ":" + subject]) || [];
    const out = [];
    list.forEach((unit, ui) => (unit || []).forEach((q) => out.push({ q, ui })));
    return out;
  }

  function view(q) {
    const cid = (q && q.get("c")) || "elem";
    const gid = (q && q.get("g")) || (OL.COURSES[cid] ? OL.COURSES[cid].grades[0].id : "e1");
    const subjects = bankKeys(cid, gid);
    const subj = (q && q.get("s")) || subjects[0] || "";
    const items = subj ? itemsOf(cid, gid, subj) : [];
    const grades = OL.COURSES[cid] ? OL.COURSES[cid].grades : [];
    const gname = (grades.find((g) => g.id === gid) || {}).name || gid;

    const body = `<div class="pg-hero navy"><span class="ph-kicker">EXAM PAPER · 인쇄 문제집</span><h1>문제집 만들기</h1>
      <p>단원별 문제은행에서 문항을 모아 학교 시험지처럼 2단으로 배치하고,<br>정답·해설은 다른 쪽에 따로 인쇄합니다.</p></div>

      <div class="pill-row">
        ${Object.keys(OL.COURSES).map((k) => `<a class="pill ${k === cid ? "is-on" : ""}" href="#/exam?c=${k}&g=${OL.COURSES[k].grades[0].id}">${OL.COURSES[k].name}</a>`).join("")}
      </div>
      <div class="pill-row">
        ${grades.map((g) => `<a class="pill ${g.id === gid ? "is-on" : ""}" href="#/exam?c=${cid}&g=${g.id}&s=${encodeURIComponent(subjects[0] || "")}">${g.name}</a>`).join("")}
      </div>
      ${subjects.length ? `<div class="pill-row">
        ${subjects.map((s) => `<a class="pill ${s === subj ? "is-on" : ""}" href="#/exam?c=${cid}&g=${gid}&s=${encodeURIComponent(s)}">${esc(s)}</a>`).join("")}
      </div>` : ""}

      <div class="section">
        <div class="card">
          <div class="card-h"><h2>${esc(gname)} ${esc(subj)} · ${items.length}문항</h2><span class="ch-desc">단원 ${new Set(items.map((x) => x.ui)).size}개</span></div>
          <p style="font-size:12.5px;color:var(--ink2);line-height:1.6">문항 번호·선지 ①②③④·답란까지 실제 시험지 형태로 인쇄합니다. 정답과 해설은 마지막 쪽에 모아 나옵니다.</p>
          ${items.length ? `<button class="sq-next" style="margin-top:10px" data-act="exam-build" data-c="${cid}" data-g="${gid}" data-s="${esc(subj)}">${items.length}문항 시험지 인쇄 · PDF</button>`
            : `<div class="notice" style="margin-top:10px"><div>이 학년·과목은 아직 문제은행이 없습니다. 다른 과목을 골라 주세요.</div></div>`}
        </div>
      </div>

      ${items.length ? `<div class="section">
        <div class="sec-head"><div><h2 class="sec-title">문항 미리보기</h2><p class="sec-desc">앞 6문항</p></div></div>
        <div class="card">${items.slice(0, 6).map((it, i) => `<div style="padding:9px 0;border-bottom:1px dashed var(--line)">
          <div style="font-size:13px;font-weight:800;line-height:1.5">${i + 1}. ${esc(it.q[0])}</div>
          <div style="margin-top:3px;font-size:12px;color:var(--ink2)">${it.q[1].map((c2, k) => `<span style="display:inline-block;margin-right:8px">${CIRCLED[k]} ${esc(c2)}</span>`).join("")}</div>
        </div>`).join("")}</div>
      </div>` : ""}

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">요점정리도 함께</h2></div></div>
        <div class="card" style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="mini-btn" href="#/print/eng_pos8" style="text-decoration:none">8품사 한 장 정리</a>
          <a class="mini-btn" href="#/print/eng_form5" style="text-decoration:none">5형식 목적격보어</a>
          <a class="mini-btn" href="#/print" style="text-decoration:none">자료실 전체</a>
        </div>
      </div>
      ${OL.blogCard("문제집")}`;
    return { header: OL.headerHTML({ plain: true, title: "문제집 만들기" }), body, section: "home" };
  }

  function build(cid, gid, subj) {
    const items = itemsOf(cid, gid, subj);
    if (!items.length) { OL.toast("문항이 없습니다"); return; }
    const c = OL.COURSES[cid];
    const gname = ((c.grades.find((g) => g.id === gid) || {}).name) || gid;
    /* 문제은행은 정답이 늘 첫 번째 보기라, 인쇄용 문제집에서는 보기 순서를 섞는다 */
    let seed = 20261201;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const examItems = items.map((it, i) => {
      const idx = it.q[1].map((_, k) => k);
      for (let k = idx.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [idx[k], idx[j]] = [idx[j], idx[k]]; }
      return {
        no: i + 1,
        q: it.q[0],
        choices: idx.map((k) => it.q[1][k]),
        a: idx.indexOf(it.q[2]),
        why: it.q[3] || ""
      };
    });
    const answers = examItems.map((e) => ({ no: e.no, a: CIRCLED[e.a], why: e.why }));
    OL.printCustom({
      id: "exam-" + cid + "-" + gid + "-" + subj,
      subject: subj, grade: gname, stage: cid, tone: "#0f1a2b",
      title: gname + " " + subj + " 문제집", sub: "단원 확인 문제 " + examItems.length + "문항 · 학교 시험지 형식 · 정답 분리",
      sections: [
        { t: "exam", title: "문제", items: examItems },
        { t: "examans", title: "정답 및 해설", items: answers }
      ]
    });
  }

  Object.assign(window.OLH, {
    "exam-build": (t) => { build(t.dataset.c, t.dataset.g, t.dataset.s); return true; }
  });

  window.OLExam = { view, build, itemsOf, bankKeys, CIRCLED };

})();
