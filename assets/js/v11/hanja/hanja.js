/* ==========================================================
   삼둥올백 — 한자 급수별 (8급~4급)
   2026-12-16 개편 (대표님 지시 #61166 · #61219)
   · 원본 유지: ① 전체 한자(훈음·부수·총획·뜻풀이 설명) · 따라쓰기 · 크게 쓰기 · 인쇄
   · 맨 위 3버튼: 전체 한자(해설) · 한눈에 보기(음·뜻) · 따라쓰기 (+ 인쇄 / PDF)
   · 한눈에 보기: 50자 = 한 장, 2줄 훈음도 칸 안에서 잘리지 않게 실측 조정
   · 따라쓰기: 설명·부수·획수 없이 한자+음·뜻+회색 따라쓰기 칸, 좌우 2단
   · 인쇄: 지금 보고 있는 모드(전체 한자 / 한눈에 보기 / 따라쓰기)에 맞는 시트
   · 유튜브 영상 3편은 목록 아래쪽으로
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
  function hunLines(h) { return String(h || "").split(" · "); }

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

  /* 보기 상태 — 모드(전체 한자 / 한눈에 보기 / 따라쓰기) · 한눈에 보기 페이지 */
  const S = { mode: "full", lv: "", gpage: 0 };
  const GLANCE_COLS = 5, GLANCE_PER = 50; /* 5열 × 10줄 = 50자 한 장 */

  /* ---------------- 급수 선택 ---------------- */
  function paintHome() {
    document.body.classList.remove("hj-glance-on");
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
        "<li>맨 위 <b>전체 한자·한눈에 보기·따라쓰기</b> 버튼으로 보기 방식을 바꿉니다.</li>" +
        "<li><b>따라쓰기</b>에서 글자를 손가락으로 따라 써 봅니다. (초기화 버튼 있음)</li></ol>" +
        "<p>훈음·부수·총획은 (사)한국어문회 배정한자 자료를 따랐습니다.</p></div>",
      { tab: "home", back: true, title: "한자" });
  }

  /* ---------------- ① 전체 한자(해설) — 원본 그대로 ---------------- */
  function fullHTML(lv) {
    const rows = list(lv);
    return '<section class="lb-sec"><div class="lb-h"><h2>① 전체 한자</h2><small>' + rows.length + "자</small></div>" +
      '<div class="hj-cards">' + rows.map(function (x, i) {
        return '<article class="hj-card"><span class="hj-no">' + (i + 1) + '</span><b class="hj-char">' + esc(x.c) + "</b>" +
          '<div class="hj-cinfo"><b>' + hunLines(x.h).map(esc).join(" · ") + "</b>" +
          '<small>부수 ' + esc(x.r) + " · 총 " + x.st + "획" + (x.y ? " · 약자 " + esc(x.y) : "") + "</small></div>" +
          '<p class="hj-desc">' + esc(x.d) + "</p></article>";
      }).join("") + "</div></section>";
  }

  /* ---------------- ② 따라쓰기 — 한자+음·뜻+회색 따라쓰기 칸, 좌우 2단 (#61219) ---------------- */
  function traceBoxes(cn) {
    return '<div class="hj-tboxes">' + [0, 1, 2, 3].map(function () {
      return '<span class="hj-tbox"><i>' + esc(cn) + "</i></span>";
    }).join("") + "</div>";
  }

  function writeHTML(lv) {
    const rows = list(lv);
    return '<section class="lb-sec"><div class="lb-h"><h2>② 따라쓰기</h2><small>손가락으로 써 보세요</small></div>' +
      '<p class="hj-help">표의 <b>글자를 누르면</b> 크게 쓰는 칸이 열립니다. 회색 글자를 따라 써 보세요.</p>' +
      '<div class="hj-wlist">' + rows.map(function (x) {
        return '<div class="hj-witem">' +
          '<div class="hj-whead">' +
            '<button class="hj-wchar" data-hj="write" data-c="' + esc(x.c) + '" aria-label="' + esc(x.c) + ' 크게 쓰기"><b>' + esc(x.c) + '</b></button>' +
            '<span class="hj-whun">' + esc(x.h) + '</span>' +
          '</div>' +
          traceBoxes(x.c) + '</div>';
      }).join("") + "</div>" +
      '<div class="hj-actions"><a class="lb-btn" href="#/v/hanja/' + gkey(lv) + '/write">✍ 크게 쓰기 (한 글자씩)</a></div></section>';
  }

  /* ---------------- 한눈에 보기 (음·뜻만) — 50자 한 장 ---------------- */
  function glanceTotal(lv) { return Math.max(1, Math.ceil(list(lv).length / GLANCE_PER)); }

  function glanceHTML(lv) {
    const rows = list(lv);
    const total = glanceTotal(lv);
    if (S.gpage < 0) S.gpage = 0;
    if (S.gpage > total - 1) S.gpage = total - 1;
    const slice = rows.slice(S.gpage * GLANCE_PER, (S.gpage + 1) * GLANCE_PER);
    let html = '<section class="lb-sec hj-gsec">' +
      '<div class="lb-h hj-gh"><h2>한눈에 보기</h2><small>' + esc(lv) + " " + rows.length + "자 · 음·뜻만" +
        (total > 1 ? " · " + (S.gpage + 1) + "/" + total + "장" : "") + "</small></div>" +
      '<div class="hj-glance" data-hj-glance>' + slice.map(function (x) {
        const lines = hunLines(x.h);
        return '<div class="hj-gcell' + (lines.length > 1 ? " two" : "") + '"><b>' + esc(x.c) + "</b><span>" +
          lines.map(esc).join("<br>") + "</span></div>";
      }).join("") + "</div>";
    if (total > 1) {
      html += '<div class="hj-gpager">' +
        '<button class="hj-gpb" data-hj="gpage" data-p="' + (S.gpage - 1) + '"' + (S.gpage <= 0 ? " disabled" : "") + ' aria-label="이전 장">‹</button>';
      for (let i = 0; i < total; i++) {
        html += '<button class="hj-gpb' + (i === S.gpage ? " on" : "") + '" data-hj="gpage" data-p="' + i + '"' +
          (i === S.gpage ? ' aria-current="page"' : "") + ">" + (i + 1) + "</button>";
      }
      html += '<button class="hj-gpb" data-hj="gpage" data-p="' + (S.gpage + 1) + '"' + (S.gpage >= total - 1 ? " disabled" : "") + ' aria-label="다음 장">›</button>' +
        "</div>";
    }
    return html + "</section>";
  }

  /* 한눈에 보기 칸 높이 — 390×844에서 50자가 한 화면에 모두 들어오게 맞추고,
     실제로 그려진 글자 상자(2줄 훈음 포함)를 재서 한 글자도 잘리지 않게 줄인다 */
  function fitGlance() {
    const grid = document.querySelector("[data-hj-glance]");
    if (!grid) return;
    const tabs = document.querySelector(".v11-tabs");
    const tabH = tabs ? tabs.getBoundingClientRect().height : 0;
    const gridTop = grid.getBoundingClientRect().top + window.scrollY;
    const pager = document.querySelector(".hj-gpager");
    const pagerH = pager ? pager.getBoundingClientRect().height + 8 : 0;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const avail = vh - tabH - gridTop - pagerH - 10;
    const rows = Math.ceil(GLANCE_PER / GLANCE_COLS);
    const gap = 3;
    let cellH = Math.floor((avail - gap * (rows - 1)) / rows);
    cellH = Math.max(40, Math.min(cellH, 76));
    grid.style.setProperty("--gh", cellH + "px");
    const cell = grid.querySelector(".hj-gcell");
    if (!cell) return;
    const cw = cell.getBoundingClientRect().width || 70;
    let ch = Math.max(14, Math.min(cw * 0.42, cellH * 0.44));
    let fh = Math.max(8.5, Math.min(cw * 0.15, cellH * 0.19, 11.5));
    grid.style.setProperty("--gc", ch.toFixed(1) + "px");
    grid.style.setProperty("--gf", fh.toFixed(1) + "px");
    const cells = grid.querySelectorAll(".hj-gcell");
    for (let k = 0; k < 26; k++) {
      let over = false;
      for (let i = 0; i < cells.length && !over; i++) {
        const c = cells[i];
        const cr = c.getBoundingClientRect();
        const parts = c.children;
        for (let j = 0; j < parts.length; j++) {
          const pr = parts[j].getBoundingClientRect();
          if (pr.top < cr.top + 0.6 || pr.bottom > cr.bottom - 1.2 || pr.left < cr.left || pr.right > cr.right) { over = true; break; }
        }
      }
      if (!over) break;
      ch *= 0.94; fh *= 0.95;
      grid.style.setProperty("--gc", ch.toFixed(1) + "px");
      grid.style.setProperty("--gf", fh.toFixed(1) + "px");
    }
  }

  /* ---------------- 급수 화면 ---------------- */
  function renderMode() {
    const host = document.querySelector("[data-hj-host]");
    if (!host) return;
    const lv = S.lv;
    if (S.mode === "glance") host.innerHTML = glanceHTML(lv);
    else if (S.mode === "write") host.innerHTML = writeHTML(lv);
    else host.innerHTML = fullHTML(lv);
    document.querySelectorAll(".hj-mode").forEach(function (b) {
      const on = b.dataset.mode === S.mode;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    /* 한눈에 보기에서는 떠 있는 봇교사 캐릭터가 마지막 칸을 가리지 않게 잠시 숨김 (위쪽 봇교사 버튼은 그대로) */
    document.body.classList.toggle("hj-glance-on", S.mode === "glance");
    if (S.mode === "glance") {
      fitGlance();
      requestAnimationFrame(fitGlance);
      setTimeout(fitGlance, 80);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitGlance);
    }
  }

  function setMode(m) {
    if (!m) return;
    if (m === S.mode) { window.scrollTo(0, 0); return; }
    S.mode = m;
    if (m === "glance") S.gpage = 0;
    renderMode();
    window.scrollTo(0, 0);
  }

  function gotoGlance(p) {
    const total = glanceTotal(S.lv);
    const np = Math.min(Math.max(0, p), total - 1);
    if (np === S.gpage) return;
    S.gpage = np;
    renderMode();
    window.scrollTo(0, 0);
  }

  function paintGrade(lv) {
    const rows = list(lv);
    if (!rows.length) return paintHome();
    S.lv = lv;
    if (["full", "glance", "write"].indexOf(S.mode) < 0) S.mode = "full";
    if (S.gpage > glanceTotal(lv) - 1) S.gpage = 0;
    const vids = VIDS[lv] || [];
    const body =
      '<div class="hj-top">' +
        '<div class="hj-chips">' + ORDER.map(function (x) {
          return '<a class="v11-sem ' + (x === lv ? "on" : "") + '" href="#/v/hanja/' + gkey(x) + '">' + x + "</a>";
        }).join("") + "</div>" +
        '<div class="hj-modebar" role="tablist" aria-label="한자 보기 방식">' +
          '<button type="button" role="tab" class="hj-mode' + (S.mode === "full" ? " on" : "") + '" data-hj="mode" data-mode="full" aria-selected="' + (S.mode === "full") + '"><b>전체 한자</b><small>해설·뜻풀이</small></button>' +
          '<button type="button" role="tab" class="hj-mode' + (S.mode === "glance" ? " on" : "") + '" data-hj="mode" data-mode="glance" aria-selected="' + (S.mode === "glance") + '"><b>한눈에 보기</b><small>음·뜻만 한 장</small></button>' +
          '<button type="button" role="tab" class="hj-mode' + (S.mode === "write" ? " on" : "") + '" data-hj="mode" data-mode="write" aria-selected="' + (S.mode === "write") + '"><b>따라쓰기</b><small>손가락으로 쓰기</small></button>' +
        "</div>" +
        '<div class="hj-utilbar">' +
          '<p class="hj-lead"><b>' + lv + "</b> 배정한자 <b>" + rows.length + "자</b> · " + esc(SUB[lv] || "") + "</p>" +
          '<div class="act3 hj-act3">' +
            '<button type="button" class="act3-print" data-hj="print" aria-label="인쇄용으로 보기">🖨️ 인쇄</button>' +
            '<button type="button" data-hj="download" aria-label="한자 다운로드">⬇️ 다운로드</button>' +
            '<button type="button" data-hj="share" aria-label="한자 공유하기">' + ((window.OL && OL.ICONS && OL.ICONS.share) ? OL.ICONS.share : "") + '공유하기</button>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="hj-modehost" data-hj-host></div>' +

      '<section class="lb-sec"><div class="lb-h"><h2>유튜브 영상</h2><small>' + lv + " 학습</small></div>" +
        '<div class="hj-vids">' + vids.map(function (v) {
          return '<article class="hj-vcard"><button class="hj-vplay" data-hj="yt" data-id="' + esc(v.id) + '" aria-label="' + esc(v.t) + ' 영상 재생">' +
            '<img src="https://i.ytimg.com/vi/' + esc(v.id) + '/mqdefault.jpg" alt="" loading="lazy" decoding="async">' +
            '<span class="hj-vbtn">▶</span></button>' +
            "<b>" + esc(v.t) + "</b><small>" + esc(v.ch) + "</small>" +
            '<a class="hj-vlink" href="https://www.youtube.com/watch?v=' + esc(v.id) + '" target="_blank" rel="noopener">YouTube에서 열기 ↗</a></article>';
        }).join("") + "</div>" +
        '<p class="lb-note">영상은 이 화면에서 바로 재생됩니다. 재생이 안 되면 유튜브 앱에서 같은 제목으로 찾아 주세요.</p></section>';
    const ok = shell(body, { tab: "home", back: true, title: "한자 " + lv });
    renderMode();
    return ok;
  }

  /* ---------------- 인쇄 시트 — 지금 보고 있는 모드에 맞춰 뽑는다 (#61219) ---------------- */
  function printHead(lv, rows, kind) {
    return '<div class="hj-shead"><span>삼둥올백 · 한자 급수별</span><h1>' + lv + " (" + rows.length + '자) ' + kind + '</h1>' +
      '<p>이름: ______________________   날짜: ______________________</p></div>';
  }

  /* ① 전체 한자(해설) 인쇄 */
  function fullPrintHTML(lv, rows) {
    return '<div class="hj-sheet hj-sheet-full">' + printHead(lv, rows, "전체 한자") +
      '<div class="hj-pcards">' + rows.map(function (x, i) {
        return '<div class="hj-pcard"><span class="hj-pno">' + (i + 1) + '</span><b class="hj-pchar">' + esc(x.c) + "</b>" +
          '<div class="hj-pcinfo"><b>' + hunLines(x.h).map(esc).join(" · ") + "</b>" +
          '<small>부수 ' + esc(x.r) + " · 총 " + x.st + "획" + (x.y ? " · 약자 " + esc(x.y) : "") + "</small></div>" +
          '<p class="hj-pdesc">' + esc(x.d) + "</p></div>";
      }).join("") + "</div>" +
      '<p class="hj-sfoot">삼둥올백 · g898598-cyber.github.io/baeumgil</p></div>';
  }

  /* ② 한눈에 보기 인쇄 — 한자+음·뜻만. 50자 = A4 1장, 100자 = A4 2장, 페이지 가득 채움 */
  function glancePrintHTML(lv, rows) {
    const pages = Math.max(1, Math.ceil(rows.length / GLANCE_PER));
    const per = Math.ceil(rows.length / pages);
    let html = "";
    for (let p = 0; p < pages; p++) {
      const slice = rows.slice(p * per, Math.min(rows.length, (p + 1) * per));
      const r = Math.max(1, Math.ceil(slice.length / GLANCE_COLS));
      html += '<div class="hj-sheet hj-sheet-glance hj-ppage"' + (p === pages - 1 ? ' data-last="1"' : "") + ">" +
        '<div class="hj-phead"><b>삼둥올백 · 한자 ' + esc(lv) + '</b><span>' + rows.length + "자 · 한눈에 보기(음·뜻)" +
          (pages > 1 ? " · " + (p + 1) + "/" + pages : "") + "</span></div>" +
        '<div class="hj-pgrid" style="grid-template-rows: repeat(' + r + ', minmax(0, 1fr));">' + slice.map(function (x) {
          const lines = hunLines(x.h);
          return '<div class="hj-pcell' + (lines.length > 1 ? " two" : "") + '"><b>' + esc(x.c) + "</b><span>" +
            lines.map(esc).join("<br>") + "</span></div>";
        }).join("") + "</div>" +
        '<div class="hj-pfoot"><span>삼둥올백 · g898598-cyber.github.io/baeumgil</span><span>' + esc(lv) +
          (pages > 1 ? " " + (p + 1) + "/" + pages : "") + "</span></div></div>";
    }
    return html;
  }

  /* ③ 따라쓰기 인쇄 — 설명·부수 없이 한자+음·뜻+회색 따라쓰기 칸, 좌우 2단 */
  function writePrintHTML(lv, rows) {
    return '<div class="hj-sheet hj-sheet-write">' + printHead(lv, rows, "따라쓰기") +
      '<div class="hj-pwlist">' + rows.map(function (x) {
        return '<div class="hj-pwitem">' +
          '<div class="hj-pwhead"><b class="hj-pchar">' + esc(x.c) + '</b><span>' + esc(x.h) + '</span></div>' +
          traceBoxes(x.c) + "</div>";
      }).join("") + "</div>" +
      '<p class="hj-sfoot">삼둥올백 · g898598-cyber.github.io/baeumgil</p></div>';
  }

  function printSheet(lv, mode) {
    const rows = list(lv);
    if (!rows.length) return;
    const m = (mode === "glance" || mode === "write") ? mode : "full";
    let root = document.getElementById("printRoot");
    if (!root) { root = document.createElement("section"); root.id = "printRoot"; document.body.appendChild(root); }
    root.className = "hj-print-on hj-print-" + m;
    root.innerHTML = m === "glance" ? glancePrintHTML(lv, rows) : (m === "write" ? writePrintHTML(lv, rows) : fullPrintHTML(lv, rows));
    document.body.classList.add("hj-print-mode");
    setTimeout(function () { window.print(); }, 120);
  }
  window.addEventListener("afterprint", function () { document.body.classList.remove("hj-print-mode"); });

  /* ==========================================================
     다운로드 — 급수 한자 전체를 A4 1~2장 PDF 로 (한 장 요약)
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

  function makeHanjaFile(lv, rows) {
    const imgs = drawSheets(lv, rows);
    const blob = makePdf(imgs);
    const name = "삼둥올백_한자_" + gkey(lv) + "급_" + rows.length + "자.pdf";
    return { blob: blob, name: name, pages: imgs.length };
  }
  function busy(btn, label, fn) {
    const was = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "만드는 중…"; }
    setTimeout(function () {
      try { fn(); }
      catch (e) { toast("파일을 만들지 못했어요. 잠시 뒤 다시 눌러 주세요."); }
      finally { if (btn) { btn.disabled = false; btn.textContent = was || label; } }
    }, 40);
  }
  function download() {
    const btn = document.querySelector('[data-hj="download"]');
    const lv = S.lv, rows = list(lv);
    if (!rows.length) return;
    busy(btn, "⬇️ 다운로드", function () {
      const f = makeHanjaFile(lv, rows);
      saveBlob(f.blob, f.name);
      toast("한자 " + lv + " " + rows.length + "자 다운로드 시작 (" + f.pages + "장)");
    });
  }
  /* 2026-12-24 · 공유 통일 — 3대 앱 공용 공유 시트(BDShare, assets/js/share.js)
     카톡 피드 카드([공부하러 가기] 버튼) · PDF 보내기 · 링크 복사 · PDF 저장
     (2026-12-21 #78496 의 navigator.share 직접 호출은 공용 모듈을 못 읽은 경우의 예비 경로) */
  function shareFile() {
    const btn = document.querySelector('[data-hj="share"]');
    const lv = S.lv, rows = list(lv);
    if (!rows.length) return;
    const lvName = (typeof LVNAME !== "undefined" && LVNAME[lv]) ? LVNAME[lv] : lv;
    const f = makeHanjaFile(lv, rows);
    const file = new File([f.blob], f.name, { type: "application/pdf" });
    const htitle = "삼둥올백 한자 " + lv + " " + rows.length + "자";
    const link = location.href;
    const ogUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "assets/og-share.png?v=5";
    if (window.BDShare) {
      window.BDShare.open({
        title: "공유하기",
        sub: htitle,
        accent: "#2B5CE6",
        link: link,
        card: { title: htitle + " · 삼둥올백", description: "급수별 한자 쓰기 노트 PDF — 버튼을 누르면 한자 학습 화면이 앱으로 열려요", link: link, buttonTitle: "공부하러 가기", imageUrl: ogUrl },
        getFile: function () { return Promise.resolve(file); },
        fileKind: "pdf",
        onSave: function () { saveBlob(f.blob, f.name); return true; },
        saveLabel: "PDF 저장",
        saveSub: "한자 쓰기 노트 PDF로 저장해요",
        photoLabel: "PDF 보내기",
        photoSub: "휴대폰 공유창(카톡·문자·메일)에 PDF 파일로 보내요",
        photoTitle: htitle,
        photoText: htitle + " · 삼둥올백\n" + link,
        toast: toast
      });
      return;
    }
    if (!(navigator.share && navigator.canShare && window.File)) {
      toast("이 브라우저는 공유를 지원하지 않아 다운로드로 저장했어요");
      download();
      return;
    }
    busy(btn, "공유하기", function () {
      if (!navigator.canShare({ files: [file] })) {
        saveBlob(f.blob, f.name);
        toast("공유 대신 다운로드로 저장했어요");
        return;
      }
      navigator.share({ files: [file], title: htitle }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        saveBlob(f.blob, f.name);
        toast("공유가 되지 않아 다운로드로 저장했어요");
      });
    });
  }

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
    if (a === "print") { ev.preventDefault(); printSheet(W.lv || S.lv, S.mode); return; }
    if (a === "download") { ev.preventDefault(); download(); return; }
    if (a === "share") { ev.preventDefault(); shareFile(); return; }
    if (a === "mode") { ev.preventDefault(); setMode(t.dataset.mode || "full"); return; }
    if (a === "gpage") { ev.preventDefault(); gotoGlance(Number(t.dataset.p) || 0); return; }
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
  window.addEventListener("hashchange", function () {
    closeWriter();
    if (location.hash.indexOf("/v/hanja/") < 0) { S.mode = "full"; S.gpage = 0; document.body.classList.remove("hj-glance-on"); }
  });

  let rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (document.querySelector("[data-hj-glance]")) fitGlance(); }, 150);
  });
  window.addEventListener("orientationchange", function () {
    setTimeout(function () { if (document.querySelector("[data-hj-glance]")) fitGlance(); }, 300);
  });
})();
