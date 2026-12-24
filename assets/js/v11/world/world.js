/* ==========================================================
   삼둥올백 — 세계 독서 지도 · 나라 도장 · 메달 · 홈 순위 (2026-12-23)
   · 도서관(한글 75권) + 영어도서관(72권) = 147권을 나라(13개국)에 연결
   · 책을 다 읽고 '완독 퀴즈'(5~6문항, 60% 이상)를 통과하면 그 책의 나라에 도장
   · 세계 지도(SVG, sirlisko/world-map-country-shapes · MIT)에서 도장 찍은 나라를 색으로
   · 나라를 누르면 그 나라에서 읽은 책 목록 · 안 읽은 책 수 · 읽으러 가기
   · 도장 3개국 동메달 · 7개국 은메달 · 12개국 금메달
   · 홈 화면: 빛든말씀처럼 '🏆 세계 독서 순위' 막대 (지금은 이 기기 기록만 —
     온라인 순위 표(olbaek_rank)를 만들면 그대로 온라인 순위로 바뀝니다)
   저장: localStorage "olbaek.world.v1"
   ========================================================== */
(function () {
  "use strict";

  var KEY = "olbaek.world.v1";
  var MEDALS = [
    { id: "bronze", n: "동메달", ic: "🥉", need: 3 },
    { id: "silver", n: "은메달", ic: "🥈", need: 7 },
    { id: "gold", n: "금메달", ic: "🥇", need: 12 }
  ];
  var PASS_PCT = 0.6;   /* 60% 이상 통과 — 5문항이면 3개, 6문항이면 4개 */
  var GOLD_NEED = 12;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function toast(m) { try { if (window.OLV11 && window.OLV11.toast) window.OLV11.toast(m); } catch (e) { } }
  function shell(html, opts) { if (window.OLV11 && window.OLV11.shell) return window.OLV11.shell(html, opts || {}); return false; }
  function C() { return window.OLWORLD_COUNTRIES || {}; }
  function BM() { return window.OLWORLD_BOOKS || {}; }

  /* ---------------- 저장 상태 ---------------- */
  var DEF = { passed: {}, stamps: {}, read: {}, nick: "" };
  var S = load();
  function load() {
    try { return Object.assign(JSON.parse(JSON.stringify(DEF)), JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function resetAll() { S = JSON.parse(JSON.stringify(DEF)); save(); }

  /* ---------------- 책 목록 (147권: 한글 75 + 영어 72) ---------------- */
  var _books = null;
  function allBooks() {
    if (_books) return _books;
    var out = [];
    var map = BM();
    if (window.OLLIB && window.OLLIB.BOOKS) {
      window.OLLIB.BOOKS.forEach(function (b) {
        out.push({ qid: "kr:" + b.id, id: b.id, kind: "kr", title: b.title, ko: "", author: b.author, cat: b.cat,
          href: "#/v/book/" + b.id, readHref: "#/v/book/" + b.id + "/read", code: map[b.id] || "" });
      });
    }
    if (window.OLENLIB && window.OLENLIB.books) {
      window.OLENLIB.books.forEach(function (e) {
        out.push({ qid: "en:" + e.id, id: e.id, kind: "en", title: e.title, ko: e.ko, author: e.author, cat: e.cat, lv: e.lv,
          href: "#/v/en-book/" + e.id, readHref: "#/v/en-book/" + e.id + "/read", code: map[e.id] || "" });
      });
    }
    _books = out;
    return out;
  }
  function byQid(qid) {
    var arr = allBooks();
    for (var i = 0; i < arr.length; i++) if (arr[i].qid === qid) return arr[i];
    return null;
  }
  function quizOf(qid) {
    var b = byQid(qid); if (!b) return [];
    if (b.kind === "kr") {
      var kb = window.OLLIB && window.OLLIB.byId ? window.OLLIB.byId(b.id) : null;
      var q = (kb && kb.quiz ? kb.quiz.slice() : []);
      var ex = (window.OLWORLD_EXTRA || {})[b.id];
      if (ex) q = q.concat(ex);
      return q;
    }
    return (window.OLWORLD_QUIZ || {})[b.id] || [];
  }
  function quizKey(kind, id) { return kind + ":" + id; }
  function passNeed(n) { return Math.max(1, Math.ceil(n * PASS_PCT)); }
  var needOf = passNeed;

  /* ---------------- 집계 ---------------- */
  function passedCount() { return Object.keys(S.passed || {}).length; }
  function readCount() {
    var keys = {}; Object.keys(S.read || {}).forEach(function (k) { keys[k] = 1; });
    Object.keys(S.passed || {}).forEach(function (k) { keys[k] = 1; });
    return Object.keys(keys).length;
  }
  function isRead(qid) { return !!(S.read[qid] || S.passed[qid]); }
  function stampCount() { return Object.keys(S.stamps || {}).length; }
  function medalOf(n) { var m = null; MEDALS.forEach(function (x) { if (n >= x.need) m = x; }); return m; }
  function countryStats() {
    var out = {};
    Object.keys(C()).forEach(function (c) { out[c] = { total: 0, read: 0, passed: 0 }; });
    allBooks().forEach(function (b) {
      if (!out[b.code]) return;
      out[b.code].total++;
      if (isRead(b.qid)) out[b.code].read++;
      if (S.passed[b.qid]) out[b.code].passed++;
    });
    return out;
  }

  /* ---------------- 도장 기록 ---------------- */
  function recordPass(qid, right, total) {
    var b = byQid(qid); if (!b) return { code: "", isNew: false };
    var prev = S.passed[qid];
    if (!prev || right > prev.s) S.passed[qid] = { s: right, n: total, at: Date.now() };
    var code = b.code, isNew = false;
    if (code && !S.stamps[code]) { S.stamps[code] = { at: Date.now(), qid: qid }; isNew = true; }
    save();
    return { code: code, isNew: isNew };
  }
  window.OLWORLD_MARKREAD = null;
  function markRead(kind, id) {
    var qid = quizKey(kind, id);
    if (!S.read[qid]) { S.read[qid] = Date.now(); save(); }
    return true;
  }

  /* ---------------- 화면 상태 ---------------- */
  var sel = "";      /* 지도에서 고른 나라 */
  var Q = null;      /* 진행 중인 완독 퀴즈 {qid, list, i, picks, done, right, res} */

  function scrollTo0() { try { window.scrollTo(0, 0); } catch (e) { } }

  /* ---------------- 별명 ---------------- */
  function myNick() { return String(S.nick || "").replace(/</g, "").trim().slice(0, 12) || "삼둥이"; }

  /* ---------------- 1. 세계 지도 ---------------- */
  function pathHTML(selCode, stats, interactive) {
    var p = (window.OLWORLD_MAP || {}).p || {};
    var cs = C();
    var out = "";
    for (var code in p) {
      if (!Object.prototype.hasOwnProperty.call(p, code)) continue;
      var meta = cs[code];
      if (meta) {
        var st = !!S.stamps[code];
        out += "<path class='wd-c" + (st ? " on" : "") + (code === selCode ? " sel" : "") + "'" + (interactive ? " data-wd='zsel'" : "") + " data-c='" + code + "' d='" + p[code] + "' fill='" + (st ? meta.c : (meta.cl || "#CBD8EE")) + "'></path>";
      } else {
        out += "<path class='wd-c off' d='" + p[code] + "'></path>";
      }
    }
    return out;
  }

  function medalHTML() {
    var n = stampCount();
    return "<div class='wd-medals'>" + MEDALS.map(function (m) {
      var got = n >= m.need, pct = Math.min(100, Math.round(n / m.need * 100));
      return "<div class='wd-medal " + m.id + (got ? " on" : "") + "'>" +
        "<span class='wd-medal-ic'>" + m.ic + "</span>" +
        "<span class='wd-medal-t'><b>" + m.n + "</b><small>" + m.need + "개국" + (got ? " · 획득!" : " · " + n + "/" + m.need) + "</small></span>" +
        "<span class='wd-medal-bar'><i style='width:" + pct + "%'></i></span></div>";
    }).join("") + "</div>";
  }

  function countryPanelHTML(code) {
    var cs = C(), meta = cs[code] || { n: code, ic: "🌍", c: "#888" };
    var st = countryStats()[code] || { total: 0, read: 0, passed: 0 };
    var list = allBooks().filter(function (b) { return b.code === code; });
    var readList = list.filter(function (b) { return isRead(b.qid); }).sort(function (a, b) { return (S.passed[b.qid] ? 1 : 0) - (S.passed[a.qid] ? 1 : 0); });
    var unread = list.filter(function (b) { return !isRead(b.qid); });
    var stamp = S.stamps[code];
    function rowHTML(b) {
      var p = S.passed[b.qid];
      return "<div class='wd-brow" + (p ? " is-pass" : "") + "'>" +
        "<a class='wd-bin' href='" + b.href + "'>" +
          "<span class='wd-bkind " + b.kind + "'>" + (b.kind === "kr" ? "📚 도서관" : "📗 영어도서관") + "</span>" +
          "<b class='wd-btitle'>" + esc(b.title) + "</b>" +
          "<small class='wd-bsub'>" + esc(b.kind === "en" ? (b.ko + " · " + b.author) : b.author) + "</small>" +
          "<span class='wd-bst'>" + (p ? "✓ 통과 " + p.s + "/" + p.n : "완독 퀴즈 도전") + "</span>" +
        "</a>" +
        (p ? "" : "<div class='wd-bact'><a href='" + b.readHref + "'>📖 읽으러 가기</a><a href='#/v/world/quiz/" + b.kind + "/" + b.id + "'>🎯 완독 퀴즈</a></div>") +
        "</div>";
    }
    return "<div class='wd-country' id='wdCountry'>" +
      "<div class='wd-chead'><span class='wd-cflag'>" + meta.ic + "</span>" +
      "<div><b>" + esc(meta.n) + "</b><small>" + (stamp ? "도장 ✓ " + dayStr(stamp.at) : "아직 도장 전") + " · 이 나라 책 " + list.length + "권 · 읽은 책 " + st.read + "권</small></div></div>" +
      (readList.length
        ? "<div class='wd-csec'><div class='wd-csh'>읽은 책 <b>" + readList.length + "</b>권</div>" + readList.map(rowHTML).join("") + "</div>"
        : "<div class='wd-empty'>아직 이 나라에서 읽은 책이 없어요. 아래 책을 펼쳐 보세요!</div>") +
      (unread.length
        ? "<div class='wd-csec'><div class='wd-csh'>아직 안 읽은 책 <b>" + unread.length + "</b>권 <small>→ 누르면 읽으러 가요</small></div>" + unread.map(rowHTML).join("") + "</div>"
        : "<div class='wd-alldone'>🎉 이 나라 책을 모두 읽었어요!</div>") +
      "</div>";
  }

  function dayStr(t) {
    try { var d = new Date(t); return d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0"); }
    catch (e) { return ""; }
  }

  /* ---------------- 2026-12-24 #88847 — 채우기 진행 통계 · 지도 크게 보기 · 자랑 공유 ---------------- */
  function pctOf(a, b) { return b > 0 ? Math.round(a / b * 100) : 0; }
  function nextMedalText(n) {
    if (n < MEDALS[0].need) return { left: MEDALS[0].need - n, txt: "🥉 동메달까지 <b>" + (MEDALS[0].need - n) + "개국</b> 남았어요" };
    if (n < MEDALS[1].need) return { left: MEDALS[1].need - n, txt: "🥈 은메달까지 <b>" + (MEDALS[1].need - n) + "개국</b> 남았어요" };
    if (n < MEDALS[2].need) return { left: MEDALS[2].need - n, txt: "🥇 금메달까지 <b>" + (MEDALS[2].need - n) + "개국</b> 남았어요" };
    return { left: 0, txt: "🏆 <b>전 세계 완주!</b> 도장을 모두 모았어요" };
  }
  function progressHTML(n, totalCountries) {
    var totalBooks = allBooks().length || 1, read = readCount();
    var ps = pctOf(n, totalCountries), pr = pctOf(read, totalBooks);
    var nm = nextMedalText(n);
    return "<div class='wd-prog' aria-label='세계 독서 지도 진행 통계'>" +
      "<div class='wd-prog-row'><span>도장 진행률</span><b>" + n + " / " + totalCountries + "개국 · " + ps + "%</b></div>" +
      "<div class='wd-prog-bar'><i style='width:" + Math.max(ps > 0 ? 3 : 0, ps) + "%'></i></div>" +
      "<div class='wd-prog-row'><span>전체 완독률</span><b>" + read + " / " + totalBooks + "권 · " + pr + "%</b></div>" +
      "<div class='wd-prog-bar'><i style='width:" + Math.max(pr > 0 ? 3 : 0, pr) + "%'></i></div>" +
      "<div class='wd-prog-next'>" + nm.txt + "</div>" +
    "</div>";
  }
  function shareText() {
    var cs = C(), codes = Object.keys(cs);
    var n = stampCount(), totalBooks = allBooks().length || 1, read = readCount();
    var medal = medalOf(n), nm = nextMedalText(n);
    var line2 = medal ? (medal.ic + " " + medal.n + " 획득!") : (nm.txt.replace(/<[^>]+>/g, ""));
    return "🌍 세계 독서 지도 · " + myNick() + "\n" +
      "도장 " + n + "/" + codes.length + "개국 (" + pctOf(n, codes.length) + "%) · 완독 " + read + "/" + totalBooks + "권 (" + pctOf(read, totalBooks) + "%)\n" +
      line2 + "\n" + location.origin + location.pathname + "#/v/world";
  }
  /* 자랑 카드 그림(1:1 PNG) — 지금 도장·완독·메달을 그대로 그립니다 */
  function shareCanvasBlob() {
    return new Promise(function (resolve, reject) {
      try {
        var cs = C(), codes = Object.keys(cs);
        var n = stampCount(), totalBooks = allBooks().length || 1, read = readCount();
        var medal = medalOf(n), nm = nextMedalText(n);
        var cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1080;
        var x = cv.getContext("2d");
        var g = x.createLinearGradient(0, 0, 1080, 1080);
        g.addColorStop(0, "#14304A"); g.addColorStop(0.55, "#1B4B7A"); g.addColorStop(1, "#0B8A76");
        x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
        x.fillStyle = "rgba(255,255,255,.08)"; x.beginPath(); x.arc(980, 90, 260, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#9FE3D2"; x.font = "800 34px 'Pretendard','Noto Sans KR',sans-serif"; x.fillText("책을 읽고 도장을 모아요", 76, 122);
        x.fillStyle = "#FFFFFF"; x.font = "900 88px 'Pretendard','Noto Sans KR',sans-serif"; x.fillText("🌍 세계 독서 지도", 72, 232);
        x.fillStyle = "#CDEBF5"; x.font = "700 42px 'Pretendard','Noto Sans KR',sans-serif"; x.fillText(myNick(), 76, 310);
        x.fillStyle = "rgba(255,255,255,.14)"; x.beginPath(); x.roundRect(72, 366, 936, 470, 34); x.fill();
        x.fillStyle = "#BFE6DA"; x.font = "800 34px 'Pretendard','Noto Sans KR',sans-serif"; x.fillText("도장 진행률", 112, 440);
        x.fillStyle = "#FFFFFF"; x.font = "900 54px 'Pretendard','Noto Sans KR',sans-serif"; x.fillText(n + " / " + codes.length + "개국 · " + pctOf(n, codes.length) + "%", 112, 506);
        x.fillStyle = "rgba(255,255,255,.22)"; x.beginPath(); x.roundRect(112, 528, 856, 26, 13); x.fill();
        x.fillStyle = "#F5D17F"; x.beginPath(); x.roundRect(112, 528, Math.max(12, 856 * n / codes.length), 26, 13); x.fill();
        x.fillStyle = "#BFE6DA"; x.font = "800 34px 'Pretendard','Noto Sans KR',sans-serif"; x.fillText("전체 완독률", 112, 632);
        x.fillStyle = "#FFFFFF"; x.font = "900 54px 'Pretendard','Noto Sans KR',sans-serif"; x.fillText(read + " / " + totalBooks + "권 · " + pctOf(read, totalBooks) + "%", 112, 698);
        x.fillStyle = "rgba(255,255,255,.22)"; x.beginPath(); x.roundRect(112, 720, 856, 26, 13); x.fill();
        x.fillStyle = "#9FE3D2"; x.beginPath(); x.roundRect(112, 720, Math.max(12, 856 * read / totalBooks), 26, 13); x.fill();
        x.fillStyle = "#FFFFFF"; x.font = "800 38px 'Pretendard','Noto Sans KR',sans-serif";
        x.fillText(medal ? (medal.ic + " " + medal.n + " 획득!") : nm.txt.replace(/<[^>]+>/g, ""), 112, 800);
        x.font = "900 46px 'Noto Color Emoji','Apple Color Emoji',sans-serif";
        x.fillText(codes.map(function (c) { return S.stamps[c] ? cs[c].ic : "▫️"; }).join(" "), 76, 930);
        x.fillStyle = "#9FE3D2"; x.font = "800 30px 'Pretendard','Noto Sans KR',sans-serif";
        x.fillText("삼둥올백 도서관 · 영어도서관 147권 · 세계 독서 지도", 76, 1012);
        if (cv.toBlob) cv.toBlob(function (b) { if (b) resolve(b); else reject(new Error("canvas")); }, "image/png");
        else reject(new Error("canvas"));
      } catch (e) { reject(e); }
    });
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; });
    try {
      var ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.left = "-9999px";
      document.body.appendChild(ta); ta.select(); var ok = document.execCommand("copy"); ta.remove(); return Promise.resolve(ok);
    } catch (e) { return Promise.resolve(false); }
  }
  function doShare() {
    var text = shareText();
    var link = location.origin + location.pathname + "#/v/world";
    var cs = C(), codes = Object.keys(cs);
    var n = stampCount(), totalBooks = allBooks().length || 1, read = readCount();
    var ogUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "assets/og-share.png?v=5";
    if (window.BDShare) {
      var fileP = null;
      var getFile = function () {
        if (!fileP) fileP = shareCanvasBlob().then(function (b) { return new File([b], "세계독서지도.png", { type: "image/png" }); });
        return fileP;
      };
      window.BDShare.open({
        title: "공유하기",
        sub: "🌍 세계 독서 지도 · 도장 " + n + "/" + codes.length + "개국 · 완독 " + read + "/" + totalBooks + "권",
        accent: "#1B44B8",
        link: link,
        card: {
          title: "🌍 세계 독서 지도 · " + myNick(),
          description: "도장 " + n + "/" + codes.length + "개국 · 완독 " + read + "/" + totalBooks + "권 · 버튼을 누르면 세계 독서 지도가 앱으로 열려요",
          link: link, buttonTitle: "독서 지도 보기", imageUrl: ogUrl
        },
        getFile: getFile,
        saveLabel: "이미지 저장",
        saveSub: "자랑 카드 PNG로 저장해요",
        photoLabel: "이미지로 보내기",
        photoSub: "휴대폰 공유창(카톡·문자·인스타)에 자랑 카드로 보내요",
        photoTitle: "세계 독서 지도 · 삼둥올백",
        photoText: text,
        toast: toast
      });
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "세계 독서 지도 · 삼둥올백", text: text, url: link }).catch(function () { });
      return;
    }
    copyText(text).then(function (ok) { toast(ok ? "공유할 내용을 복사했어요" : "공유를 지원하지 않는 기기예요"); });
  }

  function paintMap(q) {
    var cs = C();
    var codes = Object.keys(cs);
    if (q && q.get && q.get("c") && cs[q.get("c")]) sel = q.get("c");
    if (!sel || !cs[sel]) {
      var stCodes = Object.keys(S.stamps || {});
      sel = stCodes.length ? stCodes[0] : "KR";
    }
    var stats = countryStats();
    var n = stampCount();
    var medal = medalOf(n);
    var body = "<div class='wd-mapview'>" +
      "<div class='wd-hero'>" +
        "<div class='wd-hero-k'>책을 읽고 도장을 모아요</div>" +
        "<h1>🌍 세계 독서 지도</h1>" +
        "<p>도서관 · 영어도서관 147권이 13개 나라에 이어져 있어요. 책을 다 읽고 <b>완독 퀴즈</b>를 통과하면 그 나라에 도장이 찍혀요.</p>" +
        "<div class='wd-sum'><span>도장 <b>" + n + "</b> / " + codes.length + "개국</span><span>읽은 책 <b>" + readCount() + "</b>권</span><span>통과 <b>" + passedCount() + "</b>권</span>" +
        (medal ? "<em class='wd-curmedal'>" + medal.ic + " " + medal.n + "</em>" : "") + "</div>" +
        progressHTML(n, codes.length) +
        "<button type='button' class='wd-share' data-wd='share' aria-label='세계 독서 지도 공유하기'>" + (window.BDShare ? window.BDShare.iconShare : "") + "공유하기</button>" +
      "</div>" +
      medalHTML() +
      "<div class='wd-mapwrap' data-wd='zoom' role='button' tabindex='0' aria-label='세계 지도 크게 확대해서 보기'>" +
        "<svg class='wd-map' viewBox='" + ((window.OLWORLD_MAP || {}).vb || "0 0 2000 1001") + "' role='img' aria-label='세계 지도 — 도장 찍은 나라를 색으로 표시'>" +
        pathHTML(sel, stats) + "</svg>" +
        "<span class='wd-zoomhint'>🔍 터치하면 크게 확대</span>" +
        "<div class='wd-legend'><span class='k'></span> 도장 찍은 나라 <span class='k selk'></span> 고른 나라 — 크게 연 지도에서 나라를 눌러 보세요</div>" +
      "</div>" +
      "<div class='wd-chips' role='group' aria-label='나라 고르기'>" +
        codes.map(function (code) {
          var m = cs[code], s = stats[code] || { total: 0, read: 0 };
          var st = !!S.stamps[code];
          return "<button type='button' class='wd-chip" + (code === sel ? " on" : "") + (st ? " st" : "") + "' data-wd='sel' data-c='" + code + "'" +
            (st ? " style='--cc:" + m.c + "'" : "") + ">" +
            "<i>" + m.ic + "</i><b>" + esc(m.n) + "</b><small>" + s.read + " / " + s.total + "권</small>" + (st ? "<span class='wd-chip-st'>✓</span>" : "") + "</button>";
        }).join("") +
      "</div>" +
      countryPanelHTML(sel) +
      "<div class='wd-nick'>" +
        "<label for='wdNick'>🏆 홈 화면 순위에 보일 별명</label>" +
        "<div><input id='wdNick' type='text' maxlength='12' value='" + esc(S.nick || "") + "' placeholder='삼둥이' autocomplete='off'><button type='button' data-wd='nick-save'>저장</button></div>" +
        "<small>지금은 이 기기의 기록만 순위에 보여요. 온라인 순위(서버 표)를 만들면 친구들과 함께 보여요.</small>" +
      "</div>" +
      "<p class='wd-src'>세계 지도: sirlisko/world-map-country-shapes (MIT) · Simplemaps(MIT) 파생 · 국가 코드 ISO 3166-1 alpha-2<br>책 → 나라: 삼둥올백 도서관 147권을 책의 시대·배경·작가 기준으로 연결 (국내 창작·일반 과학은 대한민국)</p>" +
      "</div>";
    var sy = window.pageYOffset || 0;
    shell(body, { tab: "library", back: true, title: "세계 독서 지도" });
    if (sy > 0) { window.scrollTo(0, sy); setTimeout(function () { window.scrollTo(0, sy); }, 0); setTimeout(function () { window.scrollTo(0, sy); }, 40); }
    return true;
  }

  /* ---------------- 2. 완독 퀴즈 ---------------- */
  function startQuiz(qid) {
    var list = quizOf(qid);
    Q = { qid: qid, list: list, i: 0, picks: [], done: false, right: 0, res: null };
    scrollTo0();
    return paintQuiz(qid);
  }

  function paintQuiz(kind, id) {
    var qid = quizKey(kind, id);
    var b = byQid(qid);
    if (!b) return paintMap();
    if (!Q || Q.qid !== qid) {
      var list = quizOf(qid);
      Q = { qid: qid, list: list, i: 0, picks: [], done: false, right: 0, res: null };
    }
    var cs = C(), meta = cs[b.code] || { n: "", ic: "🌍", c: "#888" };
    var list = Q.list, n = list.length, need = passNeed(n);
    var backHref = b.href;
    var body;

    if (!n) {
      body = "<div class='wd-result no'><div class='wd-stamp muted'>" + meta.ic + "</div><h2>퀴즈 준비 중</h2><p>이 책의 완독 퀴즈가 아직 없어요.</p><a class='wd-btn' href='" + backHref + "'>책으로 돌아가기</a></div>";
    } else if (!Q.done) {
      var qi = Q.i, qq = list[qi], pick = Q.picks[qi];
      var pct = Math.round((qi) / n * 100);
      var opts = qq.ch.map(function (c, j) {
        var cls = "";
        if (pick != null) { if (j === qq.a) cls = " right"; else if (j === pick) cls = " wrong"; }
        return "<button type='button' class='wd-qopt" + cls + "' data-wd='qpick' data-j='" + j + "'" + (pick != null ? " disabled" : "") + ">" + ["①", "②", "③", "④"][j] + " " + esc(c) + "</button>";
      }).join("");
      body = "<div class='wd-quiz'>" +
        "<div class='wd-qhead'><span class='wd-qflag' style='background:" + meta.c + "'>" + meta.ic + "</span>" +
          "<div><b>" + esc(b.title) + "</b><small>" + esc(meta.n) + " · 완독 퀴즈 " + n + "문항 · " + need + "개 이상 맞히면 도장!</small></div></div>" +
        "<div class='wd-qbar'><i style='width:" + pct + "%'></i><span>문제 <b>" + (qi + 1) + "</b> / " + n + "</span></div>" +
        "<div class='wd-qcard'>" +
          "<p class='wd-qq'><i>" + (qi + 1) + "</i>" + esc(qq.q) + "</p>" +
          "<div class='wd-qopts'>" + opts + "</div>" +
          (pick != null
            ? "<p class='wd-qex " + (pick === qq.a ? "ok" : "no") + "'>" + (pick === qq.a ? "⭕ 맞았어요! " : "❌ 정답은 " + (qq.a + 1) + "번. ") + esc(qq.e) + "</p>" +
              "<button type='button' class='wd-btn primary wide' data-wd='qnext'>" + (qi < n - 1 ? "다음 문제 ›" : "결과 보기 ›") + "</button>"
            : "") +
        "</div>" +
        "<a class='wd-backlink' href='" + backHref + "'>‹ 책으로 돌아가기</a>" +
        "</div>";
    } else {
      var r = Q.res || { pass: false, right: Q.right, wasNew: false, code: b.code, medal: null };
      if (r.pass) {
        body = "<div class='wd-result ok'>" +
          "<div class='wd-stamp got' style='--sc:" + meta.c + "'>" + meta.ic + "<span>도장</span></div>" +
          "<h2>" + esc(meta.n) + " 도장을 받았어요!</h2>" +
          "<p class='wd-rscore'>" + n + "문항 중 <b>" + r.right + "</b>개 맞혔어요.</p>" +
          (r.wasNew ? "<p class='wd-rnote'>🎉 처음 받는 나라 도장이에요 — 세계 지도에 <b>" + esc(meta.n) + "</b> 도장이 반짝여요.</p>"
            : "<p class='wd-rnote'>이미 도장이 있는 나라예요. 이 책도 통과로 기록했어요.</p>") +
          (r.medal ? "<p class='wd-rmedal'>" + r.medal.ic + " <b>" + r.medal.n + "</b> 획득! (" + r.medal.need + "개국)</p>" : "") +
          "<div class='wd-rbtns'><a class='wd-btn primary' href='#/v/world'>🌍 세계 지도 보기</a><a class='wd-btn' href='" + backHref + "'>책으로</a></div>" +
          "</div>";
      } else {
        body = "<div class='wd-result no'>" +
          "<div class='wd-stamp muted'>" + meta.ic + "</div>" +
          "<h2>조금 아쉬워요!</h2>" +
          "<p class='wd-rscore'>" + n + "문항 중 <b>" + r.right + "</b>개 맞혔어요. <b>" + need + "</b>개 이상 맞히면 도장을 받아요.</p>" +
          "<p class='wd-rnote'>책을 다시 한 번 펼쳐 보고 도전해 보세요.</p>" +
          "<div class='wd-rbtns'><button type='button' class='wd-btn primary' data-wd='qretry'>다시 풀기</button><a class='wd-btn' href='" + backHref + "'>책으로</a></div>" +
          "</div>";
      }
    }
    shell("<div class='wd-quizview'>" + body + "</div>", { tab: "library", back: true, title: "완독 퀴즈" });
    return true;
  }

  function finishQuiz() {
    if (!Q) return;
    var n = Q.list.length, right = 0;
    for (var i = 0; i < n; i++) if (Q.picks[i] === Q.list[i].a) right++;
    Q.right = right;
    var need = passNeed(n);
    var pass = right >= need;
    Q.done = true;
    if (pass) {
      var before = stampCount();
      var res = recordPass(Q.qid, right, n);
      var after = stampCount();
      var medal = null;
      MEDALS.forEach(function (m) { if (before < m.need && after >= m.need) medal = m; });
      Q.res = { pass: true, right: right, wasNew: res.isNew, code: res.code, medal: medal };
    } else {
      Q.res = { pass: false, right: right };
    }
    paintQuizFromQ();
  }

  function paintQuizFromQ() {
    if (!Q) return paintMap();
    var parts = Q.qid.split(":");
    return paintQuiz(parts[0], parts.slice(1).join(":"));
  }

  /* ---------------- 3. 홈 화면 순위 막대 (빛든말씀 hx-rank 참고) ---------------- */
  var SEAL_STAR = "M16.00 2.00 L17.61 3.82 L19.66 2.53 L20.69 4.72 L23.03 4.06 L23.40 6.46 L25.82 6.49 L25.51 8.89 L27.83 9.60 L26.84 11.82 L28.87 13.15 L27.30 15.00 L28.87 16.85 L26.84 18.18 L27.83 20.40 L25.51 21.11 L25.82 23.51 L23.40 23.54 L23.03 25.94 L20.69 25.28 L19.66 27.47 L17.61 26.18 L16.00 28.00 L14.39 26.18 L12.34 27.47 L11.31 25.28 L8.97 25.94 L8.60 23.54 L6.18 23.51 L6.49 21.11 L4.17 20.40 L5.16 18.18 L3.13 16.85 L4.70 15.00 L3.13 13.15 L5.16 11.82 L4.17 9.60 L6.49 8.89 L6.18 6.49 L8.60 6.46 L8.97 4.06 L11.31 4.72 L12.34 2.53 L14.39 3.82Z";
  function sealSvg(n, sfx) {
    var k = n === 1 ? "g" : (n === 2 ? "s" : "b");
    var id = "wds" + k + n + (sfx || "");
    var foil = {
      g: ["0|#FAF0C4", "0.28|#EBCB66", "0.55|#C6952F", "0.78|#F4DF9A", "1|#A97B22"],
      s: ["0|#FBFDFF", "0.28|#DCE2EB", "0.55|#A6B0BE", "0.78|#EDF1F6", "1|#8F99A8"],
      b: ["0|#FCEDDD", "0.28|#E0AE86", "0.55|#B2764A", "0.78|#EDC9A9", "1|#9C6238"]
    }[k].map(function (s) { var p = s.split("|"); return "<stop offset='" + p[0] + "' stop-color='" + p[1] + "'/>"; }).join("");
    return "<svg viewBox='0 0 32 34' aria-hidden='true' focusable='false'><defs>" +
      "<linearGradient id='" + id + "' x1='0' y1='0' x2='1' y2='1'>" + foil + "</linearGradient>" +
      "<linearGradient id='" + id + "r' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#B3312F'/><stop offset='1' stop-color='#7A1A1D'/></linearGradient>" +
      "<radialGradient id='" + id + "c' cx='.38' cy='.32' r='.78'><stop offset='0' stop-color='#fff' stop-opacity='.32'/><stop offset='.62' stop-color='#fff' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.18'/></radialGradient></defs>" +
      "<path d='M13.6 21 7.2 32.6l3.4-1.4 1.8 2.2 2.6-10Z' fill='url(#" + id + "r)'/>" +
      "<path d='M18.4 21l6.4 11.6-3.4-1.4-1.8 2.2-2.6-10Z' fill='url(#" + id + "r)'/>" +
      "<path d='" + SEAL_STAR + "' fill='url(#" + id + ")' stroke='#000' stroke-opacity='.12' stroke-width='.4'/>" +
      "<circle cx='16' cy='15' r='10.4' fill='url(#" + id + ")'/>" +
      "<circle cx='16' cy='15' r='10.4' fill='url(#" + id + "c)'/>" +
      "<circle cx='16' cy='15' r='9.6' fill='none' stroke='#fff' stroke-opacity='.85' stroke-width='1.35' stroke-dasharray='1.05 .82'/>" +
      "<circle cx='16' cy='15' r='8' fill='none' stroke='#000' stroke-opacity='.16' stroke-width='.45'/>" +
      "<text x='16' y='18.05' text-anchor='middle' font-size='8' font-weight='900' font-family=\"'Pretendard','Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif\" fill='#fff' style='letter-spacing:-.03em'>" + n + "등</text></svg>";
  }

  /* ---------------- 지도 크게 보기 — 핀치 줌·버튼 확대/축소·끌어 옮기기 (2026-12-24 #88847) ---------------- */
  var Z = { s: 1, tx: 0, ty: 0, el: null, stage: null, pan: null, justDragged: 0 };
  var Z_MIN = 1, Z_MAX = 8;
  var zDrag = null;
  function zoomClamp() {
    if (!Z.pan) return;
    var w = Z.pan.offsetWidth, h = Z.pan.offsetHeight;
    var minTx = w - Z.s * w, minTy = h - Z.s * h;
    if (Z.tx > 0) Z.tx = 0;
    if (Z.tx < minTx) Z.tx = minTx;
    if (Z.ty > 0) Z.ty = 0;
    if (Z.ty < minTy) Z.ty = minTy;
  }
  function zoomApply() {
    if (!Z.pan) return;
    zoomClamp();
    Z.pan.style.transform = "translate(" + Z.tx + "px," + Z.ty + "px) scale(" + Z.s + ")";
  }
  function zoomAround(cx, cy, ns) {
    if (!Z.pan) return;
    ns = Math.max(Z_MIN, Math.min(Z_MAX, ns));
    var px = (cx - Z.tx) / Z.s, py = (cy - Z.ty) / Z.s;
    Z.s = ns; Z.tx = cx - Z.s * px; Z.ty = cy - Z.s * py;
    zoomApply();
  }
  function zoomReset() { Z.s = 1; Z.tx = 0; Z.ty = 0; zoomApply(); }
  function closeZoom() {
    if (Z.el && Z.el.parentNode) Z.el.parentNode.removeChild(Z.el);
    Z.el = null; Z.stage = null; Z.pan = null;
    try { document.body.style.overflow = ""; } catch (e) { }
  }
  function openZoom() {
    closeZoom();
    var vbStr = (window.OLWORLD_MAP || {}).vb || "0 0 2000 1001";
    var el = document.createElement("div");
    el.className = "wdz"; el.id = "wdZoom";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "세계 지도 크게 보기");
    el.innerHTML =
      "<div class='wdz-top'><b>🌍 세계 지도 크게 보기</b><button type='button' class='wdz-x' data-wd='zclose' aria-label='닫기'>✕</button></div>" +
      "<div class='wdz-stage' id='wdzStage'>" +
        "<div class='wdz-pan' id='wdzPan'>" +
          "<svg class='wd-map wd-mapz' viewBox='" + vbStr + "' role='img' aria-label='세계 지도 크게 보기 — 나라를 누르면 그 나라 책을 보여 줘요'>" +
            pathHTML(sel, countryStats(), true) + "</svg>" +
        "</div>" +
      "</div>" +
      "<div class='wdz-ctrl'><button type='button' data-wd='zout' aria-label='축소'>−</button><button type='button' data-wd='zall'>전체</button><button type='button' data-wd='zin' aria-label='확대'>＋</button></div>" +
      "<p class='wdz-tip'>두 손가락으로 벌리거나 ＋ − 로 확대·축소 · 끌어서 옮겨요 · 나라를 누르면 그 나라 책을 보여 줘요</p>";
    document.body.appendChild(el);
    Z.el = el; Z.stage = el.querySelector("#wdzStage"); Z.pan = el.querySelector("#wdzPan");
    try { document.body.style.overflow = "hidden"; } catch (e) { }
    bindZoomGestures(Z.stage);
    /* 처음에는 유럽(작은 나라들이 모인 곳)이 크게 보이도록 그쪽을 중심으로 확대해 열어 둡니다 */
    var W = Z.stage.clientWidth || 390, H = Z.stage.clientHeight || 600;
    var panH = Z.pan.offsetHeight || (W * 1001 / 2000);
    Z.s = 2.6;
    var ex = 0.555 * W, ey = 0.275 * panH;
    Z.tx = W / 2 - Z.s * ex; Z.ty = H / 2 - Z.s * ey;
    zoomApply();
  }
  function bindZoomGestures(stage) {
    if (!stage) return;
    var pts = null, drag = null;
    function dist(t) { var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY; return Math.sqrt(dx * dx + dy * dy) || 1; }
    function mid(t) { var r = stage.getBoundingClientRect(); return { x: (t[0].clientX + t[1].clientX) / 2 - r.left, y: (t[0].clientY + t[1].clientY) / 2 - r.top }; }
    stage.addEventListener("touchstart", function (e) {
      if (e.touches.length === 2) {
        var m = mid(e.touches);
        pts = { d: dist(e.touches), s: Z.s, tx: Z.tx, ty: Z.ty, mx: m.x, my: m.y };
        drag = null;
      } else if (e.touches.length === 1) {
        drag = { x: e.touches[0].clientX, y: e.touches[0].clientY, tx: Z.tx, ty: Z.ty, moved: false };
      }
    }, { passive: true });
    stage.addEventListener("touchmove", function (e) {
      if (e.touches.length === 2 && pts) {
        e.preventDefault();
        var m = mid(e.touches);
        var ns = Math.max(Z_MIN, Math.min(Z_MAX, pts.s * (dist(e.touches) / pts.d)));
        var px = (pts.mx - pts.tx) / pts.s, py = (pts.my - pts.ty) / pts.s;
        Z.s = ns; Z.tx = m.x - Z.s * px; Z.ty = m.y - Z.s * py;
        zoomApply();
      } else if (e.touches.length === 1 && drag) {
        var dx = e.touches[0].clientX - drag.x, dy = e.touches[0].clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 6) { drag.moved = true; }
        if (drag.moved) { if (e.cancelable) e.preventDefault(); Z.tx = drag.tx + dx; Z.ty = drag.ty + dy; zoomApply(); }
      }
    }, { passive: false });
    stage.addEventListener("touchend", function (e) {
      if (e.touches.length < 2) pts = null;
      if (e.touches.length === 0) { if (drag && drag.moved) Z.justDragged = Date.now(); drag = null; }
    });
    stage.addEventListener("mousedown", function (e) {
      drag = { x: e.clientX, y: e.clientY, tx: Z.tx, ty: Z.ty, moved: false };
    });
    stage.addEventListener("mousemove", function (e) {
      if (!drag || !Z.pan) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if (drag.moved) { Z.tx = drag.tx + dx; Z.ty = drag.ty + dy; zoomApply(); }
    });
    stage.addEventListener("mouseup", function () { if (drag && drag.moved) Z.justDragged = Date.now(); drag = null; });
    stage.addEventListener("mouseleave", function () { drag = null; });
  }
  window.addEventListener("hashchange", function () { closeZoom(); });

  window.OLWORLD = {
    render: function (parts, q) {
      var a = parts[2] || "";
      if (a === "quiz" && parts[3] && parts[4]) return paintQuiz(parts[3], parts[4]);
      return paintMap(q);
    },
    markRead: markRead,
    quizInfo: function (kind, id) { var q = quizOf(kind + ":" + id); return { n: q.length, need: needOf(q.length) }; },
    countryOf: function (id) {
      var code = BM()[id] || "";
      var cs = C();
      return code && cs[code] ? { code: code, n: cs[code].n, ic: cs[code].ic, c: cs[code].c } : null;
    },
    stampOf: function (code) { return S.stamps[code] || null; },
    isPassed: function (qid) { return !!S.passed[qid]; },
    stats: function () { return { stamps: stampCount(), passed: passedCount(), read: readCount() }; },
    rankStrip: function () {
      var n = stampCount(), bks = passedCount();
      var nick = esc(myNick());
      var pct = Math.min(100, Math.round(n / GOLD_NEED * 100));
      var medal = medalOf(n);
      return "<section class='wd-rank' aria-label='세계 독서 순위'>" +
        "<a class='wd-rank-cap' href='#/v/world' aria-label='세계 독서 지도·도장 열기'><b>🏆 세계 독서 순위</b><span class='wd-rank-go'>🗺️ 지도·도장 ›</span></a>" +
        "<div class='wd-rank-grid'>" +
          "<a class='wd-rm' href='#/v/world' aria-label='나의 순위 " + n + "개국 " + bks + "권 · 세계 독서 지도 열기'>" +
            "<span class='wd-rm-k'>나의 순위</span>" +
            "<span class='wd-rm-rank'>1위</span>" +
            "<span class='wd-rm-nick'>" + nick + "</span>" +
            "<span class='wd-rm-meter'><span class='wd-rm-track'><i style='width:" + Math.max(4, pct) + "%'></i></span><b class='wd-rm-pct'>" + n + "/" + GOLD_NEED + "</b></span>" +
            "<span class='wd-rm-ch'>" + n + "개국" + (medal ? " " + medal.ic : "") + "</span>" +
          "</a>" +
          "<div class='wd-rt-row'>" +
            "<a class='wd-rt r1' href='#/v/world'><span class='wd-rt-medal'>" + sealSvg(1, "h") + "</span><span class='wd-rt-txt'><span class='wd-rt-nick'>" + nick + "</span><span class='wd-rt-ch'>" + n + "개국</span></span></a>" +
            "<a class='wd-rt r2 empty' href='#/v/world'><span class='wd-rt-medal'>" + sealSvg(2, "h") + "</span><span class='wd-rt-txt'><span class='wd-rt-nick'>빈 자리</span><span class='wd-rt-ch'>도전!</span></span></a>" +
            "<a class='wd-rt r3 empty' href='#/v/world'><span class='wd-rt-medal'>" + sealSvg(3, "h") + "</span><span class='wd-rt-txt'><span class='wd-rt-nick'>빈 자리</span><span class='wd-rt-ch'>도전!</span></span></a>" +
          "</div>" +
        "</div>" +
        "<a class='wd-rank-note' href='#/v/world'>도장을 모아 🥉동(3)·🥈은(7)·🥇금(12) 메달에 도전!</a>" +
      "</section>";
    },
    reset: resetAll
  };
  window.OLWORLD_MARKREAD = markRead;

  /* ---------------- 이벤트 ---------------- */
  document.addEventListener("click", function (e) {
    /* 2026-12-23 v222 — '세계 독서 순위' 카드는 어디를 눌러도 세계 독서 지도·도장으로 이동 */
    var rk = e.target.closest ? e.target.closest(".wd-rank") : null;
    if (rk) {
      var inner = e.target.closest("a[href], button, input");
      if (!inner) { e.preventDefault(); location.hash = "#/v/world"; return; }
    }
    var t = e.target.closest ? e.target.closest("[data-wd]") : null;
    if (!t) return;
    var act = t.getAttribute("data-wd");
    if (act === "sel") {
      e.preventDefault();
      var c = t.getAttribute("data-c");
      if (!C()[c]) return;
      sel = c;
      paintMap();
      return;
    }
    if (act === "zoom") { e.preventDefault(); openZoom(); return; }
    if (act === "zclose") { e.preventDefault(); closeZoom(); return; }
    if (act === "zin" || act === "zout" || act === "zall") {
      e.preventDefault();
      if (!Z.stage) return;
      var zr = Z.stage.getBoundingClientRect();
      if (act === "zall") zoomReset();
      else zoomAround(zr.width / 2, zr.height / 2, act === "zin" ? Z.s * 1.5 : Z.s / 1.5);
      return;
    }
    if (act === "zsel") {
      e.preventDefault();
      if (Z.justDragged && Date.now() - Z.justDragged < 350) return;
      var zc = t.getAttribute("data-c");
      if (!C()[zc]) return;
      sel = zc;
      closeZoom();
      paintMap();
      toast(C()[zc].n + " 선택 — 아래에서 책을 볼 수 있어요");
      return;
    }
    if (act === "share") { e.preventDefault(); doShare(); return; }
    if (act === "nick-save") {
      e.preventDefault();
      var inp = document.getElementById("wdNick");
      S.nick = (inp ? inp.value : "").replace(/</g, "").replace(/\s+/g, " ").trim().slice(0, 12);
      save();
      toast(S.nick ? "별명을 ‘" + S.nick + "’으로 저장했어요" : "기본 별명 ‘삼둥이’로 둘게요");
      paintMap();
      return;
    }
    if (act === "qpick") {
      e.preventDefault();
      if (!Q || Q.done) return;
      if (Q.picks[Q.i] != null) return;
      Q.picks[Q.i] = Number(t.getAttribute("data-j"));
      paintQuizFromQ();
      return;
    }
    if (act === "qnext") {
      e.preventDefault();
      if (!Q) return;
      if (Q.i < Q.list.length - 1) { Q.i++; paintQuizFromQ(); }
      else finishQuiz();
      return;
    }
    if (act === "qretry") {
      e.preventDefault();
      if (!Q) return;
      Q.i = 0; Q.picks = []; Q.done = false; Q.right = 0; Q.res = null;
      paintQuizFromQ();
      return;
    }
  });
})();
