/* ==========================================================
   삼둥올백 v12 — 전과목 1·2학기 단원 학습 (v12lab.js)
   · 과목 → 학년 → 한 화면 반 나눠 1학기 전체 / 2학기 전체
   · 단원 → ① 개념 ② 지문 ③ 개념확인 20 ④ 유형 20 ⑤ 심화 20
   · 정답·해설 · A4 인쇄 · 오답 노트 · 틀린 유형 다시 뽑기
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
  var VER = "20261206-1";

  var SUBJ = {}, SUBORD = [], GRADE = {}, UNIT = {};
  (IDX.subjects || []).forEach(function (s) { SUBJ[s.id] = s; SUBORD.push(s.id); });
  (IDX.grades || []).forEach(function (g) { GRADE[g.id] = g; });
  (IDX.units || []).forEach(function (u) { UNIT[u.id] = u; });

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
  function subIcon(id) { return (SUBJ[id] && SUBJ[id].ic) || "📘"; }
  function gradeName(id) { return (GRADE[id] && GRADE[id].n) || id; }
  function kindName(k) { return k === "chk" ? "개념 확인" : k === "type" ? "유형 연습" : k === "deep" ? "심화 사고" : k; }

  /* ---------------- 자료 ---------------- */
  var PICKS = ls(KEY_PICKS, {}) || {};
  var loading = {};
  function loadData(sub, g) {
    var key = sub + "-" + g;
    if (DATA[key]) return Promise.resolve(DATA[key]);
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
    return (IDX.units || []).filter(function (u) { return u.sub === sub && u.g === g && u.sem === sem; })
      .sort(function (a, b) { return a.no - b.no; });
  }
  function countOf(sub, g, sem) { return unitsOf(sub, g, sem).length; }
  function subjectUnits(sub) { return (IDX.units || []).filter(function (u) { return u.sub === sub; }).length; }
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
    return "<div class='v12-loading'><span class='sp'></span><b>" + esc(subName(sub)) + " " + esc(gradeName(g)) +
      "</b><small>단원 자료를 불러오는 중…</small></div>";
  }
  function errorHTML(sub, g, err) {
    return "<div class='v12-empty'><b>자료를 불러오지 못했어요.</b><p>" + esc((err && err.message) || "") +
      "</p><p>인터넷 연결을 확인한 뒤 다시 열어 주세요.</p><a class='v12-btn primary' href='#/v12/" + sub + "'>학년 다시 고르기</a></div>";
  }

  /* ---------------- 1. 과목 ---------------- */
  function paintSubjects() {
    var wk = weakOf(), wl = wrongList();
    var cards = (IDX.subjects || []).map(function (s) {
      var n = subjectUnits(s.id);
      return "<a class='v12-subcard' href='#/v12/" + s.id + "'>" +
        "<span class='ico'>" + s.ic + "</span>" +
        "<b>" + esc(s.n) + "</b>" +
        "<small>" + n + "단원 · " + (n * 60).toLocaleString() + "문항</small>" +
        "<span class='go'>›</span></a>";
    }).join("");
    var body =
      "<div class='v12-hero'>" +
        "<div class='v12-hero-tx'>" +
          "<div class='kick'>전과목 단원 학습</div>" +
          "<h1>311단원 · 18,660문항</h1>" +
          "<div class='subs'>" + (IDX.subjects || []).map(function (s) { return esc(s.n); }).join(" · ") + "</div>" +
        "</div>" +
        "<img src='assets/images/v11/trio_cheer.png' alt=''>" +
      "</div>" +
      "<div class='v12-sec-h'><h2>과목</h2><small>5과목 · 9학년 · 1·2학기</small></div>" +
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
      return "<a href='#/v12/" + id + "' class='" + (id === sub ? "on" : "") + "'>" + subIcon(id) + " " + esc(subName(id)) + "</a>";
    }).join("");
    var cards = (IDX.grades || []).map(function (g) {
      var a = countOf(sub, g.id, 1), b = countOf(sub, g.id, 2);
      return "<a class='v12-gradecard' href='#/v12/" + sub + "/" + g.id + "'>" +
        "<b>" + esc(g.n) + "</b>" +
        "<small>" + esc(g.sub || "") + "</small>" +
        "<span>" + (a + b) + "단원 · " + ((a + b) * 60) + "문항</span></a>";
    }).join("");
    var body =
      "<div class='v12-stabs'>" + tabs + "</div>" +
      crumbs(["<a href='#/v12'>전과목</a>", "<b>" + esc(subName(sub)) + "</b>"]) +
      "<div class='v12-sec-h'><h2>" + esc(subName(sub)) + " — 학년 선택</h2><small>9학년</small></div>" +
      "<div class='v12-gradegrid'>" + cards + "</div>" +
      "<a class='v12-wronglink' href='#/v12/wrong'><span class='ico'>📒</span><span><b>오답 노트</b><small>" +
        (wrongList().length ? "저장한 오답 " + wrongList().length + "건" : "틀린 문제를 모아 다시 풀기") +
      "</small></span><span class='go'>›</span></a>";
    return shell(body, { tab: "grade", back: true, title: subName(sub) + " 학년" });
  }

  /* ---------------- 3. 한 화면 반 나눠 1·2학기 ---------------- */
  function paintSplit(sub, g) {
    var wm = wrongUids();
    function half(sem) {
      var list = unitsOf(sub, g, sem);
      var rows = list.length ? list.map(function (u) {
        return "<a class='v12-u' href='#/v12/" + sub + "/" + g + "/" + sem + "/" + u.no + "'>" +
          "<span class='no'>" + u.no + "</span>" +
          "<span class='tx'><b>" + esc(u.t) + "</b><small>" + (u.keys || []).slice(0, 3).map(esc).join(" · ") + "</small></span>" +
          "<span class='meta'>" + (wm[u.id] ? "<i class='w'>오답 " + wm[u.id] + "</i>" : "") +
            "<i class='q'>60문항</i><i class='g'>›</i></span>" +
        "</a>";
      }).join("") : "<div class='v12-empty sm'>이 학기 단원이 없습니다.</div>";
      return "<section class='v12-half " + (sem === 1 ? "a" : "b") + "'>" +
        "<header><b>" + sem + "학기</b><span>" + list.length + "단원 · " + (list.length * 60) + "문항</span></header>" +
        "<div class='v12-ulist'>" + rows + "</div></section>";
    }
    var pills = (IDX.grades || []).map(function (x) {
      return "<a href='#/v12/" + sub + "/" + x.id + "' class='" + (x.id === g ? "on" : "") + "'>" + esc(x.n) + "</a>";
    }).join("");
    var body =
      crumbs(["<a href='#/v12'>전과목</a>", "<a href='#/v12/" + sub + "'>" + esc(subName(sub)) + "</a>", "<b>" + esc(gradeName(g)) + "</b>"]) +
      "<div class='v12-gradepills'>" + pills + "</div>" +
      "<div class='v12-split-head'><div><b>" + esc(subName(sub)) + " · " + esc(gradeName(g)) + "</b>" +
        "<small>1학기 " + countOf(sub, g, 1) + "단원 · 2학기 " + countOf(sub, g, 2) + "단원</small></div>" +
        "<a class='v12-subjump' href='#/v12'>과목 바꾸기 ›</a></div>" +
      "<div class='v12-halves'>" + half(1) + half(2) + "</div>";
    return shell(body, { tab: "grade", back: true, title: subName(sub) + " " + gradeName(g) });
  }

  /* ---------------- 4. 단원 ---------------- */
  var CUR = null;
  function paintUnit(sub, g, sem, no, wantTab, d) {
    var uid = uidOf(sub, g, sem, no);
    var u = (d.units || {})[uid];
    if (!u) {
      return shell("<div class='v12-empty'><b>단원을 찾지 못했어요.</b><p>" + esc(gradeName(g)) + " " + sem + "학기 " + no +
        "단원이 없습니다.</p><a class='v12-btn primary' href='#/v12/" + sub + "/" + g + "'>단원 목록</a></div>",
        { tab: "grade", back: true, title: "단원" });
    }
    var tabs = [{ k: "concept", n: "개념" }];
    if (u.passage) tabs.push({ k: "pass", n: "지문" });
    ["chk", "type", "deep"].forEach(function (k) { tabs.push({ k: k, n: kindName(k) }); });
    var tab = "concept";
    tabs.forEach(function (x) { if (x.k === wantTab) tab = wantTab; });

    CUR = { sub: sub, g: g, sem: sem, no: no, uid: uid, u: u, d: d, tab: tab, kind: tab, key: "", items: null };
    var st = (tab === "concept" || tab === "pass") ? null : (d.sets || {})[uid + ":" + tab];
    var items = st ? st.items : null;
    if (items) { CUR.items = items; CUR.key = uid + ":" + tab; }

    var tabHTML = tabs.map(function (x) {
      return "<a href='#/v12/" + sub + "/" + g + "/" + sem + "/" + no + "/" + x.k + "' class='" + (x.k === tab ? "on" : "") + "'>" + esc(x.n) + "</a>";
    }).join("");
    var content = tab === "concept" ? conceptHTML(u, g, sem, no)
      : tab === "pass" ? passageHTML(d, u)
        : items ? setHTML(items, u, uid + ":" + tab, { sub: sub, g: g, sem: sem, no: no, uid: uid, kind: tab, unit: u.t })
          : "<div class='v12-empty'>이 단계의 문제가 없습니다.</div>";

    var body =
      "<div class='v12-uhero " + (sem === 1 ? "a" : "b") + "'>" +
        "<div class='kick'>" + esc(gradeName(g)) + " · " + esc(subName(sub)) + " · " + sem + "학기 " + no + "단원</div>" +
        "<h1>" + esc(u.t) + "</h1>" +
        "<div class='keys'>" + (u.keys || []).map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + "</div>" +
        "<div class='meta'>개념 1장" + (u.passage ? " · 지문 1편" : "") + " · <b>60문항</b></div>" +
      "</div>" +
      "<nav class='v12-tabs' aria-label='단원 학습 단계'>" + tabHTML + "</nav>" +
      "<div class='v12-tabbody'>" + content + "</div>" +
      unitNav(sub, g, sem, no);
    return shell(body, { tab: "grade", back: true, title: u.t });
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

  function factsTable(u) {
    var rows = (u.facts || []).map(function (f) {
      return "<tr><td><b>" + esc(f.t) + "</b></td><td>" + txt(f.d) +
        ((f.k || []).length ? "<ul class='k'>" + f.k.map(function (x) { return "<li>" + txt(x) + "</li>"; }).join("") + "</ul>" : "") +
        (f.w ? "<div class='w'>흔한 오해 · " + txt(f.w) + "</div>" : "") +
        "</td><td>" + txt(f.ex) + "</td></tr>";
    }).join("");
    return "<table class='v12-table'><colgroup><col style='width:22%'><col style='width:48%'><col style='width:30%'></colgroup>" +
      "<thead><tr><th>개념</th><th>뜻과 핵심</th><th>예</th></tr></thead><tbody>" + rows + "</tbody></table>";
  }
  function tipHTML(u) {
    return u.tip ? "<div class='v12-tip'><b>헷갈리는 1%</b><span>" + txt(u.tip) + "</span></div>" : "";
  }
  function pointsHTML(u) {
    var lis = (u.facts || []).map(function (f) {
      return "<li><b>" + esc(f.t) + "</b> — " + txt((f.k || [])[0] || f.d) + "</li>";
    }).join("");
    return "<div class='v12-points'><b>핵심 포인트</b><ul>" + lis + "</ul></div>";
  }

  /* ---------- ① 개념 ---------- */
  function printBar(kind) {
    var one = { concept: "🖨️ 개념 정리 A4 인쇄", pass: "🖨️ 지문 A4 인쇄" }[kind];
    if (one) return "<div class='v12-pbar'><button class='v12-btn print' data-v12='print' data-p='" + kind + "'>" + one + "</button></div>";
    return "<div class='v12-pbar'>" +
      "<button class='v12-btn print' data-v12='print' data-p='set'>🖨️ 문제지 A4 인쇄</button>" +
      "<button class='v12-btn print' data-v12='print' data-p='setans'>🖨️ 정답·해설 인쇄</button></div>";
  }
  function conceptHTML(u, g, sem, no) {
    return printBar("concept") +
      "<div class='v12-paper' id='v12Concept'>" +
      "<div class='v12-ph'><div class='kick'>" + esc(gradeName(g)) + " · " + esc(subName(u.sub)) + " · " + sem + "학기 " + no + "단원</div>" +
        "<h2>" + esc(u.t) + " — 한 장 개념</h2>" +
        "<div class='lead'>핵심 낱말 · " + (u.keys || []).map(esc).join(" · ") + "</div></div>" +
      factsTable(u) + tipHTML(u) + pointsHTML(u) +
      "</div>" +
      "<div class='v12-actions'>" +
        "<button class='v12-btn' data-v12='print' data-p='concept'>🖨 개념 1장 인쇄</button>" +
        "<a class='v12-btn primary' href='#/v12/" + u.sub + "/" + g + "/" + sem + "/" + no + "/chk'>개념 확인 20문제 ›</a>" +
      "</div>";
  }

  /* ---------- ② 지문 ---------- */
  function passageBody(p) {
    if (p.en && p.en.length) {
      return "<div class='v12-eng'>" + p.en.map(function (l) { return "<p>" + txt(l) + "</p>"; }).join("") + "</div>" +
        (p.ko ? "<div class='v12-ko'>" + txt(p.ko) + "</div>" : "");
    }
    /* 사회·과학의 개념 지문은 개념·예·설명이 한 문단에 이어져 있어, 읽기 좋게 줄을 나눕니다. */
    if (p.auto) {
      return (p.paras || []).map(function (x) {
        var t = txt(x).replace(/\s+(예를 들어|이때|이처럼)\s+/g, "<br>$1 ");
        return "<p class='auto'>" + t + "</p>";
      }).join("");
    }
    return (p.paras || []).map(function (x) { return "<p>" + txt(x) + "</p>"; }).join("");
  }
  function vocabHTML(p) {
    if (!(p.vocab || []).length) return "";
    return "<div class='v12-vocab'><b>핵심 어휘</b><dl>" +
      p.vocab.map(function (v) { return "<dt>" + txt(v[0]) + "</dt><dd>" + txt(v[1]) + "</dd>"; }).join("") + "</dl></div>";
  }
  function passageHTML(d, u) {
    var p = (d.passages || {})[u.passage];
    if (!p) return "<div class='v12-empty'>이 단원의 지문이 없습니다.</div>";
    return printBar("pass") +
      "<div class='v12-paper' id='v12Passage'>" +
      "<div class='v12-ph'><div class='kick'>" + esc(gradeName(u.g)) + " · " + esc(subName(u.sub)) + " · " + u.sem + "학기 " + u.no + "단원</div>" +
        "<h2>" + esc(p.t || u.t) + (p.kind ? "<span class='badge'>" + esc(p.kind) + "</span>" : "") + "</h2>" +
        "<div class='lead'>" + esc(u.t) + " · 독해 지문</div></div>" +
      "<div class='v12-pass'>" + passageBody(p) + "</div>" + vocabHTML(p) +
      "</div>" +
      "<div class='v12-actions'>" +
        "<button class='v12-btn' data-v12='print' data-p='pass'>🖨 지문 인쇄</button>" +
        "<a class='v12-btn primary' href='#/v12/" + u.sub + "/" + u.g + "/" + u.sem + "/" + u.no + "/chk'>문제 풀기 ›</a>" +
      "</div>";
  }

  /* ---------- ③④⑤ 문제 ---------- */
  function setHTML(items, u, key, meta) {
    var picks = PICKS[key] || {};
    var answered = 0, ok = 0;
    items.forEach(function (it, i) { if (picks[i] != null) { answered++; if (picks[i] === it.a) ok++; } });
    var cards = items.map(function (it, i) {
      var p = picks[i], rv = p != null;
      var opts = it.ch.map(function (c, j) {
        var cls = rv ? (j === it.a ? "right" : j === p ? "wrong" : "") : "";
        return "<button class='v12-opt " + cls + "' data-v12='pick' data-i='" + i + "' data-o='" + j + "'" + (rv ? " disabled" : "") + ">" +
          CIR[j] + " " + txt(c) + "</button>";
      }).join("");
      return "<div class='v12-q' data-i='" + i + "' data-a='" + it.a + "'>" +
        "<div class='qt'><b>" + (i + 1) + ".</b> " + nl(it.q) + "</div>" +
        "<div class='v12-opts'>" + opts + "</div>" +
        "<div class='v12-sol'" + (rv ? "" : " hidden") + "><b>정답 " + CIR[it.a] + " " + txt(it.ch[it.a]) + "</b><span>" + txt(it.sol) + "</span></div>" +
        "</div>";
    }).join("");
    return printBar("set") +
      "<div class='v12-qbar'>" +
        "<span class='lbl'>" + kindName(meta.kind) + " " + items.length + "문항</span>" +
        "<span class='score' id='v12Score'>" + (answered ? ok + " / " + answered + " 정답" : "0 / " + items.length + " 정답") + "</span>" +
        "<button class='v12-mini' data-v12='peek'>정답 펼치기</button>" +
      "</div>" +
      "<div class='v12-qs'>" + cards + "</div>" +
      "<div class='v12-done' id='v12Done'" + (answered === items.length ? "" : " hidden") + ">" +
        doneInner(items, picks, answered, ok, meta) +
      "</div>" +
      "<div class='v12-actions'>" +
        "<button class='v12-btn' data-v12='reset'>다시 풀기</button>" +
        "<button class='v12-btn primary' data-v12='savewrong'>📒 틀린 문제 오답 노트에 저장</button>" +
      "</div>";
  }
  function doneInner(items, picks, answered, ok, meta) {
    var total = items.length;
    if (answered < total) return "";
    var msg = ok >= total * 0.9 ? "아주 잘했어요! 다음 단계로" : ok >= total * 0.6 ? "좋아요. 틀린 문제만 다시 보면 완성" : "개념을 다시 보고 한 번 더!";
    var href = meta.kind === "chk" ? "#/v12/" + meta.sub + "/" + meta.g + "/" + meta.sem + "/" + meta.no + "/type"
      : meta.kind === "type" ? "#/v12/" + meta.sub + "/" + meta.g + "/" + meta.sem + "/" + meta.no + "/deep" : "";
    return "<div class='v12-scorebox'><div class='muted'>" + esc(meta.unit) + " · " + kindName(meta.kind) + " " + total + "문항</div>" +
      "<div class='big'>" + ok + " / " + total + "</div><p>" + msg + "</p></div>" +
      (href ? "<a class='v12-btn primary' href='" + href + "'>다음 단계 · " + (meta.kind === "chk" ? "유형 20" : "심화 20") + " ›</a>" : "");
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
      : [CUR.g ? gradeName(CUR.g) : "", CUR.sub ? subName(CUR.sub) : "", CUR.u.t, kindName(CUR.kind)]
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
      (list.length ? recs : "<div class='v12-empty'><b>아직 저장한 오답이 없습니다.</b><p>문제를 풀다가 <b>틀린 문제 오답 노트에 저장</b>을 누르면 이곳에 쌓입니다.</p><a class='v12-btn primary' href='#/v12'>단원 학습하러 가기</a></div>") +
      "<div class='v12-note'>오답은 이 기기에 저장됩니다. 약점 개념을 모아 <b>틀린 유형 다시 뽑기</b>로 복습할 수 있어요.</div>";
    return shell(body, { tab: "grade", back: true, title: "오답 노트" });
  }
  function paintWrongOne(id) {
    var r = null;
    wrongList().forEach(function (x) { if (x.id === id) r = x; });
    if (!r) return shell("<div class='v12-empty'><b>오답 기록을 찾지 못했어요.</b><a class='v12-btn primary' href='#/v12/wrong'>오답 노트</a></div>", { tab: "grade", back: true, title: "오답" });
    var key = "wr:" + r.id;
    CUR = { sub: r.sub, g: r.g, sem: r.sem, no: r.no, uid: r.uid, u: { t: r.unit }, kind: r.kind, key: key, items: r.items || [] };
    var body =
      crumbs(["<a href='#/v12/wrong'>오답 노트</a>", "<b>다시 풀기</b>"]) +
      "<div class='v12-whead'><b>" + esc(r.label) + "</b><small>" + dstr(r.ts) + " · 틀린 번호 " + (r.wrong || []).join(", ") + "</small></div>" +
      setHTML(r.items || [], { t: r.unit }, key, { sub: r.sub, g: r.g, sem: r.sem, no: r.no, kind: r.kind, unit: r.unit });
    return shell(body, { tab: "grade", back: true, title: "오답 다시 풀기" });
  }
  function paintRetry() {
    var cur = ls(KEY_RETRY, null);
    var body = crumbs(["<a href='#/v12/wrong'>오답 노트</a>", "<b>틀린 유형 다시 뽑기</b>"]);
    if (cur && cur.items && cur.items.length) {
      CUR = { sub: "", g: "", sem: 0, no: 0, uid: "", u: { t: cur.label || "틀린 유형" }, d: {}, tab: "type", kind: "type", key: "rt", items: cur.items };
      body += "<div class='v12-whead'><b>🎯 틀린 유형 다시 뽑기</b><small>" + cur.items.length + "문항 · " + dstr(cur.ts) + "</small></div>" +
        setHTML(cur.items, { t: cur.label || "틀린 유형" }, "rt", { sub: "", g: "", sem: 0, no: 0, kind: "type", unit: cur.label || "틀린 유형 다시 뽑기" }) +
        "<div class='v12-actions'><button class='v12-btn' data-v12='rebuild'>🔄 다시 뽑기</button><a class='v12-btn' href='#/v12/wrong'>오답 노트</a></div>";
    } else {
      body += "<div class='v12-loading'><span class='sp'></span><b>틀린 유형을 모으는 중…</b><small>저장한 오답의 약점 개념으로 새 문제를 뽑습니다.</small></div>";
    }
    return shell(body, { tab: "grade", back: true, title: "틀린 유형 다시 뽑기" });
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

  /* ---------------- 인쇄 (A4 세로 · 좌우 2단 반반) ---------------- */
  function printHead(kicker, title, sub, right) {
    return "<div class='v12-ph'><div class='phL'><div class='kick'>" + esc(kicker) + "</div><h2>" + esc(title) + "</h2>" +
      (sub ? "<div class='lead'>" + esc(sub) + "</div>" : "") + "</div>" +
      (right ? "<div class='right'>" + esc(right) + "</div>" : "") + "</div>";
  }
  /* 개념 정리 — 개념마다 한 칸씩 만들어 2단에 나눠 담습니다. */
  function printFactBlocks(u) {
    return (u.facts || []).map(function (f, i) {
      return "<div class='v12-pb'><div class='pt'><span class='no'>" + (i + 1) + "</span><b>" + esc(f.t) + "</b></div>" +
        "<div class='pd'>" + txt(f.d) +
        ((f.k || []).length ? "<ul class='k'>" + f.k.map(function (x) { return "<li>" + txt(x) + "</li>"; }).join("") + "</ul>" : "") +
        (f.w ? "<div class='w'><b>흔한 오해</b> " + txt(f.w) + "</div>" : "") +
        "</div>" +
        (f.ex ? "<div class='pe'><b>예</b>" + txt(f.ex) + "</div>" : "") +
        "</div>";
    }).join("");
  }
  function printTip(u) {
    return u.tip ? "<div class='v12-ptb'><b>헷갈리는 1%</b><span>" + txt(u.tip) + "</span></div>" : "";
  }
  function printPoints(u) {
    var lis = (u.facts || []).map(function (f) {
      return "<li><b>" + esc(f.t) + "</b> — " + txt((f.k || [])[0] || f.d) + "</li>";
    }).join("");
    return "<div class='v12-ppb'><b>핵심 포인트</b><ul>" + lis + "</ul></div>";
  }
  /* 문제지 — 번호·문제·보기 네 줄 */
  function printQ(it, i) {
    return "<div class='v12-pq'><div class='qn'>" + (i + 1) + "</div><div class='qb'>" +
      "<div class='qt'>" + nl(it.q) + "</div><div class='po'>" +
      it.ch.map(function (c, j) { return "<div><i>" + CIR[j] + "</i><span>" + txt(c) + "</span></div>"; }).join("") +
      "</div></div></div>";
  }
  function printSol(it, i) {
    return "<div class='v12-asol'><div class='h'><b>" + (i + 1) + ".</b> <em>" + CIR[it.a] + "</em> " + txt(it.ch[it.a]) + "</div>" +
      "<div class='s'>" + txt(it.sol) + "</div></div>";
  }
  /* 개념 글 분량에 따라 글자 크기를 조금씩 달리해 A4 한 장에 알맞게 */
  function conceptChars(u) {
    var n = String(u.tip || "").length;
    (u.facts || []).forEach(function (f) {
      n += String(f.d || "").length + String(f.ex || "").length + String(f.w || "").length;
      (f.k || []).forEach(function (x) { n += String(x).length; });
    });
    return n;
  }
  function conceptFontSize(u) {
    var n = conceptChars(u);
    return n >= 520 ? 10.2 : n >= 450 ? 10.8 : n >= 380 ? 11.4 : 12.2;
  }
  function printDoc(which) {
    if (!CUR) return;
    var u = CUR.u, d = CUR.d || {};
    var where = (CUR.sub && CUR.g && CUR.no)
      ? gradeName(CUR.g) + " · " + subName(CUR.sub) + " · " + CUR.sem + "학기 " + CUR.no + "단원"
      : "삼둥올백 · 다시 풀기";
    var html = "";
    if (which === "concept") {
      html = "<div class='v12-pp'>" +
        printHead(where, u.t + " — 개념 정리", "핵심 낱말 " + (u.keys || []).join(" · "), "삼둥올백 · 개념 1장") +
        "<div class='v12-flow v12-flow-c' style='font-size:" + conceptFontSize(u) + "pt'>" + printFactBlocks(u) + printTip(u) + printPoints(u) + "</div></div>";
    } else if (which === "pass") {
      var p = (d.passages || {})[u.passage] || {};
      html = "<div class='v12-pp'>" +
        printHead(where, p.t || u.t, (p.kind || "지문") + " · " + u.t, "삼둥올백 · 지문") +
        "<div class='v12-flow'><div class='v12-passg'>" + passageBody(p) + "</div>" + vocabHTML(p) + "</div></div>";
    } else if ((which === "set" || which === "setans") && CUR.items) {
      var items = CUR.items;
      var per = 10;
      var sheetPages = Math.ceil(items.length / per);
      var sheet = "";
      for (var pi = 0; pi < sheetPages; pi++) {
        var chunk = items.slice(pi * per, pi * per + per);
        sheet += "<div class='v12-pp'>" +
          printHead(where, u.t, kindName(CUR.kind) + " · " + items.length + "문항",
            (CUR.sub ? subName(CUR.sub) + " · " : "") + "문제지 " + (pi + 1) + "/" + sheetPages) +
          "<div class='v12-flow v12-flow-q'>" +
          chunk.map(function (it, k) { return printQ(it, pi * per + k); }).join("") +
          "</div></div>";
      }
      var answer = "<div class='v12-pp'>" +
        printHead(where, u.t, kindName(CUR.kind) + " · 정답과 해설", (CUR.sub ? subName(CUR.sub) + " · " : "") + "해설지") +
        "<div class='v12-akeys'>" + items.map(function (it, i) { return "<span><b>" + (i + 1) + "</b>" + CIR[it.a] + "</span>"; }).join("") + "</div>" +
        "<div class='v12-flow v12-flow-a'>" + items.map(printSol).join("") + "</div></div>";
      html = which === "setans" ? answer : sheet + answer;
    } else return;
    var host = document.getElementById("v12Print");
    if (!host) { host = document.createElement("div"); host.id = "v12Print"; document.body.appendChild(host); }
    host.innerHTML = html;
    document.body.classList.add("v12-printing");
    var done = function () { document.body.classList.remove("v12-printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(function () { try { window.print(); } catch (e) { } setTimeout(done, 1800); }, 60);
  }

  /* ---------------- 채점 ---------------- */
  function scoreNow() {
    if (!CUR || !CUR.items) return null;
    var picks = PICKS[CUR.key] || {}, answered = 0, ok = 0;
    CUR.items.forEach(function (it, i) { if (picks[i] != null) { answered++; if (picks[i] === it.a) ok++; } });
    return { answered: answered, ok: ok, total: CUR.items.length };
  }
  function refreshScore() {
    var s = scoreNow(); if (!s) return;
    var box = document.getElementById("v12Score");
    if (box) box.textContent = s.answered ? s.ok + " / " + s.answered + " 정답" : "0 / " + s.total + " 정답";
    var done = document.getElementById("v12Done");
    if (done) {
      if (s.answered === s.total) {
        done.hidden = false;
        done.innerHTML = doneInner(CUR.items, PICKS[CUR.key] || {}, s.answered, s.ok, { sub: CUR.sub, g: CUR.g, sem: CUR.sem, no: CUR.no, kind: CUR.kind, unit: CUR.u.t });
      } else if (done.hidden === false) {
        done.hidden = true;
      }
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
    var card = document.querySelector(".v12-q[data-i='" + qi + "']");
    if (card) {
      Array.prototype.forEach.call(card.querySelectorAll(".v12-opt"), function (b) {
        var j = Number(b.getAttribute("data-o"));
        b.disabled = true;
        if (j === it.a) b.classList.add("right");
        else if (j === oi) b.classList.add("wrong");
      });
      var sol = card.querySelector(".v12-sol");
      if (sol) sol.hidden = false;
    }
    refreshScore();
  }

  /* ---------------- 라우터 ---------------- */
  var seq = 0;
  function render(parts, q) {
    seq++;
    var my = seq;
    var a = parts[1] || "";
    if (!a) { paintSubjects(); return true; }
    if (a === "wrong") { paintWrong(parts[2] || ""); return true; }
    if (a === "retry") {
      var cur = ls(KEY_RETRY, null);
      if (!cur || !cur.items || !cur.items.length) {
        shell(loadingHTML("kor", "e5"), { tab: "grade", back: true, title: "틀린 유형" });
        buildRetry().then(function () { if (my === seq) render(parts, q); });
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
      shell(loadingHTML(sub, g), { tab: "grade", back: true, title: subName(sub) + " " + gradeName(g) });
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
    if (act === "print") { e.preventDefault(); printDoc(t.getAttribute("data-p") || "concept"); return; }
    if (act === "peek") {
      e.preventDefault();
      var on = t.getAttribute("data-on") === "1";
      Array.prototype.forEach.call(document.querySelectorAll(".v12-q"), function (c) {
        if (on) c.classList.remove("peek");
        else {
          c.classList.add("peek");
          var s = c.querySelector(".v12-sol");
          if (s) s.hidden = false;
        }
      });
      t.setAttribute("data-on", on ? "0" : "1");
      t.textContent = on ? "정답 펼치기" : "정답 접기";
      return;
    }
    if (act === "reset") {
      e.preventDefault();
      if (!CUR) return;
      delete PICKS[CUR.key];
      lsave(KEY_PICKS, PICKS);
      rerender();
      window.scrollTo(0, 0);
      return;
    }
    if (act === "savewrong") { e.preventDefault(); saveWrong(); return; }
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

  window.OLV12 = {
    render: render,
    rerender: rerender,
    wrongCount: function () { return wrongList().length; },
    buildRetry: buildRetry,
    printDoc: printDoc,
    keys: { picks: KEY_PICKS, wrong: KEY_WRONG, retry: KEY_RETRY }
  };
})();
