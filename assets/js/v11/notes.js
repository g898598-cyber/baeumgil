/* ==========================================================
   삼둥올백 — 요점정리 학습노트(노란 형광펜 · 좌우 2단)
   · 자료: assets/js/v11/notes-data.js (window.OLBAEK_NOTES)
   · 단원 하나 = 1장(핵심 개념·비교 표·핵심 정리). 개념이 많아 넘칠 때만 2장. 단원끼리 섞지 않습니다.
     (2026-12-16 대표님 지시 #60917·#60946·#60958·#60970·#61093·#61166·#61249)
   · 대표님 승인 모델(#65588·#61249): 따뜻한 손글씨 학습노트 느낌
     — 연한 파스텔 제목 띠, 노란 형광펜 핵심, 자료로 이해하기, 핵심 정리(✓)
     (번호 배지·개념 체크 없음)
   · A4 한 장 = .v12-sheet (인쇄·화면 동일). 글자 크기는 v12lab의 fitSheet가 맞춥니다.
   · 초1~4는 그림 개념장(concept-bundles.js)을 그대로 씁니다.
   ========================================================== */
(function () {
  "use strict";
  var OL = window.OL;
  if (!OL) return;
  var D = window.OLBAEK_NOTES || { notes: [] };

  var NAMES = { kor: "국어", math: "수학", eng: "영어", soc: "사회", sci: "과학", his: "역사", csat: "수능" };
  var ALIAS = {
    "국어": "kor", "국어(문학)": "kor", "국어(독서)": "kor", "화법과 작문": "kor", "언어와 매체": "kor", "독서": "kor", "문학": "kor",
    "수학": "math", "수학I": "math", "수학II": "math", "미적분": "math", "기하": "math", "확률과 통계": "math",
    "영어": "eng", "영어I": "eng", "영어II": "eng", "영어(기초)": "eng", "영어(파닉스)": "eng", "영어(심화)": "eng",
    "사회": "soc", "통합사회": "soc", "통합사회·한국사": "soc", "사회(생활과 윤리·한국지리)": "soc",
    "사회(한국지리·세계사)": "soc", "한국지리": "soc", "생활과 윤리": "soc", "정치와 법": "soc", "경제": "soc", "사회·문화": "soc",
    "과학": "sci", "통합과학": "sci", "과학(물리·화학)": "sci", "과학(생명과학I)": "sci", "물리학I": "sci", "화학I": "sci",
    "생명과학I": "sci", "지구과학I": "sci",
    "역사": "his", "한국사": "his", "역사·도덕": "his", "사회·역사": "his", "세계사": "his", "동아시아사": "his",
    "수능": "csat", "수능·모평": "csat", "모의고사": "csat"
  };
  var GRADE_NAMES = { k: "유치", e1: "초1", e2: "초2", e3: "초3", e4: "초4", e5: "초5", e6: "초6",
    m1: "중1", m2: "중2", m3: "중3", h1: "고1", h2: "고2", h3: "고3", elem: "초등 기초" };
  function gradeName(g) {
    var C = window.OLC;
    if (C && C.grades) {
      for (var i = 0; i < C.grades.length; i++) if (C.grades[i].id === g) return C.grades[i].n;
    }
    return GRADE_NAMES[g] || g;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  /* {{ }} 로 감싼 곳은 노란 형광펜.
     중첩된 {{{{...}}}} 나 짝이 안 맞는 {{, }} 가 들어와도 깨진 괄호가 화면에 남지 않게
     겹친 곳은 한 덩어리로 합치고, 짝 없는 괄호는 지웁니다. (2026-12-16 #61093) */
  function hlt(s) {
    var t = String(s == null ? "" : s);
    if (t.indexOf("{{") < 0 && t.indexOf("}}") < 0) return esc(t);
    var out = "", mark = "", depth = 0, i = 0, n = t.length;
    while (i < n) {
      var two = t.substr(i, 2);
      if (two === "{{") { depth++; i += 2; continue; }
      if (two === "}}") { if (depth > 0) depth--; i += 2; continue; }
      if (depth > 0) {
        mark += t.charAt(i);
      } else {
        if (mark) { out += "<mark>" + esc(mark) + "</mark>"; mark = ""; }
        out += esc(t.charAt(i));
      }
      i++;
    }
    if (mark) out += "<mark>" + esc(mark) + "</mark>";
    return out;
  }
  function key(sname) {
    var s = String(sname == null ? "" : sname).trim();
    if (ALIAS[s]) return ALIAS[s];
    var t = s.replace(/\(.*?\)/g, "").trim();
    if (ALIAS[t]) return ALIAS[t];
    if (/역사|한국사|세계사/.test(s)) return "his";
    if (/국어|문학|독서|화법/.test(s)) return "kor";
    if (/수학|미적분|기하|확률/.test(s)) return "math";
    if (/영어/.test(s)) return "eng";
    if (/과학|물리|화학|생명|지구/.test(s)) return "sci";
    if (/사회|지리|윤리|경제|정치/.test(s)) return "soc";
    return "";
  }

  /* ---------------- 노트 정리(파생값 채우기) ---------------- */
  var NOTES = (D.notes || []).map(function (n) {
    var m = {}, k;
    for (k in n) if (Object.prototype.hasOwnProperty.call(n, k)) m[k] = n[k];
    if (!m.unit) m.unit = (m.units && m.units[0]) || m.title || "";
    if (!m.units) m.units = m.unit ? [m.unit] : [];
    if (m.sem == null) m.sem = null;
    if (m.no == null) m.no = null;
    m.range = m.range || (m.sem != null ? (m.sem + "학기 " + m.no + "단원") : (m.title || ""));
    m.kicker = m.kicker || (gradeName(m.g) + " · " + (NAMES[m.sub] || m.sub));
    m.part = m.part || 1;
    m.np = m.np || 1;
    m.pt = m.pt || (m.np > 1 ? (m.part === 1 ? "핵심 개념" : "자료와 정리") : (m.range || "핵심 개념"));
    m.ep = m.ep != null ? m.ep : (m.sem != null ? m.sem * 100 + m.no : 900);
    return m;
  }).sort(function (a, b) { return (a.ep - b.ep) || (a.part - b.part); });

  function byGradeKey(g, k) {
    return NOTES.filter(function (n) { return n.g === g && n.sub === k; });
  }
  /* 학년 + 과목 이름(별칭 포함) → 그 과목의 단원 노트 전부 */
  function list(g, sname) {
    var k = key(sname);
    if (!k) return [];
    if (k === "his") {
      var out = [];
      NOTES.forEach(function (n) {
        if (n.g !== g) return;
        if (n.sub === "his" || (Array.isArray(n.tags) && n.tags.indexOf("his") >= 0)) out.push(n);
      });
      return out;
    }
    return byGradeKey(g, k);
  }
  function has(g, sname) { return list(g, sname).length > 0; }
  function byId(id) {
    for (var i = 0; i < NOTES.length; i++) if (NOTES[i].id === id) return NOTES[i];
    return null;
  }
  /* 단원 목록 — 학기·단원 번호 순서. 같은 단원의 여러 장은 parts 로 묶습니다. */
  function unitList(g, sname) {
    var arr = list(g, sname), out = [], map = {};
    arr.forEach(function (n) {
      var uid = n.sem == null ? ("legacy:" + n.id) : (n.sem + "-" + n.no);
      if (!map[uid]) {
        map[uid] = { sem: n.sem, no: n.no, unit: n.unit, id: n.id, n: 0, parts: [] };
        out.push(map[uid]);
      }
      map[uid].n++;
      map[uid].parts.push(n);
    });
    return out;
  }
  function unitCount(g, sname) { return unitList(g, sname).length; }
  /* 선택(sel = {id, sem, no, unit}) → 그 단원의 장들 */
  function resolve(g, sname, sel) {
    sel = sel || {};
    var arr = list(g, sname);
    if (!arr.length) return [];
    if (sel.id) {
      var one = byId(sel.id);
      if (one && one.g === g) {
        if (one.sem == null) return [one];
        var same = arr.filter(function (x) { return x.sem === one.sem && x.no === one.no; });
        return same.length ? same : [one];
      }
    }
    var m = [];
    if (sel.sem != null && sel.no != null) {
      m = arr.filter(function (x) { return x.sem === sel.sem && x.no === sel.no; });
      if (m.length) return m;
    }
    if (sel.unit) {
      m = arr.filter(function (x) { return x.unit === sel.unit; });
      if (m.length) return m;
    }
    var legacy = arr.filter(function (x) { return x.sem == null; });
    if (legacy.length) return legacy;
    var u0 = arr[0].unit;
    return arr.filter(function (x) { return x.unit === u0; });
  }
  function pagesOf(g, sname, sel) { return resolve(g, sname, sel).length; }
  /* 옛 이름 호환 */
  function forUnit(g, sname, unitTitle) {
    var r = resolve(g, sname, { unit: unitTitle });
    return r.length ? r[0] : null;
  }

  /* ---------------- 그리기 ---------------- */
  /* 2026-12-21 #76585 — 단원별 보강 자료(notes-rich.js): 원리 더 보기 · 실전 대표 예제 · 함정 체크 · 암기 박스 */
  function rich(n) { var R = window.OLBAEK_NOTERICH || {}; return (n && R[n.id]) || null; }
  function moreHTML(list) {
    if (!list || !list.length) return "";
    return "<ul class='nt-more'>" + list.map(function (x) { return "<li>" + hlt(x) + "</li>"; }).join("") + "</ul>";
  }
  /* 2026-12-21 #76344·#76356 — 개념 박스 아래 남는 여백에 SVG 도식(notes-figs.js)을 붙입니다. */
  function secHTML(s, i, fig, more) {
    return "<div class='nt-sec'>" +
      "<div class='nt-sec-h'><b>" + esc(s.t) + "</b></div>" +
      (s.hl ? "<p class='nt-hl'>" + hlt(s.hl) + "</p>" : "") +
      ((s.pts || []).length ? "<ul class='nt-pts'>" + s.pts.map(function (p) { return "<li>" + hlt(p) + "</li>"; }).join("") + "</ul>" : "") +
      moreHTML(more) +
      (s.tip ? "<div class='nt-tip'><b>주의</b><span>" + hlt(s.tip) + "</span></div>" : "") +
      (fig ? "<div class='nt-fig'>" + fig + "</div>" : "") +
      "</div>";
  }
  function exHTML(list2, title) {
    if (!list2 || !list2.length) return "";
    return "<div class='nt-ex'><div class='nt-ex-h'>" + esc(title || "실전 대표 예제 & 한눈에 풀이") + "</div>" +
      list2.map(function (e, i) {
        return "<div class='nt-exi'>" +
          "<div class='nt-exq'><i>예제 " + (i + 1) + "</i><span>" + hlt(e.q) + "</span></div>" +
          (e.sol ? "<div class='nt-exs'><b>풀이</b><span>" + hlt(e.sol) + "</span></div>" : "") +
          (e.a ? "<div class='nt-exa'><b>답</b><span>" + hlt(e.a) + "</span></div>" : "") +
        "</div>";
      }).join("") + "</div>";
  }
  function trapHTML(list, title) {
    if (!list || !list.length) return "";
    return "<div class='nt-trap'><div class='nt-trap-h'>" + esc(title || "시험에 꼭 나오는 함정 체크리스트") + "</div><ul>" +
      list.map(function (s) { return "<li>" + hlt(s) + "</li>"; }).join("") + "</ul></div>";
  }
  function boxHTML(list, title) {
    if (!list || !list.length) return "";
    return "<div class='nt-box'><div class='nt-box-h'>" + esc(title || "공식·단위·어휘 암기 박스") + "</div><div class='nt-box-g'>" +
      list.map(function (r) { return "<div class='nt-bx'><b>" + hlt(r[0]) + "</b><span>" + hlt(r[1]) + "</span></div>"; }).join("") + "</div></div>";
  }
  function tableHTML(tb) {
    var cols = tb.cols || [];
    var head = cols.length ? "<thead><tr>" + cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead>" : "";
    var body = "<tbody>" + (tb.rows || []).map(function (r) {
      return "<tr>" + (Array.isArray(r) ? r : [r]).map(function (c, i) {
        return i === 0 ? "<th scope='row'>" + hlt(c) + "</th>" : "<td>" + hlt(c) + "</td>";
      }).join("") + "</tr>";
    }).join("") + "</tbody>";
    return "<table class='nt-tb" + (cols.length ? "" : " nt-tb-k") + "'>" + head + body + "</table>";
  }
  /* 공식 도식 — notes-diagrams.js의 단원 id별 도식을 자료 첫머리에 넣습니다.
     · 2026-12-19 #71648 1차: 인라인 SVG 한 장
     · 2026-12-19 #71915: 가로 2단(왼쪽 도식·공식 + 오른쪽 핵심 정리) 카드 */
  function diagramHTML(n) {
    var G = window.OLBAEK_DIAGRAMS;
    if (!G || !n || !n.id) return "";
    var d = G[n.id];
    if (!d) return "";
    if (d.fig != null || d.side != null) {
      return "<div class='nt-dia" + (d.k === "x" ? " nt-dia-x" : "") + "' role='img' aria-label='" + esc(d.t || "공식 도식") + "'>" +
        "<div class='nt-dia-h'>" + esc(d.t || "공식 도식") + "</div>" +
        "<div class='nt-dia-fig'>" + (d.fig || "") + "</div>" +
        "<div class='nt-dia-side'>" + (d.side || "") + "</div>" +
      "</div>";
    }
    var svg = d.svg || d;
    return "<div class='nt-dia' role='img' aria-label='" + esc(d.t || "공식 도식") + "'>" + svg + "</div>";
  }
  function dataHTML(items, n) {
    var dia = diagramHTML(n);
    if ((!items || !items.length) && !dia) return "";
    return "<div class='nt-data'>" +
      "<div class='nt-data-h'>자료로 이해하기</div>" +
      dia +
      (items || []).map(function (d, i) {
        return "<div class='nt-ditem'>" +
          "<div class='nt-dt'>" + esc(d.t) + "</div>" +
          (d.rows && d.rows.length ? tableHTML(d) : "") +
          (d.flow ? "<div class='nt-flow'>" + d.flow.map(function (f) { return "<span>" + hlt(f) + "</span>"; }).join("<em>→</em>") + "</div>" : "") +
          (d.note ? "<p class='nt-dnote'>" + hlt(d.note) + "</p>" : "") +
          "</div>";
      }).join("") +
      "</div>";
  }
  function sumHTML(list2) {
    if (!list2 || !list2.length) return "";
    return "<div class='nt-sum'><div class='nt-sum-h'>핵심 정리</div><ul>" +
      list2.map(function (s) { return "<li>" + hlt(s) + "</li>"; }).join("") + "</ul></div>";
  }
  var CIR = ["①", "②", "③", "④", "⑤"];
  function chkHTML(items) {
    if (!items || !items.length) return "";
    return "<div class='nt-chk'><div class='nt-chk-h'>개념 체크</div><ol>" +
      items.map(function (q, i) {
        return "<li><p class='nt-q'>" + hlt(q.q) + "</p>" +
          (!q.c || !q.c.length ? "<div class='nt-line'></div>" :
            "<div class='nt-ch'>" + q.c.map(function (c, j) {
              return "<span>" + CIR[j] + " " + hlt(c) + "</span>";
            }).join("") + "</div>") +
          "</li>";
      }).join("") + "</ol>" +
      (items.map(function (q) { return q.a; }).filter(function (a) { return a != null; }).length
        ? "<div class='nt-ans'>정답 " + items.map(function (q, i) { return (i + 1) + " " + (q.a == null ? "-" : (q.c && q.c.length ? CIR[q.a] : q.a)); }).join(" · ") + "</div>"
        : "") +
      "</div>";
  }
  function weightOf(n) {
    var w = String(n.lead || "").length + String(n.title || "").length;
    (n.secs || []).forEach(function (s) {
      w += String(s.hl || "").length;
      (s.pts || []).forEach(function (p) { w += String(p).length; });
    });
    var R = rich(n);
    if (R) {
      (R.more || []).forEach(function (m) { (m || []).forEach(function (x) { w += String(x).length * 2; }); });
      (R.ex || []).forEach(function (e) { w += (String(e.q || "").length + String(e.sol || "").length + String(e.a || "").length) * 2; });
      (R.trap || []).forEach(function (t) { w += String(t).length * 2; });
      (R.box || []).forEach(function (b) { w += String(b[0] || "").length + String(b[1] || "").length; });
    }
    (n.sum || []).forEach(function (s) { w += String(s).length; });
    (n.data || []).forEach(function (d) {
      w += String(d.t || "").length + String(d.note || "").length;
      (d.rows || []).forEach(function (r) { (r || []).forEach(function (c) { w += String(c).length; }); });
      (d.flow || []).forEach(function (f) { w += String(f).length; });
    });
    (n.chk || []).forEach(function (q) {
      w += String(q.q || "").length;
      (q.c || []).forEach(function (c) { w += String(c).length; });
    });
    return w;
  }
  function sheetHTML(n, idx, total) {
    var NF = window.OLBAEK_NOTEFIGS || {};
    var R = rich(n);
    var left = (n.secs || []).map(function (s, i) { return secHTML(s, i, (NF[n.id] || [])[i] || "", R && R.more ? R.more[i] : null); }).join("");
    var right = dataHTML(n.data, n) + exHTML(R && R.ex) + trapHTML(R && R.trap) + boxHTML(R && R.box) + sumHTML(n.sum) + chkHTML(n.chk);
    var hasRich = !!(R && ((R.ex && R.ex.length) || (R.trap && R.trap.length) || (R.box && R.box.length) || (R.more && R.more.length)));
    var loose = (!hasRich && weightOf(n) < 1600) ? " nt-loose" : "";
    var one = (n.np || 1) === 1 ? " nt-one" : "";
    var fsm = n.fsmax || 10.2;
    var sub = NAMES[n.sub] || n.sub;
    var FG = window.OLBAEK_NOTEFIGH || {};
    var fh = FG[n.id] || 21;
    return "<div class='v12-sheet nt" + loose + one + "' data-kind='n' data-fs0='" + (n.fs0 || 9) + "' data-maxfs='" + fsm + "' data-figh='" + fh + "' style='--fs:" + (n.fs0 || 9) + "pt;--figh:" + fh + "mm'>" +
      "<header class='nt-head'>" +
        "<div class='nt-pills'>" +
          "<span class='nt-pill pk'>" + esc(n.kicker) + "</span>" +
          (n.range ? "<span class='nt-pill bl'>" + esc(n.range) + "</span>" : "") +
          (total > 1 ? "<span class='nt-pill gr'>" + esc(n.pt) + "</span>" : "") +
        "</div>" +
        "<div class='nt-hrow'>" +
          "<h1>" + esc(n.title) + "</h1>" +
          "<div class='nt-stamp'>개념정리<small>" + esc(sub) + " · " + (total > 1 ? idx + "/" + total + "장" : "1장") + "</small></div>" +
        "</div>" +
        (n.lead ? "<p class='nt-lead'>" + hlt(n.lead) + "</p>" : "") +
      "</header>" +
      "<div class='v12-body'><div class='v12-cols'>" +
        "<div class='v12-col c'>" + left + "</div>" +
        "<div class='v12-col c'>" + right + "</div>" +
      "</div></div>" +
    "</div>";
  }
  /* 그 단원의 장만 그립니다. sel 이 없으면 첫 단원(옛 수능 노트는 그대로 전부) */
  function sheetsHTML(g, sname, sel, unitTitle) {
    if (typeof sel === "string" || sel == null) sel = unitTitle != null ? { unit: unitTitle, id: sel || "" } : { id: sel || "" };
    var pick = resolve(g, sname, sel);
    if (!pick.length) return "";
    return pick.map(function (n) { return sheetHTML(n, n.part || 1, n.np || 1); }).join("");
  }
  /* 단원 안의 1장·2장 칩 */
  function chipsHTML(g, sname, sel) {
    var pick = resolve(g, sname, sel);
    if (pick.length < 2) return "";
    var activeId = (sel && sel.id) || "";
    return "<div class='nt-chips'>" + pick.map(function (n, i) {
      return "<button type='button' data-v12='notepage' data-act='nt-jump' data-i='" + i + "'" + (n.id === activeId || (!activeId && i === 0) ? " class='on'" : "") + ">" +
        (i + 1) + "장 · " + esc(n.pt || (n.range || n.title)) + "</button>";
    }).join("") + "</div>";
  }
  function pageCount(g, sname) {
    var arr = list(g, sname);
    if (!arr.length) return 0;
    return resolve(g, sname, {}).length;
  }
  /* 다른 화면(개념장 보기)에서 쓰는 입구 문구 */
  function labelOf(g, sname) {
    var arr = list(g, sname);
    if (!arr.length) return "";
    return (NAMES[arr[0].sub] || sname) + " 요점정리 " + unitCount(g, sname) + "단원";
  }

  window.OLNOTES = {
    v: D.v || "",
    has: has,
    list: list,
    byId: byId,
    forUnit: forUnit,
    unitList: unitList,
    unitCount: unitCount,
    resolve: resolve,
    pagesOf: pagesOf,
    sheetsHTML: sheetsHTML,
    sheetHTML: sheetHTML,
    chipsHTML: chipsHTML,
    pageCount: pageCount,
    labelOf: labelOf,
    nameOf: function (k) { return NAMES[k] || k; },
    gradeName: gradeName
  };
})();
