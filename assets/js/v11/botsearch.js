/* ==========================================================
   삼둥올백 — 봇교사 단원 검색 (2026-12-26 대표님 지시)
   · 위키백과·일반 답변보다 먼저 앱 안의 실제 전과목 자료를 점수로 찾습니다.
     1) OLBAEK_V12_INDEX 단원 제목·핵심어(keys)
     2) OLBAEK_V12 단원 데이터(facts: 개념·뜻·예·흔한 오해) — 열려 있는 학년 자료
     3) OLBAEK_NOTES 요점정리(제목·리드·섹션·핵심 포인트·자료 표·핵심 정리·개념 체크)
     4) OLC(v11 교육과정) 단원 이름·개념
   · 한국어 숫자 동의어 정규화: 사대→4대, 삼국→3국, 일차→1차, 이차→2차 …
     공백 제거 부분 매칭 · 질문 꼬리(뭐야/알려줘/이란 …) 제거
   · 결과는 해당 과목·학년·단원으로 바로 가는 카드(#/v12/…)로 보여 줍니다.
   ========================================================== */
(function () {
  "use strict";

  var NUM = { "일": "1", "이": "2", "삼": "3", "사": "4", "오": "5", "육": "6", "칠": "7", "팔": "8", "구": "9" };
  var GRADE_N = {
    k: "유치", e1: "초1", e2: "초2", e3: "초3", e4: "초4",
    elem: "초등 기초", e5: "초5", e6: "초6", m1: "중1", m2: "중2", m3: "중3",
    h1: "고1", h2: "고2", h3: "고3(수능)", csat: "수능"
  };
  var GRADE_RANK = { k: 0, e1: 1, e2: 1.2, e3: 1.4, e4: 1.6, elem: 1.8, e5: 2, e6: 3, m1: 4, m2: 5, m3: 6, h1: 7, h2: 8, h3: 9, csat: 10 };
  var SUB_N = { kor: "국어", math: "수학", eng: "영어", soc: "사회", sci: "과학", his: "한국사", wh: "세계사" };
  var MODS = [
    /^(이란|란|은|는|이|가|을|를|의|에|에대해|에대해서|대해|대해서)?$/,
  ];
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* 한국어 표기 정규화 — 숫자 한자어를 아라비아 숫자로 바꾸고 공백·기호를 지웁니다 */
  function normalize(s) {
    var t = String(s == null ? "" : s).toLowerCase();
    t = t.replace(/[‘’'"“”`~!?.,:;()\[\]{}<>\/_\-]/g, " ");
    t = t.replace(/\{\{|\}\}/g, "");
    t = t.replace(/\s+/g, "");
    t = t.replace(/(일|이|삼|사|오|육|칠|팔|구)\s*(대|국|차|각형|학년|학기|단원|세기|계|가지|단계|학년)/g, function (m, a, b) {
      return NUM[a] + b;
    });
    t = t.replace(/일제(?!강점기)/g, "일제강점기");
    return t;
  }
  /* 질문 꼬리 제거: "사대문명이뭐야" → "사대문명" */
  var TAIL = /(이란|란|은|는|이|가|을|를|의|에|에대해|대해서|대해|뭐야|뭐지|뭐에요|무엇|무엇인가요|무엇이야|알려줘|알려주세요|설명해줘|설명해|정리해줘|정리해|찾아줘|찾아|보여줘|열어줘|요약|정리|인가요|일까요|입니까|해줘|좀)$/;
  function core(q) {
    var t = normalize(q);
    for (var i = 0; i < 4 && t.length > 1; i++) {
      var n = t.replace(TAIL, "");
      if (n === t || !n) break;
      t = n;
    }
    return t;
  }

  function clean(s) {
    return String(s == null ? "" : s).replace(/\{\{|\}\}/g, "").replace(/\s+/g, " ").trim();
  }
  function matchScore(field, qn) {
    if (!field) return 0;
    var f = normalize(field);
    if (!f) return 0;
    if (f === qn) return 100;
    if (qn.length >= 2 && f.indexOf(qn) >= 0) return 72;
    if (f.length >= 2 && qn.indexOf(f) >= 0) return 58;
    return 0;
  }

  /* ---------------- 자료 모으기 ---------------- */
  var POOL = null, POOL_KEY = "";
  function subIdOfName(name) {
    var s = String(name || "");
    if (/세계사|동아시아/.test(s)) return "wh";
    if (/한국사|국사|역사/.test(s)) return "his";
    if (/사회|지리|윤리|경제/.test(s)) return "soc";
    if (/과학|물리|화학|생명|지구|통합과학/.test(s)) return "sci";
    if (/국어|문학|독서|화법/.test(s)) return "kor";
    if (/수학|미적분|기하|확률/.test(s)) return "math";
    if (/영어/.test(s)) return "eng";
    return "";
  }
  function pool() {
    var IDX = window.OLBAEK_V12_INDEX || { units: [] };
    var NOTES = (window.OLBAEK_NOTES && window.OLBAEK_NOTES.notes) || [];
    var V12 = window.OLBAEK_V12 || {};
    var OLC = window.OLC || { grades: [] };
    var key = (IDX.units || []).length + ":" + NOTES.length + ":" + Object.keys(V12).join(",");
    if (POOL && POOL_KEY === key) return POOL;
    var docs = [], byKey = {};
    function keyOf(sub, g, sem, no) { return sub + "|" + g + "|" + sem + "|" + no; }
    function addDoc(d) {
      var k = keyOf(d.sub, d.g, d.sem, d.no);
      if (byKey[k]) return byKey[k];
      byKey[k] = d;
      docs.push(d);
      return d;
    }
    /* 1) v12 단원 목록 */
    (IDX.units || []).forEach(function (u) {
      addDoc({ kind: "v12", id: u.id, sub: u.sub, g: u.g, sem: u.sem, no: u.no, t: u.t || "", keys: u.keys || [], notes: [], facts: [], olc: null });
    });
    /* 2) v11 교육과정(OLC) — 같은 학년·과목·학기·단원이 v12에 있으면 그 단원에 내용을 붙입니다 */
    (OLC.grades || []).forEach(function (g) {
      (g.subs || []).forEach(function (s) {
        var sid = subIdOfName(s.n);
        if (!sid) return;
        (s.sems || []).forEach(function (semArr, si) {
          (semArr || []).forEach(function (u) {
            var sem = si + 1, no = u.no || 1;
            var d = byKey[keyOf(sid, g.id, sem, no)];
            var olc = { k: u.k || "", c: u.c || [], id: u.id, t: u.t || "" };
            if (d) { if (!d.olc) d.olc = olc; }
            else {
              d = addDoc({ kind: "olc", id: u.id, olcId: u.id, sub: sid, g: g.id, sem: sem, no: no, t: u.t || "", keys: [], notes: [], facts: [], olc: null });
              d.olc = olc;
            }
          });
        });
      });
    });
    /* 3) 요점정리 노트 */
    NOTES.forEach(function (n) {
      if (!n || n.sem == null || n.no == null || !n.sub) return;
      var d = byKey[keyOf(n.sub, n.g, n.sem, n.no)];
      if (!d) {
        d = addDoc({ kind: "v12", id: n.sub + "-" + n.g + "-" + n.sem + "-" + n.no, sub: n.sub, g: n.g, sem: n.sem, no: n.no, t: n.unit || n.title || "", keys: [], notes: [], facts: [], olc: null });
      }
      d.notes.push(n);
    });
    /* 4) 이미 열려 있는 v12 단원 자료(facts) */
    Object.keys(V12).forEach(function (k) {
      var pack = V12[k];
      if (!pack || !pack.units) return;
      Object.keys(pack.units).forEach(function (uid) {
        var u = pack.units[uid];
        var d = byKey[keyOf(u.sub || pack.sub, u.g || pack.g, u.sem, u.no)];
        if (d && d.kind === "v12" && u.facts) d.facts = u.facts;
      });
    });
    POOL = { docs: docs, byKey: byKey, keyOf: keyOf };
    POOL_KEY = key;
    return POOL;
  }

  /* ---------------- 점수 검색 ---------------- */
  function scoreDoc(d, qn) {
    var sc = 0, fields = 0, snip = "";
    var bestM = 0, bestLen = 0;
    function take(m, text) {
      var c = clean(text);
      if (!c) return;
      if (m > bestM || (m === bestM && c.length > bestLen)) { bestM = m; bestLen = c.length; snip = c; }
    }
    function upM(m, w, text) {
      if (!m) return;
      var v = m * w;
      if (v > sc) sc = v;
      fields++;
      take(m, text);
    }
    function up(w, field, text) {
      upM(matchScore(field, qn), w, text);
    }
    /* 단원 제목 */
    var tm = matchScore(d.t, qn);
    if (tm) { sc = Math.max(sc, tm * 1.25); take(tm, d.t); fields++; }
    /* 핵심어 */
    (d.keys || []).forEach(function (k) { up(0.9, k, k); });
    /* 요점정리 */
    (d.notes || []).forEach(function (n) {
      up(0.55, n.lead, n.lead);
      (n.secs || []).forEach(function (s) {
        up(0.72, s.t, s.t);
        up(0.55, s.hl, s.hl);
        (s.pts || []).forEach(function (p) { up(0.5, p, p); });
      });
      up(0.45, n.title, n.title);
      up(0.45, n.unit, n.unit);
      (n.data || []).forEach(function (dt) {
        up(0.45, dt.t, dt.t);
        if (dt.note) up(0.4, dt.note, dt.note);
        (dt.rows || []).forEach(function (r) {
          var cells = Array.isArray(r) ? r : [r];
          var cellM = 0;
          cells.forEach(function (c) { cellM = Math.max(cellM, matchScore(c, qn)); });
          if (cellM) upM(cellM, 0.45, cells.join(" — "));
        });
        (dt.flow || []).forEach(function (f) { up(0.35, f, f); });
      });
      (n.sum || []).forEach(function (s) { up(0.4, s, s); });
      (n.chk || []).forEach(function (q) { up(0.3, q && q.q, q && q.q); });
    });
    /* 단원 개념(facts) */
    (d.facts || []).forEach(function (f) {
      up(0.95, f.t, f.t + " — " + (f.d || ""));
      up(0.5, f.d, (f.t || "") + " — " + (f.d || ""));
      (f.k || []).forEach(function (x) { up(0.38, x, x); });
      up(0.38, f.ex, f.ex);
      up(0.3, f.w, f.w);
    });
    /* v11 교육과정 내용 */
    if (d.olc) {
      up(0.8, d.olc.t, d.olc.t);
      up(0.5, d.olc.k, d.olc.k);
      (d.olc.c || []).forEach(function (c) {
        up(0.8, c[0], c[0]);
        up(0.42, c[1], c[1]);
        up(0.3, c[2], c[2]);
      });
    }
    if (!sc) return null;
    /* 여러 곳에서 걸리면 조금 더 (과하게 커지지 않게 상한) */
    sc += Math.min(16, Math.max(0, fields - 1) * 5);
    /* 낮은 학년을 살짝 우선 (중1 > 고3 같은 동점 상황) */
    sc += (9 - (GRADE_RANK[d.g] != null ? GRADE_RANK[d.g] : 5)) * 1.2;
    return { d: d, score: sc, snip: snip };
  }

  function search(q) {
    var qn = core(q);
    if (!qn) return [];
    var P = pool(), out = [];
    P.docs.forEach(function (d) {
      var r = scoreDoc(d, qn);
      if (r) out.push(r);
    });
    out.sort(function (a, b) {
      var ra = GRADE_RANK[a.d.g] != null ? GRADE_RANK[a.d.g] : 9;
      var rb = GRADE_RANK[b.d.g] != null ? GRADE_RANK[b.d.g] : 9;
      return b.score - a.score || ra - rb;
    });
    return out;
  }

  /* ---------------- 화면 조각 ---------------- */
  function gLabel(g) { return GRADE_N[g] || g; }
  function sLabel(s) { return SUB_N[s] || s; }
  function hrefOf(d) {
    if (d.kind === "v12" || (!d.olcId && SUB_N[d.sub])) return "#/v12/" + d.sub + "/" + d.g + "/" + d.sem + "/" + d.no;
    return "#/v/unit/" + d.id;
  }
  var CARD = "display:block;text-decoration:none;background:#F2F6FF;border:1px solid #C7D6F5;border-radius:12px;padding:10px 12px;margin:6px 0;color:#17203A;";
  var PILL = "display:inline-block;font-size:10.5px;font-weight:800;color:#1B44B8;background:#E4ECFF;border-radius:6px;padding:2px 6px;";
  function cardHTML(d, snip, big) {
    var href = hrefOf(d);
    var meta = gLabel(d.g) + " · " + sLabel(d.sub) + " · " + d.sem + "학기 " + d.no + "단원";
    return '<a href="' + esc(href) + '" style="' + CARD + '">' +
      '<span style="' + PILL + '">' + esc(meta) + '</span>' +
      '<div style="font-size:' + (big ? 16 : 14) + 'px;font-weight:900;color:#0F172B;margin-top:4px">' + esc(d.t) + '</div>' +
      (snip && normalize(snip) !== normalize(d.t) ? '<div style="font-size:12px;color:#3C4A68;margin-top:3px;line-height:1.45">' + esc(snip) + '</div>' : "") +
      '<div style="font-size:12px;font-weight:800;color:#1B44B8;margin-top:6px">개념·요점정리 보기 ›</div>' +
    '</a>' +
    (d.kind === "v12" ? '<div style="margin:-2px 0 4px 2px;font-size:11.5px"><a href="' + esc(href + "/chk") + '">개념 확인 20문제 풀기</a> · <a href="' + esc(href + "/type") + '">유형 20</a> · <a href="' + esc(href + "/deep") + '">심화 20</a></div>' : "");
  }
  function listLine(d) {
    return '<a href="' + esc(hrefOf(d)) + '" style="font-weight:800">' + esc(gLabel(d.g)) + " " + esc(sLabel(d.sub)) + " " + d.sem + "학기 " + d.no + "단원 · " + esc(d.t) + '</a>';
  }

  /* ---------------- 질문 해석 (학년·과목·단원 번호) ---------------- */
  function gradeOf(q) {
    if (/수능/.test(q)) return "csat";
    var m = q.match(/(초|중|고)\s*([1-6])/);
    if (!m) return null;
    var c = m[1] === "초" ? "e" : m[1] === "중" ? "m" : "h";
    return c + m[2];
  }
  function subjectOf(q) {
    if (/세계사|동아시아사/.test(q)) return "wh";
    if (/한국사|국사/.test(q)) return "his";
    if (/역사/.test(q)) return "his";
    if (/통합과학|과학/.test(q)) return "sci";
    if (/사회/.test(q)) return "soc";
    if (/국어/.test(q)) return "kor";
    if (/수학/.test(q)) return "math";
    if (/영어/.test(q)) return "eng";
    return null;
  }
  function unitsOfIndex(gid, sub, sem, no) {
    var IDX = window.OLBAEK_V12_INDEX || { units: [] };
    return (IDX.units || []).filter(function (u) {
      return u.sub === sub && u.g === gid && (!sem || u.sem === sem) && (!no || u.no === no);
    }).sort(function (a, b) { return a.sem - b.sem || a.no - b.no; });
  }

  function answer(q) {
    var raw = String(q || "").trim();
    if (!raw) return "";
    var gid = gradeOf(raw);
    var sub = subjectOf(raw);
    var semM = raw.match(/([12])\s*학기/);
    var sem = semM ? Number(semM[1]) : 0;
    var noM = raw.match(/(\d+)\s*단원/);
    var no = noM ? Number(noM[1]) : 0;

    /* 1) "중2 세계사 1단원" — 단원 번호로 바로 */
    if (gid && sub && no) {
      var list = unitsOfIndex(gid, sub, sem, no);
      if (list.length) {
        return '<div style="font-size:11.5px;font-weight:800;color:#5B6884;margin-bottom:2px">🔎 전과목 단원에서 찾았어요</div>' +
          list.map(function (u) { return cardHTML({ kind: "v12", sub: u.sub, g: u.g, sem: u.sem, no: u.no, t: u.t }, (u.keys || []).slice(0, 3).join(" · "), list.length === 1); }).join("");
      }
      return "";
    }
    /* 2) "중2 세계사" — 그 학년·과목 단원 목록 */
    if (gid && sub) {
      var lst = unitsOfIndex(gid, sub, sem, 0);
      if (lst.length) {
        return '<b>' + esc(gLabel(gid)) + " " + esc(sLabel(sub)) + (sem ? " " + sem + "학기" : " 전체") + '</b> 단원 ' + lst.length + '개입니다.<br>' +
          lst.map(function (u) { return "· " + listLine(u); }).join("<br>") +
          '<br><br><span style="font-size:11.5px;color:#5B6884">단원을 누르면 개념·요점정리와 문제(20×3)가 열립니다.</span>';
      }
      return "";
    }
    /* 3) 개념·핵심어 검색 (예: 사대문명 · 메소포타미아 · 광합성 · 이차방정식) */
    if (gid && !sub && no) return "";   /* 학년+단원 번호만 — 기존 안내로 */
    var hits = search(raw);
    if (!hits.length) return "";
    /* 너무 약한 우연 일치는 넘기지 않습니다 */
    if (hits[0].score < 32) return "";
    var top = hits[0];
    var html = '<div style="font-size:11.5px;font-weight:800;color:#5B6884;margin-bottom:2px">🔎 전과목 단원에서 찾았어요</div>';
    html += cardHTML(top.d, top.snip, true);
    if (hits.length > 1) {
      html += '<div style="margin-top:5px;font-size:11.5px;color:#3C4A68;line-height:1.7"><b>비슷한 단원</b><br>' +
        hits.slice(1, 3).map(function (h) { return "· " + listLine(h.d); }).join("<br>") + '</div>';
    }
    return html;
  }

  window.OLBOT = {
    v: "2026-12-26",
    normalize: normalize,
    core: core,
    search: search,
    answer: answer
  };
})();
