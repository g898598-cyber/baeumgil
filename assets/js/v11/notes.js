/* ==========================================================
   삼둥올백 — 요점정리 학습노트(노란 형광펜 · 좌우 2단 · 2~3장)
   · 자료: assets/js/v11/notes-data.js (window.OLBAEK_NOTES)
   · 대표님 승인 모델(#65588, 2026-12-16): 따뜻한 손글씨 학습노트 느낌
     — 연한 파스텔 제목 띠, 노란 형광펜 핵심, 자료로 이해하기,
       핵심 정리(✓), 개념 체크(①②③④)
   · A4 한 장 = .v12-sheet (인쇄·화면 동일). 글자 크기는 v12lab의 fitSheet가 맞춥니다.
   · 중·고등은 불필요한 그림 없이 글과 표로만 채웁니다.
   ========================================================== */
(function () {
  "use strict";
  var OL = window.OL;
  if (!OL) return;
  var D = window.OLBAEK_NOTES || { notes: [] };
  var NOTES = D.notes || [];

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
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  /* {{ }} 로 감싼 곳은 노란 형광펜 */
  function hlt(s) {
    return esc(s).replace(/\{\{([^}]*)\}\}/g, "<mark>$1</mark>");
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
  function byGradeKey(g, k) {
    return NOTES.filter(function (n) { return n.g === g && n.sub === k; })
      .sort(function (a, b) { return (a.ep || 1) - (b.ep || 1); });
  }
  /* 학년 + 과목 이름(별칭 포함) → 노트 목록
     · '역사'처럼 따로 부르는 과목은 tag:'his' 장만, '사회'는 사회 장 전부 */
  function list(g, sname) {
    var k = key(sname);
    if (!k) return [];
    var out = [];
    if (k === "his") {
      NOTES.forEach(function (n) {
        if (n.g === g && (n.sub === "his" || (Array.isArray(n.tags) && n.tags.indexOf("his") >= 0))) out.push(n);
      });
    } else {
      out = byGradeKey(g, k);
      /* 중1·중2는 '사회·역사' 교육과정이라 '사회'로 들어와도 역사 노트를 보여 줍니다 */
      if (!out.length) {
        NOTES.forEach(function (n) {
          if (n.g === g && (n.sub === "his" || (Array.isArray(n.tags) && n.tags.indexOf("his") >= 0))) out.push(n);
        });
      }
    }
    return out.sort(function (a, b) { return (a.ep || 1) - (b.ep || 1); });
  }
  function has(g, sname) { return list(g, sname).length > 0; }
  function byId(id) {
    for (var i = 0; i < NOTES.length; i++) if (NOTES[i].id === id) return NOTES[i];
    return null;
  }
  function forUnit(g, sname, unitTitle) {
    var arr = list(g, sname);
    if (!arr.length) return null;
    if (unitTitle) {
      for (var i = 0; i < arr.length; i++) {
        var us = arr[i].units || [];
        for (var j = 0; j < us.length; j++) if (us[j] === unitTitle) return arr[i];
      }
    }
    return arr[0];
  }

  /* ---------------- 그리기 ---------------- */
  function secHTML(s, i) {
    return "<div class='nt-sec'>" +
      "<div class='nt-sec-h'><i>" + (i + 1) + "</i><b>" + esc(s.t) + "</b></div>" +
      (s.hl ? "<p class='nt-hl'>" + hlt(s.hl) + "</p>" : "") +
      ((s.pts || []).length ? "<ul class='nt-pts'>" + s.pts.map(function (p) { return "<li>" + hlt(p) + "</li>"; }).join("") + "</ul>" : "") +
      (s.tip ? "<div class='nt-tip'><b>주의</b><span>" + hlt(s.tip) + "</span></div>" : "") +
      "</div>";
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
  function dataHTML(items) {
    if (!items || !items.length) return "";
    return "<div class='nt-data'>" +
      "<div class='nt-data-h'>자료로 이해하기</div>" +
      items.map(function (d, i) {
        return "<div class='nt-ditem'>" +
          "<div class='nt-dt'><i>" + (i + 1) + "</i>" + esc(d.t) + "</div>" +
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
    var left = (n.secs || []).map(secHTML).join("");
    var right = dataHTML(n.data) + sumHTML(n.sum) + chkHTML(n.chk);
    var loose = weightOf(n) < 1250 ? " nt-loose" : "";
    return "<div class='v12-sheet nt" + loose + "' data-kind='n' data-fs0='" + (n.fs0 || 9.2) + "' data-maxfs='" + (n.fsmax || 12.4) + "' style='--fs:" + (n.fs0 || 9.2) + "pt'>" +
      "<header class='nt-head'>" +
        "<div class='nt-pills'>" +
          "<span class='nt-pill pk'>" + esc(n.kicker) + "</span>" +
          (n.range ? "<span class='nt-pill bl'>" + esc(n.range) + "</span>" : "") +
        "</div>" +
        "<div class='nt-hrow'>" +
          "<h1>" + esc(n.title) + "</h1>" +
          "<div class='nt-stamp'>개념정리<small>" + esc(NAMES[n.sub] || n.sub) + " · " + idx + "/" + total + "장</small></div>" +
        "</div>" +
        (n.lead ? "<p class='nt-lead'>" + hlt(n.lead) + "</p>" : "") +
      "</header>" +
      "<div class='v12-body'><div class='v12-cols'>" +
        "<div class='v12-col c'>" + left + "</div>" +
        "<div class='v12-col c'>" + right + "</div>" +
      "</div></div>" +
    "</div>";
  }
  /* 노트 여러 장(2~3장)을 모두 이어서 그립니다 — 화면 = 인쇄 */
  function sheetsHTML(g, sname, onlyId, unitTitle) {
    var arr = list(g, sname);
    if (!arr.length) return "";
    if (onlyId) {
      var one = byId(onlyId);
      if (one && arr.indexOf(one) >= 0) arr = [one];
    }
    return arr.map(function (n) {
      var idx = list(g, sname).indexOf(n) + 1;
      return sheetHTML(n, idx, list(g, sname).length);
    }).join("");
  }
  function chipsHTML(g, sname, activeId) {
    var arr = list(g, sname);
    if (arr.length < 2) return "";
    return "<div class='nt-chips'>" + arr.map(function (n, i) {
      return "<button type='button' data-v12='notepage' data-i='" + i + "'" + (n.id === activeId ? " class='on'" : "") + ">" +
        (i + 1) + "장 · " + esc(n.range || n.title) + "</button>";
    }).join("") + "</div>";
  }
  function pageCount(g, sname) { return list(g, sname).length; }
  /* 다른 화면(개념장 보기)에서 쓰는 입구 문구 */
  function labelOf(g, sname) {
    var arr = list(g, sname);
    if (!arr.length) return "";
    return (NAMES[arr[0].sub] || sname) + " 요점정리 " + arr.length + "장";
  }

  window.OLNOTES = {
    v: D.v || "",
    has: has,
    list: list,
    byId: byId,
    forUnit: forUnit,
    sheetsHTML: sheetsHTML,
    sheetHTML: sheetHTML,
    chipsHTML: chipsHTML,
    pageCount: pageCount,
    labelOf: labelOf,
    nameOf: function (k) { return NAMES[k] || k; }
  };
})();
