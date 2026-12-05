/* ==========================================================
   삼둥올백 — 수학 랩 (mathlab.js)
   · 타이포그래픽 개념장(한 화면) · 2단 20문제 시험지 · 답·해설지
   · 오답정리 → 나의 공부방 저장 → 틀린 유형 유사문제 재출제
   · ChatGPT JSON 가져오기
   데이터: assets/js/v11/mathbank.js (tools/math/build.py 생성·전수 검증)
   ========================================================== */
(function () {
  "use strict";
  var B = window.MATHBANK || { grades: [], sheets: {}, sets: {}, pool: {}, kinds: [], counts: {} };
  var KEY_REC = "samdung.math.records.v1";
  var KEY_IMP = "samdung.math.imports.v1";
  var KEY_SEL = "samdung.math.sel.v1";
  var KEY_SIM = "samdung.math.sim.v1";
  var KEY_COL = "samdung.math.col.v1";
  var CIRCLED = ["①", "②", "③", "④", "⑤"];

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
  function now() { return new Date(); }
  function dstr(d) {
    var t = d || now();
    return t.getFullYear() + "." + String(t.getMonth() + 1).padStart(2, "0") + "." + String(t.getDate()).padStart(2, "0") + " " +
      String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
  }

  /* ---------------- 가져온 문제은행 합치기 ---------------- */
  var merged = false;
  function bank() {
    if (merged) return B;
    merged = true;
    var imp = load(KEY_IMP, []);
    if (!Array.isArray(imp)) return B;
    imp.forEach(function (pack) {
      if (!pack) return;
      var uid = pack.unit || "imported";
      Object.keys(pack.sets || {}).forEach(function (kind) {
        var st = pack.sets[kind];
        if (!st || !Array.isArray(st.items)) return;
        var key = uid + ":" + kind;
        if (B.sets[key]) return;
        B.sets[key] = { kind: kind, n: st.items.length, items: st.items, imported: true };
      });
      Object.keys(pack.pool || {}).forEach(function (sk) {
        if (!Array.isArray(pack.pool[sk])) return;
        B.pool[sk] = (B.pool[sk] || []).concat(pack.pool[sk]);
      });
    });
    return B;
  }

  /* ---------------- 찾기 ---------------- */
  function grade(id) { return bank().grades.filter(function (g) { return g.id === id; })[0]; }
  function semOf(g, sem) { return (g.sems || []).filter(function (s) { return Number(s.sem) === Number(sem); })[0]; }
  function allUnits() {
    var out = [];
    bank().grades.forEach(function (g) {
      (g.sems || []).forEach(function (s) {
        (s.units || []).forEach(function (u) { out.push({ u: u, g: g, sem: s.sem }); });
      });
    });
    return out;
  }
  function findUnit(uid) { return allUnits().filter(function (x) { return x.u.id === uid; })[0]; }
  function sheetOf(u) { return bank().sheets[u.sheet] || null; }
  function setOf(uid, kind) { return bank().sets[uid + ":" + kind] || null; }
  function setsOf(uid) {
    return (bank().kinds || []).filter(function (k) { return !!setOf(uid, k.k); }).map(function (k) {
      return { k: k.k, n: k.n, d: k.d, set: setOf(uid, k.k) };
    });
  }
  function kindName(k) {
    var f = (bank().kinds || []).filter(function (x) { return x.k === k; })[0];
    return f ? f.n : k;
  }

  var sel = load(KEY_SEL, { g: "e6", sem: 2 });
  var twoCol = load(KEY_COL, window.innerWidth >= 600);

  /* ---------------- SVG 그림 ---------------- */
  var ST = 'fill="none" stroke="#24406b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var TX = 'fill="#24406b" font-size="9.5" font-weight="700"';
  function svg(w, h, inner) {
    return '<svg class="ml-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-hidden="true">' + inner + "</svg>";
  }
  function dot(x, y, r, fill) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 2.6) + '" fill="' + (fill || "#24406b") + '"/>'; }
  function txt(x, y, s, anchor) { return '<text x="' + x + '" y="' + y + '" ' + TX + ' text-anchor="' + (anchor || "middle") + '">' + esc(s) + "</text>"; }
  var ARROW = '<defs><marker id="mlArr" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#24406b"/></marker></defs>';

  function drawNumline(a, b) {
    var lo = Math.min(a, b) - 2, hi = Math.max(a, b) + 2;
    if (hi - lo > 14) { lo = Math.min(a, b) - 1; hi = Math.max(a, b) + 1; }
    var x0 = 18, x1 = 222, step = (x1 - x0) / (hi - lo), y = 74, g = "";
    g += '<line x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '" ' + ST + ' marker-end="url(#mlArr)"/>';
    for (var i = lo; i <= hi; i++) {
      var x = x0 + (i - lo) * step;
      g += '<line x1="' + x + '" y1="' + (y - 4) + '" x2="' + x + '" y2="' + (y + 4) + '" ' + ST + '/>' + txt(x, y + 17, i);
    }
    [a, b].forEach(function (v) {
      var x = x0 + (v - lo) * step;
      g += '<line x1="' + x + '" y1="' + y + '" x2="' + x + '" y2="' + (y - 22) + '" stroke="#e2553d" stroke-width="1.8"/>' + dot(x, y - 24, 3.2, "#e2553d");
    });
    return svg(240, 100, ARROW + g);
  }
  function drawFraction(parts, shade) {
    var w = 220, h = 54, x0 = 10, y0 = 18, bw = (w - 20) / parts, g = "";
    for (var i = 0; i < parts; i++) {
      g += '<rect x="' + (x0 + i * bw) + '" y="' + y0 + '" width="' + bw + '" height="' + h + '" fill="' + (i < shade ? "#cfe0ff" : "#fff") + '" stroke="#24406b" stroke-width="1.4"/>';
    }
    g += txt(w / 2, 92, shade + "/" + parts, "middle");
    return svg(240, 104, g);
  }
  function drawBox(gw, gh, gd) {
    // gw = 가로, gh = 높이(세로로 그린 길이), gd = 세로(뒤로 기울어진 길이)
    var bw = 40 + gw * 5, bh = 34 + gh * 6, dx = 14 + gd * 5, dy = 9 + gd * 3, x = 32, y = 96;
    var g = "";
    g += '<rect x="' + x + '" y="' + (y - bh) + '" width="' + bw + '" height="' + bh + '" fill="#eef4ff" stroke="#24406b" stroke-width="1.6"/>';
    g += '<path d="M' + x + " " + (y - bh) + " l" + dx + " " + (-dy) + ' h' + bw + ' l' + (-dx) + " " + dy + ' z" fill="#dbe8ff" stroke="#24406b" stroke-width="1.6"/>';
    g += '<path d="M' + (x + bw) + " " + y + " l" + dx + " " + (-dy) + '" ' + ST + '/>';
    g += '<path d="M' + (x + bw) + " " + (y - bh) + " l" + dx + " " + (-dy) + '" ' + ST + '/>';
    g += txt(x + bw / 2, y + 14, "가로 " + gw);
    g += '<text x="' + (x - 8) + '" y="' + (y - bh / 2) + '" ' + TX + ' font-size="11" text-anchor="middle" transform="rotate(-90 ' + (x - 8) + " " + (y - bh / 2) + ')">높이 ' + gh + "</text>";
    g += txt(x + bw + dx / 2 + 10, y - bh - dy / 2 - 4, "세로 " + gd);
    return svg(240, 116, g);
  }
  function poly(n, cx, cy, r, rot) {
    var pts = [];
    for (var i = 0; i < n; i++) {
      var t = (360 / n) * i + (rot || 0);
      pts.push([cx + r * Math.cos(t * Math.PI / 180), cy + r * Math.sin(t * Math.PI / 180)]);
    }
    return pts;
  }
  function drawPrism(n, kind) {
    var top = poly(n, 92, 44, 40, -90), bot = top.map(function (p) { return [p[0], p[1] + 46]; });
    var g = "";
    function pl(pts, fill) {
      return '<polygon points="' + pts.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") + '" fill="' + fill + '" stroke="#24406b" stroke-width="1.5"/>';
    }
    if (kind === "pyramid") {
      var apex = [92, 16];
      g += pl(bot, "#eef4ff");
      bot.forEach(function (p) { g += '<line x1="' + apex[0] + '" y1="' + apex[1] + '" x2="' + p[0] + '" y2="' + p[1] + '" ' + ST + '/>'; });
      g += dot(apex[0], apex[1], 3);
      g += txt(150, 100, "n각뿔");
    } else {
      g += pl(bot, "#eef4ff") + pl(top, "#dbe8ff");
      top.forEach(function (p, i) { g += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + bot[i][0] + '" y2="' + bot[i][1] + '" ' + ST + '/>'; });
      g += txt(150, 100, "n각기둥");
    }
    g += txt(92, 114, "밑면은 " + n + "각형");
    return svg(240, 120, g);
  }
  function drawSolid(kind) {
    var g = "";
    if (kind === "cylinder") {
      g += '<ellipse cx="120" cy="34" rx="42" ry="12" fill="#dbe8ff" stroke="#24406b" stroke-width="1.5"/>';
      g += '<path d="M78 34 v52 a42 12 0 0 0 84 0 v-52" fill="#eef4ff" stroke="#24406b" stroke-width="1.5"/>';
      g += '<ellipse cx="120" cy="86" rx="42" ry="12" fill="none" stroke="#24406b" stroke-width="1.5" stroke-dasharray="4 3"/>';
      g += txt(120, 112, "원기둥 · 밑면 2개");
    } else if (kind === "cone") {
      g += '<ellipse cx="120" cy="88" rx="42" ry="12" fill="#dbe8ff" stroke="#24406b" stroke-width="1.5"/>';
      g += '<path d="M78 88 L120 20 L162 88" fill="#eef4ff" stroke="#24406b" stroke-width="1.5"/>';
      g += txt(120, 112, "원뿔 · 꼭대기 1점");
    } else if (kind === "sphere") {
      g += '<circle cx="120" cy="60" r="40" fill="#eef4ff" stroke="#24406b" stroke-width="1.5"/>';
      g += '<ellipse cx="120" cy="60" rx="40" ry="12" fill="none" stroke="#24406b" stroke-width="1.2" stroke-dasharray="4 3"/>';
      g += txt(120, 112, "구 · 모서리 없음");
    } else {
      return drawBox(4, 2, 3);
    }
    return svg(240, 120, g);
  }
  function drawAngle(a) {
    var cx = 60, cy = 92, r = 92, rad = (a || 60) * Math.PI / 180, g = "";
    g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r) + '" y2="' + cy + '" ' + ST + '/>';
    g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * Math.cos(-rad)) + '" y2="' + (cy + r * Math.sin(-rad)) + '" ' + ST + '/>';
    var ar = 34;
    g += '<path d="M' + (cx + ar) + " " + cy + " A" + ar + " " + ar + " 0 0 0 " + (cx + ar * Math.cos(-rad)) + " " + (cy + ar * Math.sin(-rad)) + '" fill="none" stroke="#e2553d" stroke-width="1.8"/>';
    g += txt(cx + ar * 1.35 * Math.cos(-rad / 2), cy + ar * 1.35 * Math.sin(-rad / 2) + 4, a + "°");
    g += dot(cx, cy, 3);
    g += txt(cx + 12, cy + 16, "O", "start");
    return svg(240, 120, g);
  }
  function drawLines(n) {
    var cx = 120, cy = 58, g = "";
    for (var i = 0; i < Math.min(n || 3, 4); i++) {
      var t = (Math.PI / Math.max(2, n)) * i;
      g += '<line x1="' + (cx - 100 * Math.cos(t)) + '" y1="' + (cy - 46 * Math.sin(t)) + '" x2="' + (cx + 100 * Math.cos(t)) + '" y2="' + (cy + 46 * Math.sin(t)) + '" ' + ST + '/>';
    }
    g += dot(cx, cy, 3, "#e2553d");
    return svg(240, 116, g);
  }
  function drawGrid(rows) {
    var cell = 30, x0 = 90, y0 = 16, g = "";
    (rows || ["XX", "XX"]).forEach(function (row, i) {
      row.split("").forEach(function (c, j) {
        var x = x0 + j * cell, y = y0 + i * cell;
        g += '<rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" fill="' + (c === "X" ? "#cfe0ff" : "#fff") + '" stroke="#24406b" stroke-width="1.3"/>';
        if (c === "X") g += dot(x + cell / 2, y + cell / 2, 3);
      });
    });
    g += txt(120, y0 + (rows ? rows.length : 2) * cell + 16, "위에서 본 모양");
    return svg(240, 120, g);
  }
  function drawNet() {
    var c = 26, x0 = 90, y0 = 14, g = "";
    [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]].forEach(function (p) {
      g += '<rect x="' + (x0 + p[0] * c) + '" y="' + (y0 + p[1] * c) + '" width="' + c + '" height="' + c + '" fill="#eef4ff" stroke="#24406b" stroke-width="1.4"/>';
    });
    return svg(240, 130, g);
  }
  function drawTri(kind) {
    var g = "";
    if (kind === "right") {
      g += '<polygon points="40,96 200,96 40,26" fill="#eef4ff" stroke="#24406b" stroke-width="1.6"/>';
      g += '<path d="M40 82 h14 v14" fill="none" stroke="#e2553d" stroke-width="1.6"/>';
      g += txt(120, 112, "빗변은 직각과 마주 보는 변");
    } else if (kind === "quad") {
      g += '<polygon points="30,86 150,86 210,34 90,34" fill="#eef4ff" stroke="#24406b" stroke-width="1.6"/>';
      g += txt(120, 110, "평행사변형 · 마주 보는 변이 평행");
    } else if (kind === "similar") {
      g += '<polygon points="30,96 120,96 75,26" fill="#eef4ff" stroke="#24406b" stroke-width="1.6"/>';
      g += '<polygon points="132,96 222,96 177,26" fill="#dbe8ff" stroke="#24406b" stroke-width="1.6"/>';
      g += txt(120, 112, "닮음비 1 : 2");
    } else if (kind === "parallel") {
      g += '<polygon points="30,96 200,96 130,24" fill="#eef4ff" stroke="#24406b" stroke-width="1.6"/>';
      g += '<line x1="80" y1="96" x2="80" y2="60" stroke="#e2553d" stroke-width="1.6" stroke-dasharray="4 3"/>';
      g += txt(120, 112, "평행선은 두 변을 같은 비로 나눠요");
    } else {
      g += '<polygon points="120,24 30,96 210,96" fill="#eef4ff" stroke="#24406b" stroke-width="1.6"/>';
      g += txt(120, 112, "두 밑각의 크기가 같아요");
    }
    return svg(240, 120, g);
  }
  function drawCircle(note) {
    var g = '<circle cx="120" cy="58" r="42" fill="#eef4ff" stroke="#24406b" stroke-width="1.6"/>';
    if (note === "diameter") {
      g += '<line x1="78" y1="58" x2="162" y2="58" stroke="#e2553d" stroke-width="1.8"/>' + dot(120, 58, 3);
      g += txt(120, 112, "지름 = 반지름 × 2");
    } else if (note === "arc") {
      g += '<path d="M78 58 A42 42 0 0 1 120 16" fill="none" stroke="#e2553d" stroke-width="2.4"/>';
      g += '<line x1="120" y1="58" x2="78" y2="58" ' + ST + '/><line x1="120" y1="58" x2="120" y2="16" ' + ST + '/>';
      g += txt(120, 112, "부채꼴: 중심각에 비례");
    } else if (note === "inscribed") {
      g += '<path d="M78 58 A42 42 0 0 1 162 58" fill="none" stroke="#e2553d" stroke-width="2.2"/>' + dot(120, 58, 3, "#e2553d");
      g += txt(120, 112, "원주각 = 중심각 ÷ 2");
    } else {
      g += '<line x1="120" y1="58" x2="162" y2="58" stroke="#e2553d" stroke-width="1.8"/>' + dot(120, 58, 3, "#e2553d");
      g += txt(138, 50, "r") + txt(120, 112, "반지름은 어디서나 같아요");
    }
    return svg(240, 120, g);
  }
  function drawPlane(kind) {
    var g = '<line x1="16" y1="60" x2="224" y2="60" stroke="#9fb0cc" stroke-width="1.2" marker-end="url(#mlAx)"/>' +
      '<line x1="120" y1="112" x2="120" y2="10" stroke="#9fb0cc" stroke-width="1.2" marker-end="url(#mlAx)"/>' +
      '<defs><marker id="mlAx" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#9fb0cc"/></marker></defs>';
    if (kind === "parabola") {
      g += '<path d="M60 12 Q120 118 180 12" fill="none" stroke="#24406b" stroke-width="1.8"/>' + dot(120, 65, 3, "#e2553d");
      g += txt(150, 26, "y = a(x-p)²+q");
    } else if (kind === "circle") {
      g += '<circle cx="120" cy="60" r="34" fill="none" stroke="#24406b" stroke-width="1.8"/>' + dot(120, 60, 2.6, "#e2553d");
      g += '<line x1="120" y1="60" x2="145" y2="60" ' + ST + '/>' + txt(160, 56, "r");
    } else if (kind === "line2") {
      g += '<line x1="30" y1="20" x2="200" y2="104" stroke="#24406b" stroke-width="1.8"/>';
      g += '<line x1="30" y1="104" x2="200" y2="20" stroke="#e2553d" stroke-width="1.8"/>';
      g += dot(115, 62, 3);
    } else if (kind === "rational") {
      g += '<path d="M124 14 C150 40 150 80 124 106" fill="none" stroke="#24406b" stroke-width="1.8"/>';
      g += '<path d="M116 14 C90 40 90 80 116 106" fill="none" stroke="#e2553d" stroke-width="1.8"/>';
      g += '<line x1="120" y1="10" x2="120" y2="110" stroke="#9fb0cc" stroke-width="1" stroke-dasharray="3 3"/>';
      g += txt(160, 30, "점근선");
    } else if (kind === "area") {
      g += '<path d="M40 30 Q120 10 200 60 L40 60 Z" fill="#dbe8ff" stroke="#24406b" stroke-width="1.6"/>';
      g += '<line x1="16" y1="60" x2="224" y2="60" stroke="#24406b" stroke-width="1.2"/>';
      g += txt(120, 76, "정적분 = 넓이");
    } else if (kind === "conic") {
      g += '<ellipse cx="120" cy="60" rx="52" ry="32" fill="none" stroke="#24406b" stroke-width="1.6"/>';
      g += '<path d="M40 100 Q120 4 200 100" fill="none" stroke="#e2553d" stroke-width="1.4" stroke-dasharray="4 3"/>';
      g += txt(120, 112, "포물선 · 타원 · 쌍곡선");
    } else if (kind === "grid") {
      g += '<line x1="40" y1="100" x2="200" y2="100" stroke="#9fb0cc" stroke-width="1"/>';
      for (var i = 1; i < 6; i++) g += '<line x1="' + (40 + i * 26.6) + '" y1="34" x2="' + (40 + i * 26.6) + '" y2="100" stroke="#e6ecf8" stroke-width="1"/>';
      for (var j = 1; j < 3; j++) g += '<line x1="40" y1="' + (100 - j * 22) + '" x2="200" y2="' + (100 - j * 22) + '" stroke="#e6ecf8" stroke-width="1"/>';
      g += '<polygon points="40,78 66,78 92,34 66,34" fill="#cfe0ff" stroke="#24406b" stroke-width="1.5"/>';
      g += txt(120, 114, "밀기 · 뒤집기 · 돌리기");
    } else {
      g += '<line x1="40" y1="96" x2="200" y2="24" stroke="#24406b" stroke-width="1.8"/>';
      g += txt(70, 40, "y = ax + b");
    }
    return svg(240, 120, g);
  }
  function drawSet() {
    var g = '<circle cx="98" cy="58" r="40" fill="#dbe8ff" fill-opacity=".75" stroke="#24406b" stroke-width="1.5"/>';
    g += '<circle cx="142" cy="58" r="40" fill="#ffe0d6" fill-opacity=".7" stroke="#24406b" stroke-width="1.5"/>';
    g += txt(80, 60, "A") + txt(160, 60, "B") + txt(120, 112, "A ∩ B");
    return svg(240, 120, g);
  }
  function drawTree() {
    var g = '<line x1="120" y1="22" x2="60" y2="66" ' + ST + '/><line x1="120" y1="22" x2="180" y2="66" ' + ST + '/>';
    g += '<line x1="60" y1="66" x2="30" y2="104" ' + ST + '/><line x1="60" y1="66" x2="90" y2="104" ' + ST + '/>';
    g += '<line x1="180" y1="66" x2="150" y2="104" ' + ST + '/><line x1="180" y1="66" x2="210" y2="104" ' + ST + '/>';
    g += dot(120, 22, 3) + txt(120, 14, "시작");
    g += txt(120, 118, "차례대로 세면 경우의 수");
    return svg(240, 124, g);
  }
  function drawMatrix() {
    var g = '<path d="M70 24 h-10 v72 h10" fill="none" stroke="#24406b" stroke-width="1.8"/>';
    g += '<path d="M170 24 h10 v72 h-10" fill="none" stroke="#24406b" stroke-width="1.8"/>';
    ["a", "b", "c", "d"].forEach(function (s, i) {
      g += txt(100 + (i % 2) * 40, 52 + Math.floor(i / 2) * 30, s);
    });
    g += txt(120, 112, "2×2 행렬 A");
    return svg(240, 120, g);
  }
  function drawExp() {
    var g = '<line x1="16" y1="96" x2="224" y2="96" stroke="#9fb0cc" stroke-width="1.2"/>';
    g += '<line x1="60" y1="112" x2="60" y2="10" stroke="#9fb0cc" stroke-width="1.2"/>';
    g += '<path d="M66 92 C110 88 140 70 200 16" fill="none" stroke="#24406b" stroke-width="1.8"/>';
    g += '<path d="M66 92 C110 92 140 84 200 60" fill="none" stroke="#e2553d" stroke-width="1.6" stroke-dasharray="4 3"/>';
    g += txt(150, 24, "y = aˣ") + txt(150, 70, "y = logₐx");
    return svg(240, 120, g);
  }
  function drawTrig() {
    var g = '<circle cx="110" cy="62" r="44" fill="none" stroke="#24406b" stroke-width="1.5"/>';
    g += '<line x1="60" y1="62" x2="164" y2="62" stroke="#9fb0cc" stroke-width="1.2"/>';
    g += '<line x1="110" y1="12" x2="110" y2="112" stroke="#9fb0cc" stroke-width="1.2"/>';
    g += '<line x1="110" y1="62" x2="142" y2="31" stroke="#e2553d" stroke-width="1.8"/>';
    g += '<path d="M132 62 A22 22 0 0 0 126 46" fill="none" stroke="#e2553d" stroke-width="1.6"/>';
    g += txt(120, 44, "θ") + txt(158, 26, "(cos θ, sin θ)");
    g += txt(110, 122, "반지름 1인 원");
    return svg(240, 128, g);
  }
  function drawStat() {
    var g = "", hs = [24, 48, 34, 60, 18], x = 40;
    hs.forEach(function (h) {
      g += '<rect x="' + x + '" y="' + (100 - h) + '" width="24" height="' + h + '" fill="#cfe0ff" stroke="#24406b" stroke-width="1.3"/>';
      x += 30;
    });
    g += '<line x1="30" y1="100" x2="216" y2="100" stroke="#24406b" stroke-width="1.4"/>';
    g += txt(120, 116, "도수분포 · 히스토그램");
    return svg(240, 124, g);
  }
  function drawStack(layers) {
    var g = "", y = 100;
    (layers || [1, 2, 3]).forEach(function (n) {
      var w = n * 22;
      g += '<rect x="' + (120 - w / 2) + '" y="' + (y - 18) + '" width="' + w + '" height="18" fill="#dbe8ff" stroke="#24406b" stroke-width="1.3"/>';
      g += txt(120 + w / 2 + 12, y - 5, n + "개");
      y -= 20;
    });
    g += txt(120, 118, "층별로 세면 " + (layers || []).join("+"));
    return svg(240, 128, g);
  }
  function drawSegment(labels, val) {
    var g = '<line x1="30" y1="62" x2="210" y2="62" stroke="#24406b" stroke-width="1.8"/>';
    var lab = labels || ["A", "B", "C", "D"];
    lab.forEach(function (s, i) {
      var x = 30 + (180 / (lab.length - 1)) * i;
      g += dot(x, 62, 3) + txt(x, 46, s) + txt(x, 82, i === 0 ? "" : (val || 4) + "cm");
    });
    g += txt(120, 112, "중점끼리의 길이를 확인하세요");
    return svg(240, 120, g);
  }
  function drawRot(kind) {
    var g = '<rect x="40" y="34" width="26" height="60" fill="#dbe8ff" stroke="#24406b" stroke-width="1.5"/>';
    g += '<line x1="30" y1="24" x2="30" y2="106" stroke="#e2553d" stroke-width="1.6" stroke-dasharray="4 3"/>';
    g += '<path d="M70 40 q40 22 0 44" fill="none" stroke="#e2553d" stroke-width="1.6"/>';
    g += '<ellipse cx="164" cy="40" rx="30" ry="9" fill="#eef4ff" stroke="#24406b" stroke-width="1.5"/>';
    g += '<path d="M134 40 v52 a30 9 0 0 0 60 0 v-52" fill="none" stroke="#24406b" stroke-width="1.5"/>';
    g += txt(120, 118, "한 바퀴 돌리면 " + (kind || "회전체"));
    return svg(240, 126, g);
  }
  function draw(spec) {
    if (!spec) return "";
    try {
      switch (spec.t) {
        case "numline": return drawNumline(spec.a || 0, spec.b || 1);
        case "fraction": return drawFraction(spec.parts || 4, spec.shade || 1);
        case "box": return drawBox(spec.w || 4, spec.d || 2, spec.h || 3);
        case "prism": return drawPrism(spec.n || 5, spec.kind || "prism");
        case "solid": return drawSolid(spec.kind || "cylinder");
        case "angle": return drawAngle(spec.a || 60);
        case "lines": return drawLines(spec.n || 3);
        case "grid": return drawGrid(spec.rows);
        case "net": return drawNet();
        case "tri": return drawTri(spec.kind || "iso");
        case "circle": return drawCircle(spec.note);
        case "plane": return drawPlane(spec.kind || "line");
        case "set": return drawSet();
        case "tree": return drawTree();
        case "matrix": return drawMatrix();
        case "exp": return drawExp();
        case "trig": return drawTrig();
        case "stat": return drawStat();
        case "stack": return drawStack(spec.layers);
        case "segment": return drawSegment(spec.labels, spec.val);
        case "rot": return drawRot(spec.kind);
        default: return "";
      }
    } catch (e) { return ""; }
  }

  /* ---------------- 개념장 (한 화면) ---------------- */
  function noteHTML(sh, u, info) {
    if (!sh) return '<div class="ml-empty">이 단원의 개념장이 아직 없습니다.</div>';
    var focus = u ? normTitle(u.t) : "";
    var rows = (sh.rows || []).map(function (r) {
      var on = focus && (normTitle(r[0]) === focus || normTitle(r[0]).indexOf(focus) >= 0 || focus.indexOf(normTitle(r[0])) >= 0);
      return '<tr' + (on ? ' class="on"' : "") + '><th>' + esc(r[0]) + "</th><td>" + esc(r[1]) + '</td><td class="f">' + esc(r[2] || "") + "</td></tr>";
    }).join("");
    return '<div class="ml-sheet-wrap"><div class="ml-sheet">' +
      '<div class="ms-head"><div class="ms-kicker">' + esc(info.g.n) + " · " + esc(info.sem) + "학기 · " + esc(u ? u.t : "한 장 개념정리") + "</div>" +
      '<h2 class="ms-title">' + esc(sh.t) + "</h2>" +
      '<p class="ms-sub">' + esc(sh.sub) + "</p></div>" +
      '<div class="ms-body">' +
      '<table class="ms-table"><tbody>' + rows + "</tbody></table>" +
      '<div class="ms-diag">' + draw(sh.diag) + "</div>" +
      "</div>" +
      '<div class="ms-fml">' + (sh.fml || []).map(function (f) { return "<span>" + esc(f) + "</span>"; }).join("") + "</div>" +
      '<div class="ms-foot"><div class="ms-keys">' + (sh.keys || []).map(function (k) { return "<i># " + esc(k) + "</i>"; }).join("") + "</div>" +
      '<div class="ms-tip">★ ' + esc(sh.tip) + "</div></div>" +
      '<div class="ms-brand">삼둥올백 · ' + esc(sh.t) + "</div>" +
      "</div></div>";
  }

  function notePage(uid) {
    bank();
    var info = findUnit(uid);
    if (!info) return '<div class="ml-empty">단원을 찾지 못했습니다.</div>';
    var sh = sheetOf(info.u);
    var paper = setsOf(uid).length;
    return '<div class="ml-top">' +
      '<a class="ml-crumb" href="#/v/math">수학 랩</a><span>›</span><b>' + esc(info.u.t) + "</b>" +
      '<span class="sp"></span>' +
      '<button class="ml-btn sm" data-act="ml-print-note" data-uid="' + esc(uid) + '">🖨️ 인쇄 / PDF</button>' +
      (paper ? '<a class="ml-btn sm primary" href="#/v/math/p/' + esc(uid) + '">20문제 풀기 ›</a>' : "") +
      "</div>" +
      noteHTML(sh, info.u, info) +
      '<div class="ml-note-acts">' +
      '<button class="ml-btn" data-act="ml-print-note" data-uid="' + esc(uid) + '">🖨️ 개념장 인쇄 / PDF 저장</button>' +
      (paper ? '<a class="ml-btn primary" href="#/v/math/p/' + esc(uid) + '">📝 20문제 시험지</a>' : '<span class="ml-hint">이 단원 20문제는 준비 중입니다.</span>') +
      "</div>" +
      (window.OLVID ? window.OLVID.sectionHTML("수학", info.g.id) : "");
  }

  /* ---------------- 시험지 (2단 20문제) ---------------- */
  function paperHeader(info, kind, extra) {
    var g = info.g, u = info.u;
    var gline = g.stage === "elem" ? "초등학교 " + g.n.replace("초", "") + "학년 " + info.sem + "학기" : g.n + " " + info.sem + "학기";
    return '<div class="ml-paper-h">' +
      '<div class="ph-row"><span class="ph-name">' + esc(gline) + "</span>" +
      '<span class="ph-box">이름: ________________</span></div>' +
      '<h2 class="ph-title">' + esc(u.t) + "</h2>" +
      '<div class="ph-sub">' + esc(kindName(kind)) + " · 20문항" + (extra || "") + "</div></div>";
  }
  function itemHTML(it, showAns, no) {
    var opts = it.ch.map(function (c, i) {
      var mark = showAns && i === it.a ? " is-ans" : "";
      return '<span class="ml-opt' + mark + '">' + (it.ch.length === 2 ? "" : CIRCLED[i] + " ") + esc(c) + "</span>";
    }).join("");
    return '<li class="ml-q"><div class="ml-qt"><span class="ml-no">' + no + '</span><span class="ml-qq">' + esc(it.q) + "</span>" +
      (it.svg ? '<span class="ml-fig">' + draw(it.svg) + "</span>" : "") + "</div>" +
      '<div class="ml-opts ' + (it.ch.length === 2 ? "ox" : "") + '">' + opts + "</div></li>";
  }
  function paperInner(id, kind, showAns, forceTwo) {
    var st = setOf(id, kind);
    if (!st) return "";
    var items = st.items;
    var a = items.slice(0, 10), b = items.slice(10, 20);
    return '<div class="ml-paper' + ((forceTwo || twoCol) ? " two" : " one") + '" id="mlPaper">' +
      paperHeader(findUnit(id), kind) +
      '<div class="ml-cols">' +
      '<ol class="ml-list">' + a.map(function (it, i) { return itemHTML(it, showAns, i + 1); }).join("") + "</ol>" +
      '<ol class="ml-list" start="11">' + b.map(function (it, i) { return itemHTML(it, showAns, i + 11); }).join("") + "</ol>" +
      "</div>" +
      '<div class="ml-paper-f">삼둥올백 · 무료 학습지 · g898598-cyber.github.io/baeumgil</div>' +
      "</div>";
  }

  function paperPage(uid, kind) {
    bank();
    var info = findUnit(uid);
    var st = setOf(uid, kind);
    if (!info) return '<div class="ml-empty">단원을 찾지 못했습니다.</div>';
    if (!st) return '<div class="ml-empty">이 단원의 문제 세트가 아직 없습니다.</div>';
    var sets = setsOf(uid);
    return '<div class="ml-top">' +
      '<a class="ml-crumb" href="#/v/math">수학 랩</a><span>›</span><b>' + esc(info.u.t) + "</b>" +
      '<span class="sp"></span>' +
      '<button class="ml-btn sm" data-act="ml-col">' + (twoCol ? "1열로 보기" : "2단으로 보기") + "</button>" +
      '<button class="ml-btn sm" data-act="ml-print-paper" data-uid="' + esc(uid) + '" data-kind="' + esc(kind) + '">🖨️ 인쇄 / PDF</button>' +
      "</div>" +
      '<div class="ml-kinds">' + sets.map(function (s) {
        return '<a class="ml-kind' + (s.k === kind ? " on" : "") + '" href="#/v/math/p/' + esc(uid) + "/" + esc(s.k) + '"><b>' + esc(s.n) + "</b><i>20문항</i></a>";
      }).join("") + "</div>" +
      paperInner(uid, kind, false) +
      '<div class="ml-bar">' +
      '<button class="ml-btn primary" data-act="ml-wrong" data-uid="' + esc(uid) + '" data-kind="' + esc(kind) + '">📝 오답정리</button>' +
      '<a class="ml-btn" href="#/v/math/a/' + esc(uid) + "/" + esc(kind) + '">✅ 정답 · 해설 보기</a>' +
      '<button class="ml-btn" data-act="ml-print-ans" data-uid="' + esc(uid) + '" data-kind="' + esc(kind) + '">🖨️ 답·해설 인쇄</button>' +
      "</div>" +
      (window.OLVID ? window.OLVID.sectionHTML("수학", info.g.id) : "");
  }

  function ansInner(uid, kind) {
    var st = setOf(uid, kind);
    if (!st) return "";
    var info = findUnit(uid);
    var grid = st.items.map(function (it, i) {
      return '<div class="ml-akey"><b>' + (i + 1) + "</b><span>" + esc(it.ch[it.a]) + "</span></div>";
    }).join("");
    var sol = st.items.map(function (it, i) {
      return '<div class="ml-sol"><b>' + (i + 1) + ". " + esc(it.ch[it.a]) + "</b><p>" + esc(it.sol) + "</p></div>";
    }).join("");
    return '<div class="ml-paper one" id="mlAns">' +
      paperHeader(info, kind, " · 정답과 해설") +
      '<div class="ml-ans-h">정답</div><div class="ml-akeys">' + grid + "</div>" +
      '<div class="ml-ans-h">해설</div><div class="ml-sols">' + sol + "</div>" +
      '<div class="ml-paper-f">삼둥올백 · 스스로 채점하고 틀린 번호만 오답정리에 적어 보세요.</div>' +
      "</div>";
  }

  function ansPage(uid, kind) {
    var info = findUnit(uid);
    if (!info) return '<div class="ml-empty">단원을 찾지 못했습니다.</div>';
    var sets = setsOf(uid);
    return '<div class="ml-top"><a class="ml-crumb" href="#/v/math">수학 랩</a><span>›</span><b>' + esc(info.u.t) + " 정답·해설</b>" +
      '<span class="sp"></span>' +
      '<button class="ml-btn sm" data-act="ml-print-ans" data-uid="' + esc(uid) + '" data-kind="' + esc(kind) + '">🖨️ 인쇄 / PDF</button></div>' +
      '<div class="ml-kinds">' + sets.map(function (s) {
        return '<a class="ml-kind' + (s.k === kind ? " on" : "") + '" href="#/v/math/a/' + esc(uid) + "/" + esc(s.k) + '"><b>' + esc(s.n) + "</b><i>정답·해설</i></a>";
      }).join("") + "</div>" +
      ansInner(uid, kind) +
      '<div class="ml-bar"><a class="ml-btn" href="#/v/math/p/' + esc(uid) + "/" + esc(kind) + '">📄 문제지로 돌아가기</a>' +
      '<button class="ml-btn primary" data-act="ml-wrong" data-uid="' + esc(uid) + '" data-kind="' + esc(kind) + '">📝 오답정리</button></div>';
  }

  /* ---------------- 목록 ---------------- */
  function unitCard(info, idx) {
    var u = info.u, sh = sheetOf(u), sets = setsOf(u.id);
    var badge = sh ? '<i class="ml-b sw">개념 한 장</i>' : "";
    if (sets.length) badge += '<i class="ml-b gold">20문제 × ' + sets.length + "세트</i>";
    else badge += '<i class="ml-b gray">문제 준비 중</i>';
    return '<div class="ml-ucard"><div class="ml-uh"><span class="ml-num">' + esc(String(idx || 1)) + '</span>' +
      '<div><b>' + esc(u.t) + '</b><div class="ml-badges">' + badge + "</div></div></div>" +
      '<div class="ml-ua">' +
      '<a class="ml-btn sm" href="#/v/math/n/' + esc(u.id) + '">📖 개념</a>' +
      (sets.length ? '<a class="ml-btn sm primary" href="#/v/math/p/' + esc(u.id) + '/chk">📝 20문제</a>' : "") +
      "</div></div>";
  }

  function indexPage() {
    bank();
    var g = grade(sel.g) || bank().grades[0];
    if (!g) return '<div class="ml-empty">문제은행을 불러오지 못했습니다.</div>';
    var sm = semOf(g, sel.sem) || g.sems[0];
    var units = sm ? sm.units : [];
    var totalSets = 0, totalItems = 0;
    allUnits().forEach(function (x) {
      var s = setsOf(x.u.id);
      totalSets += s.length;
      s.forEach(function (k) { totalItems += k.set.items.length; });
    });
    return '<div class="ml-hero"><div class="ml-hero-k">MATH LAB · 개념 한 장 + 20문제 시험지</div>' +
      '<h1>수학은 <b>한 장</b>으로 정리하고, <b>20문제</b>로 확인해요</h1>' +
      '<p>개념은 폰에서 한 화면(세로 1열), 문제는 폰에서 크게 1열로 보고 인쇄하면 A4 2단 20문항이에요.<br>' +
      "틀린 번호만 적으면 약점을 찾아 <b>비슷한 문제</b>를 다시 뽑아 드려요.</p>" +
      '<div class="ml-stats"><span><b>' + bank().grades.length + "</b>개 과정</span><span><b>" + Object.keys(bank().sheets).length + "</b>개념장</span>" +
      "<span><b>" + totalSets + "</b>문제 세트</span><span><b>" + totalItems + "</b>개 검증 문항</span></div></div>" +
      '<div class="ml-grades">' + bank().grades.map(function (x) {
        return '<button class="ml-gpill' + (x.id === g.id ? " on" : "") + '" data-act="ml-grade" data-g="' + esc(x.id) + '">' + esc(x.n) + "</button>";
      }).join("") + "</div>" +
      '<div class="ml-sems">' + (g.sems || []).map(function (s) {
        return '<button class="ml-spill' + (Number(s.sem) === Number(sel.sem) ? " on" : "") + '" data-act="ml-sem" data-sem="' + s.sem + '">' + s.sem + "학기</button>";
      }).join("") + "</div>" +
      '<div class="ml-ulist">' + units.map(function (u, i) { return unitCard({ u: u, g: g, sem: sm ? sm.sem : 1 }, i + 1); }).join("") + "</div>" +
      '<div class="ml-quick"><a class="ml-qcard" href="#/v/math/room"><b>📒 나의 공부방</b><span>저장한 오답 기록과 틀린 유형 다시 뽑기</span></a>' +
      '<a class="ml-qcard" href="#/v/math/import"><b>📥 문제은행 JSON 가져오기</b><span>ChatGPT가 만든 20문제×7세트를 바로 넣기</span></a>' +
      '<a class="ml-qcard" href="#/v/math/guide"><b>🧭 ChatGPT로 문제 만들기</b><span>붙여넣기만 하면 되는 마스터 명령어</span></a></div>';
  }

  /* ---------------- 오답정리 ---------------- */
  var wrongState = { uid: "", kind: "", pick: {} };
  function records() { var r = load(KEY_REC, []); return Array.isArray(r) ? r : []; }

  function analyze(uid, kind, wrongNos) {
    var st = setOf(uid, kind);
    if (!st) return null;
    var items = wrongNos.map(function (n) { return st.items[n - 1]; }).filter(Boolean);
    var bySk = {}, byCon = {};
    items.forEach(function (it) {
      bySk[it.sk] = (bySk[it.sk] || 0) + 1;
      byCon[it.con] = (byCon[it.con] || 0) + 1;
    });
    return { items: items, bySk: bySk, byCon: byCon };
  }

  function wrongModal(uid, kind) {
    var st = setOf(uid, kind);
    var info = findUnit(uid);
    if (!st) return;
    wrongState = { uid: uid, kind: kind, pick: {} };
    var chips = st.items.map(function (it, i) {
      return '<button class="ml-chip" data-act="ml-wpick" data-n="' + (i + 1) + '">' + (i + 1) + "</button>";
    }).join("");
    openModal('<div class="ml-modal-h"><b>📝 오답정리</b><button class="ml-x" data-act="ml-close">✕</button></div>' +
      '<div class="ml-modal-s">' + esc(info.u.t) + " · " + esc(kindName(kind)) + "<br>틀린 문제 번호를 눌러 주세요. 여러 개를 고를 수 있어요.</div>" +
      '<div class="ml-chips">' + chips + "</div>" +
      '<div class="ml-modal-in"><label>직접 입력 (예: 3, 7, 14)</label><input id="mlWrongInput" inputmode="numeric" placeholder="3, 7, 14"></div>' +
      '<div id="mlDiag" class="ml-diagbox">번호를 고르면 약점을 분석해 드려요.</div>' +
      '<div class="ml-modal-a"><button class="ml-btn" data-act="ml-close">취소</button>' +
      '<button class="ml-btn primary" data-act="ml-wsave" data-uid="' + esc(uid) + '" data-kind="' + esc(kind) + '">나의 공부방에 저장</button></div>');
  }

  function redrawDiag() {
    var box = document.getElementById("mlDiag");
    if (!box) return;
    var nos = Object.keys(wrongState.pick).map(Number).sort(function (a, b) { return a - b; });
    if (!nos.length) { box.innerHTML = "번호를 고르면 약점을 분석해 드려요."; return; }
    var a = analyze(wrongState.uid, wrongState.kind, nos);
    if (!a) return;
    var cons = Object.keys(a.byCon).map(function (k) { return k + " " + a.byCon[k] + "문항"; }).join(" · ");
    var weak = Object.keys(a.byCon).sort(function (x, y) { return a.byCon[y] - a.byCon[x]; })[0];
    box.innerHTML = '<div class="ml-diag-t">틀린 번호 <b>' + nos.join(", ") + "</b> · " + nos.length + "문항</div>" +
      '<div class="ml-diag-c"><b>약점 개념</b> ' + esc(cons) + "</div>" +
      '<div class="ml-diag-tip">' + esc(weak) + " 개념을 먼저 다시 보고, 저장한 뒤 <b>‘틀린 유형 유사문제 다시 뽑기’</b>로 같은 유형을 새로 풀어 보세요.</div>";
  }

  function saveWrong(uid, kind) {
    var nos = Object.keys(wrongState.pick).map(Number).sort(function (a, b) { return a - b; });
    var input = document.getElementById("mlWrongInput");
    if (input && input.value.trim()) {
      input.value.split(/[,\s]+/).forEach(function (t) {
        var n = parseInt(t, 10);
        if (n >= 1 && n <= 20) nos.push(n);
      });
      nos = Array.from(new Set(nos)).sort(function (a, b) { return a - b; });
    }
    if (!nos.length) { toast("틀린 번호를 먼저 골라 주세요"); return; }
    var a = analyze(uid, kind, nos);
    var info = findUnit(uid);
    var rec = {
      id: "r" + Date.now(),
      ts: now().toISOString(),
      unit: uid,
      unitTitle: info ? info.u.t : uid,
      grade: info ? info.g.n : "",
      kind: kind,
      kindName: kindName(kind),
      wrong: nos,
      qs: a.items.map(function (it) { return it.q; }),
      byCon: a.byCon,
      bySk: a.bySk
    };
    var list = records();
    list.unshift(rec);
    save(KEY_REC, list.slice(0, 60));
    closeModal();
    toast("나의 공부방에 저장했어요 · " + nos.length + "문항");
    if (location.hash.indexOf("#/v/math/room") !== 0) location.hash = "#/v/math/room";
    else if (window.OLV11RenderNow) window.OLV11RenderNow();
  }

  function roomPage() {
    bank();
    var list = records();
    var totalWrong = list.reduce(function (n, r) { return n + (r.wrong || []).length; }, 0);
    var conCount = {};
    list.forEach(function (r) {
      Object.keys(r.byCon || {}).forEach(function (c) { conCount[c] = (conCount[c] || 0) + r.byCon[c]; });
    });
    var cons = Object.keys(conCount).sort(function (a, b) { return conCount[b] - conCount[a]; });
    var body = '<div class="ml-top"><a class="ml-crumb" href="#/v/math">수학 랩</a><span>›</span><b>나의 공부방</b>' +
      '<span class="sp"></span><a class="ml-btn sm" href="#/v/math">수학 랩 홈</a></div>' +
      '<div class="ml-room-h"><h2>📒 나의 공부방 · 오답 기록</h2>' +
      '<p>틀린 번호를 저장하면 약점 개념이 쌓이고, 같은 유형의 새 문제를 다시 뽑아 풀 수 있어요.</p>' +
      '<div class="ml-room-kpi"><span><b>' + list.length + "</b>기록</span><span><b>" + totalWrong + "</b>틀린 문항</span><span><b>" + cons.length + "</b>약점 개념</span></div></div>";
    if (!list.length) {
      body += '<div class="ml-empty">아직 저장한 오답이 없습니다.<br>시험지에서 <b>📝 오답정리</b>를 눌러 틀린 번호만 골라 보세요.</div>';
    } else {
      if (cons.length) {
        body += '<div class="ml-weak"><div class="ml-weak-h">약점 개념 TOP</div>' + cons.slice(0, 8).map(function (c) {
          return '<span class="ml-weak-c">' + esc(c) + " <i>" + conCount[c] + "</i></span>";
        }).join("") + "</div>" +
          '<button class="ml-btn primary big" data-act="ml-mksim">🎯 틀린 유형 유사문제 다시 뽑기 (20문항)</button>';
      }
      body += '<div class="ml-recs">' + list.map(function (r) {
        var tags = Object.keys(r.byCon || {}).map(function (c) { return '<i class="ml-tag">' + esc(c) + " " + r.byCon[c] + "</i>"; }).join("");
        return '<div class="ml-rec"><div class="ml-rec-h"><b>' + esc(r.unitTitle) + "</b><span>" + esc(r.kindName) + "</span><em>" + dstr(new Date(r.ts)) + "</em></div>" +
          '<div class="ml-rec-b">틀린 번호 <b>' + (r.wrong || []).join(", ") + "</b> · " + (r.wrong || []).length + "문항</div>" +
          '<div class="ml-rec-t">' + tags + "</div>" +
          '<div class="ml-rec-a"><a class="ml-btn sm" href="#/v/math/p/' + esc(r.unit) + "/" + esc(r.kind) + '">문제지</a>' +
          '<button class="ml-btn sm primary" data-act="ml-sim-one" data-id="' + esc(r.id) + '">유사문제 다시 뽑기</button>' +
          '<button class="ml-btn sm" data-act="ml-del" data-id="' + esc(r.id) + '">삭제</button></div></div>';
      }).join("") + "</div>";
    }
    return body;
  }

  /* ---------------- 유사문제 재출제 ---------------- */
  function pickSim(skills, avoid) {
    bank();
    var pool = bank().pool || {};
    var out = [], seen = {};
    function shuffled(a) {
      var b = a.slice();
      for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; }
      return b;
    }
    // 약점 유형(문항 수가 많은 순)을 번갈아 가며 뽑아 한 유형이 몰리지 않게 한다
    var keys = Object.keys(skills || {}).sort(function (a, b) { return skills[b] - skills[a]; });
    var decks = keys.map(function (k) { return shuffled(pool[k] || []); });
    var round = 0, added = true;
    while (out.length < 20 && added) {
      added = false;
      for (var d = 0; d < decks.length && out.length < 20; d++) {
        var arr = decks[d];
        if (round >= arr.length) continue;
        var it = arr[round];
        if (!it || seen[it.q] || (avoid && avoid[it.q])) continue;
        seen[it.q] = 1;
        out.push(it);
        added = true;
      }
      round++;
    }
    // 그래도 모자라면 같은 단원의 다른 유형에서 보충
    if (out.length < 20) {
      Object.keys(pool).forEach(function (k) {
        shuffled(pool[k] || []).forEach(function (it) {
          if (out.length >= 20 || seen[it.q] || (avoid && avoid[it.q])) return;
          seen[it.q] = 1;
          out.push(it);
        });
      });
    }
    return out.slice(0, 20);
  }

  function makeSim(skills, label, avoid) {
    var items = pickSim(skills, avoid);
    if (items.length < 4) { toast("유사문제를 만들 수 없습니다. 다른 기록을 골라 주세요"); return; }
    items = items.map(function (it, i) { var c = {}; for (var k in it) c[k] = it[k]; c.n = i + 1; return c; });
    save(KEY_SIM, { ts: now().toISOString(), label: label || "틀린 유형 다시 뽑기", items: items });
    location.hash = "#/v/math/sim";
    if (location.hash === "#/v/math/sim" && window.OLV11RenderNow) window.OLV11RenderNow();
  }

  function simPage() {
    var sim = load(KEY_SIM, null);
    if (!sim || !sim.items || !sim.items.length) {
      return '<div class="ml-top"><a class="ml-crumb" href="#/v/math/room">나의 공부방</a><span>›</span><b>유사문제</b></div>' +
        '<div class="ml-empty">아직 뽑은 유사문제가 없습니다. 나의 공부방에서 <b>유사문제 다시 뽑기</b>를 눌러 주세요.</div>';
    }
    var items = sim.items;
    var half = Math.ceil(items.length / 2);
    var a = items.slice(0, half), b = items.slice(half);
    return '<div class="ml-top"><a class="ml-crumb" href="#/v/math/room">나의 공부방</a><span>›</span><b>유사문제 재시험</b>' +
      '<span class="sp"></span>' +
      '<button class="ml-btn sm" data-act="ml-col">' + (twoCol ? "1열로 보기" : "2단으로 보기") + "</button>" +
      '<button class="ml-btn sm" data-act="ml-print-sim">🖨️ 인쇄 / PDF</button></div>' +
      '<div class="ml-paper' + (twoCol ? " two" : " one") + '" id="mlSim">' +
      '<div class="ml-paper-h"><div class="ph-row"><span class="ph-name">삼둥올백 · 오답 다시 풀기</span>' +
      '<span class="ph-box">이름: ________________</span></div>' +
      '<h2 class="ph-title">틀린 유형 유사문제</h2><div class="ph-sub">' + esc(sim.label) + " · " + items.length + "문항 · " + dstr(new Date(sim.ts)) + "</div></div>" +
      '<div class="ml-cols"><ol class="ml-list">' + a.map(function (it, i) { return itemHTML(it, false, i + 1); }).join("") + "</ol>" +
      '<ol class="ml-list" start="' + (half + 1) + '">' + b.map(function (it, i) { return itemHTML(it, false, i + half + 1); }).join("") + "</ol></div>" +
      '<div class="ml-paper-f">틀린 문제와 같은 유형만 모았어요 · 정답은 아래 ‘정답·해설’</div></div>' +
      '<div class="ml-bar"><button class="ml-btn primary" data-act="ml-sim-ans">✅ 정답 · 해설 보기</button>' +
      '<button class="ml-btn" data-act="ml-print-sim-ans">🖨️ 정답·해설 인쇄</button>' +
      '<button class="ml-btn" data-act="ml-mksim">🔄 다른 문제로 다시 뽑기</button></div>' +
      '<div id="mlSimAns" hidden></div>';
  }

  function simAnsHTML() {
    var sim = load(KEY_SIM, null);
    if (!sim) return "";
    var grid = sim.items.map(function (it, i) { return '<div class="ml-akey"><b>' + (i + 1) + "</b><span>" + esc(it.ch[it.a]) + "</span></div>"; }).join("");
    var sol = sim.items.map(function (it, i) { return '<div class="ml-sol"><b>' + (i + 1) + ". " + esc(it.ch[it.a]) + "</b><p>" + esc(it.sol) + "</p></div>"; }).join("");
    return '<div class="ml-paper one"><div class="ml-ans-h">정답</div><div class="ml-akeys">' + grid + '</div><div class="ml-ans-h">해설</div><div class="ml-sols">' + sol + "</div></div>";
  }

  /* ---------------- JSON 가져오기 / 안내 ---------------- */
  var PROMPT = [
    "너는 한국 교육과정에 맞는 수학 문제은행을 만드는 출제자다.",
    "아래 JSON 스키마로만 답한다. 설명·인사·코드블록 표시 없이 JSON만 출력한다.",
    "",
    "{",
    '  "unit": "e6-2-3",',
    '  "unitTitle": "공간과 입체",',
    '  "sets": {',
    '    "chk":  { "items": [ { "q":"문제 문장", "ch":["보기1","보기2","보기3","보기4"], "a":0, "sol":"풀이 과정", "sk":"skill-id", "con":"핵심 개념" } ] },',
    '    "typeA":{ "items": [ ... 20개 ... ] },',
    '    "typeB":{ "items": [ ... ] }, "typeC":{ "items": [ ... ] },',
    '    "deepA":{ "items": [ ... ] }, "deepB":{ "items": [ ... ] }, "deepC":{ "items": [ ... ] }',
    "  }",
    "}",
    "",
    "규칙",
    "1. 세트마다 정확히 20문항. chk(개념체크)·typeA/B/C(유형)·deepA/B/C(심화).",
    "2. 보기는 4개(ch는 문자열 배열), a는 정답의 0부터 시작하는 위치.",
    "3. 모든 문항에 계산 과정이 드러나는 해설(sol)을 쓴다.",
    "4. 문제 문장은 60자 안팎, 해당 학년 어휘. 단원 밖 개념은 쓰지 않는다.",
    "5. 보기 4개는 서로 달라야 하고, 오답은 흔한 실수에서 나온 값으로 만든다.",
    "6. sk는 소문자-하이픈 유형 이름(예: cube-max-h), con은 개념 이름(예: 쌓기나무).",
    "7. 도형이 필요한 문항은 q 안에 그림을 글로 설명한다(예: 밑면이 5각형인 각기둥).",
    "8. 정답·계산을 다시 확인해 오류가 0건인지 스스로 검산한 뒤 출력한다.",
    "",
    "단원: (여기에 단원명)"
  ].join("\n");

  function importPage() {
    var imp = load(KEY_IMP, []);
    var n = Array.isArray(imp) ? imp.length : 0;
    return '<div class="ml-top"><a class="ml-crumb" href="#/v/math">수학 랩</a><span>›</span><b>문제은행 JSON 가져오기</b></div>' +
      '<div class="ml-imp"><h2>📥 문제은행 JSON 가져오기</h2>' +
      "<p>ChatGPT가 만든 20문제×7세트 JSON을 붙여넣으면 앱에 바로 추가됩니다. 저장한 문제는 이 기기에 보관됩니다.</p>" +
      '<div class="ml-imp-row"><label>단원 ID</label><input id="mlImpUnit" placeholder="예: e6-2-3" value=""></div>' +
      '<textarea id="mlImpJson" rows="10" placeholder="{ &quot;unit&quot;: &quot;e6-2-3&quot;, &quot;sets&quot;: { ... } }"></textarea>' +
      '<div class="ml-imp-a"><button class="ml-btn primary" data-act="ml-import">가져오기</button>' +
      '<button class="ml-btn" data-act="ml-copy-prompt">ChatGPT 명령어 복사</button>' +
      '<a class="ml-btn" href="documents/samdungolbaek_chatgpt_math_prompt.md" target="_blank" rel="noopener">명령어 문서 열기</a></div>' +
      '<div class="ml-imp-n">가져온 묶음 <b>' + n + "</b>개" + (n ? ' · <button class="ml-link" data-act="ml-imp-clear">모두 지우기</button>' : "") + "</div>" +
      '<div id="mlImpMsg" class="ml-imp-msg"></div></div>' +
      '<div class="ml-guide"><h3>스키마 요약</h3><pre>' + esc('{\n "unit":"e6-2-3",\n "unitTitle":"공간과 입체",\n "sets":{\n  "chk":{"items":[{"q":"...","ch":["①","②","③","④"],"a":0,"sol":"...","sk":"...","con":"..."}]},\n  "typeA":{...}, "typeB":{...}, "typeC":{...},\n  "deepA":{...}, "deepB":{...}, "deepC":{...}\n }\n}') + "</pre></div>";
  }

  function guidePage() {
    return '<div class="ml-top"><a class="ml-crumb" href="#/v/math">수학 랩</a><span>›</span><b>ChatGPT로 문제 만들기</b></div>' +
      '<div class="ml-imp"><h2>🧭 ChatGPT 마스터 명령어</h2>' +
      "<p>아래 문장을 복사해 ChatGPT에 붙여넣고, 마지막 줄의 단원만 바꾸면 20문제×7세트 JSON이 나옵니다. " +
      "받은 JSON은 <b>문제은행 JSON 가져오기</b>에 붙여넣으면 바로 시험지가 됩니다.</p>" +
      '<pre class="ml-prompt">' + esc(PROMPT) + "</pre>" +
      '<div class="ml-imp-a"><button class="ml-btn primary" data-act="ml-copy-prompt">명령어 복사</button>' +
      '<a class="ml-btn" href="#/v/math/import">JSON 가져오기</a></div></div>';
  }

  function importJson() {
    var ta = document.getElementById("mlImpJson");
    var uidEl = document.getElementById("mlImpUnit");
    var msg = document.getElementById("mlImpMsg");
    if (!ta || !msg) return;
    var raw = (ta.value || "").trim();
    if (!raw) { msg.className = "ml-imp-msg no"; msg.textContent = "JSON을 붙여넣어 주세요."; return; }
    var pack;
    try {
      pack = JSON.parse(raw.replace(/^```json/i, "").replace(/```$/, "").trim());
    } catch (e) {
      msg.className = "ml-imp-msg no";
      msg.textContent = "JSON 형식이 아닙니다. ChatGPT 답변에서 { … } 부분만 복사해 주세요.";
      return;
    }
    if (!pack || !pack.sets || typeof pack.sets !== "object") {
      msg.className = "ml-imp-msg no";
      msg.textContent = '"sets" 항목이 없습니다. 스키마를 확인해 주세요.';
      return;
    }
    var unit = pack.unit || (uidEl && uidEl.value.trim()) || "";
    if (!unit) { msg.className = "ml-imp-msg no"; msg.textContent = "단원 ID를 적어 주세요. (예: e6-2-3)"; return; }
    var ok = 0, bad = 0, dup = 0;
    Object.keys(pack.sets).forEach(function (k) {
      if (bank().sets[unit + ":" + k]) { dup++; return; }
      var st = pack.sets[k];
      var items = (st && st.items) || (Array.isArray(st) ? st : []);
      var good = [];
      items.forEach(function (it) {
        if (!it || typeof it.q !== "string" || !Array.isArray(it.ch) || it.ch.length < 2 || it.ch.length > 5) { bad++; return; }
        if (typeof it.a !== "number" || it.a < 0 || it.a >= it.ch.length) { bad++; return; }
        if (typeof it.sol !== "string" || !it.sol) { bad++; return; }
        good.push({ q: it.q, ch: it.ch.map(String), a: it.a, sol: it.sol, sk: it.sk || "imported", con: it.con || pack.unitTitle || "가져온 문제" });
      });
      if (good.length) { pack.sets[k] = { items: good }; ok += good.length; }
      else delete pack.sets[k];
    });
    if (!ok) { msg.className = "ml-imp-msg no"; msg.textContent = "쓸 수 있는 문항이 없습니다. (형식 오류 " + bad + "건)"; return; }
    pack.unit = unit;
    var list = load(KEY_IMP, []);
    if (!Array.isArray(list)) list = [];
    list.push(pack);
    save(KEY_IMP, list);
    merged = false;
    msg.className = "ml-imp-msg ok";
    msg.textContent = ok + "문항을 추가했습니다." +
      (bad ? " (형식이 맞지 않아 건너뛴 문항 " + bad + "건)" : "") +
      (dup ? " · 이미 문제가 있는 세트 " + dup + "개는 기존 문제를 그대로 두었어요." : "");
    ta.value = "";
    setTimeout(function () { if (window.OLV11RenderNow) window.OLV11RenderNow(); }, 400);
  }

  /* ---------------- 모달 · 인쇄 ---------------- */
  function openModal(html) {
    closeModal();
    var bd = document.createElement("div");
    bd.className = "ml-back";
    bd.id = "mlBack";
    bd.innerHTML = '<div class="ml-modal" role="dialog" aria-modal="true">' + html + "</div>";
    document.body.appendChild(bd);
    bd.addEventListener("click", function (e) { if (e.target === bd) closeModal(); });
  }
  function closeModal() {
    var b = document.getElementById("mlBack");
    if (b) b.remove();
  }

  function printHTML(html) {
    var host = document.getElementById("mlPrint");
    if (!host) { host = document.createElement("div"); host.id = "mlPrint"; document.body.appendChild(host); }
    host.innerHTML = html;
    document.body.classList.add("ml-printing");
    var done = function () { document.body.classList.remove("ml-printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(function () { try { window.print(); } catch (e) { } setTimeout(done, 1500); }, 120);
  }

  function printNote(uid) {
    var info = findUnit(uid);
    if (!info) return;
    var sh = sheetOf(info.u);
    if (!sh) { toast("개념장이 없습니다"); return; }
    printHTML(noteHTML(sh, info.u, info));
  }
  function printPaper(uid, kind) {
    if (!setOf(uid, kind)) { toast("문제가 없습니다"); return; }
    printHTML(paperInner(uid, kind, false, true));
  }
  function printAns(uid, kind) {
    if (!setOf(uid, kind)) { toast("문제가 없습니다"); return; }
    printHTML(ansInner(uid, kind));
  }
  function printSim(showAns) {
    var sim = load(KEY_SIM, null);
    if (!sim) { toast("유사문제가 없습니다"); return; }
    var items = sim.items, half = Math.ceil(items.length / 2);
    var paper = '<div class="ml-paper two">' +
      '<div class="ml-paper-h"><div class="ph-row"><span class="ph-name">삼둥올백 · 오답 다시 풀기</span><span class="ph-box">이름: ________________</span></div>' +
      '<h2 class="ph-title">틀린 유형 유사문제</h2><div class="ph-sub">' + esc(sim.label) + " · " + items.length + "문항</div></div>" +
      '<div class="ml-cols"><ol class="ml-list">' + items.slice(0, half).map(function (it, i) { return itemHTML(it, showAns, i + 1); }).join("") + "</ol>" +
      '<ol class="ml-list" start="' + (half + 1) + '">' + items.slice(half).map(function (it, i) { return itemHTML(it, showAns, i + half + 1); }).join("") + "</ol></div></div>";
    if (!showAns) { printHTML(paper); return; }
    var ans = '<div class="ml-paper one"><div class="ml-ans-h">정답</div><div class="ml-akeys">' +
      items.map(function (it, i) { return '<div class="ml-akey"><b>' + (i + 1) + "</b><span>" + esc(it.ch[it.a]) + "</span></div>"; }).join("") +
      '</div><div class="ml-ans-h">해설</div><div class="ml-sols">' +
      items.map(function (it, i) { return '<div class="ml-sol"><b>' + (i + 1) + ". " + esc(it.ch[it.a]) + "</b><p>" + esc(it.sol) + "</p></div>"; }).join("") +
      "</div></div>";
    printHTML(paper + ans);
  }

  /* ---------------- 라우팅 ---------------- */
  function render(parts, q) {
    var a = parts[2] || "";
    var html;
    if (!a) html = indexPage();
    else if (a === "n") html = notePage(parts[3]);
    else if (a === "p") html = paperPage(parts[3], parts[4] || "chk");
    else if (a === "a") html = ansPage(parts[3], parts[4] || "chk");
    else if (a === "room") html = roomPage();
    else if (a === "sim") html = simPage();
    else if (a === "import") html = importPage();
    else if (a === "guide") html = guidePage();
    else html = indexPage();
    var title = a === "room" ? "나의 공부방" : a === "import" ? "문제은행 가져오기" : a === "guide" ? "ChatGPT 문제 만들기" : a === "sim" ? "유사문제" : "수학 랩";
    var r = window.OLV11.shell(html, { tab: "grade", back: a !== "", title: title });
    setTimeout(fitSheets, 40);
    return r;
  }

  /* 개념장이 화면을 넘치면 글자를 한 단계 줄여 '한 화면'을 지킨다 */
  function fitSheets() {
    var el = document.querySelector(".ml-sheet");
    if (!el) return;
    el.classList.remove("dense");
    if (el.scrollHeight > el.clientHeight + 2) el.classList.add("dense");
  }

  function normTitle(s) { return String(s || "").replace(/[\s·,.()\[\]]/g, ""); }
  function unitLink(gid, title) {
    var all = allUnits();
    var t = normTitle(title);
    var pool = /^h/.test(String(gid || "")) ? all.filter(function (x) { return /^h/.test(x.g.id); })
      : all.filter(function (x) { return x.g.id === gid; });
    var hit = pool.filter(function (x) { return normTitle(x.u.t) === t; })[0];
    if (!hit) hit = pool.filter(function (x) { return normTitle(x.u.t).indexOf(t) >= 0 || t.indexOf(normTitle(x.u.t)) >= 0; })[0];
    return hit ? "#/v/math/n/" + hit.u.id : "#/v/math";
  }

  /* ---------------- 동작 ---------------- */
  var H = window.OLH || (window.OLH = {});
  H["ml-grade"] = function (t) {
    sel.g = t.dataset.g;
    var g = grade(sel.g);
    if (g) sel.sem = g.sems[0].sem;
    save(KEY_SEL, sel);
    window.OLV11RenderNow();
    return true;
  };
  H["ml-sem"] = function (t) { sel.sem = Number(t.dataset.sem); save(KEY_SEL, sel); window.OLV11RenderNow(); return true; };
  H["ml-col"] = function () { twoCol = !twoCol; save(KEY_COL, twoCol); window.OLV11RenderNow(); return true; };
  H["ml-print-note"] = function (t) { printNote(t.dataset.uid); return true; };
  H["ml-print-paper"] = function (t) { printPaper(t.dataset.uid, t.dataset.kind); return true; };
  H["ml-print-ans"] = function (t) { printAns(t.dataset.uid, t.dataset.kind); return true; };
  H["ml-print-sim"] = function () { printSim(false); return true; };
  H["ml-print-sim-ans"] = function () { printSim(true); return true; };
  H["ml-wrong"] = function (t) { wrongModal(t.dataset.uid, t.dataset.kind); return true; };
  H["ml-close"] = function () { closeModal(); return true; };
  H["ml-wpick"] = function (t) {
    var n = Number(t.dataset.n);
    if (wrongState.pick[n]) delete wrongState.pick[n]; else wrongState.pick[n] = 1;
    t.classList.toggle("on");
    redrawDiag();
    return true;
  };
  H["ml-wsave"] = function (t) { saveWrong(t.dataset.uid, t.dataset.kind); return true; };
  H["ml-del"] = function (t) {
    var list = records().filter(function (r) { return r.id !== t.dataset.id; });
    save(KEY_REC, list);
    window.OLV11RenderNow();
    toast("기록을 지웠습니다");
    return true;
  };
  H["ml-sim-one"] = function (t) {
    var r = records().filter(function (x) { return x.id === t.dataset.id; })[0];
    if (!r) return true;
    var avoid = {};
    (r.qs || []).forEach(function (q) { avoid[q] = 1; });
    makeSim(r.bySk, r.unitTitle + " · " + r.kindName, avoid);
    return true;
  };
  H["ml-mksim"] = function () {
    var all = {};
    records().forEach(function (r) {
      Object.keys(r.bySk || {}).forEach(function (s) { all[s] = (all[s] || 0) + r.bySk[s]; });
    });
    makeSim(all, "내 약점 유형 모음");
    return true;
  };
  H["ml-sim-ans"] = function () {
    var box = document.getElementById("mlSimAns");
    if (!box) return true;
    box.hidden = !box.hidden;
    if (!box.hidden) box.innerHTML = simAnsHTML();
    return true;
  };
  H["ml-import"] = function () { importJson(); return true; };
  H["ml-imp-clear"] = function () { save(KEY_IMP, []); merged = false; window.OLV11RenderNow(); toast("가져온 문제를 모두 지웠습니다"); return true; };
  H["ml-copy-prompt"] = function () {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PROMPT);
      else {
        var ta = document.createElement("textarea");
        ta.value = PROMPT;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      toast("ChatGPT 명령어를 복사했어요");
    } catch (e) { toast("복사가 안 되면 문서 열기로 확인해 주세요"); }
    return true;
  };

  /* 직접 입력 칸과 번호 칩 연결 */
  document.addEventListener("input", function (e) {
    if (!e.target || e.target.id !== "mlWrongInput") return;
    var v = e.target.value || "";
    var picked = {};
    v.split(/[,\s]+/).forEach(function (x) {
      var n = parseInt(x, 10);
      if (n >= 1 && n <= 20) picked[n] = 1;
    });
    wrongState.pick = picked;
    var chips = document.querySelectorAll(".ml-chip");
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle("on", !!picked[i + 1]);
    redrawDiag();
  });

  window.OLMATH = { render: render, bank: bank, unitLink: unitLink, prompt: PROMPT };
})();
