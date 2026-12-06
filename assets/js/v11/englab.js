/* ==========================================================
   삼둥올백 — 영어 랩 (englab.js)
   · CNN 10 바로가기 · 학년 선택(초등 기초·초5·초6·중1~3·고1~3·수능)
   · 개념장 한 화면 · 문제지(개념체크/유형/심화) · 정답·해설 · A4 인쇄
   · 지문 듣기(TTS)·핵심 어휘·해석 · 단어 발음기호/듣기/따라읽기
   · 오답정리 → 나의 영어 공부방 → 비슷한 문제 다시 뽑기
   데이터: assets/js/v11/engbank.js (tools/english/build.py 생성·전수 검증)
   ========================================================== */
(function () {
  "use strict";
  var B = window.ENGBANK || { grades: [], kinds: [], notes: {}, sets: {}, passages: {}, words: {} };
  var KEY_REC = "samdung.eng.records.v1";
  var KEY_SEL = "samdung.eng.sel.v1";
  var KEY_COL = "samdung.eng.col.v1";
  var KEY_SIM = "samdung.eng.sim.v1";
  var CIR = ["①", "②", "③", "④", "⑤"];

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function load(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function toast(m) { try { if (window.OLV11 && window.OLV11.toast) window.OLV11.toast(m); } catch (e) { } }
  function say(text, opt) {
    try { if (window.OLSAY) window.OLSAY.say(text, opt || { lang: "en-US" }); } catch (e) { }
  }
  function dstr(d) {
    var t = d || new Date();
    return t.getFullYear() + "." + String(t.getMonth() + 1).padStart(2, "0") + "." + String(t.getDate()).padStart(2, "0") + " " +
      String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
  }
  function grade(id) { return (B.grades || []).filter(function (g) { return g.id === id; })[0]; }
  function gradeName(id) { var g = grade(id); return g ? g.n : id; }
  function kindName(k) {
    var f = (B.kinds || []).filter(function (x) { return x.k === k; })[0];
    return f ? f.n : k;
  }
  function setOf(area, g, kind) { return B.sets[area + ":" + g + ":" + kind] || null; }
  function notesOf(g) {
    return Object.keys(B.notes).map(function (k) { return B.notes[k]; }).filter(function (n) { return n.g === g; });
  }
  function passagesOf(g) {
    return Object.keys(B.passages).map(function (k) { return B.passages[k]; }).filter(function (p) { return p.g === g; });
  }
  function wordsOf(g) { return B.words[g] || []; }

  var AREA = {
    gram: { n: "문법", en: "GRAMMAR", ic: "📘", d: "개념 정리와 문제" },
    read: { n: "독해", en: "READING", ic: "📖", d: "지문 듣기·해석과 문제" },
    blank: { n: "빈칸 추론", en: "BLANK", ic: "✏️", d: "빈칸에 들어갈 말 고르기" },
    topic: { n: "주제·요지", en: "TOPIC", ic: "🎯", d: "글의 주제와 요지 찾기" },
    order: { n: "순서·흐름", en: "FLOW", ic: "🔀", d: "문장 배열·무관한 문장·삽입" },
    word: { n: "단어", en: "VOCAB", ic: "🎧", d: "발음기호·듣기·따라읽기" },
  };

  function areasOf(g) {
    if (g === "su") return ["gram", "blank", "topic", "order", "word"];
    return ["gram", "read", "word"];
  }

  var sel = load(KEY_SEL, { g: "e6" });
  if (!grade(sel.g)) sel.g = "e6";
  var twoCol = load(KEY_COL, window.innerWidth >= 600);
  var picks = {};
  var graded = {};

  /* ================= 첫 화면 ================= */
  function vidGid(g) {
    if (g === "pre") return "e3";
    if (g === "e5" || g === "e6") return g;
    if (/^m/.test(g)) return "m1";
    return "h1";
  }
  function videoHTML(g) {
    if (!window.OLVID || !window.OLVID.rowHTML) return "";
    var row = window.OLVID.rowHTML("영어", vidGid(g));
    if (!row) return "";
    var nm = g === "su" ? "수능" : gradeName(g);
    return '<section class="lv-sec"><div class="lv-h"><h2>🎬 ' + esc(nm) + ' 영어 · 지금 볼 영상 3편</h2>' +
      '<span>유튜브에서 바로 재생</span></div>' + row + "</section>";
  }
  function indexPage() {
    var g = grade(sel.g) || B.grades[0];
    var areas = areasOf(g.id).map(function (k) {
      var a = AREA[k];
      var href = k === "word" ? "#/v/eng/word/" + g.id : "#/v/eng/" + k + "/" + g.id;
      return '<a class="eg-area' + (g.id === "su" ? " su" : "") + '" href="' + href + '">' +
        '<span class="ic">' + a.ic + '</span>' +
        '<span class="tx"><b>' + a.n + '</b><span>' + a.d + '</span></span>' +
        '<span class="go">›</span></a>';
    }).join("");
    return '<a class="eg-cnn" href="https://cnn.ybmnet.co.kr/list/news10" target="_blank" rel="noopener">' +
      '<span class="ic">📺</span><span class="tx"><b>CNN 10 뉴스 영어 바로가기</b><span>오늘의 세계 뉴스를 쉬운 영어로</span></span><span class="go">›</span></a>' +
      '<div class="eg-grades">' + B.grades.map(function (x) {
        return '<button class="eg-gpill' + (x.id === g.id ? " on" : "") + '" data-act="eg-grade" data-g="' + x.id + '">' + esc(x.n) + "</button>";
      }).join("") + "</div>" +
      '<div class="eg-gsub">' + esc(g.n) + " · " + esc(g.sub) + "</div>" +
      '<div class="eg-areas">' + areas + "</div>" +
      '<div class="eg-sec-h"><h2>나의 영어</h2></div>' +
      '<a class="eg-card" href="#/v/eng/room"><span class="no">📒</span><span class="tx"><b>오답 공부방</b><span>틀린 문제와 약한 유형 다시 풀기</span></span><span class="n">' + records().length + "</span></a>" +
      videoHTML(g.id);
  }

  /* ================= 문법·어법 ================= */
  function gramPage(g) {
    var notes = notesOf(g);
    var sets = ["chk", "type", "deep"].filter(function (k) { return setOf("gram", g, k); });
    var body = '<div class="eg-top"><a class="eg-crumb" href="#/v/eng">영어</a><span>›</span><b>' + gradeName(g) + " 문법</b><span class=\"sp\"></span></div>";
    body += '<div class="eg-sec-h"><h2>개념 정리</h2><small>한 화면</small></div>' +
      '<div class="eg-list">' + (notes.length ? notes.map(function (n) {
        return '<a class="eg-card" href="#/v/eng/note/' + n.id + '"><span class="no">📄</span>' +
          '<span class="tx"><b>' + esc(n.t) + '</b><span>' + esc(n.sub) + "</span></span><span class=\"n\">개념</span></a>";
      }).join("") : '<div class="eg-empty">개념 정리를 준비 중입니다.</div>') + "</div>";
    body += '<div class="eg-sec-h"><h2>문제 풀기</h2><small>난이도 3단계</small></div>' +
      '<div class="eg-list">' + sets.map(function (k) {
        var st = setOf("gram", g, k);
        return '<a class="eg-card" href="#/v/eng/p/gram/' + g + "/" + k + '"><span class="no">✏️</span>' +
          '<span class="tx"><b>' + kindName(k) + "</b><span>" + st.n + "문항 · 정답과 해설</span></span><span class=\"n\">풀기</span></a>";
      }).join("") + "</div>";
    return body;
  }

  /* ================= 독해 ================= */
  function readPage(g) {
    var ps = passagesOf(g);
    var body = '<div class="eg-top"><a class="eg-crumb" href="#/v/eng">영어</a><span>›</span><b>' + gradeName(g) + " 독해</b><span class=\"sp\"></span></div>";
    body += '<div class="eg-sec-h"><h2>지문 읽기</h2><small>듣기·어휘·해석</small></div>' +
      '<div class="eg-list">' + (ps.length ? ps.map(function (p) {
        return '<a class="eg-card" href="#/v/eng/pass/' + p.id + '"><span class="no">📖</span>' +
          '<span class="tx"><b>' + esc(p.t) + '</b><span>' + esc(p.tko) + " · " + p.lines.length + "문장</span></span><span class=\"n\">읽기</span></a>";
      }).join("") : '<div class="eg-empty">지문을 준비 중입니다.</div>') + "</div>";
    body += '<div class="eg-sec-h"><h2>문제 풀기</h2><small>난이도 3단계</small></div>' +
      '<div class="eg-list">' + ["chk", "type", "deep"].map(function (k) {
        var st = setOf("read", g, k);
        if (!st) return "";
        return '<a class="eg-card" href="#/v/eng/p/read/' + g + "/" + k + '"><span class="no">✏️</span>' +
          '<span class="tx"><b>' + kindName(k) + "</b><span>" + st.n + "문항 · 지문 " + (st.pids || []).length + "개</span></span><span class=\"n\">풀기</span></a>";
      }).join("") + "</div>";
    return body;
  }

  /* ================= 수능 영역 ================= */
  function suPage(area, g) {
    var a = AREA[area];
    var notes = area === "gram" ? notesOf("su") : [];
    var body = '<div class="eg-top"><a class="eg-crumb" href="#/v/eng">영어</a><span>›</span><b>' + a.n + '</b><span class="sp"></span></div>';
    if (notes.length) {
      body += '<div class="eg-sec-h"><h2>개념 정리</h2><small>어법·구문</small></div><div class="eg-list">' +
        notes.map(function (n) {
          return '<a class="eg-card" href="#/v/eng/note/' + n.id + '"><span class="no">📄</span>' +
            '<span class="tx"><b>' + esc(n.t) + '</b><span>' + esc(n.sub) + "</span></span><span class=\"n\">개념</span></a>";
        }).join("") + "</div>";
    }
    body += '<div class="eg-sec-h"><h2>문제 풀기</h2><small>난이도 3단계</small></div><div class="eg-list">' +
      ["chk", "type", "deep"].map(function (k) {
        var st = setOf(area, g, k);
        if (!st) return "";
        return '<a class="eg-card" href="#/v/eng/p/' + area + "/" + g + "/" + k + '"><span class="no">✏️</span>' +
          '<span class="tx"><b>' + kindName(k) + "</b><span>" + st.n + "문항 · 정답과 해설</span></span><span class=\"n\">풀기</span></a>";
      }).join("") + "</div>";
    return body;
  }

  /* ================= 개념장 ================= */
  function sheetHTML(n) {
    var rows = (n.rows || []).map(function (r) {
      return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + '</td><td class="r">' + esc(r[2]) + '</td><td class="e">' + esc(r[3]) + "</td></tr>";
    }).join("");
    return '<div class="eg-sheet-wrap"><div class="eg-sheet" id="egSheet">' +
      '<div class="egs-head"><div class="egs-kick">' + esc(gradeName(n.g)) + " · 영문법</div>" +
      '<h2 class="egs-title">' + esc(n.t) + "</h2><p class=\"egs-sub\">" + esc(n.sub) + "</p></div>" +
      '<table class="egs-table"><tbody>' + rows + "</tbody></table>" +
      '<div class="egs-foot"><div class="egs-keys">' + (n.keys || []).map(function (k) { return "<i># " + esc(k) + "</i>"; }).join("") + "</div>" +
      '<div class="egs-tip">★ ' + esc(n.tip) + '</div></div>' +
      '<div class="egs-brand">삼둥올백 · ' + esc(n.t) + "</div></div></div>";
  }

  function notePage(id) {
    var n = B.notes[id];
    if (!n) return '<div class="eg-empty">개념 정리를 찾지 못했습니다.</div>';
    var sets = ["chk", "type", "deep"].filter(function (k) { return setOf("gram", n.g, k); });
    return '<div class="eg-top"><a class="eg-crumb" href="#/v/eng/gram/' + n.g + '">' + gradeName(n.g) + ' 문법</a><span>›</span><b>' + esc(n.t) + '</b>' +
      '<span class="sp"></span><button class="eg-btn sm" data-act="eg-print-note" data-id="' + n.id + '">🖨️ 인쇄 / PDF</button></div>' +
      sheetHTML(n) +
      '<div class="eg-bar"><button class="eg-btn" data-act="eg-print-note" data-id="' + n.id + '">🖨️ 개념장 인쇄</button>' +
      (sets.length ? '<a class="eg-btn primary" href="#/v/eng/p/gram/' + n.g + '/chk">✏️ 문제 풀기</a>' : "") + (id === "m1-a" ? '<a class="eg-btn" href="documents/reading/m1-a.html" target="_blank" rel="noopener">📖 독해 지문 · 20문제</a>' : "") + "</div>";
  }

  /* ================= 지문 블록 ================= */
  function passageBlock(p, opt) {
    var o = opt || {};
    var lines = p.lines.map(function (s, i) {
      return '<span class="ln"><i>' + (i + 1) + "</i>" + esc(s) + "</span>";
    }).join("");
    return '<div class="eg-passage" id="pass-' + p.id + '">' +
      "<h3>" + esc(p.t) + "</h3><div class=\"ko-t\">" + esc(p.tko) + "</div>" +
      '<div class="eg-ptext">' + lines + "</div>" +
      '<div class="eg-pacts">' +
      '<button class="eg-btn sm" data-act="eg-say" data-t="' + esc(p.lines.join(" ")) + '">🔊 전체 듣기</button>' +
      '<button class="eg-btn sm" data-act="eg-say" data-t="' + esc(p.lines.join(" ")) + '" data-slow="1">🐢 천천히</button>' +
      '<button class="eg-btn sm" data-act="eg-trans" data-id="' + p.id + '">한글 해석 보기</button>' +
      "</div>" +
      '<div class="eg-vocab">' + p.vocab.map(function (v) {
        return '<div class="eg-vrow"><b>' + esc(v[0]) + "</b><span class=\"ip\">" + esc(v[2] || "") + "</span>" +
          '<span class="mn">' + esc(v[1]) + "</span>" +
          '<button class="eg-ib" data-act="eg-say" data-t="' + esc(v[0]) + '" aria-label="발음 듣기">🔊</button></div>';
      }).join("") + "</div>" +
      '<div class="eg-trans" id="tr-' + p.id + '" hidden>' + esc(p.ko) + "</div>" +
      "</div>";
  }

  function passagePage(pid) {
    var p = B.passages[pid];
    if (!p) return '<div class="eg-empty">지문을 찾지 못했습니다.</div>';
    var level = passageLevel[pid] || "chk";
    var qs = (p.q[level] || []);
    var key = "pass:" + pid + ":" + level;
    return '<div class="eg-top"><a class="eg-crumb" href="#/v/eng/read/' + p.g + '">' + gradeName(p.g) + " 독해</a><span>›</span><b>" + esc(p.t) + '</b>' +
      '<span class="sp"></span><button class="eg-btn sm" data-act="eg-print-pass" data-id="' + pid + '">🖨️ 인쇄 / PDF</button></div>' +
      passageBlock(p) +
      '<div class="eg-grades">' + ["chk", "type", "deep"].map(function (k) {
        return '<button class="eg-gpill' + (k === level ? " on" : "") + '" data-act="eg-plevel" data-id="' + pid + '" data-k="' + k + '">' + kindName(k) + "</button>";
      }).join("") + "</div>" +
      '<div class="eg-paper"><div class="eg-ph"><h2>' + esc(p.t) + '</h2><div class="sub">' + kindName(level) + " · " + qs.length + "문항</div></div>" +
      qs.map(function (q, i) { return itemHTML(q, i + 1, key, CIR[i]); }).join("") + "</div>" +
      '<div class="eg-bar"><button class="eg-btn primary" data-act="eg-check" data-key="' + key + '">채점하기</button>' +
      '<button class="eg-btn" data-act="eg-wrong" data-area="read" data-g="' + p.g + '" data-kind="' + level + '" data-key="' + key + '">📝 오답정리</button></div>' +
      '<div id="egSol-' + key + '"></div>';
  }

  /* ================= 문제지 ================= */
  function itemHTML(it, no, key, label) {
    var k = key || "";
    var picked = (picks[k] || {})[no];
    var isGraded = !!graded[k];
    var opts = it.ch.map(function (c, i) {
      var cls = "eg-opt";
      if (isGraded) {
        if (i === it.a) cls += " ans";
        else if (picked === i) cls += " wrong";
      } else if (picked === i) cls += " on";
      var already = /^[①②③④⑤]/.test(String(c));
      return '<button class="' + cls + '" data-act="eg-pick" data-key="' + k + '" data-no="' + no + '" data-i="' + i + '">' +
        (it.ch.length >= 4 && !already ? CIR[i] + " " : "") + esc(c) + "</button>";
    }).join("");
    var body = it.q;
    var pass = "";
    var qi = body.indexOf("\n\n");
    if (qi > 0) { pass = body.slice(qi + 2); body = body.slice(0, qi); }
    return '<div class="eg-q" data-no="' + no + '"><div class="qt"><span class="no">' + (label || no) + '</span>' +
      '<span class="tx">' + esc(body) + "</span></div>" +
      (pass ? '<div class="pass">' + esc(pass) + "</div>" : "") +
      '<div class="eg-opts">' + opts + "</div>" +
      (isGraded ? '<div class="eg-sol">정답 ' + CIR[it.a] + " · " + esc(it.sol) + "</div>" : "") + "</div>";
  }

  function paperPage(area, g, kind) {
    var st = setOf(area, g, kind);
    if (!st) return '<div class="eg-empty">문제를 찾지 못했습니다.</div>';
    var key = area + ":" + g + ":" + kind;
    var head = '<div class="eg-top"><a class="eg-crumb" href="#/v/eng/' + (area === "gram" ? "gram" : area === "read" ? "read" : area) + "/" + g + '">' +
      gradeName(g) + " " + (AREA[area] ? AREA[area].n : "") + "</a><span>›</span><b>" + kindName(kind) + '</b>' +
      '<span class="sp"></span><button class="eg-btn sm" data-act="eg-col">' + (twoCol ? "1열로" : "2단으로") + "</button>" +
      '<button class="eg-btn sm" data-act="eg-print-paper" data-area="' + area + '" data-g="' + g + '" data-kind="' + kind + '">🖨️ 인쇄 / PDF</button></div>';

    var body;
    if (area === "read") {
      var ps = (st.pids || []).map(function (id) { return B.passages[id]; }).filter(Boolean);
      var groups = {};
      st.items.forEach(function (it) {
        (groups[it.pid] = groups[it.pid] || []).push(it);
      });
      var no = 0;
      body = ps.map(function (p) {
        var qs = groups[p.id] || [];
        var inner = qs.map(function (it) { no += 1; return itemHTML(it, no, key, no); }).join("");
        return '<div class="eg-paper" style="margin-bottom:10px">' +
          '<div class="eg-ph"><h2>' + esc(p.t) + '</h2><div class="sub">' + esc(p.tko) + " · " + qs.length + "문항</div></div>" +
          '<div class="eg-ptext" style="font-size:13.5px;line-height:1.8;margin-bottom:6px">' + p.lines.map(function (s, i) {
            return '<span class="ln"><i>' + (i + 1) + "</i>" + esc(s) + "</span>";
          }).join("") + "</div>" +
          (inner || '<div class="eg-empty">문항 준비 중</div>') + "</div>";
      }).join("");
    } else {
      body = '<div class="eg-paper' + (twoCol ? " two" : "") + '" id="egPaper">' +
        '<div class="eg-ph"><div class="row"><span>' + esc(gradeName(g)) + '</span><span>이름: ____________</span></div>' +
        "<h2>" + (AREA[area] ? AREA[area].n : "") + " · " + kindName(kind) + '</h2><div class="sub">' + st.n + "문항</div></div>" +
        st.items.map(function (it, i) { return itemHTML(it, i + 1, key, i + 1); }).join("") + "</div>";
    }

    return head + body +
      '<div class="eg-bar"><button class="eg-btn primary" data-act="eg-check" data-key="' + key + '">채점하기</button>' +
      '<a class="eg-btn" href="#/v/eng/a/' + area + "/" + g + "/" + kind + '">정답 · 해설</a>' +
      '<button class="eg-btn" data-act="eg-wrong" data-area="' + area + '" data-g="' + g + '" data-kind="' + kind + '" data-key="' + key + '">📝 오답정리</button></div>';
  }

  function ansPage(area, g, kind) {
    var st = setOf(area, g, kind);
    if (!st) return '<div class="eg-empty">문제를 찾지 못했습니다.</div>';
    var grid = st.items.map(function (it, i) {
      return '<div class="eg-akey"><b>' + (i + 1) + "</b><span>" + esc(it.ch[it.a]) + "</span></div>";
    }).join("");
    var sols = st.items.map(function (it, i) {
      return '<div class="eg-sol-item"><b>' + (i + 1) + ". " + esc(it.ch[it.a]) + "</b>" + esc(it.sol) + "</div>";
    }).join("");
    return '<div class="eg-top"><a class="eg-crumb" href="#/v/eng/p/' + area + "/" + g + "/" + kind + '">문제지</a><span>›</span><b>정답 · 해설</b>' +
      '<span class="sp"></span><button class="eg-btn sm" data-act="eg-print-ans" data-area="' + area + '" data-g="' + g + '" data-kind="' + kind + '">🖨️ 인쇄 / PDF</button></div>' +
      '<div class="eg-paper"><div class="eg-ph"><h2>' + (AREA[area] ? AREA[area].n : "") + " · " + kindName(kind) + '</h2><div class="sub">' + gradeName(g) + " · 정답과 해설</div></div>" +
      '<div class="eg-ans-h">정답</div><div class="eg-akeys">' + grid + "</div>" +
      '<div class="eg-ans-h">해설</div><div class="eg-sols">' + sols + "</div></div>" +
      '<div class="eg-bar"><a class="eg-btn" href="#/v/eng/p/' + area + "/" + g + "/" + kind + '">문제지로 돌아가기</a>' +
      '<button class="eg-btn primary" data-act="eg-wrong" data-area="' + area + '" data-g="' + g + '" data-kind="' + kind + '" data-key="' + area + ":" + g + ":" + kind + '">📝 오답정리</button></div>';
  }

  /* ================= 단어 공부 ================= */
  var wstate = { g: "e6", i: 0, mode: "card", quiz: null, qi: 0, score: 0 };
  function wordPage(g) {
    var ws = wordsOf(g);
    if (!ws.length) return '<div class="eg-empty">단어를 준비 중입니다.</div>';
    wstate.g = g;
    if (wstate.i >= ws.length) wstate.i = 0;
    var head = '<div class="eg-top"><a class="eg-crumb" href="#/v/eng">영어</a><span>›</span><b>' + gradeName(g) + ' 단어</b><span class="sp"></span>' +
      '<a class="eg-btn sm" href="#/v/eng/word/' + g + '?mode=list">목록</a></div>';
    var tabs = '<div class="eg-grades">' + [["card", "🎧 카드로 공부"], ["list", "📋 목록"], ["quiz", "✅ 뜻 맞히기"]].map(function (t) {
      return '<button class="eg-gpill' + (wstate.mode === t[0] ? " on" : "") + '" data-act="eg-wmode" data-m="' + t[0] + '">' + t[1] + "</button>";
    }).join("") + "</div>";
    var body;
    if (wstate.mode === "list") {
      body = '<div class="eg-wlist">' + ws.map(function (w) {
        return '<div class="eg-wrow"><span class="w">' + esc(w.w) + '</span><span class="p">' + esc(w.ipa) + '</span>' +
          '<span class="m">' + esc(w.ko) + '</span>' +
          '<button class="eg-ib" data-act="eg-say" data-t="' + esc(w.w) + '" aria-label="발음 듣기">🔊</button></div>';
      }).join("") + "</div>";
    } else if (wstate.mode === "quiz") {
      body = quizHTML(g);
    } else {
      var w = ws[wstate.i];
      body = '<div class="eg-wcard">' +
        '<div class="w">' + esc(w.w) + "</div>" +
        '<div class="p">' + esc(w.ipa) + "</div>" +
        '<div class="m">' + esc(w.ko) + "</div>" +
        '<div class="ex">' + esc(w.ex) + '</div><div class="exk">' + esc(w.exk) + "</div>" +
        '<div class="eg-wbtns">' +
        '<button class="eg-btn" data-act="eg-say" data-t="' + esc(w.w) + '">🔊 발음</button>' +
        '<button class="eg-btn" data-act="eg-say" data-t="' + esc(w.w) + '" data-slow="1">🐢 천천히</button>' +
        '<button class="eg-btn mint" data-act="eg-say" data-t="' + esc(w.ex) + '">📢 예문 듣기</button>' +
        "</div>" +
        '<div class="eg-wbtns"><button class="eg-mic" id="egMic" data-act="eg-mic" data-w="' + esc(w.w) + '">🎤 따라읽기</button></div>' +
        '<div class="eg-fb" id="egFb">발음을 듣고 큰 소리로 따라 말해 보세요.</div>' +
        "</div>" +
        '<div class="eg-bar"><button class="eg-btn" data-act="eg-wprev">‹ 이전</button>' +
        '<span class="eg-btn" style="pointer-events:none;flex:0 0 auto">' + (wstate.i + 1) + " / " + ws.length + "</span>" +
        '<button class="eg-btn primary" data-act="eg-wnext">다음 ›</button></div>';
    }
    return head + '<div class="eg-word-hero"><b>' + gradeName(g) + " 단어 " + ws.length + "개</b><span>발음기호 · 원어민 발음 · 따라읽기</span></div>" + tabs + body;
  }

  function quizHTML(g) {
    var ws = wordsOf(g);
    if (!wstate.quiz) wstate.quiz = makeQuiz(ws);
    var q = wstate.quiz[wstate.qi];
    if (!q) {
      return '<div class="eg-wcard"><div class="m">' + wstate.score + " / " + wstate.quiz.length + " 점</div>" +
        '<div class="eg-wbtns"><button class="eg-btn primary" data-act="eg-wnew">다시 풀기</button></div></div>';
    }
    return '<div class="eg-wcard"><div class="m" style="font-size:13px;color:var(--ink3)">' + (wstate.qi + 1) + " / " + wstate.quiz.length + "</div>" +
      '<div class="w" style="font-size:22px;margin-top:6px">' + esc(q.ko) + "</div>" +
      '<div class="p">알맞은 영어 단어는?</div></div>' +
      '<div class="eg-list">' + q.ch.map(function (c, i) {
        return '<button class="eg-opt eg-quiz-opt" data-act="eg-qpick" data-i="' + i + '">' + CIR[i] + " " + esc(c) + "</button>";
      }).join("") + "</div>";
  }
  function makeQuiz(ws) {
    var pool = ws.slice();
    var out = [];
    for (var i = 0; i < Math.min(10, pool.length); i++) {
      var w = pool[i];
      var wrongs = pool.filter(function (x) { return x.w !== w.w; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3).map(function (x) { return x.w; });
      var ch = [w.w].concat(wrongs).sort(function () { return Math.random() - 0.5; });
      out.push({ ko: w.ko, w: w.w, ch: ch, a: ch.indexOf(w.w) });
    }
    return out;
  }

  /* ================= 오답 공부방 ================= */
  function records() { var r = load(KEY_REC, []); return Array.isArray(r) ? r : []; }

  function roomPage() {
    var list = records();
    var totalWrong = list.reduce(function (n, r) { return n + (r.wrong || []).length; }, 0);
    var con = {};
    list.forEach(function (r) {
      Object.keys(r.byCon || {}).forEach(function (c) { con[c] = (con[c] || 0) + r.byCon[c]; });
    });
    var cons = Object.keys(con).sort(function (a, b) { return con[b] - con[a]; });
    var body = '<div class="eg-top"><a class="eg-crumb" href="#/v/eng">영어</a><span>›</span><b>오답 공부방</b><span class="sp"></span></div>' +
      '<div class="eg-room-h"><h2>📒 나의 영어 오답</h2><p>틀린 번호를 저장하면 약한 유형이 쌓이고, 같은 유형의 새 문제를 다시 뽑아 풀 수 있어요.</p>' +
      '<div class="eg-kpi"><span><b>' + list.length + "</b>기록</span><span><b>" + totalWrong + "</b>틀린 문항</span><span><b>" + cons.length + "</b>약점 유형</span></div></div>";
    if (!list.length) {
      body += '<div class="eg-empty">아직 저장한 오답이 없습니다.<br>문제를 풀고 <b>📝 오답정리</b>를 눌러 보세요.</div>';
    } else {
      if (cons.length) {
        body += '<div class="eg-list" style="margin-bottom:10px">' + cons.slice(0, 8).map(function (c) {
          return '<span class="eg-tag">' + esc(c) + " " + con[c] + "</span>";
        }).join("") + "</div>" +
          '<button class="eg-btn primary big" data-act="eg-mksim">🎯 약한 유형 다시 뽑기 (20문항)</button>';
      }
      body += list.map(function (r) {
        var tags = Object.keys(r.byCon || {}).map(function (c) { return '<i class="eg-tag">' + esc(c) + " " + r.byCon[c] + "</i>"; }).join("");
        return '<div class="eg-rec"><div class="h"><b>' + esc(r.label) + "</b><em>" + dstr(new Date(r.ts)) + "</em></div>" +
          '<div class="b">틀린 번호 <b>' + (r.wrong || []).join(", ") + "</b> · " + (r.wrong || []).length + "문항</div>" +
          '<div class="b">' + tags + "</div>" +
          '<div class="eg-bar" style="margin:8px 0 0"><button class="eg-btn sm primary" data-act="eg-sim-one" data-id="' + r.id + '">비슷한 문제</button>' +
          '<button class="eg-btn sm" data-act="eg-del" data-id="' + r.id + '">삭제</button></div></div>';
      }).join("");
    }
    return body;
  }

  function wrongModal(area, g, kind, key) {
    var st = setOf(area, g, kind);
    if (!st) return;
    wrongState = { area: area, g: g, kind: kind, key: key, pick: {}, list: st.items };
    if (graded[key]) {
      st.items.forEach(function (it, i) {
        var pk = (picks[key] || {})[i + 1];
        if (pk !== undefined && pk !== it.a) wrongState.pick[i + 1] = 1;
      });
    }
    var chips = st.items.map(function (it, i) {
      return '<button class="eg-chip' + (wrongState.pick[i + 1] ? " on" : "") +
        '" data-act="eg-wpick" data-n="' + (i + 1) + '">' + (i + 1) + "</button>";
    }).join("");
    openModal('<div class="eg-modal-h"><b>📝 오답정리</b><button class="eg-x" data-act="eg-close">✕</button></div>' +
      '<div class="eg-modal-s">' + esc(gradeName(g)) + " · " + kindName(kind) + '<br>틀린 문제 번호를 눌러 주세요.</div>' +
      '<div class="eg-chips">' + chips + "</div>" +
      '<div class="eg-modal-in"><label>직접 입력 (예: 3, 7, 14)</label><input id="egWrongInput" inputmode="numeric" placeholder="3, 7, 14"></div>' +
      '<div id="egDiag" class="eg-diag">번호를 고르면 약한 유형을 분석해 드려요.</div>' +
      '<div class="eg-modal-a"><button class="eg-btn" data-act="eg-close">취소</button>' +
      '<button class="eg-btn primary" data-act="eg-wsave">저장</button></div>');
    redrawDiag();
  }
  var wrongState = { area: "", g: "", kind: "", key: "", pick: {}, list: [] };

  function redrawDiag() {
    var box = document.getElementById("egDiag");
    if (!box) return;
    var nos = Object.keys(wrongState.pick).map(Number).sort(function (a, b) { return a - b; });
    if (!nos.length) { box.innerHTML = "번호를 고르면 약한 유형을 분석해 드려요."; return; }
    var byCon = {};
    nos.forEach(function (n) {
      var it = wrongState.list[n - 1];
      if (!it) return;
      var c = it.con || it.sk || "유형";
      byCon[c] = (byCon[c] || 0) + 1;
    });
    var cons = Object.keys(byCon).map(function (c) { return c + " " + byCon[c] + "문항"; }).join(" · ");
    box.innerHTML = "틀린 번호 <b>" + nos.join(", ") + "</b> · " + nos.length + "문항<br><b>약한 유형</b> " + esc(cons) +
      "<br>저장한 뒤 <b>약한 유형 다시 뽑기</b>로 같은 유형을 새로 풀어 보세요.";
  }

  function saveWrong() {
    var nos = Object.keys(wrongState.pick).map(Number).sort(function (a, b) { return a - b; });
    var input = document.getElementById("egWrongInput");
    if (input && input.value.trim()) {
      input.value.split(/[,\s]+/).forEach(function (t) {
        var n = parseInt(t, 10);
        if (n >= 1 && n <= wrongState.list.length) nos.push(n);
      });
      nos = Array.from(new Set(nos)).sort(function (a, b) { return a - b; });
    }
    if (!nos.length) { toast("틀린 번호를 먼저 골라 주세요"); return; }
    var items = nos.map(function (n) { return wrongState.list[n - 1]; }).filter(Boolean);
    var byCon = {};
    items.forEach(function (it) {
      var c = it.con || it.sk || "유형";
      byCon[c] = (byCon[c] || 0) + 1;
    });
    var rec = {
      id: "e" + Date.now(),
      ts: new Date().toISOString(),
      area: wrongState.area, g: wrongState.g, kind: wrongState.kind,
      label: gradeName(wrongState.g) + " · " + (AREA[wrongState.area] ? AREA[wrongState.area].n : "") + " · " + kindName(wrongState.kind),
      wrong: nos,
      byCon: byCon,
      items: items.map(function (it) {
        return { q: it.q, ch: it.ch, a: it.a, sol: it.sol, sk: it.sk, con: it.con, pid: it.pid };
      })
    };
    var list = records();
    list.unshift(rec);
    save(KEY_REC, list.slice(0, 40));
    closeModal();
    toast("오답 공부방에 저장했어요 · " + nos.length + "문항");
    if (location.hash.indexOf("#/v/eng/room") !== 0) location.hash = "#/v/eng/room";
    else if (window.OLV11RenderNow) window.OLV11RenderNow();
  }

  /* ================= 비슷한 문제 ================= */
  function allItems() {
    var out = [];
    Object.keys(B.sets).forEach(function (k) {
      var st = B.sets[k];
      st.items.forEach(function (it) {
        out.push({ it: it, area: st.area, g: st.g, kind: st.kind, key: k });
      });
    });
    return out;
  }
  function makeSim(skills, label, avoid) {
    var pool = allItems().filter(function (x) { return skills[x.it.sk] || skills[x.it.con]; });
    if (pool.length < 5) pool = allItems().filter(function (x) { return skills[x.it.con]; });
    var picked = [], seen = {};
    var keys = Object.keys(skills).sort(function (a, b) { return skills[b] - skills[a]; });
    keys.forEach(function (k) {
      pool.filter(function (x) { return x.it.sk === k || x.it.con === k; }).forEach(function (x) {
        if (picked.length >= 20) return;
        if (avoid[x.it.q] || seen[x.it.q]) return;
        seen[x.it.q] = 1;
        picked.push(x.it);
      });
    });
    pool.forEach(function (x) {
      if (picked.length >= 20 || seen[x.it.q] || avoid[x.it.q]) return;
      seen[x.it.q] = 1;
      picked.push(x.it);
    });
    if (picked.length < 4) { toast("비슷한 문제를 찾지 못했어요"); return; }
    picked.forEach(function (it, i) { it.n = i + 1; });
    save(KEY_SIM, { ts: new Date().toISOString(), label: label || "약한 유형 다시 뽑기", items: picked });
    location.hash = "#/v/eng/sim";
    if (location.hash === "#/v/eng/sim" && window.OLV11RenderNow) window.OLV11RenderNow();
  }

  function simPage() {
    var sim = load(KEY_SIM, null);
    if (!sim || !sim.items || !sim.items.length) {
      return '<div class="eg-top"><a class="eg-crumb" href="#/v/eng/room">오답 공부방</a><span>›</span><b>비슷한 문제</b></div>' +
        '<div class="eg-empty">아직 뽑은 문제가 없습니다. 오답 공부방에서 <b>비슷한 문제</b>를 눌러 주세요.</div>';
    }
    var key = "sim";
    return '<div class="eg-top"><a class="eg-crumb" href="#/v/eng/room">오답 공부방</a><span>›</span><b>다시 풀기</b>' +
      '<span class="sp"></span><button class="eg-btn sm" data-act="eg-print-sim">🖨️ 인쇄 / PDF</button></div>' +
      '<div class="eg-paper"><div class="eg-ph"><div class="row"><span>삼둥올백 · 오답 다시 풀기</span><span>이름: ____________</span></div>' +
      "<h2>" + esc(sim.label) + '</h2><div class="sub">' + sim.items.length + "문항 · " + dstr(new Date(sim.ts)) + "</div></div>" +
      sim.items.map(function (it, i) { return itemHTML(it, i + 1, key, i + 1); }).join("") + "</div>" +
      '<div class="eg-bar"><button class="eg-btn primary" data-act="eg-check" data-key="sim">채점하기</button>' +
      '<button class="eg-btn" data-act="eg-msimans">정답 · 해설</button>' +
      '<button class="eg-btn" data-act="eg-mksim">🔄 다시 뽑기</button></div><div id="egSimAns"></div>';
  }

  /* ================= 모달 · 인쇄 ================= */
  function openModal(html) {
    closeModal();
    var bd = document.createElement("div");
    bd.className = "eg-back";
    bd.id = "egBack";
    bd.innerHTML = '<div class="eg-modal" role="dialog" aria-modal="true">' + html + "</div>";
    document.body.appendChild(bd);
    bd.addEventListener("click", function (e) { if (e.target === bd) closeModal(); });
  }
  function closeModal() { var b = document.getElementById("egBack"); if (b) b.remove(); }

  function printHTML(html) {
    var host = document.getElementById("egPrint");
    if (!host) { host = document.createElement("div"); host.id = "egPrint"; document.body.appendChild(host); }
    host.innerHTML = html;
    document.body.classList.add("eg-printing");
    var done = function () { document.body.classList.remove("eg-printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(function () { try { window.print(); } catch (e) { } setTimeout(done, 1500); }, 120);
  }
  function printNote(id) {
    var n = B.notes[id];
    if (!n) return;
    printHTML(sheetHTML(n));
  }
  function printPaper(area, g, kind) {
    var st = setOf(area, g, kind);
    if (!st) return;
    var html;
    if (area === "read") {
      var groups = {};
      st.items.forEach(function (it) { (groups[it.pid] = groups[it.pid] || []).push(it); });
      var no = 0;
      html = '<div class="eg-paper two"><div class="eg-ph"><h2>' + gradeName(g) + " · " + kindName(kind) + '</h2><div class="sub">독해 · ' + st.n + "문항</div></div>" +
        (st.pids || []).map(function (pid) {
          var p = B.passages[pid];
          if (!p) return "";
          var qs = groups[pid] || [];
          return '<div style="margin-bottom:8px"><h3 style="font-size:11pt;margin:0 0 3px">' + esc(p.t) + "</h3>" +
            '<div style="font-size:8.6pt;line-height:1.5">' + p.lines.map(function (s) { return esc(s); }).join(" ") + "</div>" +
            '<div class="eg-cols">' + qs.map(function (it) { no += 1; return itemHTML(it, no, "", no); }).join("") + "</div></div>";
        }).join("") + "</div>";
    } else {
      html = '<div class="eg-paper two" id="egPaper"><div class="eg-ph"><div class="row"><span>' + esc(gradeName(g)) + '</span><span>이름: ____________</span></div>' +
        "<h2>" + (AREA[area] ? AREA[area].n : "") + " · " + kindName(kind) + '</h2><div class="sub">' + st.n + "문항</div></div>" +
        '<div class="eg-cols" style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px">' +
        st.items.map(function (it, i) { return itemHTML(it, i + 1, "", i + 1); }).join("") + "</div></div>";
    }
    printHTML(html);
  }
  function printAns(area, g, kind) {
    var st = setOf(area, g, kind);
    if (!st) return;
    var grid = st.items.map(function (it, i) { return '<div class="eg-akey"><b>' + (i + 1) + "</b><span>" + esc(it.ch[it.a]) + "</span></div>"; }).join("");
    var sols = st.items.map(function (it, i) { return '<div class="eg-sol-item"><b>' + (i + 1) + ". " + esc(it.ch[it.a]) + "</b>" + esc(it.sol) + "</div>"; }).join("");
    printHTML('<div class="eg-paper"><div class="eg-ph"><h2>' + (AREA[area] ? AREA[area].n : "") + " · " + kindName(kind) + '</h2><div class="sub">' + gradeName(g) + " · 정답과 해설</div></div>" +
      '<div class="eg-ans-h">정답</div><div class="eg-akeys">' + grid + "</div><div class=\"eg-ans-h\">해설</div><div class=\"eg-sols\">" + sols + "</div></div>");
  }
  function printPass(pid) {
    var p = B.passages[pid];
    if (!p) return;
    var level = passageLevel[pid] || "chk";
    var qs = p.q[level] || [];
    printHTML('<div class="eg-paper"><div class="eg-ph"><h2>' + esc(p.t) + '</h2><div class="sub">' + esc(p.tko) + " · " + kindName(level) + '</div></div>' +
      '<div class="eg-ptext">' + p.lines.map(function (s) { return esc(s); }).join(" ") + "</div>" +
      '<div class="eg-ans-h">핵심 어휘</div><div class="eg-vocab">' + p.vocab.map(function (v) {
        return '<div class="eg-vrow"><b>' + esc(v[0]) + '</b><span class="ip">' + esc(v[2] || "") + '</span><span class="mn">' + esc(v[1]) + "</span></div>";
      }).join("") + "</div>" +
      qs.map(function (q, i) { return itemHTML(q, i + 1, "", i + 1); }).join("") + "</div>");
  }
  function printSim() {
    var sim = load(KEY_SIM, null);
    if (!sim) return;
    printHTML('<div class="eg-paper two"><div class="eg-ph"><h2>오답 다시 풀기 · ' + esc(sim.label) + '</h2><div class="sub">' + sim.items.length + "문항</div></div>" +
      '<div class="eg-cols" style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px">' +
      sim.items.map(function (it, i) { return itemHTML(it, i + 1, "", i + 1); }).join("") + "</div></div>");
  }

  /* ================= 동작 ================= */
  var passageLevel = {};
  var H = window.OLH || (window.OLH = {});
  H["eg-grade"] = function (t) {
    sel.g = t.dataset.g; save(KEY_SEL, sel);
    window.OLV11RenderNow(); return true;
  };
  H["eg-col"] = function () { twoCol = !twoCol; save(KEY_COL, twoCol); window.OLV11RenderNow(); return true; };
  H["eg-pick"] = function (t) {
    var k = t.dataset.key, no = Number(t.dataset.no), i = Number(t.dataset.i);
    picks[k] = picks[k] || {};
    picks[k][no] = i;
    var q = document.querySelector('.eg-q[data-no="' + no + '"]');
    if (q) {
      var btns = q.querySelectorAll(".eg-opt");
      for (var b = 0; b < btns.length; b++) btns[b].classList.toggle("on", b === i);
    }
    return true;
  };
  H["eg-check"] = function (t) {
    var k = t.dataset.key;
    graded[k] = true;
    var p = picks[k] || {};
    var n = 0, ok = 0;
    Object.keys(p).forEach(function (no) {
      n += 1;
      var el = document.querySelector('.eg-q[data-no="' + no + '"]');
      if (!el) return;
    });
    // 정답 수 계산
    var st = B.sets[k];
    if (st) {
      Object.keys(p).forEach(function (no) {
        var it = st.items[Number(no) - 1];
        if (it && p[no] === it.a) ok += 1;
      });
    }
    var y = window.scrollY;
    window.OLV11RenderNow();
    setTimeout(function () { window.scrollTo(0, y); }, 30);
    toast(n ? ("채점 결과 " + ok + " / " + n + " 정답") : "답을 먼저 골라 주세요");
    return true;
  };
  H["eg-say"] = function (t) {
    say(t.dataset.t || "", { lang: "en-US", slow: !!t.dataset.slow });
    return true;
  };
  H["eg-trans"] = function (t) {
    var el = document.getElementById("tr-" + t.dataset.id);
    if (el) el.hidden = !el.hidden;
    return true;
  };
  H["eg-plevel"] = function (t) {
    passageLevel[t.dataset.id] = t.dataset.k;
    window.OLV11RenderNow(); return true;
  };
  H["eg-wrong"] = function (t) { wrongModal(t.dataset.area, t.dataset.g, t.dataset.kind, t.dataset.key); return true; };
  H["eg-close"] = function () { closeModal(); return true; };
  H["eg-wpick"] = function (t) {
    var n = Number(t.dataset.n);
    if (wrongState.pick[n]) delete wrongState.pick[n]; else wrongState.pick[n] = 1;
    t.classList.toggle("on");
    redrawDiag();
    return true;
  };
  H["eg-wsave"] = function () { saveWrong(); return true; };
  H["eg-del"] = function (t) {
    save(KEY_REC, records().filter(function (r) { return r.id !== t.dataset.id; }));
    window.OLV11RenderNow(); toast("기록을 지웠습니다"); return true;
  };
  H["eg-sim-one"] = function (t) {
    var r = records().filter(function (x) { return x.id === t.dataset.id; })[0];
    if (!r) return true;
    var skills = {};
    (r.items || []).forEach(function (it) {
      var k = it.con || it.sk;
      skills[k] = (skills[k] || 0) + 1;
    });
    var avoid = {};
    (r.items || []).forEach(function (it) { avoid[it.q] = 1; });
    makeSim(skills, r.label, avoid);
    return true;
  };
  H["eg-mksim"] = function () {
    var skills = {};
    records().forEach(function (r) {
      (r.items || []).forEach(function (it) {
        var k = it.con || it.sk;
        skills[k] = (skills[k] || 0) + 1;
      });
    });
    makeSim(skills, "내 약점 모음");
    return true;
  };
  H["eg-msimans"] = function () {
    var box = document.getElementById("egSimAns");
    if (!box) return true;
    var sim = load(KEY_SIM, null);
    if (!sim) return true;
    box.innerHTML = '<div class="eg-paper"><div class="eg-ans-h">정답</div><div class="eg-akeys">' +
      sim.items.map(function (it, i) { return '<div class="eg-akey"><b>' + (i + 1) + "</b><span>" + esc(it.ch[it.a]) + "</span></div>"; }).join("") +
      '</div><div class="eg-ans-h">해설</div><div class="eg-sols">' +
      sim.items.map(function (it, i) { return '<div class="eg-sol-item"><b>' + (i + 1) + ". " + esc(it.ch[it.a]) + "</b>" + esc(it.sol) + "</div>"; }).join("") + "</div></div>";
    return true;
  };
  H["eg-wmode"] = function (t) {
    wstate.mode = t.dataset.m;
    if (wstate.mode === "quiz") { wstate.quiz = null; wstate.qi = 0; wstate.score = 0; }
    window.OLV11RenderNow(); return true;
  };
  H["eg-wnext"] = function () {
    var n = wordsOf(wstate.g).length;
    wstate.i = (wstate.i + 1) % n;
    window.OLV11RenderNow(); return true;
  };
  H["eg-wprev"] = function () {
    var n = wordsOf(wstate.g).length;
    wstate.i = (wstate.i - 1 + n) % n;
    window.OLV11RenderNow(); return true;
  };
  H["eg-qpick"] = function (t) {
    var i = Number(t.dataset.i);
    var q = wstate.quiz[wstate.qi];
    if (!q) return true;
    var ok = i === q.a;
    if (ok) { wstate.score += 1; toast("정답!"); }
    else toast("정답은 " + q.w);
    say(q.w, { lang: "en-US" });
    wstate.qi += 1;
    window.OLV11RenderNow(); return true;
  };
  H["eg-wnew"] = function () { wstate.quiz = null; wstate.qi = 0; wstate.score = 0; window.OLV11RenderNow(); return true; };
  H["eg-mic"] = function (t) { listen(t.dataset.w); return true; };
  H["eg-print-note"] = function (t) { printNote(t.dataset.id); return true; };
  H["eg-print-paper"] = function (t) { printPaper(t.dataset.area, t.dataset.g, t.dataset.kind); return true; };
  H["eg-print-ans"] = function (t) { printAns(t.dataset.area, t.dataset.g, t.dataset.kind); return true; };
  H["eg-print-pass"] = function (t) { printPass(t.dataset.id); return true; };
  H["eg-print-sim"] = function () { printSim(); return true; };

  /* 따라읽기: 마이크가 되면 인식해서 비교하고, 안 되면 연습 안내를 보여 줍니다 */
  function listen(word) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var fb = document.getElementById("egFb");
    var btn = document.getElementById("egMic");
    if (!SR) {
      if (fb) fb.innerHTML = "이 브라우저에서는 마이크 인식을 쓸 수 없어요.<br>🔊 발음을 듣고 <b>큰 소리로 3번</b> 따라 말해 보세요. (" + esc(word) + ")";
      say(word, { lang: "en-US" });
      return;
    }
    try {
      var r = new SR();
      r.lang = "en-US";
      r.interimResults = false;
      r.maxAlternatives = 1;
      if (btn) { btn.classList.add("on"); btn.textContent = "듣는 중…"; }
      r.onresult = function (e) {
        var heard = (e.results[0][0].transcript || "").trim();
        if (fb) {
          fb.innerHTML = "들린 말: <b>" + esc(heard) + "</b><br>" + (similar(heard, word) ? "아주 좋아요! 발음이 비슷해요 👍" : "조금 다르게 들렸어요. 🔊 발음을 다시 듣고 천천히 말해 보세요.");
        }
        if (btn) { btn.classList.remove("on"); btn.textContent = "🎤 따라읽기"; }
      };
      r.onerror = function () {
        if (fb) fb.innerHTML = "마이크를 사용할 수 없어요. 🔊 발음을 듣고 큰 소리로 따라 말해 보세요.";
        if (btn) { btn.classList.remove("on"); btn.textContent = "🎤 따라읽기"; }
      };
      r.onend = function () { if (btn) { btn.classList.remove("on"); btn.textContent = "🎤 따라읽기"; } };
      r.start();
    } catch (e) {
      if (fb) fb.innerHTML = "마이크를 시작할 수 없어요. 🔊 발음을 듣고 따라 말해 보세요.";
    }
  }
  function similar(a, b) {
    a = String(a || "").toLowerCase().replace(/[^a-z ]/g, "").trim();
    b = String(b || "").toLowerCase().replace(/[^a-z ]/g, "").trim();
    if (!a) return false;
    if (a === b) return true;
    if (a.indexOf(b) >= 0 || b.indexOf(a) >= 0) return true;
    var m = 0, shorter = Math.min(a.length, b.length);
    for (var i = 0; i < shorter; i++) if (a[i] === b[i]) m += 1;
    return m / Math.max(a.length, b.length) > 0.6;
  }

  /* 개념장이 화면을 넘치면 글자를 줄여 한 화면에 맞춥니다 */
  function fitSheet() {
    var el = document.getElementById("egSheet");
    if (!el) return;
    ["dense", "d1", "d2", "d3", "d4"].forEach(function (c) { el.classList.remove(c); });
    el.style.maxHeight = "";
    el.style.overflow = "hidden";
    var steps = ["d1", "d2", "d3", "d4"];
    for (var i = 0; i < steps.length; i++) {
      if (el.scrollHeight <= el.clientHeight + 2) break;
      el.classList.add(steps[i]);
    }
    if (el.scrollHeight > el.clientHeight + 2) {
      el.style.maxHeight = "none";
      el.style.overflow = "visible";
    }
  }

  /* ================= 라우팅 ================= */
  function render(parts, q) {
    if (q && q.get && q.get("g")) {
      var gq = q.get("g");
      if (grade(gq)) { sel.g = gq; save(KEY_SEL, sel); }
    }
    var a = parts[2] || "";
    var html, title = "영어";
    if (!a) { html = indexPage(); title = "영어"; }
    else if (a === "gram") { html = gramPage(parts[3] || sel.g); title = "문법"; }
    else if (a === "read") { html = readPage(parts[3] || sel.g); title = "독해"; }
    else if (a === "blank" || a === "topic" || a === "order") { html = suPage(a, parts[3] || "su"); title = AREA[a].n; }
    else if (a === "note") { html = notePage(parts[3]); title = "개념 정리"; }
    else if (a === "p") { html = paperPage(parts[3], parts[4], parts[5]); title = kindName(parts[5]); }
    else if (a === "a") { html = ansPage(parts[3], parts[4], parts[5]); title = "정답·해설"; }
    else if (a === "pass") { html = passagePage(parts[3]); title = "지문"; }
    else if (a === "word") {
      if (q && q.get && q.get("mode")) {
        wstate.mode = q.get("mode");
        if (wstate.mode === "quiz") { wstate.quiz = null; wstate.qi = 0; wstate.score = 0; }
      }
      html = wordPage(parts[3] || sel.g); title = "단어";
    }
    else if (a === "room") { html = roomPage(); title = "오답 공부방"; }
    else if (a === "sim") { html = simPage(); title = "다시 풀기"; }
    else { html = indexPage(); }

    var back = !!a;
    var r = window.OLV11.shell(html, { tab: "grade", back: back, title: title });
    setTimeout(fitSheet, 40);
    setTimeout(function () {
      var box = document.querySelector(".eg-grades");
      var on = box && box.querySelector(".eg-gpill.on");
      if (box && on) box.scrollLeft = on.offsetLeft - box.clientWidth / 2 + on.clientWidth / 2;
    }, 60);
    return r;
  }

  window.OLENG = {
    render: render,
    records: records,
    gradeOf: function (gid) {
      if (gid === "e1" || gid === "e2" || gid === "e3" || gid === "e4") return "pre";
      if (gid === "pre" || gid === "e5" || gid === "e6" || /^(m|h)[1-3]$/.test(gid) || gid === "su") return gid;
      return "pre";
    }
  };
})();
