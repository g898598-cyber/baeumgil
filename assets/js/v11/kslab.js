/* ==========================================================
   삼둥올백 — 국어·사회·과학 랩 (kslab.js)
   · 학년 선택(초등 기초 1~4 · 초5 · 초6 · 중1~3 · 고1~3)
   · 단원별 타이포그래픽 개념장 한 화면 + 도해(SVG) + 헷갈리는 1%
   · 국어 독해 예문 · 핵심 어휘 · 지문 구조 분석
   · 3단계 문제(개념체크·유형·심화) · 정답과 상세 해설 · A4 인쇄
   · 오답정리 → 마이페이지 저장 → 틀린 유형 유사문제 다시 뽑기
   데이터: assets/js/v11/ksbank.js (tools/kss/build.py 생성·전수 검증)
   ========================================================== */
(function () {
  "use strict";

  var B = window.KSBANK || { grades: [], kinds: [], subjects: [], units: {}, sets: {}, passages: {} };
  var KEY_REC = "samdung.ks.records.v1";
  var KEY_SIM = "samdung.ks.sim.v1";
  var KEY_SEL = "samdung.ks.sel.v1";
  var CIR = ["①", "②", "③", "④", "⑤"];

  var SUB = {
    kor: { n: "국어", ic: "📖", d: "개념장 · 독해 예문 · 3단계 문제", line: "읽고, 알고, 풀어 보기" },
    soc: { n: "사회", ic: "🌏", d: "개념장 · 3단계 문제", line: "세상을 읽는 개념 지도" },
    sci: { n: "과학", ic: "🔬", d: "개념장 · 3단계 문제", line: "원리로 이해하는 과학" }
  };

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
  function dstr(d) {
    var t = d || new Date();
    return t.getFullYear() + "." + String(t.getMonth() + 1).padStart(2, "0") + "." + String(t.getDate()).padStart(2, "0") + " " +
      String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
  }

  /* ---------------- 자료 찾기 ---------------- */
  function grades() { return B.grades || []; }
  function gradeName(id) {
    var g = (B.grades || []).filter(function (x) { return x.id === id; })[0];
    return g ? g.n : id;
  }
  function gradeSub(id) {
    var g = (B.grades || []).filter(function (x) { return x.id === id; })[0];
    return g ? g.sub : "";
  }
  function kindName(k) {
    var f = (B.kinds || []).filter(function (x) { return x.k === k; })[0];
    return f ? f.n : k;
  }
  function kindShort(k) {
    return k === "chk" ? "개념체크" : k === "type" ? "유형" : "심화";
  }
  function unitOf(uid) { return B.units[uid] || null; }
  function unitsOf(sub, g) {
    return Object.keys(B.units).map(function (k) { return B.units[k]; })
      .filter(function (u) { return u.g === g && u.id.split("-")[0] === sub; });
  }
  function setOf(sub, g, kind) { return B.sets[sub + ":" + g + ":" + kind] || null; }
  function passagesOf(g) {
    return Object.keys(B.passages).map(function (k) { return B.passages[k]; }).filter(function (p) { return p.g === g; });
  }
  function passageOf(pid) { return B.passages[pid] || null; }

  var sel = load(KEY_SEL, { kor: "e6", soc: "e6", sci: "e6" });
  if (!sel || typeof sel !== "object") sel = {};
  ["kor", "soc", "sci"].forEach(function (s) {
    var ok = (B.grades || []).some(function (x) { return x.id === sel[s]; });
    if (!ok) sel[s] = "e6";
  });

  var picks = {}, graded = {}, plev = {};

  /* ==========================================================
     도해(SVG) — 개념장 위쪽 구조 그림
     ========================================================== */
  var INK = "#24406b", INK2 = "#5B7196", LINE = "#C9D6EA", FILL1 = "#EEF4FF", FILL2 = "#FFFFFF";

  function wrap(text, per, maxLines) {
    var s = String(text == null ? "" : text).trim();
    if (!s) return [""];
    var words = s.split(/(\s+)/).filter(function (x) { return x.trim(); });
    var lines = [], cur = "";
    words.forEach(function (w) {
      if (!cur) { cur = w; return; }
      if ((cur + " " + w).length <= per) cur += " " + w;
      else { lines.push(cur); cur = w; }
    });
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      var keep = lines.slice(0, maxLines);
      keep[maxLines - 1] = keep[maxLines - 1].slice(0, Math.max(2, per - 1)) + "…";
      return keep;
    }
    return lines;
  }
  function txtEl(x, y, s, size, weight, anchor, fill) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 9.6) + '" font-weight="' + (weight || 700) +
      '" fill="' + (fill || INK) + '" text-anchor="' + (anchor || "start") + '">' + esc(s) + "</text>";
  }
  function boxEl(x, y, w, h, fill, stroke) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + (fill || FILL2) +
      '" stroke="' + (stroke || LINE) + '" stroke-width="1"/>';
  }
  function svgWrap(w, h, inner) {
    return '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="개념 도해">' + inner + "</svg>";
  }

  function chartTable(rows) {
    var W = 340, cols = rows[0].length || 3, pad = 4;
    var widths = cols === 3 ? [92, 124, 116] : [340 / cols, 340 / cols, 340 / cols];
    var y = 2, out = "", total = 0;
    rows.forEach(function (row, ri) {
      var cells = [], maxH = 0;
      for (var i = 0; i < cols; i++) {
        var per = Math.max(6, Math.floor((widths[i] - 8) / (ri === 0 ? 8.4 : 8.2)));
        var ls = wrap(row[i] || "", per, ri === 0 ? 2 : 3);
        cells.push(ls);
        maxH = Math.max(maxH, ls.length);
      }
      var h = 10 + maxH * 11.4;
      var x = 0;
      for (var j = 0; j < cols; j++) {
        var fill = j === 0 ? (ri === 0 ? "#DEE8FA" : FILL1) : (ri === 0 ? "#E8EFFC" : (ri % 2 ? FILL2 : "#FAFCFF"));
        out += '<rect x="' + (x + pad) + '" y="' + (y + 0) + '" width="' + (widths[j] - 1) + '" height="' + h + '" fill="' + fill + '" stroke="' + LINE + '" stroke-width=".8"/>';
        cells[j].forEach(function (ln, k) {
          out += txtEl(x + pad + 4, y + 12 + k * 11.4, ln, ri === 0 ? 9 : 8.9, j === 0 || ri === 0 ? 800 : 600, "start", j === 0 ? INK : INK2);
        });
        x += widths[j];
      }
      y += h; total += h;
    });
    return svgWrap(W, total + 4, out);
  }

  function chartCompare(rows) {
    var W = 340, n = rows.length, gap = 6, bw = (W - gap * (n - 1)) / n, out = "", maxH = 0, ys = [];
    var cells = rows.map(function (r) {
      var head = wrap(r[0] || "", Math.floor((bw - 12) / 9), 2);
      var body = [];
      r.slice(1).forEach(function (t) {
        wrap(t, Math.floor((bw - 16) / 8.4), 2).forEach(function (l) { body.push(l); });
        body.push("");
      });
      return { head: head, body: body };
    });
    cells.forEach(function (c) { maxH = Math.max(maxH, c.head.length * 11 + c.body.length * 10.6); });
    var h = maxH + 14;
    cells.forEach(function (c, i) {
      var x = i * (bw + gap);
      out += '<rect x="' + x + '" y="1" width="' + bw + '" height="' + h + '" rx="6" fill="' + (i === 0 ? FILL1 : "#F7FBF9") + '" stroke="' + LINE + '"/>';
      var ty = 13;
      c.head.forEach(function (l) { out += txtEl(x + bw / 2, ty, l, 9.6, 900, "middle"); ty += 11; });
      ty += 2;
      c.body.forEach(function (l) {
        if (l) out += txtEl(x + 7, ty, "· " + l, 8.6, 600, "start", INK2);
        ty += 10.6;
      });
    });
    return svgWrap(W, h + 4, out);
  }

  function chartFlow(rows, cyclic) {
    var W = 340, out = "", y = 2;
    rows.forEach(function (r, i) {
      var label = r[0] || "", detail = r.slice(1).join(" · ");
      if (!label && !detail) return;
      var h = detail ? 34 : 26;
      out += boxEl(6, y, W - 12, h, i === 0 ? "#DEE8FA" : FILL1, LINE);
      out += txtEl(14, y + (detail ? 15 : 17), label, 9.8, 900, "start", INK);
      if (detail) wrap(detail, 40, 1).forEach(function (l) { out += txtEl(14, y + 27, l, 8.6, 600, "start", INK2); });
      y += h;
      if (i < rows.length - 1) {
        out += '<path d="M' + (W / 2) + ' ' + (y - 1) + ' v7" stroke="' + INK2 + '" stroke-width="1.2"/><path d="M' + (W / 2 - 3) + ' ' + (y + 4) + ' l3 3 l3 -3" fill="' + INK2 + '"/>';
        y += 9;
      }
    });
    if (cyclic && rows.length > 1) out += txtEl(W - 8, 12, "↻ 되풀이", 8.4, 800, "end", INK2);
    return svgWrap(W, y + 2, out);
  }

  function chartTimeline(rows) {
    var W = 340, x0 = 54, out = "", y = 6, step = 32;
    out += '<line x1="' + x0 + '" y1="' + (y - 2) + '" x2="' + x0 + '" y2="' + (y + step * rows.length - 8) + '" stroke="' + LINE + '" stroke-width="1.4"/>';
    rows.forEach(function (r, i) {
      var cy = y + i * step;
      out += '<circle cx="' + x0 + '" cy="' + cy + '" r="3.4" fill="#2C3E8F"/>';
      out += txtEl(x0 - 7, cy + 3, r[0] || "", 8.6, 900, "end", INK);
      wrap(r.slice(1).join(" · "), 34, 2).forEach(function (l, k) {
        out += txtEl(x0 + 9, cy + 3 + k * 10.2, l, 8.8, 600, "start", INK2);
      });
    });
    return svgWrap(W, y + step * rows.length - 4, out);
  }

  function chartLayers(rows) {
    var W = 340, cx = W / 2, out = "", n = rows.length;
    var maxR = 108, minR = 26;
    for (var i = n - 1; i >= 0; i--) {
      var r = minR + (maxR - minR) * (i / Math.max(1, n - 1));
      var ry = r * 0.42;
      out += '<ellipse cx="' + cx + '" cy="' + (10 + maxR * 0.42) + '" rx="' + r + '" ry="' + Math.max(8, ry) + '" fill="' +
        (i % 2 ? FILL1 : "#FFFFFF") + '" stroke="' + LINE + '"/>';
    }
    rows.forEach(function (r, i) {
      var r2 = minR + (maxR - minR) * (i / Math.max(1, n - 1));
      out += txtEl(cx, 12 + maxR * 0.42 - r2 * 0.42 + 10, r[0] || "", 8.6, 900, "middle", INK);
      if (r[1]) out += txtEl(cx, 12 + maxR * 0.42 - r2 * 0.42 + 20, r[1], 7.8, 600, "middle", INK2);
    });
    return svgWrap(W, 30 + maxR * 0.84, out);
  }

  function chartTree(rows) {
    var W = 340, out = "", y = 2, spineX = 16;
    var groups = [];
    rows.forEach(function (row, ri) {
      var text = row.join("#");
      text.split("##").forEach(function (g, gi) {
        var cells = g.split("#");
        if (!cells[0] || !cells[0].trim()) return;
        groups.push({ cells: cells, root: ri === 0 && gi === 0 });
      });
    });
    if (!groups.length) return "";
    var root = groups.shift();
    var rh = 26;
    out += boxEl(6, y, W - 12, rh, "#DEE8FA", LINE);
    out += txtEl(W / 2, y + 17, root.cells[0], 10.4, 900, "middle", INK);
    y += rh + 4;
    var startY = y;
    groups.forEach(function (g, i) {
      var name = g.cells[0] || "";
      var detail = g.cells.slice(1).filter(Boolean).join(" · ");
      var ls = detail ? wrap(detail, 30, 2) : [];
      var h = 12 + ls.length * 10.4;
      out += boxEl(34, y, W - 42, h, FILL1, LINE);
      out += txtEl(40, y + 12, name, 9.4, 900, "start", INK);
      ls.forEach(function (l, k) { out += txtEl(40, y + 22 + k * 10.4, l, 8.4, 600, "start", INK2); });
      y += h + 4;
    });
    out += '<line x1="' + spineX + '" y1="' + (startY - 4) + '" x2="' + spineX + '" y2="' + (y - 8) + '" stroke="' + LINE + '" stroke-width="1.4"/>';
    y = startY + 2;
    groups.forEach(function (g, i) {
      var name = g.cells[0] || "";
      var detail = g.cells.slice(1).filter(Boolean).join(" · ");
      var ls = detail ? wrap(detail, 30, 2) : [];
      var h = 12 + ls.length * 10.4;
      out += '<path d="M' + spineX + ' ' + y + ' h12" stroke="' + LINE + '" stroke-width="1.2"/>';
      y += h + 4;
    });
    return svgWrap(W, y + 2, out);
  }

  function chartSVG(c) {
    if (!c || !c.rows || !c.rows.length) return "";
    try {
      switch (c.type) {
        case "table": return chartTable(c.rows);
        case "compare": return chartCompare(c.rows);
        case "flow": return chartFlow(c.rows, false);
        case "cycle": return chartFlow(c.rows, true);
        case "timeline": return chartTimeline(c.rows);
        case "layers": return chartLayers(c.rows);
        default: return chartTree(c.rows);
      }
    } catch (e) { return ""; }
  }

  /* ==========================================================
     유튜브 3편 (기존 학습 영상 자료 재사용)
     ========================================================== */
  function vidGid(sub, g) {
    if (g === "elem") return sub === "kor" ? "e3" : "e4";
    if (g === "e5" || g === "e6") return g;
    if (/^m/.test(g)) return "m1";
    return "h1";
  }
  function videoSection(sub, g) {
    if (!window.OLVID || !window.OLVID.rowHTML) return "";
    var row = window.OLVID.rowHTML(SUB[sub].n, vidGid(sub, g));
    if (!row) return "";
    return '<section class="lv-sec"><div class="lv-h"><h2>🎬 ' + esc(gradeName(g)) + " " + esc(SUB[sub].n) +
      " · 지금 볼 영상 3편</h2><span>유튜브에서 바로 재생</span></div>" + row + "</section>";
  }

  /* ==========================================================
     첫 화면
     ========================================================== */
  function indexPage(sub) {
    var g = sel[sub] || "e6";
    var us = unitsOf(sub, g);
    var body = '<div class="ks-wrap ' + sub + '">';
    body += '<div class="ks-hero"><span class="ic">' + SUB[sub].ic + '</span><span class="tx"><b>' + SUB[sub].n +
      '</b><span>' + esc(SUB[sub].line) + '</span></span></div>';
    body += '<div class="ks-grades">' + grades().map(function (x) {
      return '<button class="ks-gpill' + (x.id === g ? " on" : "") + '" data-act="ks-grade" data-s="' + sub + '" data-g="' + x.id + '">' + esc(x.n) + "</button>";
    }).join("") + "</div>";
    body += '<div class="ks-gsub">' + esc(gradeName(g)) + " · " + esc(gradeSub(g)) + "</div>";

    /* 한 장 개념장(고밀도 표) — 국어·사회·과학 */
    if (window.OLConcept) {
      var cc = OLConcept.cardOfAny(g, SUB[sub].n);
      if (cc) {
        body += '<a class="cc-cta" href="#/concept/' + g + "/" + encodeURIComponent(SUB[sub].n) + '">' +
          '<span class="cc-cta-ico">📄</span>' +
          '<span class="cc-cta-b"><b>한 장 개념장 보기</b><small>' + esc(gradeName(g)) + " " + esc(SUB[sub].n) + " · 표·예시·TIP·연습을 한 장에</small></span>" +
          '<span class="cc-cta-go">›</span></a>';
      }
    }

    body += '<div class="ks-sec-h"><h2>' + SUB[sub].n + " 개념장</h2><small>단원별 한 화면</small></div>";
    body += '<div class="ks-list">' + (us.length ? us.map(function (u, i) {
      return '<a class="ks-card" href="#/v/' + sub + "/u/" + u.id + '"><span class="no">' + (i + 1) + '</span>' +
        '<span class="tx"><b>' + esc(u.t) + '</b><span>' + esc(u.sub) + " · 개념 " + u.facts.length + "개</span></span><span class=\"n\">개념장</span></a>";
    }).join("") : '<div class="ks-empty">이 학년 개념장을 준비 중입니다.</div>') + "</div>";

    if (sub === "kor") {
      var ps = passagesOf(g);
      if (ps.length) {
        body += '<div class="ks-sec-h"><h2>독해 예문</h2><small>어휘와 구조 분석</small></div><div class="ks-list">' +
          ps.map(function (p) {
            return '<a class="ks-card" href="#/v/kor/pass/' + p.id + '"><span class="no">📖</span>' +
              '<span class="tx"><b>' + esc(p.t) + '</b><span>' + esc(p.kind) + " · " + esc(p.struct) + "</span></span><span class=\"n\">읽기</span></a>";
          }).join("") + "</div>";
      }
    }

    body += '<div class="ks-sec-h"><h2>3단계 문제</h2><small>개념체크 → 유형 → 심화</small></div>';
    body += '<div class="ks-list">' + ["chk", "type", "deep"].map(function (k) {
      var st = setOf(sub, g, k);
      if (!st) return "";
      return '<a class="ks-card" href="#/v/' + sub + "/p/" + g + "/" + k + '"><span class="no">' + (k === "chk" ? "1" : k === "type" ? "2" : "3") + '</span>' +
        '<span class="tx"><b>' + kindName(k) + "</b><span>" + st.n + "문항 · 정답과 해설 · 인쇄</span></span><span class=\"n\">풀기</span></a>";
    }).join("") + "</div>";

    body += '<div class="ks-sec-h"><h2>나의 ' + SUB[sub].n + '</h2></div>' +
      '<a class="ks-card" href="#/v/' + sub + '/room"><span class="no">📒</span><span class="tx"><b>오답 공부방</b><span>틀린 문제와 약한 유형 다시 풀기</span></span><span class="n">' +
      recordsOf(sub).length + "</span></a>";

    body += videoSection(sub, g);
    body += "</div>";
    return body;
  }

  /* ==========================================================
     개념장
     ========================================================== */
  function sheetHTML(u, opt) {
    var rows = u.facts.map(function (f) {
      return "<tr><th>" + esc(f.t) + "</th><td>" + esc(f.d) + '</td><td class="c">' + esc(f.k[0]) + '</td><td class="e">' + esc(f.ex) + "</td></tr>";
    }).join("");
    var o = opt || {};
    return '<div class="ks-sheet-wrap"><div class="ks-sheet" id="ksSheet">' +
      '<div class="kss-head"><div class="kss-kick">' + esc(u.kick) + "</div>" +
      '<h2 class="kss-title">' + esc(u.t) + '</h2><p class="kss-sub">' + esc(u.sub) + "</p></div>" +
      '<div class="ks-chart">' + chartSVG(u.chart) + "</div>" +
      '<table class="kss-table"><tbody>' + rows + "</tbody></table>" +
      '<div class="kss-foot"><div class="kss-keys">' + (u.keys || []).map(function (k) { return "<i># " + esc(k) + "</i>"; }).join("") + "</div>" +
      '<div class="kss-tip"><b>헷갈리는 1% 채우기</b> · ' + esc(u.tip) + "</div></div>" +
      '<div class="kss-brand">삼둥올백 · ' + esc(SUB[u.id.split("-")[0]].n) + " 개념장</div></div></div>";
  }

  function unitPage(uid) {
    var u = unitOf(uid);
    if (!u) return '<div class="ks-empty">개념장을 찾지 못했습니다.</div>';
    var sub = u.id.split("-")[0];
    return '<div class="ks-wrap ' + sub + '">' +
      '<div class="ks-top"><a class="ks-crumb" href="#/v/' + sub + '">' + SUB[sub].n + '</a><span>›</span><b>' + esc(u.t) + "</b>" +
      '<span class="sp"></span><button class="ks-btn sm" data-act="ks-print-sheet" data-uid="' + uid + '">🖨️ 인쇄 / PDF</button></div>' +
      sheetHTML(u) +
      '<div class="ks-bar"><button class="ks-btn" data-act="ks-print-sheet" data-uid="' + uid + '">🖨️ 개념장 인쇄</button>' +
      '<a class="ks-btn primary" href="#/v/' + sub + "/p/" + u.g + '/chk">✏️ 문제 풀기</a></div>' +
      (uid === "kor-m1-1" ? '<div class="ks-bar"><a class="ks-btn" href="documents/reading/kor-m1-1.html" target="_blank" rel="noopener">📖 독해 지문 · 20문제</a></div>' : "") +
      videoSection(sub, u.g) + "</div>";
  }

  /* ==========================================================
     독해 예문 (국어)
     ========================================================== */
  function passageBlock(p) {
    var paras = p.paras.map(function (q, i) {
      return '<div class="ks-para"><span class="fn">' + esc(q.f) + '</span><span class="tx"><i>' + (i + 1) + "</i>" + esc(q.s) + "</span></div>";
    }).join("");
    var sc = { "비문학": "비문학", "비문학(비교·대조)": "비문학", "비문학(과학 정보글)": "비문학", "설명문": "비문학", "논설문": "비문학" };
    var struct = '<div class="ks-struct"><div class="h">지문 구조 분석 · ' + esc(p.struct) + '</div><div class="row">' +
      p.paras.map(function (q, i) {
        return (i ? '<span class="ar">→</span>' : "") + '<span class="box">' + esc(q.f) + "<i>" + (i + 1) + "문단</i></span>";
      }).join("") + "</div></div>";
    return '<div class="ks-passage" id="pass-' + p.id + '">' +
      "<h3>" + esc(p.t) + '</h3><span class="kind">' + esc(p.kind) + " · " + esc(SUB.kor.n) + "</span>" +
      '<div>' + paras + "</div>" + struct +
      '<div class="ks-vocab">' + p.vocab.map(function (v) {
        return '<div class="ks-vrow"><b>' + esc(v.w) + '</b><span class="m">' + esc(v.m) + "</span></div>";
      }).join("") + "</div></div>";
  }

  function passagePage(pid) {
    var p = passageOf(pid);
    if (!p) return '<div class="ks-empty">지문을 찾지 못했습니다.</div>';
    var level = plev[pid] || "chk";
    var qs = p.q[level] || [];
    var key = "pass:" + pid + ":" + level;
    return '<div class="ks-wrap kor">' +
      '<div class="ks-top"><a class="ks-crumb" href="#/v/kor?g=' + p.g + '">' + gradeName(p.g) + " 국어</a><span>›</span><b>" + esc(p.t) + "</b>" +
      '<span class="sp"></span><button class="ks-btn sm" data-act="ks-print-pass" data-id="' + pid + '">🖨️ 인쇄 / PDF</button></div>' +
      passageBlock(p) +
      '<div class="ks-grades">' + ["chk", "type", "deep"].map(function (k) {
        return '<button class="ks-gpill' + (k === level ? " on" : "") + '" data-act="ks-plevel" data-id="' + pid + '" data-k="' + k + '">' + kindName(k) + "</button>";
      }).join("") + "</div>" +
      '<div class="ks-paper"><div class="ks-ph"><h2>' + esc(p.t) + '</h2><div class="sub">' + kindName(level) + " · " + qs.length + "문항</div></div>" +
      qs.map(function (q, i) { return itemHTML(q, i + 1, key); }).join("") + "</div>" +
      '<div class="ks-bar"><button class="ks-btn primary" data-act="ks-check" data-key="' + key + '">채점하기</button>' +
      '<button class="ks-btn" data-act="ks-wrong-pass" data-id="' + pid + '" data-k="' + level + '" data-key="' + key + '">📝 오답정리</button></div>' +
      videoSection("kor", p.g) + "</div>";
  }

  /* ==========================================================
     문제지
     ========================================================== */
  function itemHTML(it, no, key) {
    var k = key || "";
    var picked = (picks[k] || {})[no];
    var isGraded = !!graded[k];
    var opts = it.ch.map(function (c, i) {
      var cls = "ks-opt";
      if (isGraded) {
        if (i === it.a) cls += " ans";
        else if (picked === i) cls += " wrong";
      } else if (picked === i) cls += " on";
      return '<button class="' + cls + '" data-act="ks-pick" data-key="' + k + '" data-no="' + no + '" data-i="' + i + '">' +
        CIR[i] + " " + esc(c) + "</button>";
    }).join("");
    var body = String(it.q || ""), pass = "";
    var qi = body.indexOf("\n\n");
    if (qi > 0) { pass = body.slice(qi + 2); body = body.slice(0, qi); }
    return '<div class="ks-q" data-no="' + no + '" data-key="' + k + '"><div class="qt"><span class="no">' + no + '</span><span class="tx">' + esc(body) + "</span></div>" +
      (pass ? '<div class="qt" style="margin-top:5px"><span class="no"></span><span class="tx" style="color:#39415A">' + esc(pass) + "</span></div>" : "") +
      '<div class="ks-opts">' + opts + "</div>" +
      (isGraded ? '<div class="ks-sol">정답 ' + CIR[it.a] + " · " + esc(it.sol) + "</div>" : "") + "</div>";
  }

  function itemsFor(key) {
    if (key.indexOf("sim") === 0) {
      var sim = load(KEY_SIM, null);
      return sim && sim.items ? sim.items : [];
    }
    if (key.indexOf("pass:") === 0) {
      var parts = key.split(":");
      var p = passageOf(parts[1]);
      return p ? (p.q[parts[2]] || []) : [];
    }
    var st = B.sets[key];
    return st ? st.items : [];
  }

  function paperPage(sub, g, kind) {
    var st = setOf(sub, g, kind);
    if (!st) return '<div class="ks-empty">문제를 찾지 못했습니다.</div>';
    var key = sub + ":" + g + ":" + kind;
    var us = unitsOf(sub, g);
    return '<div class="ks-wrap ' + sub + '">' +
      '<div class="ks-top"><a class="ks-crumb" href="#/v/' + sub + '?g=' + g + '">' + gradeName(g) + " " + SUB[sub].n + "</a><span>›</span><b>" + kindName(kind) + "</b>" +
      '<span class="sp"></span><button class="ks-btn sm" data-act="ks-print-paper" data-s="' + sub + '" data-g="' + g + '" data-k="' + kind + '">🖨️ 인쇄 / PDF</button></div>' +
      '<div class="ks-grades">' + ["chk", "type", "deep"].map(function (k) {
        return '<button class="ks-gpill' + (k === kind ? " on" : "") + '" data-act="ks-pkind" data-s="' + sub + '" data-g="' + g + '" data-k="' + k + '">' + kindName(k) + "</button>";
      }).join("") + "</div>" +
      '<div class="ks-paper" id="ksPaper"><div class="ks-ph"><div class="row"><span>' + esc(gradeName(g)) + " · " + esc(us.map(function (u) { return u.t; }).join(", ")) + '</span><span>이름: ____________</span></div>' +
      "<h2>" + esc(SUB[sub].n) + " · " + kindName(kind) + '</h2><div class="sub">' + st.n + "문항 · 정답과 자세한 해설</div></div>" +
      st.items.map(function (it, i) { return itemHTML(it, i + 1, key); }).join("") + "</div>" +
      '<div class="ks-bar"><button class="ks-btn primary" data-act="ks-check" data-key="' + key + '">채점하기</button>' +
      '<a class="ks-btn" href="#/v/' + sub + "/a/" + g + "/" + kind + '">정답 · 해설</a>' +
      '<button class="ks-btn" data-act="ks-wrong" data-s="' + sub + '" data-g="' + g + '" data-k="' + kind + '" data-key="' + key + '">📝 오답정리</button></div>' +
      videoSection(sub, g) + "</div>";
  }

  function ansPage(sub, g, kind) {
    var st = setOf(sub, g, kind);
    if (!st) return '<div class="ks-empty">문제를 찾지 못했습니다.</div>';
    var grid = st.items.map(function (it, i) {
      return '<div class="ks-akey"><b>' + (i + 1) + "</b><span>" + CIR[it.a] + " " + esc(it.ch[it.a]) + "</span></div>";
    }).join("");
    var sols = st.items.map(function (it, i) {
      return '<div class="ks-sol-item"><b>' + (i + 1) + ". " + CIR[it.a] + " " + esc(it.ch[it.a]) + "</b>" + esc(it.sol) + "</div>";
    }).join("");
    var key = sub + ":" + g + ":" + kind;
    return '<div class="ks-wrap ' + sub + '">' +
      '<div class="ks-top"><a class="ks-crumb" href="#/v/' + sub + "/p/" + g + "/" + kind + '">문제지</a><span>›</span><b>정답 · 해설</b>' +
      '<span class="sp"></span><button class="ks-btn sm" data-act="ks-print-ans" data-s="' + sub + '" data-g="' + g + '" data-k="' + kind + '">🖨️ 인쇄 / PDF</button></div>' +
      '<div class="ks-paper"><div class="ks-ph"><h2>' + esc(SUB[sub].n) + " · " + kindName(kind) + '</h2><div class="sub">' + esc(gradeName(g)) + " · 정답과 해설</div></div>" +
      '<div class="ks-ans-h">정답</div><div class="ks-akeys">' + grid + "</div>" +
      '<div class="ks-ans-h">해설</div><div class="ks-sols">' + sols + "</div></div>" +
      '<div class="ks-bar"><a class="ks-btn" href="#/v/' + sub + "/p/" + g + "/" + kind + '">문제지로 돌아가기</a>' +
      '<button class="ks-btn primary" data-act="ks-wrong" data-s="' + sub + '" data-g="' + g + '" data-k="' + kind + '" data-key="' + key + '">📝 오답정리</button></div></div>';
  }

  /* ==========================================================
     오답 공부방
     ========================================================== */
  function records() { var r = load(KEY_REC, []); return Array.isArray(r) ? r : []; }
  function recordsOf(sub) { return records().filter(function (r) { return r.sub === sub; }); }

  var wrongState = { sub: "", g: "", kind: "", key: "", pick: {}, list: [] };

  function openModal(html, foot) {
    closeModal();
    var bd = document.createElement("div");
    bd.className = "ks-back";
    bd.id = "ksBack";
    bd.innerHTML = '<div class="ks-modal" role="dialog" aria-modal="true"><div class="ks-modal-body">' + html + "</div>" +
      (foot ? '<div class="ks-modal-f">' + foot + "</div>" : "") + "</div>";
    document.body.appendChild(bd);
    bd.addEventListener("click", function (e) { if (e.target === bd) closeModal(); });
  }
  function closeModal() { var b = document.getElementById("ksBack"); if (b) b.remove(); }

  function wrongModal(sub, g, kind, key) {
    var st = setOf(sub, g, kind);
    if (!st) return;
    wrongState = { sub: sub, g: g, kind: kind, key: key, pick: {}, list: st.items, label: gradeName(g) + " · " + SUB[sub].n + " · " + kindShort(kind) };
    if (graded[key]) {
      st.items.forEach(function (it, i) {
        var pk = (picks[key] || {})[i + 1];
        if (pk !== undefined && pk !== it.a) wrongState.pick[i + 1] = 1;
      });
    }
    var chips = st.items.map(function (it, i) {
      return '<button class="ks-chip' + (wrongState.pick[i + 1] ? " on" : "") + '" data-act="ks-wpick" data-n="' + (i + 1) + '">' + (i + 1) + "</button>";
    }).join("");
    openModal('<div class="ks-modal-h"><b>📝 오답정리</b><button class="ks-x" data-act="ks-close">✕</button></div>' +
      '<div class="ks-modal-s">' + esc(wrongState.label) + "<br>틀린 문제 번호를 눌러 주세요. 여러 개를 고를 수 있어요.</div>" +
      '<div class="ks-chips">' + chips + "</div>" +
      '<div class="ks-modal-in"><label>직접 입력 (예: 3, 7, 14)</label><input id="ksWrongInput" inputmode="numeric" placeholder="3, 7, 14"></div>' +
      '<div id="ksDiag" class="ks-diag">번호를 고르면 약한 유형을 분석해 드려요.</div>',
      '<button class="ks-btn" data-act="ks-close">취소</button>' +
      '<button class="ks-btn primary" data-act="ks-wsave">저장</button>');
    redrawDiag();
  }

  function wrongModalPass(pid, level, key) {
    var p = passageOf(pid);
    if (!p) return;
    wrongState = { sub: "kor", g: p.g, kind: level, key: key, pick: {}, list: p.q[level] || [], label: gradeName(p.g) + " · 국어 · " + p.t + " (" + kindShort(level) + ")" };
    if (graded[key]) {
      wrongState.list.forEach(function (it, i) {
        var pk = (picks[key] || {})[i + 1];
        if (pk !== undefined && pk !== it.a) wrongState.pick[i + 1] = 1;
      });
    }
    var chips = wrongState.list.map(function (it, i) {
      return '<button class="ks-chip' + (wrongState.pick[i + 1] ? " on" : "") + '" data-act="ks-wpick" data-n="' + (i + 1) + '">' + (i + 1) + "</button>";
    }).join("");
    openModal('<div class="ks-modal-h"><b>📝 오답정리</b><button class="ks-x" data-act="ks-close">✕</button></div>' +
      '<div class="ks-modal-s">' + esc(wrongState.label) + "<br>틀린 문제 번호를 눌러 주세요.</div>" +
      '<div class="ks-chips">' + chips + "</div>" +
      '<div class="ks-modal-in"><label>직접 입력 (예: 1, 3)</label><input id="ksWrongInput" inputmode="numeric" placeholder="1, 3"></div>' +
      '<div id="ksDiag" class="ks-diag">번호를 고르면 약한 유형을 분석해 드려요.</div>',
      '<button class="ks-btn" data-act="ks-close">취소</button>' +
      '<button class="ks-btn primary" data-act="ks-wsave">저장</button>');
    redrawDiag();
  }

  function redrawDiag() {
    var box = document.getElementById("ksDiag");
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
    box.innerHTML = "틀린 번호 <b>" + nos.join(", ") + "</b> · " + nos.length + "문항<br><b>약한 개념</b> " + esc(cons) +
      "<br>저장하면 마이페이지의 오답 공부방에 쌓이고, <b>같은 유형 다시 뽑기</b>로 새 문제를 풀 수 있어요.";
  }

  function saveWrong() {
    var nos = Object.keys(wrongState.pick).map(Number).sort(function (a, b) { return a - b; });
    var input = document.getElementById("ksWrongInput");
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
      id: "k" + Date.now(),
      ts: new Date().toISOString(),
      sub: wrongState.sub, g: wrongState.g, kind: wrongState.kind,
      label: wrongState.label.trim(),
      wrong: nos, byCon: byCon,
      items: items.map(function (it) {
        return { q: it.q, ch: it.ch, a: it.a, sol: it.sol, sk: it.sk, con: it.con, pid: it.pid };
      })
    };
    var list = records();
    list.unshift(rec);
    save(KEY_REC, list.slice(0, 60));
    closeModal();
    toast("마이페이지 오답 공부방에 저장했어요 · " + nos.length + "문항");
    var target = "#/v/" + wrongState.sub + "/room";
    if (location.hash.indexOf(target) !== 0) location.hash = target;
    else if (window.OLV11RenderNow) window.OLV11RenderNow();
  }

  function roomPage(sub) {
    var list = sub ? recordsOf(sub) : records();
    var totalWrong = list.reduce(function (n, r) { return n + (r.wrong || []).length; }, 0);
    var con = {};
    list.forEach(function (r) { Object.keys(r.byCon || {}).forEach(function (c) { con[c] = (con[c] || 0) + r.byCon[c]; }); });
    var cons = Object.keys(con).sort(function (a, b) { return con[b] - con[a]; });
    var body = '<div class="ks-wrap ' + (sub || "kor") + '"><div class="ks-top"><a class="ks-crumb" href="#/v/' + (sub || "kor") + '">' + SUB[sub || "kor"].n + '</a><span>›</span><b>오답 공부방</b></div>' +
      '<div class="ks-room-h"><h2>📒 나의 ' + (sub ? SUB[sub].n : "") + ' 오답</h2><p>틀린 번호를 저장하면 약한 개념이 쌓이고, 같은 유형의 새 문제를 다시 뽑아 풀 수 있어요.</p>' +
      '<div class="ks-kpi"><span><b>' + list.length + "</b>기록</span><span><b>" + totalWrong + "</b>틀린 문항</span><span><b>" + cons.length + "</b>약점 개념</span></div></div>";
    if (!list.length) {
      body += '<div class="ks-empty">아직 저장한 오답이 없습니다.<br>문제를 풀고 <b>📝 오답정리</b>를 눌러 보세요.</div>';
    } else {
      if (cons.length) {
        body += '<div class="ks-list" style="margin-bottom:10px">' + cons.slice(0, 8).map(function (c) {
          return '<span class="ks-tag">' + esc(c) + " " + con[c] + "</span>";
        }).join("") + "</div>" +
          '<button class="ks-btn primary big" data-act="ks-mksim" data-s="' + (sub || "") + '">🎯 틀린 유형 다시 뽑기 (20문항)</button>';
      }
      body += '<div style="height:10px"></div>' + list.map(function (r) {
        var tags = Object.keys(r.byCon || {}).map(function (c) { return '<i class="ks-tag">' + esc(c) + " " + r.byCon[c] + "</i>"; }).join("");
        return '<div class="ks-rec"><div class="h"><b>' + esc(r.label) + "</b><em>" + dstr(new Date(r.ts)) + "</em></div>" +
          '<div class="b">틀린 번호 <b>' + (r.wrong || []).join(", ") + "</b> · " + (r.wrong || []).length + "문항</div>" +
          '<div class="b">' + tags + "</div>" +
          '<div class="ks-bar" style="margin:8px 0 0"><button class="ks-btn sm primary" data-act="ks-sim-one" data-id="' + r.id + '">비슷한 문제</button>' +
          '<button class="ks-btn sm" data-act="ks-del" data-id="' + r.id + '">삭제</button></div></div>';
      }).join("");
    }
    return body + "</div>";
  }

  /* ---------------- 틀린 유형 다시 뽑기 ---------------- */
  function allItems(subFilter) {
    var out = [];
    Object.keys(B.sets).forEach(function (k) {
      var st = B.sets[k];
      if (subFilter && st.subject !== subFilter) return;
      st.items.forEach(function (it) { out.push(it); });
    });
    return out;
  }
  function makeSim(skills, label, avoid, subFilter) {
    var pool = allItems(subFilter).filter(function (it) { return skills[it.con] || skills[it.sk]; });
    if (pool.length < 5) pool = allItems(subFilter);
    var picked = [], seen = {};
    var keys = Object.keys(skills).sort(function (a, b) { return skills[b] - skills[a]; });
    keys.forEach(function (k) {
      pool.filter(function (it) { return it.con === k || it.sk === k; }).forEach(function (it) {
        if (picked.length >= 20) return;
        if (avoid[it.q] || seen[it.q]) return;
        seen[it.q] = 1;
        picked.push(it);
      });
    });
    pool.forEach(function (it) {
      if (picked.length >= 20 || seen[it.q] || avoid[it.q]) return;
      seen[it.q] = 1;
      picked.push(it);
    });
    if (picked.length < 4) { toast("비슷한 문제를 찾지 못했어요"); return; }
    save(KEY_SIM, { ts: new Date().toISOString(), label: label || "틀린 유형 다시 뽑기", sub: subFilter || "", items: picked });
    if (location.hash.indexOf("#/v/") === 0) location.hash = "#/v/" + (subFilter || "kor") + "/sim";
    else if (window.OLV11RenderNow) window.OLV11RenderNow();
  }

  function simPage(sub) {
    var sim = load(KEY_SIM, null);
    if (!sim || !sim.items || !sim.items.length) {
      return '<div class="ks-wrap ' + (sub || "kor") + '"><div class="ks-top"><a class="ks-crumb" href="#/v/' + (sub || "kor") + '/room">오답 공부방</a><span>›</span><b>다시 풀기</b></div>' +
        '<div class="ks-empty">아직 뽑은 문제가 없습니다. 오답 공부방에서 <b>비슷한 문제</b>를 눌러 주세요.</div></div>';
    }
    var key = "sim";
    var subj = sim.sub || sub || "kor";
    return '<div class="ks-wrap ' + subj + '"><div class="ks-top"><a class="ks-crumb" href="#/v/' + subj + '/room">오답 공부방</a><span>›</span><b>다시 풀기</b>' +
      '<span class="sp"></span><button class="ks-btn sm" data-act="ks-print-sim">🖨️ 인쇄 / PDF</button></div>' +
      '<div class="ks-paper" id="ksPaper"><div class="ks-ph"><div class="row"><span>삼둥올백 · 오답 다시 풀기</span><span>이름: ____________</span></div>' +
      "<h2>" + esc(sim.label) + '</h2><div class="sub">' + sim.items.length + "문항 · " + dstr(new Date(sim.ts)) + "</div></div>" +
      sim.items.map(function (it, i) { return itemHTML(it, i + 1, key); }).join("") + "</div>" +
      '<div class="ks-bar"><button class="ks-btn primary" data-act="ks-check" data-key="sim">채점하기</button>' +
      '<button class="ks-btn" data-act="ks-msimans">정답 · 해설</button>' +
      '<button class="ks-btn" data-act="ks-mksim" data-s="' + subj + '">🔄 다시 뽑기</button></div><div id="ksSimAns"></div></div>';
  }

  /* ==========================================================
     채점 · 인쇄
     ========================================================== */
  function check(key) {
    var items = itemsFor(key);
    if (!items || !items.length) return;
    var p = picks[key] || {};
    var n = 0, ok = 0;
    Object.keys(p).forEach(function (no) {
      var it = items[Number(no) - 1];
      if (!it) return;
      n += 1;
      if (p[no] === it.a) ok += 1;
    });
    graded[key] = true;
    var y = window.scrollY;
    window.OLV11RenderNow();
    setTimeout(function () { window.scrollTo(0, y); }, 30);
    toast(n ? ("채점 결과 " + ok + " / " + n + " 정답") : "답을 먼저 골라 주세요");
  }

  function printHTML(html) {
    var host = document.getElementById("ksPrint");
    if (!host) { host = document.createElement("div"); host.id = "ksPrint"; document.body.appendChild(host); }
    host.innerHTML = html;
    document.body.classList.add("ks-printing");
    var done = function () { document.body.classList.remove("ks-printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(function () { try { window.print(); } catch (e) { } setTimeout(done, 1500); }, 120);
  }
  function printSheet(uid) {
    var u = unitOf(uid);
    if (!u) return;
    printHTML(sheetHTML(u));
  }
  function printPaper(sub, g, kind) {
    var st = setOf(sub, g, kind);
    if (!st) return;
    var us = unitsOf(sub, g);
    printHTML('<div class="ks-paper"><div class="ks-ph"><div class="row"><span>' + esc(gradeName(g)) + " · " + esc(SUB[sub].n) +
      '</span><span>이름: ________________</span></div><h2>' + esc(SUB[sub].n) + " · " + kindName(kind) +
      '</h2><div class="sub">' + esc(us.map(function (u) { return u.t; }).join(", ")) + " · " + st.n + "문항</div></div>" +
      '<div class="ks-qcols">' + st.items.map(function (it, i) { return itemHTML(it, i + 1, ""); }).join("") + "</div></div>");
  }
  function printAns(sub, g, kind) {
    var st = setOf(sub, g, kind);
    if (!st) return;
    var grid = st.items.map(function (it, i) {
      return '<div class="ks-akey"><b>' + (i + 1) + "</b><span>" + CIR[it.a] + " " + esc(it.ch[it.a]) + "</span></div>";
    }).join("");
    var sols = st.items.map(function (it, i) {
      return '<div class="ks-sol-item"><b>' + (i + 1) + ". " + CIR[it.a] + " " + esc(it.ch[it.a]) + "</b>" + esc(it.sol) + "</div>";
    }).join("");
    printHTML('<div class="ks-paper"><div class="ks-ph"><h2>' + esc(SUB[sub].n) + " · " + kindName(kind) +
      '</h2><div class="sub">' + esc(gradeName(g)) + " · 정답과 해설</div></div>" +
      '<div class="ks-ans-h">정답</div><div class="ks-akeys">' + grid + '</div><div class="ks-ans-h">해설</div><div class="ks-sols ks-sols-cols">' + sols + "</div></div>");
  }
  function printPass(pid) {
    var p = passageOf(pid);
    if (!p) return;
    var level = plev[pid] || "chk";
    var qs = p.q[level] || [];
    printHTML('<div class="ks-passage"><h3>' + esc(p.t) + '</h3><span class="kind">' + esc(p.kind) + "</span>" +
      p.paras.map(function (q, i) { return '<div class="ks-para"><span class="fn">' + esc(q.f) + '</span><span class="tx">' + esc(q.s) + "</span></div>"; }).join("") +
      '<div class="ks-vocab">' + p.vocab.map(function (v) { return '<div class="ks-vrow"><b>' + esc(v.w) + '</b><span class="m">' + esc(v.m) + "</span></div>"; }).join("") + "</div></div>" +
      '<div class="ks-paper">' + qs.map(function (q, i) { return itemHTML(q, i + 1, ""); }).join("") + "</div>");
  }
  function printSim() {
    var sim = load(KEY_SIM, null);
    if (!sim) return;
    printHTML('<div class="ks-paper"><div class="ks-ph"><h2>오답 다시 풀기 · ' + esc(sim.label) + '</h2><div class="sub">' + sim.items.length + "문항</div></div>" +
      sim.items.map(function (it, i) { return itemHTML(it, i + 1, ""); }).join("") + "</div>");
  }

  /* ==========================================================
     동작
     ========================================================== */
  var H = window.OLH || (window.OLH = {});
  H["ks-grade"] = function (t) {
    sel[t.dataset.s] = t.dataset.g;
    save(KEY_SEL, sel);
    window.OLV11RenderNow();
    return true;
  };
  H["ks-pkind"] = function (t) {
    location.hash = "#/v/" + t.dataset.s + "/p/" + t.dataset.g + "/" + t.dataset.k;
    return true;
  };
  H["ks-pick"] = function (t) {
    var k = t.dataset.key, no = Number(t.dataset.no), i = Number(t.dataset.i);
    picks[k] = picks[k] || {};
    picks[k][no] = i;
    var q = document.querySelector('.ks-q[data-no="' + no + '"][data-key="' + k + '"]');
    if (q) {
      var btns = q.querySelectorAll(".ks-opt");
      for (var b = 0; b < btns.length; b++) btns[b].classList.toggle("on", b === i);
    }
    return true;
  };
  H["ks-check"] = function (t) { check(t.dataset.key); return true; };
  H["ks-plevel"] = function (t) { plev[t.dataset.id] = t.dataset.k; window.OLV11RenderNow(); return true; };
  H["ks-wrong"] = function (t) { wrongModal(t.dataset.s, t.dataset.g, t.dataset.k, t.dataset.key); return true; };
  H["ks-wrong-pass"] = function (t) { wrongModalPass(t.dataset.id, t.dataset.k, t.dataset.key); return true; };
  H["ks-close"] = function () { closeModal(); return true; };
  H["ks-wpick"] = function (t) {
    var n = Number(t.dataset.n);
    if (wrongState.pick[n]) delete wrongState.pick[n]; else wrongState.pick[n] = 1;
    t.classList.toggle("on");
    redrawDiag();
    return true;
  };
  H["ks-wsave"] = function () { saveWrong(); return true; };
  H["ks-del"] = function (t) {
    save(KEY_REC, records().filter(function (r) { return r.id !== t.dataset.id; }));
    window.OLV11RenderNow(); toast("기록을 지웠습니다"); return true;
  };
  H["ks-sim-one"] = function (t) {
    var r = records().filter(function (x) { return x.id === t.dataset.id; })[0];
    if (!r) return true;
    var skills = {}, avoid = {};
    (r.items || []).forEach(function (it) {
      var k = it.con || it.sk;
      skills[k] = (skills[k] || 0) + 2;
      if (it.sk) skills[it.sk] = (skills[it.sk] || 0) + 3;
      avoid[it.q] = 1;
    });
    makeSim(skills, r.label, avoid, r.sub);
    return true;
  };
  H["ks-mksim"] = function (t) {
    var sub = t.dataset.s || "";
    var skills = {};
    (sub ? recordsOf(sub) : records()).forEach(function (r) {
      (r.items || []).forEach(function (it) {
        var k = it.con || it.sk;
        skills[k] = (skills[k] || 0) + 2;
        if (it.sk) skills[it.sk] = (skills[it.sk] || 0) + 3;
      });
    });
    makeSim(skills, "내 약점 모음", {}, sub);
    return true;
  };
  H["ks-msimans"] = function () {
    var box = document.getElementById("ksSimAns");
    if (!box) return true;
    var sim = load(KEY_SIM, null);
    if (!sim) return true;
    box.innerHTML = '<div class="ks-paper" style="margin-top:10px"><div class="ks-ans-h">정답</div><div class="ks-akeys">' +
      sim.items.map(function (it, i) { return '<div class="ks-akey"><b>' + (i + 1) + "</b><span>" + CIR[it.a] + " " + esc(it.ch[it.a]) + "</span></div>"; }).join("") +
      '</div><div class="ks-ans-h">해설</div><div class="ks-sols">' +
      sim.items.map(function (it, i) { return '<div class="ks-sol-item"><b>' + (i + 1) + ". " + CIR[it.a] + " " + esc(it.ch[it.a]) + "</b>" + esc(it.sol) + "</div>"; }).join("") + "</div></div>";
    return true;
  };
  H["ks-print-sheet"] = function (t) { printSheet(t.dataset.uid); return true; };
  H["ks-print-paper"] = function (t) { printPaper(t.dataset.s, t.dataset.g, t.dataset.k); return true; };
  H["ks-print-ans"] = function (t) { printAns(t.dataset.s, t.dataset.g, t.dataset.k); return true; };
  H["ks-print-pass"] = function (t) { printPass(t.dataset.id); return true; };
  H["ks-print-sim"] = function () { printSim(); return true; };

  /* ==========================================================
     라우팅
     ========================================================== */
  function render(parts, q) {
    var sub = parts[1];
    if (!SUB[sub]) return false;
    if (q && q.get && q.get("g")) {
      var gq = q.get("g");
      if ((B.grades || []).some(function (x) { return x.id === gq; })) { sel[sub] = gq; save(KEY_SEL, sel); }
    }
    var a = parts[2] || "";
    var html, title = SUB[sub].n, back = !!a;
    if (!a) { html = indexPage(sub); }
    else if (a === "u") { html = unitPage(parts[3]); title = "개념장"; }
    else if (a === "p") { html = paperPage(sub, parts[3], parts[4]); title = kindShort(parts[4]); }
    else if (a === "a") { html = ansPage(sub, parts[3], parts[4]); title = "정답·해설"; }
    else if (a === "pass") { html = passagePage(parts[3]); title = "독해 예문"; }
    else if (a === "room") { html = roomPage(sub); title = "오답 공부방"; }
    else if (a === "sim") { html = simPage(sub); title = "다시 풀기"; }
    else { html = indexPage(sub); back = false; }

    var r = window.OLV11.shell(html, { tab: "grade", back: back, title: title });
    setTimeout(function () {
      var box = document.querySelector(".ks-grades");
      var on = box && box.querySelector(".ks-gpill.on");
      if (box && on) box.scrollLeft = on.offsetLeft - box.clientWidth / 2 + on.clientWidth / 2;
    }, 60);
    return r;
  }

  window.OLKS = {
    render: render,
    records: records,
    recordsOf: recordsOf,
    count: function () { return records(); }
  };
})();
