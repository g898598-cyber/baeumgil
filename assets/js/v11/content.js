/* ==========================================================
   삼둥올백 v11 — 콘텐츠 엔진 (2)
   · 교재 1장(textbook) · 개념정리 1장(note) · 문제 20×3(problems)
   · 수학은 계산 생성기, 그 밖의 과목은 단원 개념(사실) 기반 출제
   ========================================================== */
(function () {
  "use strict";
  const C = window.OLC;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const short = (s) => {
    const t = String(s || "").trim();
    if (t.length <= 58) return t;
    const cut = t.slice(0, 58);
    const dot = Math.max(cut.lastIndexOf("."), cut.lastIndexOf("다 "));
    return (dot > 24 ? cut.slice(0, dot + 1) : cut + "…");
  };

  /* 한국어 조사 선택 */
  function josa(word) {
    const w = String(word || "").trim();
    const last = w.charCodeAt(w.length - 1);
    const isNum = /[0-9]$/.test(w);
    let jong = 0;
    if (isNum) { const d = +w[w.length - 1]; jong = [0, 1, 3, 6, 7, 8].includes(d) ? 1 : 0; }
    else if (last >= 0xAC00 && last <= 0xD7A3) jong = (last - 0xAC00) % 28;
    return {
      i: jong ? "이" : "가", e: jong ? "은" : "는", eul: jong ? "을" : "를",
      wa: jong ? "과" : "와", ro: jong ? "으로" : "로", a: jong ? "아" : "야"
    };
  }

  /* ---------- 인덱스 ---------- */
  const GMAP = {}, UMAP = {}, SUBJ = {};
  C.grades.forEach((g) => {
    GMAP[g.id] = g;
    g.subs.forEach((s, si) => {
      SUBJ[g.id + ":" + si] = s;
      s.sems.forEach((sem) => sem.forEach((u) => { u.si = si; u.semIdx = u.sem - 1; UMAP[u.id] = u; }));
    });
  });
  function grades() { return C.grades; }
  function grade(gid) { return GMAP[gid] || null; }
  function courseGrades(course) { return C.grades.filter((g) => g.c === course); }
  function subjects(gid) { return (GMAP[gid] || { subs: [] }).subs; }
  function units(gid, si, sem) {
    const g = GMAP[gid]; if (!g) return [];
    const s = g.subs[si]; if (!s) return [];
    if (sem == null) return s.sems.reduce((a, x) => a.concat(x), []);
    return s.sems[sem - 1] || [];
  }
  function unit(id) { return UMAP[id] || null; }
  function findUnit(gid, si, sem, no) {
    const list = units(gid, si, sem);
    return list[no - 1] || null;
  }
  function unitLink(u) { return "#/v/unit/" + u.id; }

  /* ---------- 형제 개념(오답 보기용) ---------- */
  function siblings(u) {
    const out = [];
    const g = GMAP[u.gid];
    if (!g) return out;
    const s = g.subs[u.si];
    if (!s) return out;
    s.sems.forEach((sem) => sem.forEach((x) => {
      if (x.id === u.id) return;
      x.c.forEach((c) => out.push({ n: c[0], d: c[1], ex: c[2], unit: x.t }));
    }));
    return out;
  }

  /* ==========================================================
     교재 (textbook)
     ========================================================== */
  function textbook(u) {
    const cs = u.c || [];
    const goals = cs.map((c) => c[0]);
    const secs = [];
    secs.push({
      no: "01", h: "단원의 길잡이",
      body: [
        u.k,
        `${u.gn} ${u.sname} · ${u.sem}학기 ${u.no}단원입니다. 이 단원에서는 ${goals.slice(0, 3).join(", ")}${josa(goals[goals.length - 1] || "").eul} 배웁니다.`,
        u.tip ? "학습 안내 · " + u.tip : "개념을 읽고 예시를 직접 말해 보면 오래 기억됩니다."
      ],
      box: { t: "이 단원에서 배우는 것", items: goals },
      tip: "교과서 순서: 개념 읽기 → 예시 확인 → 문제 풀이 → 틀린 것만 다시 보기"
    });
    cs.forEach((c, i) => {
      secs.push({
        no: String(i + 2).padStart(2, "0"),
        h: c[0],
        body: [c[1] || (c[0] + "을(를) 이해하고 설명할 수 있어야 합니다.")],
        ex: c[2] ? c[2] : "",
        tip: i === 0 ? "이 단원의 중심 개념입니다. 소리 내어 설명해 보세요." : ""
      });
    });
    // 계산 예제 (수학)
    if (u.m && window.OLV11M && window.OLV11M[u.m]) {
      try {
        const items = genMath(u, 2, 6).slice(0, 3);
        secs.push({
          no: String(cs.length + 2).padStart(2, "0"),
          h: "예제로 확인하기",
          body: ["아래 예제를 먼저 스스로 풀고, 해설을 가려서 확인해 보세요."],
          examples: items.map((it, i) => ({ q: it.q, a: it.ch[it.a], ex: it.ex })),
          tip: "예제는 같은 유형이 반복됩니다. 두 번 연속 맞히면 다음 단원으로 넘어가세요."
        });
      } catch (e) { /* 생성 실패 시 생략 */ }
    }
    const pitfalls = [
      `${goals[0]}${josa(goals[0]).wa} ${goals[1] || "다음 개념"}${josa(goals[1] || "개념").eul} 섞어 쓰면 안 됩니다. 문제에서 묻는 말을 먼저 확인하세요.`,
      "예시를 외우지 말고 '왜 그런지'를 한 문장으로 말해 보세요. 말이 되면 이해한 것입니다.",
      "틀린 문제는 문제를 베끼지 말고 틀린 이유만 한 줄로 적어 두세요."
    ];
    return {
      title: u.t,
      sub: u.k,
      goal: goals,
      sections: secs,
      summary: cs.map((c) => ({ n: c[0], d: short(c[1] || c[0]) })),
      pitfalls,
      quiz: cs.map((c, i) => ({
        q: `‘${c[0]}’을(를) 한 문장으로 설명해 보세요.`,
        hint: "중요한 낱말 2개를 넣으면 좋습니다."
      }))
    };
  }

  /* ==========================================================
     개념정리 (한 장 인포그래픽)
     ========================================================== */
  const TONES = ["#2B5CE6", "#0B8A76", "#C2410C", "#7C3AED", "#B4345F"];
  const PASTELS = ["#EAF2FF", "#E6F7F0", "#FFF1E6", "#F3ECFF", "#FFECF2"];
  const ACCENTS = ["#3B6FE8", "#12A07F", "#D9642A", "#8A5CE8", "#D34D7A"];
  const STOPS = new Set(["그리고", "또는", "때문에", "그래서", "하지만", "것을", "것이", "수", "있다", "한다", "합니다", "입니다", "하는", "되는", "위해", "대한", "있는", "없는", "처럼", "보다", "때", "및", "등", "이", "가", "은", "는", "을", "를", "의", "에", "와", "과", "로", "으로", "한", "된", "된"]);
  function keywordsOf(text, extra) {
    const out = [];
    const push = (w) => {
      w = String(w || "").replace(/[^가-힣A-Za-z0-9]/g, "");
      if (w.length < 2 || STOPS.has(w) || out.includes(w)) return;
      out.push(w);
    };
    String(extra || "").split(/[\s·,]+/).forEach(push);
    String(text || "").split(/[\s,.;:!?()\[\]{}'"“”‘’~·]+/).forEach(push);
    return out.slice(0, 5);
  }
  function highlight(text, words) {
    let out = esc(text || "");
    (words || []).slice(0, 2).forEach((w) => {
      if (!w || w.length < 2) return;
      const t = esc(w);
      if (out.indexOf(t) >= 0 && out.indexOf("<mark") < 0) out = out.replace(t, `<mark class="hl">${t}</mark>`);
    });
    return out;
  }
  function note(u) {
    const cs = u.c || [];
    let mathEx = [];
    if (u.m && window.OLV11M && window.OLV11M[u.m]) {
      try { mathEx = genMath(u, 1, 6); } catch (e) { mathEx = []; }
    }
    const cards = cs.map((c, i) => {
      const [name, desc, ex] = [c[0], c[1] || c[0], c[2] || ""];
      const key = String(name).replace(/[\s·]/g, "");
      const toks = [];
      for (let k = 0; k < key.length - 1; k++) toks.push(key.slice(k, k + 2));
      const hit = mathEx.find((it) => toks.some((t) => t.length >= 2 && it.q.indexOf(t) >= 0));
      const act = /(해요|하세요|보세요|말해|구해|찾아|써 보|읽어 보)\s*\.?$/.test(ex);
      const chips = keywordsOf(desc, name);
      const role = desc;
      const use = act ? ex : (u.k || "");
      const egs = [];
      if (hit) egs.push(`${hit.q} → ${hit.ch[hit.a]}`);
      else if (ex && !act) egs.push(ex);
      else if (ex && act) egs.push("직접 해 보기: " + ex);
      if (!egs.length) egs.push(`${name}${josa(name).eul} ${u.t} 단원에서 찾아 설명해 보세요.`);
      const tip = hit ? `계산 순서를 말로 설명하면 시험에서 덜 틀려요. (${hit.ch[hit.a]})`
        : (i === 0 ? "이 단원의 중심 개념이에요. 뜻과 예를 함께 외우세요."
          : i === 1 ? "뜻만 외우면 문제에서 헷갈립니다. 예를 하나 꼭 붙여 두세요."
            : "‘옳지 않은 것’ 문제로 자주 나옵니다. 다른 개념과 구분해 보세요.");
      return {
        no: i + 1, t: name, role, use, egs, chips, tip, act,
        color: ACCENTS[i % ACCENTS.length], bg: PASTELS[i % PASTELS.length],
        roleHtml: highlight(role, chips)
      };
    });
    const table = { head: ["개념", "한 줄 뜻", "예시"], rows: cards.map((c) => [c.t, short(c.role), short(c.egs[0] || "-")]) };
    const flow = cs.map((c, i) => `${i + 1}. ${c[0]}`);
    const exam = cs.map((c, i) => i === 0
      ? `‘${c[0]}’의 뜻을 한 문장으로 쓰는 문제`
      : i === 1 ? `‘${c[0]}’에 해당하는 예를 고르는 문제`
        : `‘${c[0]}’에 대한 설명으로 옳지 않은 것을 고르는 문제`);
    const blanks = cs.map((c) => {
      const d = c[1] || c[0];
      if (d.indexOf(c[0]) >= 0) return { q: d.split(c[0]).join("(　　)"), a: c[0] };
      return { q: `다음 설명에 해당하는 개념은? — ${short(d)}`, a: c[0] };
    });
    return {
      title: u.t, sub: `${u.gn} ${u.sname} · ${u.sem}학기 ${u.no}단원`,
      keywords: cs.map((c) => c[0]),
      cards, table, flow, exam, blanks,
      lead: u.k, tip: u.tip || "뜻 → 예 → 문제 순서로 10분이면 충분합니다.",
      memo: cs.map((c) => c[0]).join(" → ")
    };
  }

  /* ==========================================================
     문제 생성 — 수학
     ========================================================== */
  function seedOf(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rngFor(str) {
    let a = seedOf(str);
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function genMath(u, level, n) {
    const fn = window.OLV11M && window.OLV11M[u.m];
    if (!fn) return [];
    const want = n || 20;
    const seen = {}, out = [];
    for (let pass = 0; pass < 6 && out.length < want; pass++) {
      let items = [];
      try { items = fn(u, level, rngFor(u.id + "-" + level + "-" + pass)) || []; } catch (e) { items = []; }
      items.forEach((it) => {
        if (!it || !it.ch || it.ch.length < 3 || it.a < 0) return;
        if (seen[it.q]) return;
        seen[it.q] = 1;
        out.push(it);
      });
    }
    return out.slice(0, want);
  }

  /* ==========================================================
     문제 생성 — 개념 기반(비수학)
     ========================================================== */
  function conceptItems(u, level) {
    const cs = (u.c || []).filter((c) => c[0]);
    if (!cs.length) return [];
    const pool = siblings(u);
    const pn = pool.map((x) => x.n);
    const pd = pool.map((x) => short(x.d)).filter(Boolean);
    const pe = pool.filter((x) => x.ex).map((x) => short(x.ex));
    const out = [];
    const seenQ = {};
    const pick3 = (arr, seed) => {
      const o = [];
      const n = arr.length;
      if (!n) return ["관계없는 설명 1", "관계없는 설명 2", "관계없는 설명 3"];
      let idx = Math.abs(seed) % n;
      for (let k = 0; k < n && o.length < 3; k++) {
        const v = arr[(idx + k) % n];
        if (v && !o.includes(v)) o.push(v);
      }
      let f = 0;
      while (o.length < 3) o.push("관계없는 설명 " + (++f));
      return o;
    };
    const mkQ = (q, correct, wrongs, ex) => {
      if (seenQ[q]) return null;
      seenQ[q] = 1;
      const ch = [];
      const seen = {};
      const push = (x) => { const t = String(x); if (t && !seen[t]) { seen[t] = 1; ch.push(t); } };
      push(correct);
      (wrongs || []).forEach(push);
      let k = 1;
      while (ch.length < 4) push(correct + " (" + k++ + ")");
      const arr = ch.slice(0, 4);
      const seed = seedOf(u.id + q);
      for (let i = arr.length - 1; i > 0; i--) {
        const j = seed % (i + 1);
        const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      return { q, ch: arr, a: arr.indexOf(String(correct)), ex };
    };
    const add = (q, correct, wrongs, ex) => { const it = mkQ(q, correct, wrongs, ex); if (it) out.push(it); };

    cs.forEach((c, i) => {
      const n = c[0], d = c[1] || "", ex = c[2] || "";
      const nj = josa(n);
      const wN = pick3(pn.filter((x) => x !== n), i * 3 + 1);
      const wD = pick3(pd.filter((x) => x !== short(d)), i * 5 + 2);
      const wE = pick3(pe.filter((x) => x !== short(ex)), i * 7 + 3);
      if (level === 1) {
        if (d) add(`${d}`, n, wN, `이 설명은 ‘${n}’에 대한 것입니다.`);
        if (d) add(`‘${n}’${nj.e} 무엇인지 바르게 설명한 것은?`, short(d), wD, d);
        if (ex) add(`‘${n}’${nj.wa} 관련 있는 예로 가장 알맞은 것은?`, short(ex), wE, `‘${n}’의 예: ${short(ex)}`);
        add(`‘${u.t}’ 단원에서 배우는 개념${josa(u.t).eul} 모두 고른 것은?`, n, wN, `‘${n}’${josa(n).e} ‘${u.t}’ 단원의 개념입니다.`);
        if (d) add(`다음 중 ‘${n}’${nj.i} 아닌 것은?`, wN[0], [short(d), n, `‘${n}’의 예: ${short(ex || n)}`], `‘${wN[0]}’${josa(wN[0]).e} 다른 단원의 개념입니다.`);
        if (ex) add(`‘${n}’${nj.eul} 바르게 사용한 사례는?`, short(ex), wE, `‘${n}’의 사례: ${short(ex)}`);
        if (d) add(`‘${n}’에 대한 설명으로 틀린 것은?`, wD[0], [short(d), d.slice(0, 34) + "…", short(d) + " (핵심)"], `틀린 설명은 다른 개념의 설명입니다. ‘${n}’${josa(n).e} “${short(d)}”입니다.`);
      } else if (level === 2) {
        if (ex) add(`다음 상황에 해당하는 개념은? — ${ex}`, n, wN, `이 상황은 ‘${n}’의 예입니다.`);
        if (d) add(`‘${n}’${nj.eul} 가장 잘 설명한 사람은?`, `‘${short(n)}’ — ${short(d)}`, [`‘${short(n)}’ — ${short(wD[0])}`, `‘${short(n)}’ — ${short(wE[0] || wD[1])}`, `‘${short(n)}’ — 다른 단원의 개념이다`], d);
        if (ex) add(`‘${n}’의 예가 아닌 것은?`, wE[0], [short(ex), wE[1], wE[2]], `‘${n}’의 예는 ${short(ex)}입니다.`);
        if (d) add(`‘${n}’${nj.e} 필요한 까닭으로 가장 알맞은 것은?`, short(d), wD, d);
        if (ex && d) add(`‘${n}’의 뜻과 보기를 바르게 짝지은 것은?`, `${short(d)} / ${short(ex)}`, [`${short(wD[0])} / ${short(wE[0] || ex)}`, `${short(d)} / ${short(wE[1] || ex)}`, `${short(wD[1] || d)} / ${short(ex)}`], `‘${n}’: ${short(d)} · 예: ${short(ex)}`);
        if (d) add(`수업 시간에 ‘${n}’${nj.eul} 배운 뒤, 바르게 정리한 것은?`, short(d), wD, d);
      } else {
        if (ex && d) add(`‘${n}’${nj.eul} 적용한 사례로 가장 알맞은 것은?`, short(ex), wE, `‘${n}’의 적용: ${short(ex)}`);
        if (d) add(`‘${n}’에 대한 설명으로 옳지 않은 것은?`, wD[0], [short(d), wD[1], wD[2]], `옳은 설명은 “${short(d)}”입니다.`);
        const c2 = cs[(i + 1) % cs.length];
        if (c2 && c2[0] !== n) add(`‘${n}’${nj.wa} ‘${c2[0]}’${josa(c2[0]).eul} 함께 설명한 것으로 옳은 것은?`, `${n}: ${short(d || n)} / ${c2[0]}: ${short(c2[1] || c2[0])}`, [`${n}${josa(n).wa} ${c2[0]}${josa(c2[0]).e} 같은 개념이다`, `${n}${josa(n).e} 이 단원에 없다`, `${c2[0]}${josa(c2[0]).e} ${n}의 예이다`], `두 개념은 이 단원에서 함께 배우지만 서로 다른 개념입니다.`);
        if (ex) add(`다음 중 ‘${u.t}’ 단원의 내용으로 볼 수 없는 것은?`, wE[0] || wN[0], [short(ex), n, `‘${n}’의 예: ${short(ex)}`], `‘${wE[0] || wN[0]}’은 다른 단원의 내용입니다.`);
        if (d) add(`‘${n}’${josa(n).eul} 모르는 친구에게 설명할 때 가장 알맞은 말은?`, short(d), wD, d);
        if (ex) add(`‘${n}’의 예${josa(short(ex)).wa} 가장 거리가 먼 것은?`, wE[0], [short(ex), wE[1], wE[2]], `‘${n}’의 예는 ${short(ex)}입니다.`);
      }
    });
    // 개념이 적은 단원은 단원 전체 확인 문항으로 채운다
    const unitNames = cs.map((c) => c[0]);
    if (out.length < 20) {
      for (let i = 0; out.length < 20 && i < 8; i++) {
        const c = cs[i % cs.length];
        const wrong = pick3(pn, i + 11);
        add(`다음 중 ‘${u.t}’ 단원의 핵심 개념${josa(u.t).i} 아닌 것은? (${i + 1})`, wrong[0], unitNames.concat([wrong[1]]), `‘${wrong[0]}’은 다른 단원의 개념입니다.`);
      }
    }
    return out.slice(0, 20);
  }

  function problems(u, level) {
    const L = level || 1;
    let items = [];
    if (u.m && window.OLV11M && window.OLV11M[u.m]) {
      items = genMath(u, L, 20);
    }
    if (items.length < 20) {
      const extra = conceptItems(u, L);
      const seen = {};
      items = items.filter((it) => { if (!it || seen[it.q]) return false; seen[it.q] = 1; return true; });
      extra.forEach((it) => { if (!seen[it.q]) { seen[it.q] = 1; items.push(it); } });
    }
    return items.slice(0, 20);
  }

  /* ==========================================================
     요약 · 검색 (봇교사 연동)
     ========================================================== */
  function summary(u) {
    const cs = u.c || [];
    const lines = [];
    lines.push(`<b>${u.gn} ${u.sname} ${u.sem}학기 ${u.no}단원 · ${u.t}</b>`);
    lines.push(u.k);
    cs.forEach((c, i) => lines.push(`${i + 1}. <b>${c[0]}</b> — ${short(c[1] || c[0])}`));
    lines.push(`<a href="${unitLink(u)}">교재 · 개념정리 · 문제 풀러 가기</a>`);
    return lines.join("<br>");
  }

  const INDEX = [];
  C.grades.forEach((g) => g.subs.forEach((s) => s.sems.forEach((sem) => sem.forEach((u) => {
    u.c.forEach((c) => INDEX.push({ u, n: c[0], d: c[1] || "", ex: c[2] || "" }));
    INDEX.push({ u, n: u.t, d: u.k, ex: "", unitTitle: true });
  }))));

  function searchConcept(q) {
    const t = String(q || "").replace(/\s+/g, "").toLowerCase();
    if (!t) return [];
    const scored = [];
    INDEX.forEach((x) => {
      const n = x.n.replace(/\s+/g, "").toLowerCase();
      const d = (x.d || "").replace(/\s+/g, "").toLowerCase();
      let s = 0;
      if (n === t) s = 100;
      else if (n.indexOf(t) >= 0) s = 80 - Math.min(30, n.length - t.length);
      else if (t.indexOf(n) >= 0 && n.length >= 3) s = 60;
      else if (d.indexOf(t) >= 0) s = 40;
      if (s) scored.push({ x, s });
    });
    scored.sort((a, b) => b.s - a.s);
    const seen = {}, out = [];
    scored.forEach((o) => { if (!seen[o.x.u.id]) { seen[o.x.u.id] = 1; out.push(o.x); } });
    return out.slice(0, 6);
  }

  /* 학년·과목 단원 목록 */
  function listUnits(gid, subjectName, sem) {
    const g = GMAP[gid]; if (!g) return [];
    const out = [];
    g.subs.forEach((s, si) => {
      if (subjectName && s.n.indexOf(subjectName) < 0) return;
      s.sems.forEach((semArr, k) => {
        if (sem && sem !== k + 1) return;
        semArr.forEach((u) => out.push(u));
      });
    });
    return out;
  }

  window.OLV11C = {
    grades, grade, courseGrades, subjects, units, unit, findUnit, unitLink,
    textbook, note, problems, summary, searchConcept, listUnits, siblings,
    esc, short, indexCount: INDEX.length
  };
})();
