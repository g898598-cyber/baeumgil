/* ==========================================================
   삼둥올백 — 한자 급수별 (8급~4급)
   · 급수 선택 → ① 전체 한자 타이포그래피 ② 따라쓰기 표(+손글씨) ③ 유튜브 영상
   ========================================================== */
(function () {
  "use strict";
  const G = window.OLHANJA_GRADES || {};
  const esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  const ORDER = ["8급", "7급", "6급", "5급", "4급"];
  const SUB = { "8급": "숫자·자연·가족·학교", "7급": "방향·계절·일상", "6급": "감정·사회·교과", "5급": "추상 개념·학문", "4급": "신문·교재 어휘" };

  /* 급수별 영상 — oEmbed(HTTP 200)로 제목·채널을 확인한 공개 영상만 */
  const VIDS = {
    "8급": [
      { id: "bmucw9XFFWg", t: "한자 8급송 | 따라만 해도 외워지네", ch: "주니토니" },
      { id: "OgCaBH2GEBo", t: "8급한자 50자 익히기 (3번 반복)", ch: "우리들의 퀴즈교실" },
      { id: "CvKh3f0uJZ4", t: "8급한자 따라쓰기 50자", ch: "ppthanja" }
    ],
    "7급": [
      { id: "qk6ofM_wwB0", t: "한자 7급송 | 따라만 해도 외워지네", ch: "주니토니" },
      { id: "SMiffarbo3M", t: "기초한자 7급동요 모아듣기", ch: "신비한자" },
      { id: "k9IyeawEkfo", t: "씽씽 한자 자격시험 7급", ch: "천재교육" }
    ],
    "6급": [
      { id: "WE83HdXSSeI", t: "한자 6급 한자짱 노래짱", ch: "홍선생미술" },
      { id: "301llPaDAng", t: "한국어문회 6급한자 75자", ch: "만두중국어" },
      { id: "eUVcBVllEZM", t: "한국어문회 6급Ⅱ 75자", ch: "만두중국어" }
    ],
    "5급": [
      { id: "ZQyvQKVyUmU", t: "한자 5급 한자 노래를 불러봐", ch: "홍선생미술" },
      { id: "vdNdB3bbTqI", t: "5급 배정한자 100자 노래", ch: "홍선생미술" },
      { id: "uU2FEKueLTQ", t: "씽씽 한자 자격시험 5급", ch: "천재교육" }
    ],
    "4급": [
      { id: "LrdnEgv3ejM", t: "한자 4급 우리 같이 불러요", ch: "홍선생미술" },
      { id: "Pj5JC-K5G_4", t: "한자 4급 우리 모두 외워봐요", ch: "홍선생미술" },
      { id: "sCB0dGb2GZ0", t: "4급 한자 1편 | 나는야 한자 천재", ch: "홍선생미술" }
    ]
  };

  function list(lv) { return G[lv] || []; }
  function gkey(lv) { return lv.replace("급", ""); }

  function shell(html, opts) {
    if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, opts);
    const host = document.getElementById("app");
    host.className = "v11-host";
    host.innerHTML = '<div class="v11"><main class="v11-main">' + html + "</main></div>";
    window.scrollTo(0, 0);
    return true;
  }

  function hunLines(h) { return String(h || "").split(" · "); }

  /* ---------------- 급수 선택 ---------------- */
  function paintHome() {
    const total = ORDER.reduce(function (n, lv) { return n + list(lv).length; }, 0);
    return shell(
      '<section class="lb-hero hj-hero"><div class="lb-hero-tx">' +
        "<small>한자 급수별</small>" +
        "<h1>한자를 급수로<br>한눈에 익혀요</h1>" +
        "<p>한국어문회 배정한자 · " + total + "자 · 훈음·부수·따라쓰기·영상</p></div>" +
        '<div class="lb-hero-ch"><img class="lb-ch" src="assets/images/lib/girl-study.png" alt="한자를 공부하는 삼둥이" width="86" height="88"></div></section>' +
      '<div class="hj-grades">' + ORDER.map(function (lv) {
        return '<a class="hj-gcard" href="#/v/hanja/' + gkey(lv) + '">' +
          '<span class="hj-gtag">' + lv + '</span>' +
          '<span class="hj-gtxt"><b>' + list(lv).length + '자</b><small>' + esc(SUB[lv] || "") + '</small></span>' +
          '<span class="hj-go">보기 ›</span></a>';
      }).join("") + "</div>" +
      '<div class="hj-note">' +
        "<b>이렇게 공부해요</b>" +
        "<ol><li>급수를 고르면 그 급수의 <b>모든 한자</b>가 카드로 나옵니다.</li>" +
        "<li><b>따라쓰기 표</b>에서 글자를 손가락으로 따라 써 봅니다. (초기화 버튼 있음)</li>" +
        "<li>아래 <b>유튜브 영상</b>으로 노래하며 한 번 더 익힙니다.</li></ol>" +
        "<p>훈음·부수·총획은 (사)한국어문회 배정한자 자료를 따랐습니다.</p></div>",
      { tab: "home", back: true, title: "한자" });
  }

  /* ---------------- 급수 화면 ---------------- */
  function paintGrade(lv) {
    const rows = list(lv);
    if (!rows.length) return paintHome();
    const vids = VIDS[lv] || [];
    const body =
      '<div class="hj-top">' +
        '<div class="hj-chips">' + ORDER.map(function (x) {
          return '<a class="v11-sem ' + (x === lv ? "on" : "") + '" href="#/v/hanja/' + gkey(x) + '">' + x + "</a>";
        }).join("") + "</div>" +
        '<p class="hj-lead"><b>' + lv + "</b> 배정한자 <b>" + rows.length + "자</b> · " + esc(SUB[lv] || "") + " · 훈음·부수·총획</p>" +
      "</div>" +

      '<section class="lb-sec"><div class="lb-h"><h2>① 전체 한자</h2><small>' + rows.length + "자</small></div>" +
        '<div class="hj-cards">' + rows.map(function (x, i) {
          return '<article class="hj-card"><span class="hj-no">' + (i + 1) + '</span><b class="hj-char">' + esc(x.c) + "</b>" +
            '<div class="hj-cinfo"><b>' + hunLines(x.h).map(esc).join(" · ") + "</b>" +
            '<small>부수 ' + esc(x.r) + " · 총 " + x.st + "획" + (x.y ? " · 약자 " + esc(x.y) : "") + "</small></div>" +
            '<p class="hj-desc">' + esc(x.d) + "</p></article>";
        }).join("") + "</div></section>" +

      '<section class="lb-sec"><div class="lb-h"><h2>② 따라쓰기</h2><small>손가락으로 써 보세요</small></div>' +
        '<p class="hj-help">표의 <b>글자를 누르면</b> 크게 쓰는 칸이 열립니다. 칸마다 십자 점선을 따라 써 보세요.</p>' +
        '<div class="hj-table">' + rows.map(function (x) {
          return '<div class="hj-row">' +
            '<button class="hj-cell-char" data-hj="write" data-c="' + esc(x.c) + '"><b>' + esc(x.c) + "</b><small>쓰기</small></button>" +
            '<div class="hj-cell-info">' + hunLines(x.h).map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("") +
              (x.y ? '<span class="hj-ya">(' + esc(x.y) + ")</span>" : "") +
              '<span class="hj-bu">' + esc(x.r) + " " + x.st + "획</span></div>" +
            '<div class="hj-cell-desc"><i>※</i>' + esc(x.d) + "</div>" +
            '<div class="hj-boxes">' + [0, 1, 2, 3].map(function () {
              return '<span class="hj-box"><i>' + esc(x.c) + "</i></span>";
            }).join("") + "</div></div>";
        }).join("") + "</div>" +
        '<div class="hj-actions"><button class="lb-btn" data-hj="print">🖨 인쇄용으로 보기</button>' +
          '<a class="lb-btn" href="#/v/hanja/' + gkey(lv) + '/write">✍ 크게 쓰기 (한 글자씩)</a></div></section>' +

      '<section class="lb-sec"><div class="lb-h"><h2>③ 유튜브 영상</h2><small>' + lv + " 학습</small></div>" +
        '<div class="hj-vids">' + vids.map(function (v) {
          return '<article class="hj-vcard"><button class="hj-vplay" data-hj="yt" data-id="' + esc(v.id) + '" aria-label="' + esc(v.t) + ' 영상 재생">' +
            '<img src="https://i.ytimg.com/vi/' + esc(v.id) + '/mqdefault.jpg" alt="" loading="lazy" decoding="async">' +
            '<span class="hj-vbtn">▶</span></button>' +
            "<b>" + esc(v.t) + "</b><small>" + esc(v.ch) + "</small>" +
            '<a class="hj-vlink" href="https://www.youtube.com/watch?v=' + esc(v.id) + '" target="_blank" rel="noopener">YouTube에서 열기 ↗</a></article>';
        }).join("") + "</div>" +
        '<p class="lb-note">영상은 이 화면에서 바로 재생됩니다. 재생이 안 되면 유튜브 앱에서 같은 제목으로 찾아 주세요.</p></section>';
    return shell(body, { tab: "home", back: true, title: "한자 " + lv });
  }

  /* ---------------- 따라쓰기 표(인쇄용 시트) ---------------- */
  function printSheet(lv) {
    const rows = list(lv);
    let root = document.getElementById("printRoot");
    if (!root) { root = document.createElement("div"); root.id = "printRoot"; document.body.appendChild(root); }
    root.className = "hj-print-on";
    document.body.classList.add("hj-print-mode");
    root.innerHTML = '<div class="hj-sheet">' +
      '<div class="hj-shead"><span>삼둥올백 · 한자 급수별</span><h1>' + lv + " (" + rows.length + '자) 따라쓰기</h1>' +
      '<p>이름: ______________________   날짜: ______________________</p></div>' +
      '<div class="hj-table">' + rows.map(function (x) {
        return '<div class="hj-row">' +
          '<div class="hj-cell-char"><b>' + esc(x.c) + "</b></div>" +
          '<div class="hj-cell-info">' + hunLines(x.h).map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("") +
            (x.y ? '<span class="hj-ya">(' + esc(x.y) + ")</span>" : "") +
            '<span class="hj-bu">' + esc(x.r) + " " + x.st + "획</span></div>" +
          '<div class="hj-cell-desc"><i>※</i>' + esc(x.d) + "</div>" +
          '<div class="hj-boxes">' + [0, 1, 2, 3].map(function () { return '<span class="hj-box"></span>'; }).join("") + "</div></div>";
      }).join("") + "</div>" +
      '<p class="hj-sfoot">삼둥올백 · g898598-cyber.github.io/baeumgil</p></div>';
    setTimeout(function () { window.print(); }, 120);
  }
  window.addEventListener("afterprint", function () { document.body.classList.remove("hj-print-mode"); });

  /* ---------------- 크게 쓰기 (캔버스) ---------------- */
  const W = { lv: "", i: 0, el: null };
  function openWriter(cn) {
    const rows = G[W.lv] || [];
    let idx = 0;
    if (cn) {
      const k = rows.findIndex(function (x) { return x.c === cn; });
      if (k >= 0) idx = k;
    }
    W.i = idx;
    if (!W.el) {
      W.el = document.createElement("div");
      W.el.className = "hj-write";
      document.body.appendChild(W.el);
      W.el.addEventListener("pointerdown", onDown);
      W.el.addEventListener("pointermove", onMove);
      W.el.addEventListener("pointerup", onUp);
      W.el.addEventListener("pointercancel", onUp);
      W.el.addEventListener("click", function (ev) {
        const b = ev.target.closest("[data-hj]");
        if (!b) return;
        const a = b.dataset.hj;
        if (a === "close") closeWriter();
        else if (a === "clear") clearAll();
        else if (a === "prev") step(-1);
        else if (a === "next") step(1);
      });
    }
    renderWriter();
    W.el.classList.add("on");
    document.body.classList.add("hj-write-open");
  }
  function closeWriter() {
    if (W.el) W.el.classList.remove("on");
    document.body.classList.remove("hj-write-open");
  }
  function step(d) {
    const rows = G[W.lv] || [];
    W.i = (W.i + d + rows.length) % rows.length;
    renderWriter();
    requestAnimationFrame(sizeCanvases);
  }
  function renderWriter() {
    const rows = G[W.lv] || [];
    const x = rows[W.i] || {};
    W.el.innerHTML =
      '<div class="hj-wbar"><div><b>' + esc(x.c) + "</b><span>" + hunLines(x.h).map(esc).join(" · ") + "</span></div>" +
      '<button class="hj-x" data-hj="close" aria-label="닫기">✕</button></div>' +
      '<p class="hj-wdesc"><i>※</i>' + esc(x.d) + "</p>" +
      '<div class="hj-wgrid">' + [0, 1, 2, 3].map(function () {
        return '<div class="hj-wbox"><i class="hj-wm">' + esc(x.c) + "</i><canvas></canvas></div>";
      }).join("") + "</div>" +
      '<div class="hj-wfoot"><span class="hj-wcnt">' + (W.i + 1) + " / " + rows.length + "</span>" +
        '<button class="lb-btn" data-hj="prev">‹ 이전</button>' +
        '<button class="lb-btn" data-hj="clear">초기화</button>' +
        '<button class="lb-btn" data-hj="next">다음 ›</button></div>';
    requestAnimationFrame(sizeCanvases);
  }
  function sizeCanvases() {
    if (!W.el) return;
    W.el.querySelectorAll("canvas").forEach(function (cv) {
      const box = cv.parentElement.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.max(1, Math.round(box.width * dpr));
      cv.height = Math.max(1, Math.round(box.height * dpr));
      cv.style.width = box.width + "px";
      cv.style.height = box.height + "px";
      const ctx = cv.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = Math.max(6, box.width * 0.09);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#25303F";
    });
  }
  function clearAll() {
    if (!W.el) return;
    W.el.querySelectorAll("canvas").forEach(function (cv) {
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, cv.width, cv.height);
    });
  }
  let drawing = null;
  function pt(ev, cv) {
    const r = cv.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  }
  function onDown(ev) {
    const cv = ev.target.closest("canvas");
    if (!cv) return;
    ev.preventDefault();
    drawing = cv;
    const ctx = cv.getContext("2d");
    const p = pt(ev, cv);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.1, p.y + 0.1);
    ctx.stroke();
  }
  function onMove(ev) {
    if (!drawing) return;
    ev.preventDefault();
    const ctx = drawing.getContext("2d");
    const p = pt(ev, drawing);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  function onUp() { drawing = null; }

  /* ---------------- 크게 쓰기 전용 화면 ---------------- */
  function paintWrite(lv) {
    return shell(
      '<div class="hj-top"><div class="hj-chips">' + ORDER.map(function (x) {
        return '<a class="v11-sem ' + (x === lv ? "on" : "") + '" href="#/v/hanja/' + gkey(x) + '">' + x + "</a>";
      }).join("") + "</div></div>" +
      '<div class="lb-empty hj-wempty"><b>한 글자씩 크게 쓰기</b>' +
      "<p>아래에서 글자를 고르면 네 칸짜리 쓰기 판이 열립니다.<br>표의 글자를 눌러도 바로 열 수 있어요.</p>" +
      '<a class="lb-btn" href="#/v/hanja/' + gkey(lv) + '">표로 보기</a></div>' +
      '<div class="hj-pick">' + list(lv).map(function (x) {
        return '<button class="hj-pickbtn" data-hj="write" data-c="' + esc(x.c) + '"><b>' + esc(x.c) + "</b><small>" + esc(hunLines(x.h)[0] || "") + "</small></button>";
      }).join("") + "</div>",
      { tab: "home", back: true, title: "한자 쓰기 " + lv });
  }

  /* ---------------- 라우팅 ---------------- */
  window.OLHANJA = {
    render: function (parts, q) {
      if (parts[1] !== "hanja") return false;
      const lv = parts[2] ? parts[2].replace(/[^0-9]/g, "") + "급" : "";
      if (!lv) return paintHome();
      if (!G[lv]) return paintHome();
      W.lv = lv;
      if (parts[3] === "write") return paintWrite(lv);
      return paintGrade(lv);
    }
  };

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener("click", function (ev) {
    const t = ev.target.closest("[data-hj]");
    if (!t) return;
    const a = t.dataset.hj;
    if (a === "write") { ev.preventDefault(); openWriter(t.dataset.c); return; }
    if (a === "print") { ev.preventDefault(); printSheet(W.lv); return; }
    if (a === "yt") {
      ev.preventDefault();
      const id = t.dataset.id;
      if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
      const box = t.closest(".hj-vcard");
      if (!box) return;
      box.classList.add("playing");
      box.innerHTML = '<div class="hj-vframe"><iframe src="https://www.youtube-nocookie.com/embed/' + id +
        '?autoplay=1&rel=0&playsinline=1" title="유튜브 영상" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>';
      return;
    }
  });
  window.addEventListener("hashchange", function () { closeWriter(); });
})();
