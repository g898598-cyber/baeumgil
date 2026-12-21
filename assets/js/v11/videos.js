/* ==========================================================
   삼둥올백 — 학습 화면 하단 '과목·학년별 유튜브 3편'
   데이터: assets/js/v11/learn-videos.js (oEmbed 검증된 영상만)
   ========================================================== */
(function () {
  "use strict";
  var DATA = window.LEARN_VIDEOS || {};

  function stageKey(gid) {
    var g = String(gid || "");
    if (/^k$/.test(g)) return "low";
    if (/^e[1-3]$/.test(g)) return "low";
    if (/^e[4-6]$/.test(g)) return "high";   // 초등 고학년
    if (/^m/.test(g)) return "mid";
    return "hi";                              // 고등
  }
  function subjectKey(sub) {
    var s = String(sub || "");
    if (/수학|수·연산/.test(s)) return "ma";
    if (/영어/.test(s)) return "en";
    if (/과학/.test(s)) return "sc";
    if (/사회|역사|한국사|세계사/.test(s)) return "so";
    if (/국어|동화|독서|한글/.test(s)) return "ko";
    return "in";
  }
  function groupFor(sub, gid) {
    var st = stageKey(gid);
    var key = subjectKey(sub);
    var want = key + "-" + st;
    if (DATA[want]) return want;
    // 같은 과목의 다른 단계 → 같은 단계의 다른 과목 → 기본
    var order = [key + "-mid", key + "-high", key + "-low", key + "-hi", "ko-" + st, "in-" + st, "ma-mid"];
    for (var i = 0; i < order.length; i++) if (DATA[order[i]]) return order[i];
    return Object.keys(DATA)[0];
  }
  function title(sub, gid) {
    var g = String(gid || "");
    var stage = /^k$/.test(g) || /^e[1-3]$/.test(g) ? "초등 저학년"
      : /^e[4-6]$/.test(g) ? "초등 고학년" : /^m/.test(g) ? "중학" : "고등";
    return stage + " " + (sub || "학습") + " · 지금 볼 영상 3편";
  }
  function card(v) {
    var thumb = v.thumb && /^https?:/.test(v.thumb) ? v.thumb : "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg";
    return '<a class="lv-card" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">' +
      '<span class="lv-thumb" style="background-image:url(\'' + thumb.replace(/'/g, "") + '\')"><i class="lv-play" aria-hidden="true">▶</i></span>' +
      "<b>" + esc(v.t) + "</b><em>" + esc(v.ch) + "</em></a>";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rowHTML(sub, gid) {
    var gidKey = groupFor(sub, gid);
    var g = DATA[gidKey];
    if (!g || !g.videos || !g.videos.length) return "";
    return '<div class="lv-row">' + g.videos.slice(0, 3).map(card).join("") + "</div>";
  }
  function sectionHTML(sub, gid) {
    var html = rowHTML(sub, gid);
    if (!html) return "";
    return '<section class="lv-sec"><div class="lv-h"><h2>🎬 ' + esc(title(sub, gid)) + "</h2>" +
      '<span>유튜브에서 바로 재생</span></div>' + html + "</section>";
  }
  window.OLVID = { sectionHTML: sectionHTML, rowHTML: rowHTML, groupFor: groupFor, data: DATA };
})();
