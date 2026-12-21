/* ==========================================================
   삼둥올백 — 보물상자 (2026-12-21 #77325 · #77365 · #77421)
   · #/v/treasure            전체
   · #/v/treasure/<cat>      미술·색칠(art) / 음악·이론(music) / 기타 학습·활동(etc)
   · #/v/treasure/i/<id>     자료 카드 — 이미지 크게 보기 · 인쇄 · 저장 / PDF 열기
   ========================================================== */
(function () {
  "use strict";
  var D = window.OLTREASURE_DATA || { cats: [], items: [] };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  function shell(html, opts) {
    if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, opts);
    var host = document.getElementById("app");
    host.className = "v11-host";
    host.innerHTML = '<div class="v11"><main class="v11-main">' + html + "</main></div>";
    window.scrollTo(0, 0);
    return true;
  }
  function catOf(k) { for (var i = 0; i < D.cats.length; i++) if (D.cats[i].key === k) return D.cats[i]; return null; }
  function itemOf(id) { for (var i = 0; i < D.items.length; i++) if (D.items[i].id === id) return D.items[i]; return null; }
  function extOf(f) { return f.kind === "pdf" ? (f.dl || "보물상자") + ".pdf" : (f.dl || "보물상자") + ".png"; }

  /* ---------- 카드 ---------- */
  function itemCard(it) {
    var c = catOf(it.cat) || { ic: "🎁", n: "" };
    var th = (it.files && it.files[0] && it.files[0].th) || "";
    var n = it.sheet ? "한 장" : (it.files || []).length + "장";
    return '<a class="tr-card" href="#/v/treasure/i/' + esc(it.id) + '">' +
      '<span class="tr-card-th">' + (th ? '<img src="' + esc(th) + '" alt="" loading="lazy">' : '<i>' + esc(it.sheet ? "🎼" : c.ic) + "</i>") + "</span>" +
      '<span class="tr-card-tx"><b>' + esc(it.t) + "</b><small>" + esc(it.d) + "</small>" +
      '<span class="tr-card-meta"><em>' + esc(it.tag || c.n) + "</em> · " + n + "</span></span>" +
      '<span class="tr-card-go" aria-hidden="true">›</span></a>';
  }

  function chips(active) {
    var out = '<div class="tr-chips">' +
      '<a href="#/v/treasure" class="tr-chip' + (!active ? " on" : "") + '">🎁 전체</a>';
    D.cats.forEach(function (c) {
      out += '<a href="#/v/treasure/' + c.key + '" class="tr-chip' + (active === c.key ? " on" : "") + '">' + c.ic + " " + esc(c.n) + "</a>";
    });
    return out + "</div>";
  }

  /* ---------- 목록 화면 ---------- */
  function paintList(cat) {
    var groups = "";
    D.cats.forEach(function (c) {
      if (cat && cat !== c.key) return;
      var arr = D.items.filter(function (it) { return it.cat === c.key; });
      if (!arr.length) return;
      groups += '<section class="tr-group"><div class="tr-ghead"><b>' + c.ic + " " + esc(c.n) + "</b><small>" + esc(c.d) + "</small></div>" +
        '<div class="tr-cards">' + arr.map(itemCard).join("") + "</div></section>";
    });
    var html =
      '<section class="tr-hero"><div class="tr-hero-ic" aria-hidden="true">🎁</div>' +
      '<div class="tr-hero-tx"><h1>보물상자</h1><p>삼둥올백이 준비한 <b>색칠 도안</b> · <b>예쁜 스티커</b> · <b>음악 이론</b> · <b>학습 활동</b> 자료를 골라 담았어요. 눌러서 크게 보고, 인쇄하고, 저장해요.</p></div></section>' +
      chips(cat) + groups +
      '<p class="tr-foot">모든 자료는 삼둥올백이 직접 만든 창작 자료예요. 가정·학교에서 자유롭게 활용해 주세요.</p>';
    return shell(html, { tab: "home", title: "보물상자" });
  }

  /* ---------- 음악 이론 한 장 ---------- */
  function theorySheet() {
    var tbl = function (t, cols, rows) {
      return '<h3>' + esc(t) + '</h3><table class="tr-tbl"><thead><tr>' + cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") +
        "</tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + x + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table>";
    };
    return '<section class="tr-msheet">' +
      tbl("1. 음표와 쉼표 (4/4박자 기준)", ["이름", "길이", "쉼표"],
        [["온음표 ○", "4박", "온쉼표"], ["2분음표", "2박", "2분쉼표"], ["4분음표 ♩", "1박", "4분쉼표"], ["8분음표 ♪", "½박", "8분쉼표"], ["16분음표", "¼박", "16분쉼표"]]) +
      '<p class="tr-tip">✓ <b>점음표</b>는 원래 길이의 절반을 더해요 (점4분음표 = 1박 + ½박 = 1½박).</p>' +
      tbl("2. 박자표 — 위는 박의 수, 아래는 박의 단위", ["박자표", "읽기", "느낌"],
        [["4/4", "4분음표가 1박, 한 마디에 4박", "가장 기본 박자 · 네 박"], ["3/4", "4분음표 3박", "왈츠 · 둥-짝-짝"], ["2/4", "4분음표 2박", "행진곡 · 폴카"], ["6/8", "8분음표 6개, 큰 박 2박", "흔들리는 겹박자"]]) +
      tbl("3. 음자리표 — 기준이 되는 음", ["이름", "기준 줄", "비고"],
        [["높은음자리표 (𝄞)", "둘째 줄 = 솔(G)", "가장 많이 써요"], ["낮은음자리표 (𝄢)", "넷째 줄 = 파(F)", "낮은 음 · 왼손"], ["가온음자리표", "가운데 줄 = 도(C)", "비올라 등"]]) +
      tbl("4. 조표 — 올림표(#)와 내림표(b)를 붙이는 순서", ["종류", "붙는 순서", "기억"],
        [["올림표 #", "파 → 도 → 솔 → 레 → 라 → 미 → 시", "파도솔레라미시"], ["내림표 b", "시 → 미 → 라 → 레 → 솔 → 도 → 파", "시미라레솔도파"]]) +
      tbl("5. 셈여림과 빠르기말", ["기호·말", "뜻"],
        [["pp · p · mp", "아주 여리게 · 여리게 · 조금 여리게"], ["mf · f · ff", "조금 세게 · 세게 · 아주 세게"],
         ["cresc. / dim.", "점점 세게 / 점점 여리게"], ["Largo", "아주 느리게"], ["Andante", "걸음걸이처럼 (느리게)"],
         ["Moderato", "보통 빠르기"], ["Allegro", "빠르게"], ["Presto", "아주 빠르게"]]) +
      tbl("6. 임시표와 음계", ["표·이름", "뜻"],
        [["# 올림표", "그 음을 반음 올림"], ["b 내림표", "그 음을 반음 내림"], ["♮ 제자리표", "올림·내림을 풀어 원래 음으로"],
         ["다장조 음계", "도 레 미 파 솔 라 시 도 (반음은 미–파, 시–도 사이)"]]) +
      "</section>";
  }

  /* ---------- 자료 카드 화면 ---------- */
  function paintItem(id) {
    var it = itemOf(id);
    if (!it) return paintList("");
    lastItem = it;
    var c = catOf(it.cat) || { ic: "🎁", n: "" };
    var files = it.files || [];
    var body = "";
    if (it.sheet === "theory") body += theorySheet();
    if (files.length) {
      body += '<div class="tr-files">' + files.map(function (f, k) {
        var th = f.th ? '<img src="' + esc(f.th) + '" alt="" loading="lazy">' : "";
        var btns;
        if (f.kind === "pdf") {
          btns = '<a class="tr-b tr-b--main" href="' + esc(f.src) + '" target="_blank" rel="noopener">📄 PDF 열기</a>' +
            '<a class="tr-b" href="' + esc(f.src) + '" download="' + esc(extOf(f)) + '">⬇ 저장</a>';
          th = '<a href="' + esc(f.src) + '" target="_blank" rel="noopener" aria-label="' + esc(f.t) + '">' + th + "</a>";
        } else {
          btns = '<button type="button" class="tr-b tr-b--main" data-tr="view" data-i="' + k + '">🔍 크게 보기</button>' +
            '<a class="tr-b" href="' + esc(f.src) + '" target="_blank" rel="noopener">🖼 원본 열기</a>' +
            '<a class="tr-b" href="' + esc(f.src) + '" download="' + esc(extOf(f)) + '">⬇ 저장</a>';
        }
        return '<div class="tr-fcard"><div class="tr-fth">' + th + '</div><div class="tr-fmeta"><b>' + esc(f.t) + "</b>" +
          (f.sub ? "<small>" + esc(f.sub) + "</small>" : "") + '<div class="tr-fbtns">' + btns + "</div></div></div>";
      }).join("") + "</div>";
    }
    if (it.note) body += '<p class="tr-note">' + esc(it.note) + "</p>";
    if (it.link) body += '<a class="tr-link" href="' + esc(it.link.href) + '" target="_blank" rel="noopener">' + esc(it.link.label) + " ›</a>";
    var html = '<section class="tr-detail">' +
      '<div class="tr-dtop"><span class="tr-dtag">' + c.ic + " " + esc(it.tag || c.n) + "</span><h1>" + esc(it.t) + "</h1><p>" + esc(it.d) + "</p></div>" +
      body + '<a class="tr-back2" href="#/v/treasure/' + esc(it.cat) + '">‹ ' + esc(c.n) + " 목록으로</a></section>";
    return shell(html, { tab: "home", back: true, title: it.t });
  }

  /* ---------- 크게 보기(모달) · 인쇄 ---------- */
  var cur = null, lastItem = null;
  function ensureModal() {
    if (document.getElementById("tr-modal")) return;
    var m = document.createElement("div");
    m.id = "tr-modal";
    m.className = "tr-modal";
    m.innerHTML = '<div class="tr-mbox" role="dialog" aria-modal="true">' +
      '<div class="tr-mtop"><b id="tr-mt"></b><button type="button" class="tr-mx" data-tr="close" aria-label="닫기">✕</button></div>' +
      '<div class="tr-mimg"><img id="tr-mim" alt=""></div>' +
      '<div class="tr-mbtns"><button type="button" class="tr-b tr-b--main" data-tr="print">🖨 인쇄</button>' +
      '<a class="tr-b" id="tr-mdl" href="#" download>⬇ 저장</a>' +
      '<button type="button" class="tr-b" data-tr="close">닫기</button></div></div>';
    m.addEventListener("click", function (ev) { if (ev.target === m) closeModal(); });
    document.body.appendChild(m);
    var pr = document.createElement("div");
    pr.id = "tr-print";
    pr.innerHTML = '<img alt="">';
    document.body.appendChild(pr);
    window.addEventListener("afterprint", function () { document.body.classList.remove("tr-print"); });
  }
  function openModal(it, k) {
    var f = it.files && it.files[k];
    if (!f) return;
    ensureModal();
    cur = { it: it, f: f };
    document.getElementById("tr-mt").textContent = (it.t || "") + (f.t ? " · " + f.t : "");
    var im = document.getElementById("tr-mim");
    im.src = f.src; im.alt = f.t || it.t || "";
    var dl = document.getElementById("tr-mdl");
    dl.href = f.src; dl.setAttribute("download", extOf(f));
    var m = document.getElementById("tr-modal");
    m.classList.add("open");
    document.body.classList.add("tr-modal-on");
  }
  function closeModal() {
    var m = document.getElementById("tr-modal");
    if (m) m.classList.remove("open");
    document.body.classList.remove("tr-modal-on");
  }
  function printCur() {
    if (!cur) return;
    ensureModal();
    var img = document.querySelector("#tr-print img");
    img.src = cur.f.src;
    img.onload = function () {
      document.body.classList.add("tr-print");
      setTimeout(function () { try { window.print(); } catch (e) { } }, 60);
    };
  }

  /* ---------- 이벤트 ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("[data-tr]") : null;
    if (!t) return;
    var a = t.getAttribute("data-tr");
    if (a === "close") { ev.preventDefault(); closeModal(); return; }
    if (a === "print") {
      ev.preventDefault();
      if (cur) { document.body.classList.remove("tr-print"); printCur(); }
      return;
    }
    if (a === "view") {
      ev.preventDefault();
      var it = lastItem || (cur && cur.it);
      if (it && t.getAttribute("data-i") != null) openModal(it, Number(t.getAttribute("data-i")));
      return;
    }
  });
  window.addEventListener("hashchange", function () { closeModal(); });

  /* ---------- 입구 ---------- */
  function render(p, q) {
    p = p || [];
    var seg = p[2] || "";
    if (seg === "i" && p[3]) return paintItem(p[3]);
    if (seg && catOf(seg)) return paintList(seg);
    return paintList("");
  }
  window.OLTREASURE = { render: render };
})();
