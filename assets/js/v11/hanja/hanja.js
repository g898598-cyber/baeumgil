/* ==========================================================
   삼둥올백 — 한자 급수별 (8급~4급)
   2026-12-16 개편 (대표님 지시 #60752)
   · 위: 급수 8~4급  →  아래: 페이지 1·2·3 + 이전/다음 (밑으로 스크롤 없이 한 화면씩)
   · 따라쓰기 버튼: 같은 방식으로 한 장씩 넘기며 쓰기
   · 인쇄용으로 보기 삭제 → 급수별 PDF 다운로드 (한 장에 전체, 많으면 두 장)
   · 유튜브 3편 가로 3열로 첫 화면에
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
  function hunLines(h) { return String(h || "").split(/\s*[·・]\s*/).map(function (t) { return t.trim(); }).filter(Boolean); }

  function shell(html, opts) {
    if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, opts);
    const host = document.getElementById("app");
    host.className = "v11-host";
    host.innerHTML = '<div class="v11"><main class="v11-main">' + html + "</main></div>";
    window.scrollTo(0, 0);
    return true;
  }

  function toast(msg) {
    if (window.OLV11 && window.OLV11.toast) return window.OLV11.toast(msg);
    let el = document.getElementById("hj-toast");
    if (!el) { el = document.createElement("div"); el.id = "hj-toast"; el.className = "hj-toast"; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("on"); }, 2600);
  }

  /* ==========================================================
     상태 — 보고 있는 급수 / 보기(한자·따라쓰기) / 페이지
     ========================================================== */
  const S = { lv: "", mode: "char", page: {}, cols: 5, gridRows: 5, perPage: 25, total: 1 };

  function pk() { return S.lv + "|" + S.mode; }
  function curPage() {
    const p = S.page[pk()] || 0;
    return Math.min(Math.max(0, p), Math.max(0, S.total - 1));
  }

  /* ---------------- 급수 선택 (첫 화면) ---------------- */
  function paintHome() {
    document.body.classList.remove("hj-fit");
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
        "<ol><li>급수를 고르면 그 급수의 <b>모든 한자</b>가 한 화면씩 나옵니다.</li>" +
        "<li>아래 <b>1·2·3 페이지 버튼</b>과 <b>이전·다음</b>으로 넘겨 보세요. (스크롤 없이)</li>" +
        "<li><b>따라쓰기</b>로 한 장씩 쓰고, <b>다운로드</b>로 한 장에 정리된 PDF를 받습니다.</li></ol>" +
        "<p>훈음·부수·총획은 (사)한국어문회 배정한자 자료를 따랐습니다.</p></div>",
      { tab: "home", back: true, title: "한자" });
  }

  /* ---------------- 급수 화면 (스크롤 없는 버튼식) ---------------- */
  function paintGrade(lv) {
    const rows = list(lv);
    if (!rows.length) return paintHome();
    S.lv = lv;
    const vids = VIDS[lv] || [];
    const body =
      '<div class="hj-fs">' +
        /* 급수 버튼 */
        '<div class="hj-gnav">' + ORDER.map(function (x) {
          return '<a class="hj-gb' + (x === lv ? " on" : "") + '" href="#/v/hanja/' + gkey(x) + '">' + x + "</a>";
        }).join("") + "</div>" +
        /* 유튜브 3편 — 가로 3열, 첫 화면에 */
        '<div class="hj-vrow">' + vids.map(function (v) {
          return '<article class="hj-vc"><button class="hj-vplay" data-hj="yt" data-id="' + esc(v.id) + '" data-t="' + esc(v.t) + '" aria-label="' + esc(v.t) + ' 영상 재생">' +
            '<img src="https://i.ytimg.com/vi/' + esc(v.id) + '/mqdefault.jpg" alt="" loading="lazy" decoding="async">' +
            '<span class="hj-vbtn">▶</span></button>' +
            "<b>" + esc(v.t) + "</b><small>" + esc(v.ch) + "</small></article>";
        }).join("") + "</div>" +
        /* 보기 + 다운로드 */
        '<div class="hj-modebar">' +
          '<div class="hj-modes">' +
            '<button class="hj-mode' + (S.mode === "char" ? " on" : "") + '" data-hj="mode" data-mode="char">한자</button>' +
            '<button class="hj-mode' + (S.mode === "write" ? " on" : "") + '" data-hj="mode" data-mode="write">따라쓰기</button>' +
          "</div>" +
          '<button class="hj-dl" data-hj="download">⬇ 다운로드</button>' +
        "</div>" +
        /* 페이지 번호 */
        '<div class="hj-pager" data-hj-pager></div>' +
        /* 한 장 */
        '<div class="hj-stage" data-hj-stage></div>' +
        /* 이전 / 다음 */
        '<div class="hj-foot">' +
          '<button class="hj-fbtn" data-hj="prev">‹ 이전</button>' +
          '<span class="hj-finfo" data-hj-info></span>' +
          '<button class="hj-fbtn" data-hj="next">다음 ›</button>' +
        "</div>" +
      "</div>";
    const ok = shell(body, { tab: "home", back: true, title: "한자 " + lv });
    document.body.classList.add("hj-fit");
    window.scrollTo(0, 0);
    requestAnimationFrame(function () { relayout(); });
    setTimeout(function () { if (!document.querySelector(".hj-pg, .hj-ws")) relayout(); }, 80);
    return ok;
  }

  /* ---------------- 한 화면에 들어가는 만큼만 잘라 페이지 계산 ---------------- */
  function relayout() {
    const stage = document.querySelector("[data-hj-stage]");
    if (!stage) return;
    const rows = list(S.lv);
    if (!rows.length) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    let cols, minH;
    if (S.mode === "char") { cols = w < 336 ? 4 : 5; minH = 88; }
    /* 따라쓰기 — 한 줄에 한자 카드 2개(좌우 2열), 카드마다 네모칸 4개 */
    else { cols = 2; minH = 104; }
    const gridRows = Math.max(2, Math.floor((h + 6) / (minH + 6)));
    S.cols = cols;
    S.gridRows = gridRows;
    S.perPage = cols * gridRows;
    S.total = Math.max(1, Math.ceil(rows.length / S.perPage));
    const p = S.page[pk()] || 0;
    S.page[pk()] = Math.min(p, S.total - 1);
    renderPage();
    updateChrome();
  }

  function pageSlice() {
    const rows = list(S.lv);
    const p = curPage();
    const st = p * S.perPage;
    return { rows: rows.slice(st, st + S.perPage), start: st, p: p, all: rows };
  }

  function renderPage() {
    const stage = document.querySelector("[data-hj-stage]");
    if (!stage) return;
    const s = pageSlice();
    if (S.mode === "char") {
      const cw = Math.max(40, Math.floor((stage.clientWidth - (S.cols - 1) * 5) / S.cols));
      stage.innerHTML = '<div class="hj-pg" style="--cols:' + S.cols + ";--rows:" + S.gridRows + ";--cw:" + cw + 'px">' +
        s.rows.map(function (x) {
          return '<button class="hj-c" data-hj="write" data-c="' + esc(x.c) + '">' +
            "<b>" + esc(x.c) + "</b>" +
            "<span>" + hunLines(x.h).map(esc).join(" · ") + "</span>" +
            "<em>" + esc(x.r) + " " + x.st + "획</em></button>";
        }).join("") + "</div>";
    } else {
      stage.innerHTML = '<div class="hj-ws" style="--rows:' + S.gridRows + '">' +
        s.rows.map(function (x) {
          return '<div class="hj-wr">' +
            '<div class="hj-wh"><button class="hj-wc" data-hj="write" data-c="' + esc(x.c) + '" aria-label="' + esc(x.c) + ' 크게 쓰기">' + esc(x.c) + "</button><span>" + hunLines(x.h).map(esc).join(" · ") + (x.y ? " <i>(" + esc(x.y) + ")</i>" : "") + "</span>" +
              "<em>" + esc(x.r) + " " + x.st + "획</em></div>" +
            '<div class="hj-wb">' + [0, 1, 2, 3].map(function () { return "<span>" + esc(x.c) + "</span>"; }).join("") + "</div></div>";
        }).join("") + "</div>";
      fitWrite();
    }
  }

  /* 네모칸 높이를 재서, 따라 쓰는 회색 한자를 칸 높이의 80%로 키운다 */
  function fitWrite() {
    const ws = document.querySelector(".hj-ws");
    if (!ws) return;
    const cell = ws.querySelector(".hj-wb span");
    if (!cell) return;
    const r = cell.getBoundingClientRect();
    if (!r.height) return;
    ws.style.setProperty("--gh", Math.round(r.height) + "px");
  }

  function pagerHTML(cur, total) {
    if (total <= 1) return '<span class="hj-pgall">한 화면에 모두 담았어요</span>';
    let nums = [];
    if (total <= 8) { for (let i = 1; i <= total; i++) nums.push(i); }
    else {
      const c = cur + 1, set = {};
      [1, total, c - 1, c, c + 1, c + 2].forEach(function (n) { if (n >= 1 && n <= total) set[n] = 1; });
      nums = Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
    }
    let out = "";
    for (let i = 0; i < nums.length; i++) {
      const n = nums[i];
      if (i > 0 && n - nums[i - 1] > 1) out += '<span class="hj-pdots">…</span>';
      out += '<button class="hj-pgb' + (n === cur + 1 ? " on" : "") + '" data-hj="page" data-p="' + (n - 1) + '">' + n + "</button>";
    }
    return out;
  }

  function updateChrome() {
    const s = pageSlice();
    const pb = document.querySelector("[data-hj-pager]");
    if (pb) pb.innerHTML = pagerHTML(s.p, S.total);
    const info = document.querySelector("[data-hj-info]");
    if (info) info.innerHTML = "<b>" + (s.p + 1) + " / " + S.total + "</b> · " + (s.start + 1) + "–" + (s.start + s.rows.length) + " / " + s.all.length + "자";
    const prev = document.querySelector('[data-hj="prev"]'), next = document.querySelector('[data-hj="next"]');
    if (prev) prev.disabled = s.p <= 0;
    if (next) next.disabled = s.p >= S.total - 1;
    document.querySelectorAll("[data-hj='mode']").forEach(function (b) { b.classList.toggle("on", b.dataset.mode === S.mode); });
  }

  function step(d) {
    const p = Math.min(Math.max(0, curPage() + d), S.total - 1);
    if (p === curPage()) return;
    S.page[pk()] = p;
    renderPage();
    updateChrome();
  }

  /* ---------------- 유튜브 (한 화면 위에서 크게) ---------------- */
  function playVideo(id, title) {
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
    let el = document.getElementById("hj-vmod");
    if (!el) {
      el = document.createElement("div");
      el.id = "hj-vmod";
      el.className = "hj-vmod";
      document.body.appendChild(el);
      el.addEventListener("click", function (ev) {
        if (ev.target === el || ev.target.closest('[data-hj="vclose"]')) closeVideo();
      });
    }
    el.innerHTML = '<div class="hj-vmod-in">' +
      '<div class="hj-vmod-hd"><b>' + esc(title) + '</b><button class="hj-x" data-hj="vclose" aria-label="닫기">✕</button></div>' +
      '<div class="hj-vframe"><iframe src="https://www.youtube-nocookie.com/embed/' + id +
        '?autoplay=1&rel=0&playsinline=1" title="유튜브 영상" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
      '<a class="hj-vlink" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">YouTube에서 열기 ↗</a></div>';
    el.classList.add("on");
  }
  function closeVideo() {
    const el = document.getElementById("hj-vmod");
    if (el) { el.classList.remove("on"); el.innerHTML = ""; }
  }

  /* ==========================================================
     다운로드 — 급수 한자 전체를 A4 1~2장 PDF 로 (요점정리 형식)
     ========================================================== */
  const A4 = { w: 1654, h: 2339 }; /* 200dpi A4 */

  function fitText(ctx, text, maxW, size, weight, family) {
    let s = size;
    do {
      ctx.font = (weight ? weight + " " : "") + s + "px " + family;
      if (ctx.measureText(text).width <= maxW) break;
      s -= 2;
    } while (s > 8);
    return s;
  }

  /* 훈음을 최대 두 줄로 (「 · 」 기준) */
  function hunLines2(h) {
    const parts = hunLines(h);
    if (parts.length <= 2) return parts;
    return [parts[0], parts.slice(1).join(" · ")];
  }

  function drawSheets(lv, rows) {
    const W = A4.w, H = A4.h, M = 76;
    const gridTop = 262, gridBottom = H - 132;
    const gw = W - M * 2, gh = gridBottom - gridTop;
    const n = rows.length;
    const maxRows = Math.max(4, Math.floor(gh / 150));
    let cols = 0, pages = 1, rowsPerPage = 0;
    const tryCols = [5, 6, 7, 8, 9, 10, 11, 12];
    for (let i = 0; i < tryCols.length; i++) {
      const c = tryCols[i], r = Math.ceil(n / c);
      if (r <= maxRows) { cols = c; rowsPerPage = r; pages = 1; break; }
    }
    if (!cols) {
      /* 두 장에 담되 칸이 가장 큰 배치 (가로·세로가 고르게) */
      let best = 0;
      for (let i = 0; i < tryCols.length; i++) {
        const c = tryCols[i], r = Math.ceil(n / c), rp = Math.ceil(r / 2);
        if (rp > 16) continue;
        const w = gw / c, h = gh / rp;
        const score = Math.min(w, h);
        if (score > best) { best = score; cols = c; rowsPerPage = rp; pages = 2; }
      }
      if (!cols) { cols = 12; rowsPerPage = maxRows; pages = 2; }
    }
    if (!cols) { cols = 12; rowsPerPage = maxRows; pages = Math.ceil(Math.ceil(n / 12) / maxRows); }

    const cw = gw / cols, ch = gh / rowsPerPage;
    const images = [];
    const perPage = cols * rowsPerPage;
    for (let pg = 0; pg < pages; pg++) {
      const cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
      /* 머리 */
      ctx.fillStyle = "#1E2430";
      ctx.font = "800 60px 'Pretendard Variable', Pretendard, 'Noto Sans KR', sans-serif";
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "left";
      ctx.fillText("삼둥올백 · 한자 " + lv, M, 118);
      ctx.font = "700 30px 'Pretendard Variable', Pretendard, 'Noto Sans KR', sans-serif";
      ctx.fillStyle = "#8A7F66"; ctx.textAlign = "right";
      ctx.fillText(rows.length + "자" + (pages > 1 ? " · " + (pg + 1) + "/" + pages : ""), W - M, 116);
      ctx.textAlign = "left";
      ctx.font = "500 26px 'Pretendard Variable', Pretendard, 'Noto Sans KR', sans-serif";
      ctx.fillStyle = "#7E7359";
      ctx.fillText("한국어문회 배정한자 · 훈음 · 부수 · 총획", M, 166);
      ctx.strokeStyle = "#3E3527"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(M, 194); ctx.lineTo(W - M, 194); ctx.stroke();
      /* 표 */
      const slice = rows.slice(pg * perPage, (pg + 1) * perPage);
      const charFam = "'Nanum Myeongjo', 'Noto Serif KR', serif";
      const sansFam = "'Pretendard Variable', Pretendard, 'Noto Sans KR', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < slice.length; i++) {
        const x = slice[i];
        const cx = M + (i % cols) * cw, cy = gridTop + Math.floor(i / cols) * ch;
        const mx = cx + cw / 2;
        ctx.strokeStyle = "#D8CFB8"; ctx.lineWidth = 1.5;
        ctx.strokeRect(cx, cy, cw, ch);
        /* 훈음 — 길면 「 · 」에서 두 줄로 나눠 읽기 좋게 */
        const hun = hunLines(x.h).join(" · ");
        const baseH = Math.min(cw * 0.185, 34);
        const maxW = cw - 26;
        let hLines = [hun], hs = baseH;
        ctx.font = "800 " + baseH + "px " + sansFam;
        if (ctx.measureText(hun).width > maxW) {
          const parts = hunLines2(x.h);
          if (parts.length > 1) {
            const h2 = Math.min(baseH * 0.86, ch * 0.135);
            ctx.font = "800 " + h2 + "px " + sansFam;
            if (parts.every(function (t) { return ctx.measureText(t).width <= maxW; })) { hLines = parts; hs = h2; }
          }
          if (hLines.length === 1) hs = fitText(ctx, hun, maxW, baseH, "800", sansFam);
        }
        const two = hLines.length === 2;
        /* 한자 */
        ctx.fillStyle = "#17202E";
        const cs = Math.min(cw * (two ? 0.70 : 0.62), ch * (two ? 0.26 : 0.40));
        ctx.font = "700 " + cs + "px " + charFam;
        ctx.fillText(x.c, mx, cy + ch * (two ? 0.30 : 0.42));
        /* 훈음 */
        ctx.fillStyle = "#3E3527";
        ctx.font = "800 " + hs + "px " + sansFam;
        if (two) {
          ctx.fillText(hLines[0], mx, cy + ch * 0.60);
          ctx.fillText(hLines[1], mx, cy + ch * 0.755);
        } else {
          ctx.fillText(hun, mx, cy + ch * 0.725);
        }
        /* 부수·획 */
        ctx.fillStyle = "#7E7359";
        const meta = x.r + " " + x.st + "획" + (x.y ? " (약자 " + x.y + ")" : "");
        const ms = fitText(ctx, meta, cw - 22, Math.min(cw * 0.15, 26), "500", sansFam);
        ctx.font = "500 " + ms + "px " + sansFam;
        ctx.fillText(meta, mx, cy + ch * 0.90);
      }
      ctx.textBaseline = "alphabetic";
      /* 바닥 */
      ctx.strokeStyle = "#D8CFB8"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(M, H - 104); ctx.lineTo(W - M, H - 104); ctx.stroke();
      ctx.fillStyle = "#8A7F66"; ctx.textAlign = "left";
      ctx.font = "500 24px " + sansFam;
      ctx.fillText("삼둥올백 · g898598-cyber.github.io/baeumgil", M, H - 62);
      ctx.textAlign = "right";
      ctx.fillText(lv + (pages > 1 ? " " + (pg + 1) + "/" + pages : ""), W - M, H - 62);
      images.push({ url: cv.toDataURL("image/jpeg", 0.92), w: W, h: H });
    }
    return images;
  }

  function dataUrlBytes(url) {
    const b64 = url.split(",")[1] || "";
    const bin = atob(b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }

  /* 이미지(JPEG)만 담은 최소 PDF — 글자는 이미지로 그려 넣어 한글 폰트 문제가 없습니다. */
  function makePdf(images) {
    const PW = 595.28, PH = 841.89;
    const enc = new TextEncoder();
    const parts = [];
    let len = 0;
    const put = function (x) {
      const b = (typeof x === "string") ? enc.encode(x) : x;
      parts.push(b); len += b.length;
    };
    const off = {};
    put("%PDF-1.4\n");
    put(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
    const count = images.length;
    const total = 2 + count * 3 + 1;
    /* 1: catalog */
    off[1] = len;
    put("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    /* 2: pages */
    const kids = [];
    for (let i = 0; i < count; i++) kids.push((3 + i * 3) + " 0 R");
    off[2] = len;
    put("2 0 obj\n<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + count + " >>\nendobj\n");
    for (let i = 0; i < count; i++) {
      const pg = 3 + i * 3, ct = 4 + i * 3, im = 5 + i * 3;
      const img = images[i];
      off[pg] = len;
      put(pg + " 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + PW + " " + PH +
        "] /Resources << /XObject << /Im0 " + im + " 0 R >> >> /Contents " + ct + " 0 R >>\nendobj\n");
      const cs = "q\n" + PW + " 0 0 " + PH + " 0 0 cm\n/Im0 Do\nQ\n";
      off[ct] = len;
      put(ct + " 0 obj\n<< /Length " + cs.length + " >>\nstream\n" + cs + "endstream\nendobj\n");
      const bytes = dataUrlBytes(img.url);
      off[im] = len;
      put(im + " 0 obj\n<< /Type /XObject /Subtype /Image /Width " + img.w + " /Height " + img.h +
        " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + bytes.length + " >>\nstream\n");
      put(bytes);
      put("\nendstream\nendobj\n");
    }
    const xref = len;
    put("xref\n0 " + total + "\n0000000000 65535 f \n");
    for (let i = 1; i < total; i++) put(String(off[i]).padStart(10, "0") + " 00000 n \n");
    put("trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF\n");
    return new Blob(parts, { type: "application/pdf" });
  }

  function saveBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    let done = false;
    try {
      const a = document.createElement("a");
      a.href = url; a.download = name; a.rel = "noopener"; a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
      done = true;
    } catch (e) { done = false; }
    if (!done) window.open(url, "_blank");
    setTimeout(function () { URL.revokeObjectURL(url); }, 90000);
  }

  function download() {
    const btn = document.querySelector('[data-hj="download"]');
    const lv = S.lv, rows = list(lv);
    if (!rows.length) return;
    if (btn) { btn.disabled = true; btn.dataset.txt = btn.textContent; btn.textContent = "만드는 중…"; }
    setTimeout(function () {
      try {
        const imgs = drawSheets(lv, rows);
        const blob = makePdf(imgs);
        const name = "삼둥올백_한자_" + gkey(lv) + "급_" + rows.length + "자.pdf";
        saveBlob(blob, name);
        toast("한자 " + lv + " " + rows.length + "자 PDF 내려받기 시작 (" + imgs.length + "장)");
      } catch (e) {
        toast("PDF를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요.");
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.txt || "⬇ 다운로드"; }
      }
    }, 40);
  }

  /* ---------------- 크게 쓰기 (캔버스) ---------------- */
  const W = { lv: "", i: 0, el: null };
  function openWriter(cn) {
    const rows = G[W.lv] || G[S.lv] || [];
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
        else if (a === "prev") stepW(-1);
        else if (a === "next") stepW(1);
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
  function stepW(d) {
    const rows = G[W.lv] || G[S.lv] || [];
    W.i = (W.i + d + rows.length) % rows.length;
    renderWriter();
    requestAnimationFrame(sizeCanvases);
  }
  function renderWriter() {
    const rows = G[W.lv] || G[S.lv] || [];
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
    document.body.classList.remove("hj-fit");
    return shell(
      '<div class="hj-gnav">' + ORDER.map(function (x) {
        return '<a class="hj-gb' + (x === lv ? " on" : "") + '" href="#/v/hanja/' + gkey(x) + '">' + x + "</a>";
      }).join("") + "</div>" +
      '<div class="lb-empty hj-wempty"><b>한 글자씩 크게 쓰기</b>' +
      "<p>아래에서 글자를 고르면 네 칸짜리 쓰기 판이 열립니다.<br>표의 글자를 눌러도 바로 열 수 있어요.</p>" +
      '<a class="lb-btn" href="#/v/hanja/' + gkey(lv) + '">한자 보기로</a></div>' +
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
    if (a === "yt") { ev.preventDefault(); playVideo(t.dataset.id, t.dataset.t || "유튜브 영상"); return; }
    if (a === "vclose") { ev.preventDefault(); closeVideo(); return; }
    if (a === "mode") { S.mode = t.dataset.mode || "char"; relayout(); return; }
    if (a === "page") { S.page[pk()] = Number(t.dataset.p) || 0; renderPage(); updateChrome(); return; }
    if (a === "prev") { step(-1); return; }
    if (a === "next") { step(1); return; }
    if (a === "download") { ev.preventDefault(); download(); return; }
  });

  window.addEventListener("hashchange", function () {
    closeWriter();
    closeVideo();
    if (location.hash.indexOf("/v/hanja/") < 0) document.body.classList.remove("hj-fit");
  });

  let rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (document.querySelector("[data-hj-stage]")) relayout(); }, 180);
  });
  window.addEventListener("orientationchange", function () {
    setTimeout(function () { if (document.querySelector("[data-hj-stage]")) relayout(); }, 320);
  });
})();
