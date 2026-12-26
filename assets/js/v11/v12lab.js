/* ==========================================================
   삼둥올백 v12 — 전과목 1·2학기 단원 학습 (v12lab.js)
   · 과목 → 학년 → 한 화면 반 나눠 1학기 전체 / 2학기 전체
   · 단원 → ① 개념 ② 지문 ③ 개념확인 20 ④ 유형 20 ⑤ 심화 20
   · 처음부터 A4 한 장 · 좌우 2단 시트가 화면에 바로 보이고, 그 화면 그대로 인쇄
   · 정답·해설 · 오답 노트 · 틀린 유형 다시 뽑기 · PNG 저장
   자료: assets/js/v12/index.js + assets/js/v12/data/{과목}-{학년}.js (지연 로딩)
   ========================================================== */
(function () {
  "use strict";

  var IDX = window.OLBAEK_V12_INDEX || { subjects: [], grades: [], files: {}, units: [], unitCount: 0, itemCount: 0 };
  var DATA = window.OLBAEK_V12 = window.OLBAEK_V12 || {};
  var CIR = ["①", "②", "③", "④"];
  var KEY_PICKS = "samdung.v12.picks.v1";
  var KEY_WRONG = "samdung.v12.wrong.v1";
  var KEY_RETRY = "samdung.v12.retry.v1";
  var VER = "20261221-1";
  var A4W = 793.7, A4H = 1122.5;   /* A4 210×297mm 를 96dpi 픽셀로 */
  var SHEET_CSS = "assets/css/v12lab.css?v=20261207-7";

  var SUBJ = {}, SUBORD = [], GRADE = {}, UNIT = {};
  (IDX.subjects || []).forEach(function (s) { SUBJ[s.id] = s; SUBORD.push(s.id); });
  (IDX.grades || []).forEach(function (g) { GRADE[g.id] = g; });
  (IDX.units || []).forEach(function (u) { UNIT[u.id] = u; });
  /* 초1~4 목록은 승인된 학년별 교육과정과 동일한 원본을 사용한다.
     기존 elem의 오답·저장 주소는 그대로 보존하고, 새 학년 주소만 분리한다. */
  var JUNIOR = ["e1", "e2", "e3", "e4"];
  JUNIOR.forEach(function (g, i) { GRADE[g] = { id: g, n: "초" + (i + 1), sub: "초등 " + (i + 1) + "학년" }; });
  function junior(g) { return JUNIOR.indexOf(g) >= 0; }
  function juniorSource(sub, g) {
    var src = window.OLV11C && window.OLV11C.grade(g);
    var name = sub === "eng" && (g === "e1" || g === "e2") ? "영어(기초)" : subName(sub);
    return src && (src.subs || []).filter(function (s) { return s.n === name; })[0];
  }
  function juniorUnit(sub, g, u) {
    var facts = (u.c || []).map(function (c) { return { t: c[0], d: c[1], ex: c[2] || "", k: [] }; });
    return { id: uidOf(sub, g, u.sem, u.no), sub: sub, g: g, sem: u.sem, no: u.no,
      t: u.t, summary: u.k || "", keys: facts.map(function (f) { return f.t; }), facts: facts, tip: u.tip || "",
      kick: gradeName(g) + " · " + subName(sub), passage: sub === "math" ? "" : uidOf(sub, g, u.sem, u.no) + ":pass" };
  }
  function juniorUnits(sub, g, sem) {
    var src = juniorSource(sub, g);
    return ((src && src.sems[sem - 1]) || []).map(function (u) { return juniorUnit(sub, g, u); });
  }
  /* 기존의 서로 다른 학년 단원 또는 문제를 재사용하지 않는다.
     승인된 바로 그 단원의 개념과 같은 과목·학년의 구별 가능한 보기로 복습 문제를 만든다. */
  function juniorQuestions(u, pool, kind) {
    var out = [], fs = u.facts || [];
    if (!fs.length) return out;
    var prompts = {
      chk: ["다음 설명에 해당하는 개념장 항목은?", "다음 설명의 제목을 찾아보세요.", "이 설명과 짝이 맞는 개념은?", "뜻을 읽고 개념을 골라요.", "개념장에 이 내용이 나온 항목은?", "설명과 알맞게 연결된 제목은?", "다시 확인해요. 이 내용의 개념은?"],
      type: ["다음 개념장 항목의 설명으로 알맞은 것은?", "다음 개념을 친구에게 설명하려면?", "개념과 설명을 바르게 연결하세요.", "배운 개념의 뜻을 골라요.", "복습 카드에 넣을 설명은?", "이 개념을 정리한 문장은?", "다음 항목을 읽고 알맞은 설명을 고르세요."],
      deep: ["개념과 설명이 바르게 짝지어진 것은?", "개념장에 나온 연결을 찾아요.", "이 개념의 정리 카드로 알맞은 것은?", "친구의 개념 정리 중 맞는 것은?", "오답을 고쳐 쓰려면 어떤 짝이 맞을까요?", "개념과 뜻을 확인해요.", "단원에서 배운 개념 정리로 맞는 것은?"]
    }[kind];
    function distinct(arr, correct) {
      var seen = {}; seen[correct] = true;
      return arr.filter(function (x) { if (!x || seen[x]) return false; seen[x] = true; return true; });
    }
    function add(prompt, correct, wrong, f, i) {
      var ds = distinct(wrong, correct); if (ds.length < 3) return;
      var ch = ds.slice(i % Math.max(1, ds.length - 2), i % Math.max(1, ds.length - 2) + 3);
      var a = (i + u.no + u.sem) % 4; ch.splice(a, 0, correct);
      out.push({ q: prompt, ch: ch, a: a, sol: f.t + " — " + f.d + (f.ex ? " 예: " + f.ex : ""),
        sk: f.t, con: f.t, u: u.id, fm: "junior-" + kind, n: out.length + 1 });
    }
    for (var i = 0; i < prompts.length * fs.length && out.length < 20; i++) {
      var f = fs[i % fs.length], prompt = prompts[Math.floor(i / fs.length)];
      var other = pool.filter(function (x) { return x.t !== f.t && x.d !== f.d; });
      if (kind === "chk") {
        add(prompt + " " + f.d, f.t, other.map(function (x) { return x.t; }), f, i);
      } else if (kind === "type") {
        add(prompt + " ‘" + f.t + "’", f.d, other.map(function (x) { return x.d; }), f, i);
      } else {
        add(prompt + " ‘" + f.t + "’", f.t + " — " + f.d,
          other.map(function (x) { return f.t + " — " + x.d; }), f, i);
      }
    }
    return out;
  }
  function juniorData(sub, g) {
    var units = juniorUnits(sub, g, 1).concat(juniorUnits(sub, g, 2));
    var d = { sub: sub, g: g, units: {}, passages: {}, sets: {} };
    var pool = units.reduce(function (a, u) { return a.concat(u.facts); }, []);
    units.forEach(function (u) {
      d.units[u.id] = u;
      if (u.passage) d.passages[u.passage] = { t: u.t, kind: "개념 읽기", paras: u.facts.map(function (f) {
        return f.t + " — " + f.d + (f.ex ? " " + f.ex : "");
      }), vocab: u.facts.map(function (f) { return [f.t, f.d]; }) };
      ["chk", "type", "deep"].forEach(function (kind) {
        var items = juniorQuestions(u, pool, kind);
        d.sets[u.id + ":" + kind] = { kind: kind, n: items.length, items: items };
      });
    });
    return d;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  /* 사회·과학 자동 지문에 남은 과목 코드를 한국어로 바꿉니다. */
  function clean(s) {
    return String(s == null ? "" : s)
      .replace(/\bsoc에 대해/g, "사회에 대해")
      .replace(/\bsci에 대해/g, "과학에 대해")
      .replace(/\bkor에 대해/g, "국어에 대해")
      .replace(/\beng에 대해/g, "영어에 대해")
      .replace(/\bmath에 대해/g, "수학에 대해");
  }
  function txt(s) { return esc(clean(s)); }
  function nl(s) { return txt(s).replace(/\n/g, "<br>"); }
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } }
  function lsave(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function toast(m) { try { if (window.OLV11 && window.OLV11.toast) window.OLV11.toast(m); } catch (e) { } }
  function dstr(iso) {
    var d = iso ? new Date(iso) : new Date();
    if (isNaN(d.getTime())) return "";
    return d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0") +
      " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }
  function subName(id) { return (SUBJ[id] && SUBJ[id].n) || id; }
  /* 2026-12-21 #77325 — 수학·사회·한국사는 홈과 같은 그림 아이콘 (분리 전 보라 지구본·신전 대신) */
  var SUB_SVG = { math: "icon-math.svg", soc: "icon-soc.svg", his: "icon-flag.svg" };
  function subIcon(id) {
    if (SUB_SVG[id]) return "<img class='v12-icimg' src='assets/images/v11/" + SUB_SVG[id] + "' alt=''>";
    return (SUBJ[id] && SUBJ[id].ic) || "📘";
  }
  function gradeName(id, sub) {
    /* 2026-12-26 v235 — 세계사처럼 따로 ‘수능’ 학년(csat) 자료가 있으면 고3은 ‘고3’, 없으면 기존대로 ‘고3(수능)’ */
    if (id === "h3") return (sub && hasCsat(sub)) ? "고3" : "고3(수능)";
    return (GRADE[id] && GRADE[id].n) || id;
  }
  function hasCsat(sub) {
    var us = IDX.units || [];
    for (var i = 0; i < us.length; i++) if (us[i].sub === sub && us[i].g === "csat") return true;
    return false;
  }
  function kindName(k) { return k === "chk" ? "개념 확인" : k === "type" ? "유형 연습" : k === "deep" ? "심화 사고" : k; }

  /* ---------------- 자료 ---------------- */
  var PICKS = ls(KEY_PICKS, {}) || {};
  var loading = {};
  function loadData(sub, g) {
    var key = sub + "-" + g;
    if (DATA[key]) return Promise.resolve(DATA[key]);
    if (junior(g)) { DATA[key] = juniorData(sub, g); return Promise.resolve(DATA[key]); }
    if (loading[key]) return loading[key];
    loading[key] = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "assets/js/v12/data/" + key + ".js?v=" + VER;
      s.async = true;
      s.onload = function () { delete loading[key]; DATA[key] ? ok(DATA[key]) : no(new Error("자료가 비어 있습니다.")); };
      s.onerror = function () { delete loading[key]; no(new Error("자료를 불러오지 못했어요.")); };
      document.head.appendChild(s);
    });
    return loading[key];
  }
  function unitsOf(sub, g, sem) {
    if (junior(g)) return juniorUnits(sub, g, sem);
    return (IDX.units || []).filter(function (u) { return u.sub === sub && u.g === g && u.sem === sem; })
      .sort(function (a, b) { return a.no - b.no; });
  }
  function countOf(sub, g, sem) { return unitsOf(sub, g, sem).length; }
  function juniorCount(sub, sem) {
    return JUNIOR.reduce(function (n, g) { return n + countOf(sub, g, sem); }, 0);
  }
  function subjectUnits(sub) {
    return (IDX.units || []).filter(function (u) { return u.sub === sub && u.g !== "elem"; }).length +
      juniorCount(sub, 1) + juniorCount(sub, 2);
  }
  function uidOf(sub, g, sem, no) { return sub + "-" + g + "-" + sem + "-" + no; }
  function wrongList() { var r = ls(KEY_WRONG, []); return Array.isArray(r) ? r : []; }
  function weakOf() {
    var con = {};
    wrongList().forEach(function (r) { Object.keys(r.byCon || {}).forEach(function (c) { con[c] = (con[c] || 0) + r.byCon[c]; }); });
    return Object.keys(con).sort(function (a, b) { return con[b] - con[a]; }).map(function (c) { return { c: c, n: con[c] }; });
  }
  function wrongUids() {
    var m = {};
    wrongList().forEach(function (r) { if (r.uid) m[r.uid] = (m[r.uid] || 0) + (r.wrong || []).length; });
    return m;
  }

  /* ---------------- 뼈대 ---------------- */
  function shell(html, o) {
    if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, o || {});
    var host = document.getElementById("app");
    if (host) host.innerHTML = "<div class='v11'><main class='v11-main'>" + html + "</main></div>";
    return true;
  }
  function crumbs(parts) {
    return "<div class='v12-crumb'>" + parts.join("<span>›</span>") + "</div>";
  }
  function loadingHTML(sub, g) {
    return "<div class='v12-loading'><span class='sp'></span><b>" + esc(subName(sub)) + " " + esc(gradeName(g, sub)) +
      "</b><small>단원 자료를 불러오는 중…</small></div>";
  }
  function errorHTML(sub, g, err) {
    return "<div class='v12-empty'><b>자료를 불러오지 못했어요.</b><p>" + esc((err && err.message) || "") +
      "</p><p>인터넷 연결을 확인한 뒤 다시 열어 주세요.</p><a class='v12-btn primary' href='#/v12/" + sub + "'>학년 다시 고르기</a></div>";
  }

  /* ---------------- 1. 과목 ---------------- */
  function paintSubjects() {
    var wk = weakOf(), wl = wrongList();
    var visibleUnits = (IDX.subjects || []).reduce(function (n, s) { return n + subjectUnits(s.id); }, 0);
    var cards = (IDX.subjects || []).map(function (s) {
      var n = subjectUnits(s.id);
      return "<a class='v12-subcard' href='#/v12/" + s.id + "'>" +
        "<span class='ico'>" + subIcon(s.id) + "</span>" +
        "<b>" + esc(s.n) + "</b>" +
        "<small>" + n + "단원</small>" +
        "<span class='go'>›</span></a>";
    }).join("");
    var body =
      "<div class='v12-hero'>" +
        "<div class='v12-hero-tx'>" +
          "<div class='kick'>전과목 단원 학습</div>" +
          "<h1>" + visibleUnits + "단원 · " + (visibleUnits * 60).toLocaleString() + "문항</h1>" +
          "<div class='subs'>" + (IDX.subjects || []).map(function (s) { return esc(s.n); }).join(" · ") + "</div>" +
        "</div>" +
        "<img src='assets/images/v11/trio_cheer.png' alt=''>" +
      "</div>" +
      "<div class='v12-sec-h'><h2>과목</h2><small>" + (IDX.subjects || []).length + "과목 · " + (IDX.grades || []).length + "학년 · 1·2학기</small></div>" +
      "<div class='v12-subgrid'>" + cards + "</div>" +
      "<a class='v12-wronglink' href='#/v12/wrong'>" +
        "<span class='ico'>📒</span>" +
        "<span><b>오답 노트</b><small>" +
          (wl.length ? "저장한 오답 " + wl.length + "건 · 약점 개념 " + wk.length + "개" : "틀린 문제를 모아 다시 풀 수 있어요") +
        "</small></span><span class='go'>›</span></a>";
    return shell(body, { tab: "grade", back: true, title: "전과목 단원" });
  }

  /* ---------------- 2. 학년 ---------------- */
  function paintGrades(sub) {
    var tabs = SUBORD.map(function (id) {
      var tabHtml = "<a href='#/v12/" + id + "' class='" + (id === sub ? "on" : "") + "'>" + subIcon(id) + " " + esc(subName(id)) + "</a>";
      /* 2026-12-22 — 영어 과목 화면 상단 버튼 줄에 '🎯 레벨 진단' 보조 버튼 1개 */
      if (id === sub && sub === "eng") tabHtml += "<a href='#/en-level-test' class='v12-lvbtn'>🎯 레벨 진단</a><a href='#/v12/wordbook' class='v12-lvbtn wb-lvbtn'>📘 단어책</a>";
      return tabHtml;
    }).join("");
    /* 그 과목 단원이 있는 학년만 보여 줍니다 — 한국사(중1·중2·고1), 세계사(중1·중2·중3·고1·고2·고3·수능), 사회(초~고) */
    var visGrades = (IDX.grades || []).filter(function (g) { return countOf(sub, g.id, 1) + countOf(sub, g.id, 2) > 0; });
    var ownCsat = hasCsat(sub);
    var cards = visGrades.map(function (g) {
      var a = g.id === "elem" ? juniorCount(sub, 1) : countOf(sub, g.id, 1), b = g.id === "elem" ? juniorCount(sub, 2) : countOf(sub, g.id, 2);
      var h3 = g.id === "h3";
      return "<a class='v12-gradecard' href='#/v12/" + sub + "/" + g.id + "'>" +
        "<b>" + (h3 && !ownCsat ? "고3(수능)" : esc(g.n)) + "</b>" +
        "<small>" + esc(h3 && !ownCsat ? "수능·모평 대비" : (g.id === "elem" ? "초1~4 학년별 선택" : (g.sub || ""))) + "</small>" +
        "<span>" + (a + b) + "단원</span></a>";
    }).join("");
    var body =
      "<div class='v12-stabs'>" + tabs + "</div>" +
      crumbs(["<a href='#/v12'>전과목</a>", "<b>" + esc(subName(sub)) + "</b>"]) +
      (sub === "eng"
        ? "<a class='v12-wronglink wb-entry' href='#/v12/wordbook'><span class='ico'>📘</span><span><b>영어 단어책 — 교육부 기본 어휘 3,000</b><small>초등 800 · 중등 1,200 · 고등·수능 1,000 · 카드 외우기와 4지선다 퀴즈</small></span><span class='go'>›</span></a>"
        : "") +
      "<div class='v12-sec-h'><h2>" + esc(subName(sub)) + " — 학년 선택</h2><small>" + visGrades.length + (visGrades.some(function (g) { return g.id === "elem"; }) ? "학년군" : "학년") + "</small></div>" +
      "<div class='v12-gradegrid'>" + cards + "</div>" +
      "<a class='v12-wronglink' href='#/v12/csat" + (CSAT_AREA_OF[sub] ? "?area=" + CSAT_AREA_OF[sub] : "") + "'><span class='ico'>🎯</span><span><b>고3(수능) · 수능·모평</b><small>" +
        esc(subName(sub)) + " 수능 영역 문항·시간과 단원 문제</small></span><span class='go'>›</span></a>" +
      "<a class='v12-wronglink' href='#/v12/wrong'><span class='ico'>📒</span><span><b>오답 노트</b><small>" +
        (wrongList().length ? "저장한 오답 " + wrongList().length + "건" : "틀린 문제를 모아 다시 풀기") +
      "</small></span><span class='go'>›</span></a>";
    return shell(body, { tab: "grade", back: true, title: subName(sub) + " 학년", after: function () {
      /* 고른 과목 탭이 화면 밖이면 가운데로 — 한국사·세계사 탭이 잘려 보이지 않게 */
      var bar = document.querySelector(".v12-stabs"), on = bar && bar.querySelector("a.on");
      if (bar && on) bar.scrollLeft = Math.max(0, on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2);
    } });
  }

  /* ---------------- 3. 한 화면 반 나눠 1·2학기 ---------------- */
  function paintSplit(sub, g) {
    var wm = wrongUids();
    function half(sem) {
      var list = unitsOf(sub, g, sem);
      var rows = list.length ? list.map(function (u) {
        return "<a class='v12-u' href='#/v12/" + sub + "/" + g + "/" + sem + "/" + u.no + "'>" +
          "<span class='no'>" + u.no + "</span>" +
          "<span class='tx'><b>" + esc(u.t) + "</b><small>" + (junior(g) && u.summary ? esc(u.summary) : (u.keys || []).slice(0, 3).map(esc).join(" · ")) + "</small></span>" +
          "<span class='meta'>" + (wm[u.id] ? "<i class='w'>오답 " + wm[u.id] + "</i>" : "") +
            "<i class='q'>60문항</i><i class='g'>›</i></span>" +
        "</a>";
      }).join("") : "<div class='v12-empty sm'>이 학기 단원이 없습니다.</div>";
      return "<section class='v12-half " + (sem === 1 ? "a" : "b") + "'>" +
        "<header><b>" + sem + "학기</b><span>" + list.length + "단원 · " + (list.length * 60) + "문항</span></header>" +
        "<div class='v12-ulist'>" + rows + "</div></section>";
    }
    var pills = (IDX.grades || []).filter(function (x) { return countOf(sub, x.id, 1) + countOf(sub, x.id, 2) > 0; }).map(function (x) {
      return "<a href='#/v12/" + sub + "/" + x.id + "' class='" + ((x.id === g || (x.id === "elem" && junior(g))) ? "on" : "") + "'>" + esc(x.id === "h3" ? (hasCsat(sub) ? "고3" : "고3(수능)") : x.n) + "</a>";
    }).join("") +
      "<a href='#/v12/csat" + (CSAT_AREA_OF[sub] ? "?area=" + CSAT_AREA_OF[sub] : "") + "' class='v12-csatpill'>🎯 수능</a>";
    var body =
      crumbs(["<a href='#/v12'>전과목</a>", "<a href='#/v12/" + sub + "'>" + esc(subName(sub)) + "</a>", "<b>" + esc(gradeName(g, sub)) + "</b>"]) +
      "<div class='v12-gradepills'>" + pills + "</div>" +
      extraLinks(sub, g) +
      "<div class='v12-split-head'><div><b>" + esc(subName(sub)) + " · " + esc(gradeName(g, sub)) + (sub === "eng" && (g === "e1" || g === "e2") ? " 기초" : "") + "</b>" +
        "<small>1학기 " + countOf(sub, g, 1) + "단원 · 2학기 " + countOf(sub, g, 2) + "단원</small></div>" +
        "<div class='v12-split-tools'>" +
          (sub === "eng" ? "<a class='v12-lvbtn' href='#/en-level-test'>🎯 레벨 진단</a>" : "") +
          "<a class='v12-subjump' href='#/v12'>과목 바꾸기 ›</a></div></div>" +
      (junior(g) && !juniorSource(sub, g)
        ? "<div class='v12-empty'><b>" + esc(gradeName(g, sub)) + "에는 " + esc(subName(sub)) + " 별도 교과가 없어요.</b><p>초1·2는 통합교과에서 배우고 사회·과학은 초3부터 배워요.</p><a class='v12-btn primary' href='#/v/grade/" + g + "/3/1'>통합교과 보기 ›</a></div>"
        : "<div class='v12-halves'>" + half(1) + half(2) + "</div>");
    return shell(body, { tab: "grade", back: true, title: subName(sub) + " " + gradeName(g, sub) });
  }

  /* ==========================================================
     A4 시트 — 화면에 그대로 보이고, 그대로 인쇄됩니다.
     시트 한 장 = A4 210×297mm (안쪽 여백 10mm·9mm)
     인쇄 @page 여백과 같아서, 화면과 인쇄물의 글자 배치가 같습니다.
     ========================================================== */
  function holderTop() {
    var h = document.querySelector(".v11-top");
    return h ? Math.round(h.getBoundingClientRect().height) : 44;
  }
  function whereText() {
    if (!CUR) return "삼둥올백";
    if (CUR.sub && CUR.g && CUR.no) return gradeName(CUR.g, CUR.sub) + " · " + subName(CUR.sub) + " · " + CUR.sem + "학기 " + CUR.no + "단원";
    return "삼둥올백 · 다시 풀기";
  }
  function sheetHead(o) {
    var line = "";
    if (o.keys && o.keys.length) {
      line = "<div class='keys'>" + o.keys.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + "</div>";
    } else if (o.sub) {
      line = "<div class='keys plain'>" + esc(o.sub) + "</div>";
    }
    return "<header class='v12-sh'>" +
      "<div class='v12-sh-l'><div class='k'>" + esc(o.kick) + "</div>" +
        "<h1>" + esc(o.title) + (o.badge ? "<em>" + esc(o.badge) + "</em>" : "") + "</h1>" +
        line +
      "</div>" +
      "<div class='v12-sh-r'><b>삼둥올백</b><small>" + esc(o.right || "") + "</small></div>" +
    "</header>";
  }
  function sheetOpen(kind, fs, maxfs) {
    return "<div class='v12-sheet' data-kind='" + kind + "' data-fs0='" + fs + "' data-maxfs='" + (maxfs || 12.5) + "' style='--fs:" + fs + "pt'>";
  }

  /* ---------- ① 개념 시트 ---------- */
  function factWeight(f) {
    var n = String(f.d || "").length + String(f.ex || "").length + String(f.w || "").length + 30;
    (f.k || []).forEach(function (x) { n += String(x).length; });
    return n;
  }
  function factHTML(f, i) {
    return "<div class='v12-cb'>" +
      "<div class='t'><i>" + (i + 1) + "</i><b>" + esc(f.t) + "</b></div>" +
      "<p class='d'>" + txt(f.d) + "</p>" +
      ((f.k || []).length ? "<ul class='k'>" + f.k.map(function (x) { return "<li>" + txt(x) + "</li>"; }).join("") + "</ul>" : "") +
      (f.w ? "<div class='w'><b>흔한 오해</b>" + txt(f.w) + "</div>" : "") +
      (f.ex ? "<div class='e'><b>예</b>" + txt(f.ex) + "</div>" : "") +
    "</div>";
  }
  function splitBalanced(blocks) {
    var total = 0;
    blocks.forEach(function (b) { total += b.w; });
    var best = Math.max(1, Math.ceil(blocks.length / 2)), bestDiff = Infinity;
    for (var i = 1; i < blocks.length; i++) {
      var s = 0;
      for (var j = 0; j < i; j++) s += blocks[j].w;
      var diff = Math.abs(s - (total - s));
      if (diff < bestDiff) { bestDiff = diff; best = i; }
    }
    return best;
  }
  /* ---------- 초1~4 학년 선택 저장 및 승인된 그림 개념장 연결 ---------- */
  var ELEMG = ["e1", "e2", "e3", "e4"];
  var ELEMG_NAME = { e1: "초1", e2: "초2", e3: "초3", e4: "초4" };
  var KEY_ELEMG = "samdung.v12.elemg.v1";
  function elemG() {
    var v = ls(KEY_ELEMG, "e1");
    return ELEMG.indexOf(v) >= 0 ? v : "e1";
  }
  function getSubjectConceptBundleCards() {
    if (!CUR || !window.CONCEPT_BUNDLES || !window.CONCEPT_BUNDLES.cards) return [];
    var gid = CUR.g;
    var sname = subName(CUR.sub);
    var semStr = (CUR.sem || 1) + "학기";
    var list = window.CONCEPT_BUNDLES.cards;
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.grade === gid && c.subject === sname) {
        if (!c.semester || c.semester === semStr) out.push(c);
      }
    }
    out.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    if (junior(gid)) return out.filter(function (c) {
      return c.semester === semStr && (c.units || []).indexOf(CUR.u.t) >= 0;
    });
    return out;
  }
  function getActiveConceptBundleCard() {
    var cards = getSubjectConceptBundleCards();
    if (!cards.length) return null;
    if (CUR.activeBundleId) {
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].id === CUR.activeBundleId) return cards[i];
      }
    }
    var uTitle = (CUR.u && CUR.u.t) || "";
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].units && cards[i].units.indexOf(uTitle) >= 0) return cards[i];
    }
    var no = parseInt(CUR.no, 10);
    for (var i = 0; i < cards.length; i++) {
      var m = (cards[i].range || "").match(/(\d+)\s*~\s*(\d+)/);
      if (m && no >= parseInt(m[1], 10) && no <= parseInt(m[2], 10)) return cards[i];
    }
    return cards[0];
  }
  function conceptSheet() {
    var u = CUR.u;
    /* 중·고등 요점정리 — 노란 형광펜 학습노트 2~3장 (2026-12-16 대표님 승인 모형) */
    if (window.OLNOTES && !CUR.forceTextConcept) {
      var nsub = subName(CUR.sub);
      if (!junior(CUR.g) && OLNOTES.has(CUR.g, nsub)) {
        /* 지금 보고 있는 그 단원의 요점정리만 — 다른 단원은 절대 섞지 않습니다 */
        return OLNOTES.sheetsHTML(CUR.g, nsub, { id: CUR.noteId || "", unit: u.t, sem: CUR.sem, no: CUR.no });
      }
    }
    var bcard = getActiveConceptBundleCard();
    if (bcard && !CUR.forceTextConcept) {
      return sheetOpen("c-img", 9.8, 13.5) +
        "<div class='v12-concept-img-wrap'>" +
          "<img class='v12-concept-img' src='" + esc(bcard.img) + "'" +
          (bcard.img2x ? " srcset='" + esc(bcard.img2x) + " 2x'" : "") +
          " alt='" + esc(bcard.grade_label + " " + bcard.subject + " " + (bcard.semester || "") + " " + (bcard.range || "") + " 개념 정리") + "' />" +
        "</div>" +
      "</div>";
    }
    var blocks = [];
    (u.facts || []).forEach(function (f, i) { blocks.push({ w: factWeight(f), html: factHTML(f, i) }); });
    if (u.tip) blocks.push({ w: String(u.tip).length + 40, html: "<div class='v12-cbox tip'><b>헷갈리는 1%</b><span>" + txt(u.tip) + "</span></div>" });
    var pts = (u.facts || []).map(function (f) {
      return "<li><b>" + esc(f.t) + "</b> — " + txt((f.k || [])[0] || f.d) + "</li>";
    }).join("");
    if (pts) blocks.push({ w: 40 + pts.length * 0.6, html: "<div class='v12-cbox pt'><b>핵심 포인트</b><ul>" + pts + "</ul></div>" });
    var cut = splitBalanced(blocks);
    var left = blocks.slice(0, cut).map(function (b) { return b.html; }).join("");
    var right = blocks.slice(cut).map(function (b) { return b.html; }).join("");
    return sheetOpen("c", 9.8, 13.5) +
      sheetHead({
        kick: whereText(), title: u.t, badge: "개념 정리",
        keys: u.keys || [], right: "개념 1장 · 좌우 2단"
      }) +
      "<div class='v12-body'><div class='v12-cols'>" +
        "<div class='v12-col c'>" + left + "</div>" +
        "<div class='v12-col c'>" + right + "</div>" +
      "</div></div></div>";
  }

  /* ---------- ② 지문 시트 ---------- */
  function passageBody(p) {
    if (p.en && p.en.length) {
      return "<div class='v12-eng'>" + p.en.map(function (l) { return "<p>" + txt(l) + "</p>"; }).join("") + "</div>" +
        (p.ko ? "<div class='v12-ko'>" + txt(p.ko) + "</div>" : "");
    }
    if (p.auto) {
      return (p.paras || []).map(function (x) {
        var t = txt(x).replace(/\s+(예를 들어|이때|이처럼)\s+/g, "<br>$1 ");
        return "<p class='auto'>" + t + "</p>";
      }).join("");
    }
    return (p.paras || []).map(function (x) { return "<p>" + txt(x) + "</p>"; }).join("");
  }
  function passageSheet() {
    var d = CUR.d || {}, u = CUR.u;
    var p = (d.passages || {})[u.passage];
    if (!p) return "<div class='v12-empty'>이 단원의 지문이 없습니다.</div>";
    var pages = splitPassage(p);
    var out = "";
    pages.forEach(function (pg, pi) {
      var vocab = "";
      if (pi === pages.length - 1 && (p.vocab || []).length) {
        vocab = "<div class='v12-pvocab'><b>핵심 어휘</b><dl>" +
          p.vocab.map(function (v) { return "<dt>" + txt(v[0]) + "</dt><dd>" + txt(v[1]) + "</dd>"; }).join("") +
          "</dl></div>";
      }
      out += sheetOpen("p", 10.6, 16) +
        sheetHead({
          kick: whereText(), title: p.t || u.t, badge: p.kind || "지문",
          sub: (pi ? "이어서 · " : "") + u.t,
          right: pages.length > 1 ? "지문 " + (pi + 1) + "/" + pages.length + " · " + (pi + 1) + "쪽" : "지문 1장"
        }) +
        "<div class='v12-body pass'><div class='v12-pbody" + (isVerse(p) ? " verse" : "") + "'>" + pageBody(p, pg, pi) + "</div>" + vocab + "</div></div>";
    });
    return out;
  }
  /* 지문이 A4 한 장을 넘으면 단어·글자 수를 보고 1쪽·2쪽으로 나눕니다. */
  function passWeight(p) {
    if (p.en && p.en.length) {
      var w = 0;
      p.en.forEach(function (l) { w += String(l).split(/\s+/).filter(Boolean).length; });
      return { n: w, word: true };
    }
    var n = 0;
    (p.paras || []).forEach(function (x) { n += String(x).length; });
    return { n: n, word: false };
  }
  var VERSE = { "시": 1, "동시": 1, "현대시": 1, "시조": 1, "고전시가": 1 };
  function isVerse(p) { return !!(p && VERSE[p.kind]); }
  function verseLines(p) {
    var n = 0;
    (p.paras || []).forEach(function (x) { n += String(x).split("\n").length + 1; });
    return n;
  }
  function passPageCount(p) {
    if (isVerse(p)) return Math.max(1, Math.min(3, Math.ceil(verseLines(p) / 34)));
    var w = passWeight(p);
    var per = w.word ? 150 : 1100;
    return Math.max(1, Math.min(3, Math.ceil(w.n / per)));
  }
  /* 나눈 쪽마다 담을 문단(영어는 문장) 목록을 돌려줍니다.
     마지막 쪽은 해석·어휘가 함께 실리므로 앞쪽에 조금 더 담습니다. */
  function splitPassage(p) {
    var k = passPageCount(p);
    var units = (p.en && p.en.length) ? p.en : (p.paras || []);
    if (k === 1) return [units.map(function (_, i) { return i; })];
    if (units.length <= k) return units.map(function (_, i) { return [i]; });
    var wts = units.map(function (x) { return String(x).length; });
    var total = wts.reduce(function (a, b) { return a + b; }, 0);
    var w = k === 2 ? [1.18, 0.82] : [1.1, 1.0, 0.9];
    var wsum = w.reduce(function (a, b) { return a + b; }, 0);
    var pages = [], cur = [], acc = 0, pi = 0;
    function threshold(i) {
      var s = 0;
      for (var j = 0; j <= i; j++) s += w[j];
      return total * s / wsum;
    }
    units.forEach(function (_, i) {
      cur.push(i); acc += wts[i];
      if (pi < k - 1 && acc >= threshold(pi)) {
        pages.push(cur); cur = []; acc = 0; pi++;
      }
    });
    if (cur.length) pages.push(cur);
    return pages;
  }
  function pageBody(p, idxs, pi) {
    var last = (CUR && CUR.passPages ? CUR.passPages - 1 : 0) === pi;
    if (p.en && p.en.length) {
      var en = idxs.map(function (i) { return "<p>" + txt(p.en[i]) + "</p>"; }).join("");
      var ko = "";
      if (p.ko && last) ko = "<div class='v12-ko'><b>전체 해석</b>" + txt(p.ko) + "</div>";
      return "<div class='v12-eng'>" + en + "</div>" + ko;
    }
    if (p.auto) {
      return idxs.map(function (i) {
        var t = txt(p.paras[i]).replace(/\s+(예를 들어|이때|이처럼)\s+/g, "<br>$1 ");
        return "<p class='auto'>" + t + "</p>";
      }).join("");
    }
    return idxs.map(function (i) { return "<p>" + txt(p.paras[i]) + "</p>"; }).join("");
  }

  /* ---------- ③④⑤ 문제 시트 ---------- */
  function qItem(it, i) {
    var picks = (CUR && CUR.key && PICKS[CUR.key]) || {}, p = picks[i], rv = p != null;
    var ch = it.ch.map(function (c, j) {
      var cls = rv ? (j === it.a ? "ok" : (j === p ? "no" : "")) : "";
      return "<button type='button' class='" + cls + "' data-v12='pick' data-i='" + i + "' data-o='" + j + "'>" +
        "<i>" + CIR[j] + "</i><span>" + txt(c) + "</span></button>";
    }).join("");
    return "<div class='v12-sq' data-i='" + i + "'><div class='qn'>" + (i + 1) + "</div><div class='qb'>" +
      "<div class='qt'>" + nl(it.q) + "</div><div class='ch'>" + ch + "</div></div></div>";
  }
  function problemSheets() {
    var items = (CUR && CUR.items) || [];
    if (!items.length) return "<div class='v12-empty'>이 단계의 문제가 없습니다.</div>";
    var per = 10, pages = Math.ceil(items.length / per), out = "";
    for (var pi = 0; pi < pages; pi++) {
      var chunk = items.slice(pi * per, pi * per + per);
      var half = Math.ceil(chunk.length / 2);
      out += sheetOpen("q", 10, 13) +
        sheetHead({
          kick: whereText(), title: CUR.u.t, badge: kindName(CUR.kind),
          sub: kindName(CUR.kind) + " " + items.length + "문항 · 보기 ①~④를 눌러 풀 수 있어요",
          right: "문제지 " + (pi + 1) + "/" + pages
        }) +
        "<div class='v12-body'><div class='v12-cols'>" +
          "<div class='v12-col q'>" + chunk.slice(0, half).map(function (it, k) { return qItem(it, pi * per + k); }).join("") + "</div>" +
          "<div class='v12-col q'>" + chunk.slice(half).map(function (it, k) { return qItem(it, pi * per + half + k); }).join("") + "</div>" +
        "</div></div></div>";
    }
    return out;
  }
  function solHTML(it, i) {
    return "<div class='v12-asol'><div class='h'><b>" + (i + 1) + ".</b> <em>" + CIR[it.a] + "</em> " + txt(it.ch[it.a]) + "</div>" +
      "<div class='s'>" + txt(it.sol) + "</div></div>";
  }
  function answerSheet() {
    var items = (CUR && CUR.items) || [];
    if (!items.length) return "<div class='v12-empty'>해설이 없습니다.</div>";
    var half = Math.ceil(items.length / 2);
    return sheetOpen("a", 9, 11.5) +
      sheetHead({
        kick: whereText(), title: CUR.u.t, badge: "정답과 해설",
        sub: kindName(CUR.kind) + " " + items.length + "문항", right: "해설지"
      }) +
      "<div class='v12-akeys'>" + items.map(function (it, i) {
        return "<span><b>" + (i + 1) + "</b>" + CIR[it.a] + "</span>";
      }).join("") + "</div>" +
      "<div class='v12-body'><div class='v12-cols'>" +
        "<div class='v12-col'>" + items.slice(0, half).map(function (it, k) { return solHTML(it, k); }).join("") + "</div>" +
        "<div class='v12-col'>" + items.slice(half).map(function (it, k) { return solHTML(it, half + k); }).join("") + "</div>" +
      "</div></div></div>";
  }

  /* ---------- 시트 맞춤: A4 한 장에 꽉 차게 글자 크기를 키우고, 넘치면 줄입니다 ---------- */
  function fitSheet(sheet) {
    if (sheet.classList) sheet.classList.remove("nt-spread");
    var fs0 = parseFloat(sheet.getAttribute("data-fs0") || "9.8");
    var fsm = parseFloat(sheet.getAttribute("data-maxfs") || "12.5");
    var fs = fs0, guard = 0;
    function set(v) { sheet.style.setProperty("--fs", v + "pt"); }
    set(fs);
    function over() {
      var cols = sheet.querySelectorAll(".v12-col");
      if (cols.length) {
        for (var i = 0; i < cols.length; i++) {
          if (cols[i].scrollHeight > cols[i].clientHeight + 1) return true;
          if (cols[i].scrollWidth > cols[i].clientWidth + 1) return true;
        }
        return false;
      }
      var b = sheet.querySelector(".v12-body");
      if (!b) return false;
      /* 지문은 flex 로 높이를 채우므로 안쪽 본문 높이로 넘침을 봅니다 */
      if (sheet.getAttribute("data-kind") === "p") {
        var pb = b.querySelector(".v12-pbody"), pv = b.querySelector(".v12-pvocab");
        var need = (pb ? pb.scrollHeight : 0) + (pv ? pv.offsetHeight + 10 : 0);
        return need > b.clientHeight + 1;
      }
      return !!(b && (b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1));
    }
    /* 빈 공간이 남으면 조금씩 키워 A4 한 장을 채웁니다 */
    while (fs < fsm && guard < 30) {
      var next = Math.round((fs + 0.2) * 10) / 10;
      set(next);
      if (over()) { set(fs); break; }
      fs = next;
      guard++;
    }
    /* 처음부터 넘치면 줄입니다 */
    guard = 0;
    while (over() && guard < 30) {
      fs = Math.round((fs - 0.2) * 10) / 10;
      set(fs);
      guard++;
    }
    sheet.setAttribute("data-fs", fs);
  }
  /* 개념 블록을 두 단에 고르게 나눠 담습니다 */
  function balanceCols(sheet) {
    var cols = sheet.querySelectorAll(".v12-col");
    if (cols.length !== 2) return;
    var blocks = Array.prototype.slice.call(cols[0].children).concat(Array.prototype.slice.call(cols[1].children));
    if (blocks.length < 3) return;
    var hs = blocks.map(function (b) {
      var cs = getComputedStyle(b);
      return b.getBoundingClientRect().height + (parseFloat(cs.marginBottom) || 0);
    });
    var total = hs.reduce(function (a, b) { return a + b; }, 0);
    var best = 1, bestDiff = Infinity;
    for (var i = 1; i < blocks.length; i++) {
      var s = 0, k = 0;
      for (k = 0; k < i; k++) s += hs[k];
      var diff = Math.abs(s - (total - s));
      if (diff < bestDiff) { bestDiff = diff; best = i; }
    }
    if (best === cols[0].children.length) return;
    cols[0].innerHTML = ""; cols[1].innerHTML = "";
    blocks.forEach(function (b, i) { cols[i < best ? 0 : 1].appendChild(b); });
  }
  /* 시트는 A4 실제 크기(793.7×1122.5px)로 한 번만 배치하고, 화면에는 transform 으로 줄여 보여 줍니다.
     zoom 은 글자 줄바꿈을 다시 계산해 인쇄와 화면이 달라지므로 쓰지 않습니다. */
  function ensureWraps(v) {
    Array.prototype.forEach.call(v.querySelectorAll(".v12-sheet"), function (s) {
      var p = s.parentElement;
      if (p && p.classList && p.classList.contains("v12-sheetwrap")) return;
      var w = document.createElement("div");
      w.className = "v12-sheetwrap";
      p.insertBefore(w, s);
      w.appendChild(s);
    });
  }
  function applyZoom() {
    var v = document.getElementById("v12Viewer");
    if (!v) return;
    ensureWraps(v);
    var avail = (v.clientWidth || 360) - 16;
    var z = (CUR && CUR.zoom === "big") ? 1 : Math.min(1, avail / A4W);
    Array.prototype.forEach.call(v.querySelectorAll(".v12-sheetwrap"), function (w) {
      w.style.width = Math.round(A4W * z * 100) / 100 + "px";
      w.style.height = Math.round(A4H * z * 100) / 100 + "px";
      var s = w.firstChild;
      if (s) s.style.transform = "scale(" + z + ")";
    });
    v.setAttribute("data-z", z < 0.999 ? "fit" : "one");
    var zbtn = document.getElementById("v12ZoomBtn");
    if (zbtn) zbtn.textContent = (CUR && CUR.zoom === "big") ? "🔍 전체" : "🔍 확대";
  }
  function postSheets() {
    var v = document.getElementById("v12Viewer");
    var root = document.querySelector(".v11");
    if (root) root.classList.add("v12-page");
    if (!v) return;
    var hold = document.getElementById("v12Hold");
    if (hold) hold.style.top = holderTop() + "px";
    ensureWraps(v);
    var sheets = Array.prototype.slice.call(v.querySelectorAll(".v12-sheet"));
    sheets.forEach(function (s) {
      s.style.transform = "none";
      s.style.setProperty("--fs", (s.getAttribute("data-fs0") || "9.8") + "pt");
    });
    sheets.forEach(function (s) { if (s.getAttribute("data-kind") === "c") balanceCols(s); });
    sheets.forEach(fitSheet);
    sheets.forEach(function (s) { if (s.getAttribute("data-kind") === "c") balanceCols(s); });
    sheets.forEach(fitSheet);
    markSpread(sheets);
    applyZoom();
  }
  /* 2026-12-21 #76585 — 요점정리 노트의 오른쪽 단 아래가 남으면 블록을 고르게 펼쳐 바닥을 맞춥니다 */
  function markSpread(sheets) {
    sheets.forEach(function (s) {
      if (!s.classList || !s.classList.contains("nt")) return;
      var rc = s.querySelectorAll(".v12-col")[1];
      var flag = false;
      if (rc) {
        var cr = rc.getBoundingClientRect();
        if (cr.height > 0) {
          var kids = rc.querySelectorAll(":scope > *");
          var last = kids.length ? kids[kids.length - 1] : null;
          if (last) {
            var lb = (last.getBoundingClientRect().bottom - cr.top) / cr.height;
            flag = lb < 0.95;
          }
        }
      }
      s.classList.toggle("nt-spread", flag);
    });
  }

  /* ---------- 단원 화면 ---------- */
  var CUR = null;
  function tabList(u) {
    var tabs = [{ k: "concept", n: "개념" }];
    if (u.passage) tabs.push({ k: "pass", n: "지문" });
    ["chk", "type", "deep"].forEach(function (k) { tabs.push({ k: k, n: kindName(k) }); });
    return tabs;
  }
  function tabsHTML(sub, g, sem, no, u, tab) {
    return "<nav class='v12-tabs' aria-label='단원 학습 단계'>" + tabList(u).map(function (x) {
      return "<a href='#/v12/" + sub + "/" + g + "/" + sem + "/" + no + "/" + x.k + "' class='" + (x.k === tab ? "on" : "") + "'>" + esc(x.n) + "</a>";
    }).join("") + "</nav>";
  }
  function isQuiz() { return CUR && (CUR.kind === "chk" || CUR.kind === "type" || CUR.kind === "deep") && !!(CUR.items || []).length; }
  function barHTML(sub, g, sem, no) {
    var second = "";
    if (isQuiz()) second = "<button type='button' class='v12-pbtn' id='v12AnsBtn' data-v12='ans'>" + (CUR.ans ? "📝 문제지" : "📄 정답·해설") + "</button>";
    else if (CUR.tab === "concept" && getActiveConceptBundleCard() && !(window.OLNOTES && OLNOTES.has(CUR.g, subName(CUR.sub)))) {
      second = "<button type='button' class='v12-pbtn sec2' data-v12='toggleconcept'>" + (CUR.forceTextConcept ? "🖼️ 그림 개념장" : "📝 텍스트 정리") + "</button>";
    }
    else if (CUR.tab === "concept" && CUR.u.passage) second = "<a class='v12-pbtn sec2' href='#/v12/" + sub + "/" + g + "/" + sem + "/" + no + "/pass'>📄 지문</a>";
    else if (CUR.tab === "pass") second = "<a class='v12-pbtn' href='#/v12/" + sub + "/" + g + "/" + sem + "/" + no + "/concept'>📄 개념</a>";
    /* 중·고등 요점정리 장 이동 */
    var noteNav = "";
    if (CUR.tab === "concept" && window.OLNOTES && !CUR.forceTextConcept && !junior(CUR.g)) {
      var nsn = subName(CUR.sub);
      if (OLNOTES.has(CUR.g, nsn)) {
        noteNav = OLNOTES.chipsHTML(CUR.g, nsn, { id: CUR.noteId || "", unit: (CUR.u && CUR.u.t) || "", sem: CUR.sem, no: CUR.no });
      }
    }
    var elemNav = "";
    var bundleNav = "";
    if (CUR.tab === "concept" && !CUR.forceTextConcept && !(window.OLNOTES && OLNOTES.has(CUR.g, subName(CUR.sub)))) {
      var cards = getSubjectConceptBundleCards();
      var activeCard = getActiveConceptBundleCard();
      if (cards.length > 1 && activeCard) {
        bundleNav = "<div class='v12-stat' style='gap:6px;flex-wrap:wrap;padding-top:4px;'>" +
          cards.map(function (cd) {
            var isAct = cd.id === activeCard.id;
            return "<button type='button' data-v12='bundle' data-bid='" + esc(cd.id) + "' style='" +
              (isAct ? "background:#1B44B8;color:#fff;border-color:#1B44B8;" : "") + "'>" +
              esc((cd.range || cd.semester || "개념장")) + "</button>";
          }).join("") +
        "</div>";
      }
    }
    /* 2026-12-21 #78496 — 개념 화면은 🖨️ 인쇄 · ⬇️ 다운로드 · 📤 공유 3버튼으로 통일 */
    if (CUR.tab === "concept") {
      return "<div class='v12-pbar v12-pbar3'>" +
        "<button type='button' class='v12-pbtn main' data-v12='print'>🖨️ 인쇄</button>" +
        "<button type='button' class='v12-pbtn dl' data-v12='png' aria-label='이미지 다운로드'>⬇️ 다운로드</button>" +
        "<button type='button' class='v12-pbtn sh' data-v12='share' aria-label='공유하기'>" + ((window.OL && OL.ICONS && OL.ICONS.share) ? OL.ICONS.share : "") + "공유하기</button>" +
      "</div>" + noteNav + elemNav + bundleNav;
    }
    return "<div class='v12-pbar'>" +
      "<button type='button' class='v12-pbtn main' data-v12='print'>🖨️ A4 인쇄</button>" +
      second +
      "<button type='button' class='v12-pbtn png' data-v12='png' aria-label='PNG로 저장'>📥 PNG</button>" +
    "</div>" + noteNav + elemNav + bundleNav;
  }
  function statHTML() {
    if (isQuiz()) {
      var s = scoreNow() || { ok: 0, total: (CUR.items || []).length };
      return "<div class='v12-stat'><b id='v12Score'>" + s.ok + " / " + s.total + "</b><span>정답</span>" +
        "<span class='dot'>·</span><span>" + esc(kindName(CUR.kind)) + " " + s.total + "문항</span>" +
        "<button type='button' data-v12='reset'>다시 풀기</button>" +
        "<button type='button' id='v12ZoomBtn' class='zoom' data-v12='zoom'>🔍 확대</button></div>";
    }
    var pages = 1;
    if (CUR.tab === "concept" && window.OLNOTES && !CUR.forceTextConcept) {
      var ncnt = OLNOTES.pagesOf(CUR.g, subName(CUR.sub), { id: CUR.noteId || "", unit: (CUR.u && CUR.u.t) || "", sem: CUR.sem, no: CUR.no });
      if (ncnt) pages = ncnt;
    }
    return "<div class='v12-stat'><b>A4 " + (pages > 1 ? pages + "장" : (CUR.passPages > 1 ? CUR.passPages + "장" : "한 장")) + "</b><span>·</span><span>좌우 2단 · " +
      (CUR.tab === "concept" ? "개념 정리" : "지문" + (CUR.passPages > 1 ? " " + CUR.passPages + "쪽" : "")) + "</span>" +
      "<button type='button' id='v12ZoomBtn' class='zoom' data-v12='zoom'>🔍 확대</button>" +
      (CUR.tab === "concept" && !isQuiz() ? (function () {
        var sec = "";
        if (getActiveConceptBundleCard() && !(window.OLNOTES && OLNOTES.has(CUR.g, subName(CUR.sub)))) {
          sec = "<button type='button' data-v12='toggleconcept'>" + (CUR.forceTextConcept ? "🖼️ 그림 개념장" : "📝 텍스트 정리") + "</button>";
        } else if (CUR.u && CUR.u.passage) {
          sec = "<a class='v12-statlink' href='#/v12/" + CUR.sub + "/" + CUR.g + "/" + CUR.sem + "/" + CUR.no + "/pass'>📄 지문</a>";
        }
        return sec;
      })() : "") +
      "</div>";
  }
  function actionsHTML(sub, g, sem, no) {
    if (isQuiz()) {
      return "<div class='v12-actions'>" +
        "<button type='button' class='v12-btn' data-v12='reset'>다시 풀기</button>" +
        "<button type='button' class='v12-btn primary' data-v12='savewrong'>📊 오답분석</button>" +
      "</div><div class='v12-done' id='v12Done' hidden></div>";
    }
    if (CUR.tab === "concept") {
      return "<div class='v12-actions'>" +
        (CUR.u.passage ? "<a class='v12-btn' href='#/v12/" + sub + "/" + g + "/" + sem + "/" + no + "/pass'>📄 지문 보기</a>" : "") +
        "<a class='v12-btn primary' href='#/v12/" + sub + "/" + g + "/" + sem + "/" + no + "/chk'>개념 확인 20문제 ›</a>" +
      "</div>";
    }
    return "<div class='v12-actions'><a class='v12-btn primary' href='#/v12/" + sub + "/" + g + "/" + sem + "/" + no + "/chk'>문제 풀기 ›</a></div>";
  }
  function docHTML() {
    if (!CUR) return "";
    if (CUR.ans) return answerSheet();
    if (CUR.tab === "concept") return conceptSheet();
    if (CUR.tab === "pass") return passageSheet();
    return problemSheets();
  }
  /* 단원 요점정리(개념 화면) 바로 아래 '📺 관련 수업 영상' (2026-12-26 대표님 지시) */
  function unitVideosHTML(sub, g, sem, no) {
    if (!window.OLVID || !window.OLVID.unitHTML || !CUR || !CUR.u) return "";
    var u = CUR.u;
    return window.OLVID.unitHTML({
      id: uidOf(sub, g, sem, no), t: u.t || "", keys: u.keys || [],
      facts: (u.facts || []).map(function (f) { return { t: f.t }; })
    }, { sub: sub, gid: g, subName: subName(sub), gName: gradeName(g, sub), sem: sem, no: no, strictUnit: junior(g) });
  }
  function paintUnit(sub, g, sem, no, wantTab, d) {
    var uid = uidOf(sub, g, sem, no);
    var u = (d.units || {})[uid];
    if (!u) {
      return shell("<div class='v12-empty'><b>단원을 찾지 못했어요.</b><p>" + esc(gradeName(g, sub)) + " " + sem + "학기 " + no +
        "단원이 없습니다.</p><a class='v12-btn primary' href='#/v12/" + sub + "/" + g + "'>단원 목록</a></div>",
        { tab: "grade", back: true, title: "단원" });
    }
    if (junior(g)) lsave(KEY_ELEMG, g);
    var tab = "concept";
    tabList(u).forEach(function (x) { if (x.k === wantTab) tab = wantTab; });

    CUR = { sub: sub, g: g, sem: sem, no: no, uid: uid, u: u, d: d, tab: tab, kind: tab, key: "", items: null, zoom: "fit", ans: false, ctx: "unit", passPages: 1 };
    if (tab === "pass" && u.passage && (d.passages || {})[u.passage]) CUR.passPages = passPageCount(d.passages[u.passage]);
    var st = (tab === "concept" || tab === "pass") ? null : (d.sets || {})[uid + ":" + tab];
    if (st && st.items) { CUR.items = st.items; CUR.key = uid + ":" + tab; }

    var body =
      "<div class='v12-hold' id='v12Hold' style='top:" + holderTop() + "px'>" +
        tabsHTML(sub, g, sem, no, u, tab) + barHTML(sub, g, sem, no) + statHTML() +
      "</div>" +
      "<div class='v12-viewer' id='v12Viewer'>" + docHTML() + "</div>" +
      (tab === "concept" ? unitVideosHTML(sub, g, sem, no) : "") +
      actionsHTML(sub, g, sem, no) +
      unitNav(sub, g, sem, no);
    shell(body, { tab: "grade", back: true, title: u.t });
    postSheets();
    return true;
  }

  function unitNav(sub, g, sem, no) {
    var list = unitsOf(sub, g, sem);
    var i = -1;
    list.forEach(function (x, k) { if (x.no === no) i = k; });
    var p = i > 0 ? list[i - 1] : null;
    var n = i >= 0 && i < list.length - 1 ? list[i + 1] : null;
    var other = sem === 1 ? 2 : 1;
    var ol = unitsOf(sub, g, other);
    return "<div class='v12-unav'>" +
      (p ? "<a href='#/v12/" + sub + "/" + g + "/" + sem + "/" + p.no + "'>‹ " + esc(p.t) + "</a>" : "<span></span>") +
      "<a class='all' href='#/v12/" + sub + "/" + g + "'>1·2학기 전체</a>" +
      (n ? "<a href='#/v12/" + sub + "/" + g + "/" + sem + "/" + n.no + "'>" + esc(n.t) + " ›</a>"
        : ol.length ? "<a href='#/v12/" + sub + "/" + g + "/" + other + "/" + ol[0].no + "'>" + other + "학기 1단원 ›</a>" : "<span></span>") +
      "</div>";
  }

  /* ---------------- 오답 노트 ---------------- */
  function saveWrong() {
    if (!CUR || !CUR.items) return;
    var picks = PICKS[CUR.key] || {};
    var items = [], nos = [], byCon = {};
    CUR.items.forEach(function (it, i) {
      if (picks[i] != null && picks[i] !== it.a) {
        nos.push(i + 1);
        items.push({ q: it.q, ch: it.ch, a: it.a, sol: it.sol, sk: it.sk, con: it.con, u: it.u, fm: it.fm });
        var c = it.con || it.sk || "기타";
        byCon[c] = (byCon[c] || 0) + 1;
      }
    });
    if (!nos.length) { toast("틀린 문제가 없어요. 완벽합니다!"); return; }
    var label = (!CUR.g && !CUR.sub) ? CUR.u.t
      : [CUR.g ? gradeName(CUR.g, CUR.sub) : "", CUR.sub ? subName(CUR.sub) : "", CUR.u.t, kindName(CUR.kind)]
        .filter(function (x) { return !!x; }).join(" · ");
    pushWrong({
      id: "w" + Date.now(), ts: new Date().toISOString(),
      sub: CUR.sub, g: CUR.g, sem: CUR.sem, no: CUR.no, uid: CUR.uid, unit: CUR.u.t, kind: CUR.kind,
      label: label,
      wrong: nos, byCon: byCon, items: items
    });
  }
  function pushWrong(rec) {
    var list = wrongList();
    var sig = function (r) { return r.uid + "|" + r.kind + "|" + (r.wrong || []).join(","); };
    var idx = -1;
    list.forEach(function (r, i) { if (sig(r) === sig(rec)) idx = i; });
    if (idx >= 0) list[idx] = rec; else list.unshift(rec);
    lsave(KEY_WRONG, list.slice(0, 60));
    toast("오답 노트에 저장했어요 · " + (rec.wrong || []).length + "문항");
  }
  function paintWrong(id) {
    if (id) return paintWrongOne(id);
    var list = wrongList(), wk = weakOf();
    var totalWrong = list.reduce(function (n, r) { return n + (r.wrong || []).length; }, 0);
    var recs = list.map(function (r) {
      return "<div class='v12-rec'>" +
        "<div class='h'><b>" + esc(r.label || r.unit) + "</b><em>" + dstr(r.ts) + "</em></div>" +
        "<div class='b'>틀린 번호 <b>" + (r.wrong || []).join(", ") + "</b> · " + (r.wrong || []).length + "문항</div>" +
        "<div class='b tags'>" + Object.keys(r.byCon || {}).map(function (c) {
          return "<span class='tag'>" + esc(c) + " " + r.byCon[c] + "</span>";
        }).join("") + "</div>" +
        "<div class='v12-rowbtns'><a class='v12-mini primary' href='#/v12/wrong/" + r.id + "'>다시 풀기</a>" +
        "<button class='v12-mini' data-v12='delwrong' data-id='" + r.id + "'>삭제</button></div>" +
      "</div>";
    }).join("");
    var body =
      crumbs(["<a href='#/v12'>전과목</a>", "<b>오답 노트</b>"]) +
      "<div class='v12-kpi'><div><b>" + list.length + "</b><span>기록</span></div>" +
        "<div><b>" + totalWrong + "</b><span>틀린 문항</span></div>" +
        "<div><b>" + wk.length + "</b><span>약점 개념</span></div></div>" +
      (wk.length ? "<div class='v12-weak'><b>약점 개념</b><div>" + wk.slice(0, 10).map(function (x) {
        return "<span class='tag'>" + esc(x.c) + " " + x.n + "</span>";
      }).join("") + "</div></div>" : "") +
      (list.length ? "<div class='v12-rowbtns'><a class='v12-btn primary' href='#/v12/retry'>🎯 틀린 유형 다시 뽑기 (20문항)</a></div>" : "") +
      "<div class='v12-sec-h'><h2>저장한 오답</h2><small>" + list.length + "건</small></div>" +
      (list.length ? recs : "<div class='v12-empty'><b>아직 저장한 오답이 없습니다.</b><p>문제를 풀다가 <b>오답분석</b>을 누르면 이곳에 쌓입니다.</p><a class='v12-btn primary' href='#/v12'>단원 학습하러 가기</a></div>") +
      "<div class='v12-note'>오답은 이 기기에 저장됩니다. 약점 개념을 모아 <b>틀린 유형 다시 뽑기</b>로 복습할 수 있어요.</div>";
    return shell(body, { tab: "grade", back: true, title: "오답 노트" });
  }
  function quizPage(body) {
    return "<div class='v12-hold' id='v12Hold' style='top:" + holderTop() + "px'>" +
        barHTML() + statHTML() +
      "</div>" +
      "<div class='v12-viewer' id='v12Viewer'>" + docHTML() + "</div>" +
      "<div class='v12-actions'>" +
        "<button type='button' class='v12-btn' data-v12='reset'>다시 풀기</button>" +
        "<button type='button' class='v12-btn primary' data-v12='savewrong'>📊 오답분석</button>" +
      "</div><div class='v12-done' id='v12Done' hidden></div>" + body;
  }
  function paintWrongOne(id) {
    var r = null;
    wrongList().forEach(function (x) { if (x.id === id) r = x; });
    if (!r) return shell("<div class='v12-empty'><b>오답 기록을 찾지 못했어요.</b><a class='v12-btn primary' href='#/v12/wrong'>오답 노트</a></div>", { tab: "grade", back: true, title: "오답" });
    var key = "wr:" + r.id;
    CUR = { sub: r.sub, g: r.g, sem: r.sem, no: r.no, uid: r.uid, u: { t: r.unit, keys: [] }, kind: r.kind, key: key, items: r.items || [], zoom: "fit", ans: false, ctx: "wrong" };
    var body =
      crumbs(["<a href='#/v12/wrong'>오답 노트</a>", "<b>다시 풀기</b>"]) +
      "<div class='v12-whead'><b>" + esc(r.label) + "</b><small>" + dstr(r.ts) + " · 틀린 번호 " + (r.wrong || []).join(", ") + "</small></div>" +
      quizPage("");
    shell(body, { tab: "grade", back: true, title: "오답 다시 풀기" });
    postSheets();
    return true;
  }
  function paintRetry() {
    var cur = ls(KEY_RETRY, null);
    var body = crumbs(["<a href='#/v12/wrong'>오답 노트</a>", "<b>틀린 유형 다시 뽑기</b>"]);
    if (cur && cur.items && cur.items.length) {
      CUR = { sub: "", g: "", sem: 0, no: 0, uid: "", u: { t: cur.label || "틀린 유형", keys: [] }, d: {}, tab: "type", kind: "type", key: "rt", items: cur.items, zoom: "fit", ans: false, ctx: "retry" };
      body += "<div class='v12-whead'><b>🎯 틀린 유형 다시 뽑기</b><small>" + cur.items.length + "문항 · " + dstr(cur.ts) + "</small></div>" +
        quizPage("<div class='v12-actions'><button class='v12-btn' data-v12='rebuild'>🔄 다시 뽑기</button><a class='v12-btn' href='#/v12/wrong'>오답 노트</a></div>");
    } else {
      body += "<div class='v12-loading'><span class='sp'></span><b>틀린 유형을 모으는 중…</b><small>저장한 오답의 약점 개념으로 새 문제를 뽑습니다.</small></div>";
    }
    shell(body, { tab: "grade", back: true, title: "틀린 유형 다시 뽑기" });
    if (cur && cur.items && cur.items.length) postSheets();
    return true;
  }
  function buildRetry() {
    var recs = wrongList();
    if (!recs.length) return Promise.resolve(null);
    var weak = {};
    recs.forEach(function (r) { Object.keys(r.byCon || {}).forEach(function (c) { weak[c] = (weak[c] || 0) + r.byCon[c]; }); });
    var cons = Object.keys(weak).sort(function (a, b) { return weak[b] - weak[a]; });
    var keys = [];
    recs.forEach(function (r) { if (r.g && r.sub) { var k = r.sub + "-" + r.g; if (keys.indexOf(k) < 0) keys.push(k); } });
    return Promise.all(keys.map(function (k) {
      var p = k.split("-");
      return loadData(p[0], p[1]).catch(function () { return null; });
    })).then(function (ds) {
      var avoid = {}, seen = {}, pool = [];
      recs.forEach(function (r) { (r.items || []).forEach(function (it) { avoid[it.q] = 1; }); });
      ds.forEach(function (d) {
        if (!d) return;
        Object.keys(d.sets || {}).forEach(function (sk) {
          (d.sets[sk].items || []).forEach(function (it) {
            if (cons.indexOf(it.con) >= 0 || cons.indexOf(it.sk) >= 0) pool.push(it);
          });
        });
      });
      var picked = [];
      cons.forEach(function (c) {
        pool.forEach(function (it) {
          if (picked.length >= 20) return;
          if (it.con !== c && it.sk !== c) return;
          if (avoid[it.q] || seen[it.q]) return;
          seen[it.q] = 1; picked.push(it);
        });
      });
      pool.forEach(function (it) { if (picked.length >= 20 || avoid[it.q] || seen[it.q]) return; seen[it.q] = 1; picked.push(it); });
      recs.forEach(function (r) {
        (r.items || []).forEach(function (it) { if (picked.length < 20 && !seen[it.q]) { seen[it.q] = 1; picked.push(it); } });
      });
      var out = { ts: new Date().toISOString(), label: "틀린 유형 다시 뽑기", items: picked };
      lsave(KEY_RETRY, out);
      return out;
    });
  }

  /* ---------------- 인쇄: 화면에 보이는 A4 시트를 그대로 ---------------- */
  var printing = false;
  function doPrint() {
    var v = document.getElementById("v12Viewer");
    if (!v) return;
    printing = true;
    document.body.classList.add("v12-printmode");
    document.body.classList.add("v12-active");
    var done = function () {
      printing = false;
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done);
    /* 안드로이드 인쇄 스풀러가 뜨기 전 클래스가 풀리지 않도록 v12-active / v12-printmode를 유지합니다. */
    requestAnimationFrame(function () {
      setTimeout(function () {
        try { window.print(); } catch (e) { toast("이 브라우저에서는 인쇄를 열 수 없어요. 📥 PNG로 저장해 주세요."); }
        setTimeout(function () { printing = false; }, 1500);
      }, 60);
    });
  }

  /* ---------------- PNG 저장 (인쇄가 막히는 앱 안 브라우저용) ---------------- */
  /* 2026-12-21 #76585 — A4 300dpi급(3배) 벡터 재렌더로 저장:
     글자와 SVG 도식이 확대해도 깨지지 않게, foreignObject 안에서 3배로 한 번 더 그립니다. */
  var cssText = null;
  var SHEET_CSSS = ["assets/css/v12lab.css?v=20261207-7", "assets/css/notes.css?v=20261221-1", "assets/css/notes-big.css?v=20261221-1"];
  function b64(buf) {
    var bin = "", bytes = new Uint8Array(buf), CH = 0x8000;
    for (var i = 0; i < bytes.length; i += CH) { bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH)); }
    return btoa(bin);
  }
  function sheetCss() {
    if (cssText != null) return Promise.resolve(cssText);
    return Promise.all(SHEET_CSSS.map(function (u) {
      if (u.indexOf("notes-big") >= 0) return Promise.resolve("");
      return fetch(u, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; });
    })).then(function (arr) {
      var t = arr.join("\n");
      return fetch("assets/fonts/PretendardVariable.woff2", { credentials: "same-origin" })
        .then(function (r) { return r.ok ? r.arrayBuffer() : null; }).catch(function () { return null; })
        .then(function (buf) {
          if (buf) {
            var u = "data:font/woff2;base64," + b64(buf);
            t = t.replace(/url\(["']?(?:\.\.\/fonts\/|assets\/fonts\/)?PretendardVariable\.woff2["']?\)/g, "url(" + u + ")");
            if (t.indexOf("data:font/woff2") < 0) {
              t = "@font-face{font-family:'Pretendard Variable';src:url(" + u + ") format('woff2');font-weight:45 920;font-display:block;}\n" +
                  "@font-face{font-family:'Pretendard';src:url(" + u + ") format('woff2');font-weight:45 920;font-display:block;}\n" + t;
            }
          }
          cssText = t;
          return t;
        });
    });
  }
  function pngName(no, base) {
    var nm = base || (CUR && CUR.u && CUR.u.t ? CUR.u.t : "학습지");
    var name = "삼둥올백_" + nm + (no > 1 ? "_" + no : "") + ".png";
    return name.replace(/[\\/:*?"<>|]/g, "_").slice(0, 80);
  }
  function downloadOneBlob(b, name) {
    var a = document.createElement("a");
    a.download = name;
    a.href = URL.createObjectURL(b);
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  /* 화면의 모든 A4 시트를 PNG blob으로 (다운로드·공유가 같이 쓴다) */
  function collectPngBlobs() {
    var v = document.getElementById("v12Viewer");
    if (!v) return Promise.reject(new Error("no viewer"));
    var sheets = Array.prototype.slice.call(v.querySelectorAll(".v12-sheet"));
    if (!sheets.length) return Promise.reject(new Error("no sheet"));
    return sheetCss().then(function (css) {
      var out = [];
      var chain = Promise.resolve();
      sheets.forEach(function (s) {
        chain = chain.then(function () {
          return sheetBlob(s, css).then(function (b) { out.push(b); });
        });
      });
      return chain.then(function () { return out; });
    });
  }
  function savePng(base) {
    toast("이미지를 만드는 중…");
    collectPngBlobs().then(function (blobs) {
      blobs.forEach(function (b, i) { downloadOneBlob(b, pngName(i + 1, base)); });
      toast(blobs.length ? "이미지 " + blobs.length + "장을 다운로드했어요" : "저장할 시트가 없어요");
    }).catch(function () {
      toast("저장이 안 되면 🖨️ 인쇄를 눌러 주세요");
    });
  }
  /* 2026-12-24 · 공유 통일 — 3대 앱 공용 공유 시트(BDShare, assets/js/share.js)
     카톡 피드 카드(그림 + [공부하러 가기] 버튼) · 이미지로 보내기 · 링크 복사 · 이미지 저장
     (2026-12-21 #78496 의 navigator.share 직접 호출은 공용 모듈을 못 읽은 경우의 예비 경로) */
  function sharePng(base) {
    var nm = base || (CUR && CUR.u && CUR.u.t ? CUR.u.t : "");
    var title = nm ? nm + " · 삼둥올백" : (document.title || "삼둥올백");
    var link = location.href;
    var ogUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "assets/og-share.png?v=5";
    if (window.BDShare) {
      var cached = null;
      function getBlobs() {
        if (cached) return Promise.resolve(cached);
        return collectPngBlobs().then(function (bs) { cached = bs; return bs; });
      }
      window.BDShare.open({
        title: "공유하기",
        sub: title,
        accent: "#2B5CE6",
        link: link,
        card: { title: title, description: "삼둥올백 A4 학습지 — 버튼을 누르면 이 화면이 앱으로 열려요", link: link, buttonTitle: "공부하러 가기", imageUrl: ogUrl },
        getFile: function () {
          return getBlobs().then(function (bs) { return bs.length ? new File([bs[0]], pngName(1, base), { type: "image/png" }) : null; });
        },
        onPhoto: function () {
          getBlobs().then(function (bs) {
            if (!bs.length) return;
            var files = bs.map(function (b, i) { return new File([b], pngName(i + 1, base), { type: "image/png" }); });
            var canF = navigator.share && (!navigator.canShare || navigator.canShare({ files: files }));
            if (canF) {
              navigator.share({ files: files, title: title }).catch(function (err) {
                if (err && err.name === "AbortError") return;
                bs.forEach(function (b, i) { downloadOneBlob(b, pngName(i + 1, base)); });
                toast("공유가 되지 않아 이미지로 저장했어요");
              });
            } else {
              bs.forEach(function (b, i) { downloadOneBlob(b, pngName(i + 1, base)); });
              toast("공유 대신 이미지로 저장했어요");
            }
          }).catch(function () { toast("공유할 이미지를 만들지 못했어요"); });
          return true;
        },
        onSave: function () { savePng(base); return true; },
        saveLabel: "이미지 저장",
        saveSub: "A4 학습지 PNG로 저장해요",
        photoLabel: "이미지로 보내기",
        photoSub: "휴대폰 공유창(카톡·문자·인스타)에 이미지로 보내요",
        photoTitle: title,
        photoText: title + "\n" + link,
        toast: toast
      });
      return;
    }
    if (!(navigator.share && navigator.canShare && window.File)) {
      toast("이 브라우저는 공유를 지원하지 않아 다운로드로 저장했어요");
      savePng(base);
      return;
    }
    toast("공유할 이미지를 만드는 중…");
    collectPngBlobs().then(function (blobs) {
      var files = blobs.map(function (b, i) { return new File([b], pngName(i + 1, base), { type: "image/png" }); });
      if (!navigator.canShare({ files: files })) {
        blobs.forEach(function (b, i) { downloadOneBlob(b, pngName(i + 1, base)); });
        toast("공유 대신 이미지로 저장했어요");
        return;
      }
      return navigator.share({ files: files, title: title }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        blobs.forEach(function (b, i) { downloadOneBlob(b, pngName(i + 1, base)); });
        toast("공유가 되지 않아 이미지로 저장했어요");
      });
    }).catch(function () {
      toast("공유할 이미지를 만들지 못했어요");
    });
  }
  function sheetBlob(sheet, css) {
    return new Promise(function (ok, no2) {
      var w = 794, h = 1123, scale = 3;   /* 2382×3369px — A4 300dpi급 */
      var clone = sheet.cloneNode(true);
      clone.style.transform = "none";
      clone.style.transformOrigin = "0 0";
      clone.style.position = "static";
      clone.style.boxShadow = "none";
      clone.style.borderRadius = "0";
      clone.style.margin = "0";
      var inner = "<div xmlns='http://www.w3.org/1999/xhtml' style='width:" + w + "px;height:" + h + "px;background:#fff;overflow:hidden;transform:scale(" + scale + ");transform-origin:0 0'>" +
        (css ? "<style>" + css + "</style>" : "") + clone.outerHTML + "</div>";
      var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='" + (w * scale) + "' height='" + (h * scale) + "'>" +
        "<foreignObject x='0' y='0' width='" + (w * scale) + "' height='" + (h * scale) + "'>" + inner + "</foreignObject></svg>";
      var img = new Image();
      img.onload = function () {
        try {
          var c = document.createElement("canvas");
          c.width = w * scale; c.height = h * scale;
          var g = c.getContext("2d");
          g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
          g.drawImage(img, 0, 0, w * scale, h * scale);
          c.toBlob(function (b) { if (!b) { no2(); return; } ok(b); }, "image/png");
        } catch (e) { no2(); }
      };
      img.onerror = function () { no2(); };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
  }

  /* ---------------- 채점 ---------------- */
  function scoreNow() {
    if (!CUR || !CUR.items) return null;
    var picks = PICKS[CUR.key] || {}, answered = 0, ok = 0;
    CUR.items.forEach(function (it, i) { if (picks[i] != null) { answered++; if (picks[i] === it.a) ok++; } });
    return { answered: answered, ok: ok, total: CUR.items.length };
  }
  function nextHref() {
    if (!CUR || !CUR.sub || !CUR.g) return "";
    if (CUR.kind === "chk") return "#/v12/" + CUR.sub + "/" + CUR.g + "/" + CUR.sem + "/" + CUR.no + "/type";
    if (CUR.kind === "type") return "#/v12/" + CUR.sub + "/" + CUR.g + "/" + CUR.sem + "/" + CUR.no + "/deep";
    return "";
  }
  function refreshScore() {
    var s = scoreNow();
    if (!s) return;
    var box = document.getElementById("v12Score");
    if (box) box.textContent = s.answered ? s.ok + " / " + s.total : "0 / " + s.total;
    var done = document.getElementById("v12Done");
    if (!done) return;
    if (s.answered === s.total) {
      var msg = s.ok >= s.total * 0.9 ? "아주 잘했어요! 다음 단계로" : s.ok >= s.total * 0.6 ? "좋아요. 틀린 문제만 다시 보면 완성" : "개념을 다시 보고 한 번 더!";
      var href = nextHref();
      done.hidden = false;
      done.innerHTML = "<div class='v12-scorebox'><div class='muted'>" + esc(CUR.u.t) + " · " + esc(kindName(CUR.kind)) + " " + s.total + "문항</div>" +
        "<div class='big'>" + s.ok + " / " + s.total + "</div><p>" + msg + "</p>" +
        (href ? "<a class='v12-btn primary' href='" + href + "'>다음 단계 · " + (CUR.kind === "chk" ? "유형 20" : "심화 20") + " ›</a>" : "") +
        "</div>";
    } else {
      done.hidden = true;
      done.innerHTML = "";
    }
  }
  function pick(qi, oi) {
    if (!CUR || !CUR.items) return;
    var it = CUR.items[qi]; if (!it) return;
    var key = CUR.key;
    PICKS[key] = PICKS[key] || {};
    if (PICKS[key][qi] != null) return;
    PICKS[key][qi] = oi;
    lsave(KEY_PICKS, PICKS);
    if (reports && CUR.ctx === "unit" && scoreNow().answered === CUR.items.length) reports.complete(CUR);
    var card = document.querySelector(".v12-sq[data-i='" + qi + "']");
    if (card) {
      Array.prototype.forEach.call(card.querySelectorAll("button[data-o]"), function (b) {
        var j = Number(b.getAttribute("data-o"));
        b.classList.remove("ok", "no");
        if (j === it.a) b.classList.add("ok");
        else if (j === oi) b.classList.add("no");
      });
    }
    refreshScore();
  }
  function renderViewer() {
    var v = document.getElementById("v12Viewer");
    if (!v || !CUR) return;
    v.innerHTML = docHTML();
    postSheets();
    var b = document.getElementById("v12AnsBtn");
    if (b) b.textContent = CUR.ans ? "📝 문제지" : "📄 정답·해설";
    refreshScore();
  }

  /* ---------------- 라우터 ---------------- */
  var seq = 0;
  /* ==========================================================
     수능·모평 — 고3 화면에서 바로 들어가는 수능 대비
     (과거 v11 '고등 > 수능·모평' 과정·개념장 h3-csat 복구)
     ========================================================== */
  var CSAT_AREAS = [
    { id: "kor", n: "국어", d: "독서 · 문학 · 화법과 작문 · 언어와 매체", m: "45문항 · 80분",
      note: ["h3", "국어"], sub: "kor", g: "h3" },
    { id: "math", n: "수학", d: "확률과 통계 / 미적분 / 기하 중 택1", m: "30문항 · 100분",
      note: ["h3", "수학"], sub: "math", g: "h3" },
    { id: "eng", n: "영어", d: "듣기 17문항 + 읽기 28문항", m: "45문항 · 70분",
      note: ["h3", "영어"], sub: "eng", g: "h3" },
    { id: "his", n: "한국사", d: "필수 응시 · 등급만 반영", m: "20문항 · 30분",
      note: ["h1", "한국사"], sub: "his", g: "h1", unitLabel: "한국사 단원", btnLabel: "✏️ 고1 한국사 단원" },
    { id: "tamgu", n: "탐구", d: "사회·과학탐구 2과목 (또는 직업탐구)", m: "과목당 20문항 · 30분",
      groups: [
        { n: "사회탐구", d: "한국지리 · 세계사", note: ["h3", "사회"], sub: "soc", g: "h3", also: [{ sub: "wh", g: "h3" }] },
        { n: "과학탐구", d: "생명과학", note: ["h3", "과학"], sub: "sci", g: "h3" }
      ] }
  ];
  var csatArea = 0;
  /* 과목 → 수능·모평 화면에서 바로 열 영역 (2026-12-21 #76322 고3(수능) 복원) */
  var CSAT_AREA_OF = { kor: "kor", math: "math", eng: "eng", soc: "his", his: "his", wh: "tamgu", sci: "tamgu" };
  function csatUnits(a) {
    if (a.unitTitle) {
      return (IDX.units || []).filter(function (u) {
        return u.sub === a.sub && u.g === a.g && String(u.t).indexOf(a.unitTitle) >= 0;
      }).sort(function (x, y) { return x.sem - y.sem || x.no - y.no; });
    }
    var out = unitsOf(a.sub, a.g, 1).concat(unitsOf(a.sub, a.g, 2));
    (a.also || []).forEach(function (x) { out = out.concat(unitsOf(x.sub, x.g, 1), unitsOf(x.sub, x.g, 2)); });
    return out;
  }
  function csatLinks(o) {
    var out = "";
    if (window.OLNOTES && OLNOTES.has(o.note[0], o.note[1])) {
      out += "<a class='v12-btn' href='#/concept/" + o.note[0] + "/" + encodeURIComponent(o.note[1]) + "'>📄 요점정리</a>";
    }
    out += "<a class='v12-btn' href='#/v12/" + o.sub + "/" + o.g + "'>" + (o.btnLabel || "✏️ 단원 문제") + "</a>";
    return "<div class='v12-csat-links'>" + out + "</div>";
  }
  function csatUnitList(a) {
    var units = csatUnits(a);
    if (!units.length) return "<div class='v12-empty sm'>이 영역의 단원이 없습니다.</div>";
    return "<div class='v12-ulist'>" + units.map(function (u) {
      return "<a class='v12-u' href='#/v12/" + (u.sub || a.sub) + "/" + a.g + "/" + u.sem + "/" + u.no + "'>" +
        "<span class='no'>" + u.no + "</span>" +
        "<span class='tx'><b>" + esc(u.t) + "</b><small>" + (u.keys || []).slice(0, 3).map(esc).join(" · ") + "</small></span>" +
        "<span class='meta'><i class='q'>" + u.sem + "학기</i><i class='g'>›</i></span></a>";
    }).join("") + "</div>";
  }
  /* 고른 영역의 내용 — 요약·바로가기·그 영역 단원(문제) 목록 */
  function csatPanel(area) {
    var a = CSAT_AREAS[area] || CSAT_AREAS[0];
    if (a.groups) {
      return a.groups.map(function (gr, gi) {
        return "<section class='v12-half " + (gi === 0 ? "a" : "b") + "'>" +
          "<header><b>" + esc(gr.n) + "</b><span>" + esc(gr.d) + " · " + csatUnits(gr).length + "단원</span></header>" +
          "<div class='v12-csat-pad'>" + csatLinks(gr) + "</div>" + csatUnitList(gr) + "</section>";
      }).join("");
    }
    return "<div class='v12-csat-top'><b>" + esc(a.n) + "</b><span>" + esc(a.m) + "</span></div>" +
      "<div class='v12-csat-d'>" + esc(a.d) + "</div>" +
      csatLinks(a) +
      "<section class='v12-half a'><header><b>" + esc(a.unitLabel || (a.n + " 단원")) + "</b><span>" + csatUnits(a).length + "단원 · 1·2학기</span></header>" +
      csatUnitList(a) + "</section>";
  }
  function paintCsat(q) {
    if (q && q.get) {
      var want = q.get("area");
      if (want) CSAT_AREAS.forEach(function (a, i) { if (a.id === want) csatArea = i; });
    }
    CUR = null;
    var notes = (window.OLNOTES && window.OLNOTES.has("h3", "수능")) ? window.OLNOTES.sheetsHTML("h3", "수능") : "";
    var tabs = CSAT_AREAS.map(function (a, i) {
      return "<button type='button' class='v12-csat-tab" + (i === csatArea ? " on" : "") + "' data-v12='csatarea' data-i='" + i + "' aria-pressed='" + (i === csatArea ? "true" : "false") + "'>" + esc(a.n) + "</button>";
    }).join("");
    var flow = "<details class='v12-csat-flow'><summary><b>모평·수능 흐름</b><span>6월 · 9월 · 11월</span></summary><div class='v12-ulist'>" +
      [["6월 모의평가", "실제 수능과 가장 비슷한 첫 시험 — 약점 파악"],
       ["9월 모의평가", "수능 출제 기관이 내는 마지막 모평 — 목표 등급 점검"],
       ["11월 수능", "셋째 주 목요일에 실시 — 시간 배분·마킹 연습"],
       ["EBS 수능특강 · 수능완성", "수능과 연계되는 교재 — 지문·자료 우선 정리"]].map(function (r, i) {
        return "<div class='v12-u'><span class='no'>" + (i + 1) + "</span><span class='tx'><b>" + esc(r[0]) + "</b><small>" + esc(r[1]) + "</small></span><span class='meta'><i class='g'>·</i></span></div>";
      }).join("") + "</div></details>";
    var body =
      crumbs(["<a href='#/v12'>전과목</a>", "<a href='#/v12/kor/h3'>고3</a>", "<b>수능·모평</b>"]) +
      "<div class='v12-split-head'><div><b>🎯 수능·모평</b><small>영역별 문항·시간과 요점정리 " + (notes ? (window.OLNOTES.pageCount("h3", "수능") + "장") : "준비 중") + "</small></div>" +
        "<a class='v12-subjump' href='#/v12'>과목 바꾸기 ›</a></div>" +
      "<div class='v12-csat-tabs' role='group' aria-label='수능 영역'>" + tabs + "</div>" +
      "<div id='v12CsatPanel'>" + csatPanel(csatArea) + "</div>" +
      flow +
      "<div class='v12-actions'><a class='v12-btn' href='https://www.ebsi.co.kr' target='_blank' rel='noopener'>EBSi 수능강의</a>" +
        "<a class='v12-btn' href='https://www.suneung.re.kr' target='_blank' rel='noopener'>평가원 수능 안내</a>" +
        "<button type='button' class='v12-btn' data-v12='print'>🖨️ A4 인쇄</button></div>" +
      (notes ? "<div class='v12-viewer' id='v12Viewer'>" + notes + "</div>" : "");
    shell(body, { tab: "grade", back: true, title: "수능·모평" });
    if (notes) postSheets();
    return true;
  }

  /* 학년 화면 위쪽 바로가기 — 수능 */
  function extraLinks(sub, g) {
    var out = "";
    if (g === "h3") {
      out += "<a class='v12-wronglink' href='#/v12/csat" + (CSAT_AREA_OF[sub] ? "?area=" + CSAT_AREA_OF[sub] : "") + "'><span class='ico'>🎯</span><span><b>수능·모평</b><small>고3(수능) 대비 · 영역별 전략과 요점정리" +
        (window.OLNOTES && OLNOTES.has("h3", "수능") ? " " + OLNOTES.pageCount("h3", "수능") + "장" : "") + "</small></span><span class='go'>›</span></a>";
    }
    if (g === "elem" || junior(g)) {
      var selected = junior(g) ? g : elemG();
      out += "<div class='v12-junior-grade' aria-label='초등 1~4학년 선택'>" +
        JUNIOR.map(function (id) {
          return "<a href='#/v12/" + sub + "/" + id + "' class='" + (id === selected ? "on" : "") + "' " +
            (id === selected ? "aria-current='page'" : "") + ">" + ELEMG_NAME[id] + " 개념장</a>";
        }).join("") + "</div>";
    }
    return out;
  }

  const reports = window.OLUnitReports && window.OLUnitReports({
    shell, loadData, subName, gradeName, kindName, txt, toast, downloadOneBlob, picks: PICKS,
    valid: id => id === seq && location.hash.startsWith("#/v12/report/")
  });
  function render(parts, q) {
    document.body.classList.add("v12-active");
    seq++;
    var my = seq;
    var a = parts[1] || "";
    if (a === "report" && reports) { reports.open(parts, my); return true; }
    if (!a) { paintSubjects(); return true; }
    /* 2026-12-23 — 영어 > 단어책 (교육부 기본 어휘 3,000) */
    if (a === "wordbook") { if (window.OLWORDBOOK && window.OLWORDBOOK.render(parts, q)) return true; }
    if (a === "wrong") { paintWrong(parts[2] || ""); return true; }
    if (a === "csat") { paintCsat(q); return true; }
    if (a === "retry") {
      var cur = ls(KEY_RETRY, null);
      if (!cur || !cur.items || !cur.items.length) {
        shell(loadingHTML("kor", "e5"), { tab: "grade", back: true, title: "틀린 유형" });
        buildRetry().then(function (out) {
          if (my !== seq) return;
          if (out && out.items && out.items.length) { render(parts, q); return; }
          shell("<div class='v12-empty'><b>아직 저장한 오답이 없습니다.</b><p>문제를 풀다가 <b>오답분석</b>을 누르면,<br>그 약점 개념으로 새 문제를 뽑아 드려요.</p>" +
            "<a class='v12-btn primary' href='#/v12'>단원 학습하러 가기</a></div>",
            { tab: "grade", back: true, title: "틀린 유형 다시 뽑기" });
        });
      } else paintRetry();
      return true;
    }
    var sub = SUBJ[a] ? a : "kor";
    if (!parts[2]) { paintGrades(sub); return true; }
    var g = GRADE[parts[2]] ? parts[2] : "e5";
    var sem = String(parts[3]) === "2" ? 2 : 1;
    var no = Number(parts[4] || 0);
    var tab = parts[5] || "";
    if (!no) {
      if (g === "elem") g = elemG();
      if (junior(g)) {
        lsave(KEY_ELEMG, g);
        return paintSplit(sub, g);
      }
      shell(loadingHTML(sub, g), { tab: "grade", back: true, title: subName(sub) + " " + gradeName(g, sub) });
      loadData(sub, g).then(function () { if (my === seq) paintSplit(sub, g); },
        function (err) { if (my === seq) shell(errorHTML(sub, g, err), { tab: "grade", back: true, title: "단원" }); });
      return true;
    }
    shell(loadingHTML(sub, g), { tab: "grade", back: true, title: "단원" });
    loadData(sub, g).then(function (d) { if (my === seq) paintUnit(sub, g, sem, no, tab, d); },
      function (err) { if (my === seq) shell(errorHTML(sub, g, err), { tab: "grade", back: true, title: "단원" }); });
    return true;
  }
  function rerender() { if (window.OLRender) window.OLRender(); }

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-v12]") : null;
    if (!t) return;
    var act = t.getAttribute("data-v12");
    if (act === "pick") { e.preventDefault(); pick(Number(t.getAttribute("data-i")), Number(t.getAttribute("data-o"))); return; }
    if (act === "print") { e.preventDefault(); doPrint(); return; }
    if (act === "png") { e.preventDefault(); savePng(); return; }
    if (act === "share") { e.preventDefault(); sharePng(); return; }
    if (act === "ans") {
      e.preventDefault();
      if (!CUR) return;
      CUR.ans = !CUR.ans;
      renderViewer();
      return;
    }
    if (act === "toggleconcept") {
      e.preventDefault();
      if (!CUR) return;
      CUR.forceTextConcept = !CUR.forceTextConcept;
      var hold = document.getElementById("v12Hold");
      if (hold) hold.innerHTML = barHTML(CUR.sub, CUR.g, CUR.sem, CUR.no) + statHTML();
      renderViewer();
      return;
    }
    if (act === "csatarea") {
      e.preventDefault();
      var ci = Number(t.getAttribute("data-i")) || 0;
      if (ci === csatArea) return;
      csatArea = ci;
      var pnl = document.getElementById("v12CsatPanel");
      if (pnl) pnl.innerHTML = csatPanel(csatArea);
      var bar = t.parentNode;
      if (bar) Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) {
        var on = b === t;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      return;
    }
    if (act === "notepage") {
      e.preventDefault();
      if (!CUR) return;
      var ni = Number(t.getAttribute("data-i") || 0);
      var wraps = document.querySelectorAll("#v12Viewer .v12-sheetwrap");
      var tw = wraps[ni];
      if (tw) {
        var top = tw.getBoundingClientRect().top + window.pageYOffset - holderTop() - 10;
        window.scrollTo(0, Math.max(0, top));
      }
      Array.prototype.forEach.call(t.parentNode.querySelectorAll("button"), function (b) { b.classList.remove("on"); });
      t.classList.add("on");
      return;
    }
    if (act === "bundle") {
      e.preventDefault();
      if (!CUR) return;
      CUR.activeBundleId = t.getAttribute("data-bid");
      CUR.forceTextConcept = false;
      var hold = document.getElementById("v12Hold");
      if (hold) hold.innerHTML = barHTML(CUR.sub, CUR.g, CUR.sem, CUR.no) + statHTML();
      renderViewer();
      return;
    }
    if (act === "zoom") {
      e.preventDefault();
      if (!CUR) return;
      CUR.zoom = CUR.zoom === "big" ? "fit" : "big";
      applyZoom();
      return;
    }
    if (act === "reset") {
      e.preventDefault();
      if (!CUR) return;
      if (reports && CUR.ctx === "unit") reports.preserve(CUR);
      delete PICKS[CUR.key];
      lsave(KEY_PICKS, PICKS);
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (act === "savewrong") {
      e.preventDefault();
      if (!reports || !isQuiz()) { saveWrong(); return; }
      const score = scoreNow();
      if (score.answered > score.ok) saveWrong();
      reports.showQuiz(CUR);
      return;
    }
    if (act === "delwrong") {
      e.preventDefault();
      var id = t.getAttribute("data-id");
      lsave(KEY_WRONG, wrongList().filter(function (r) { return r.id !== id; }));
      toast("오답 기록을 지웠어요");
      rerender();
      return;
    }
    if (act === "rebuild") {
      e.preventDefault();
      try { localStorage.removeItem(KEY_RETRY); } catch (err) { }
      rerender();
      return;
    }
  });

  var rzT = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rzT);
    rzT = setTimeout(function () { if (document.getElementById("v12Viewer")) applyZoom(); }, 160);
  });
  /* 글꼴이 늦게 준비되면 글자 폭이 달라지므로 한 번 더 맞춥니다. */
  function refit() {
    if (printing) return;
    var v = document.getElementById("v12Viewer");
    if (!v) return;
    Array.prototype.forEach.call(v.querySelectorAll(".v12-sheet"), function (s) { s.style.transform = "none"; });
    var all = Array.prototype.slice.call(v.querySelectorAll(".v12-sheet"));
    all.forEach(fitSheet);
    markSpread(all);
    applyZoom();
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { setTimeout(refit, 60); });
  }

  window.OLV12 = {
    render: render,
    rerender: rerender,
    wrongCount: function () { return wrongList().length; },
    buildRetry: buildRetry,
    printDoc: function () { return doPrint(); },
    savePng: function (base) { return savePng(base); },
    sharePng: function (base) { return sharePng(base); },
    fitSheet: fitSheet,
    postSheets: postSheets,
    keys: { picks: KEY_PICKS, wrong: KEY_WRONG, retry: KEY_RETRY }
  };
})();
