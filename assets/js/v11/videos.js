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

  /* ==========================================================
     2026-12-26 대표님 지시 — 단원 요점정리 바로 아래 '📺 관련 수업 영상'
     · 1순위: window.LEARN_UNIT_VIDEOS[단원 id] (YouTube 검색 + oEmbed 검증된 실제 영상)
     · 2순위: LEARN_VIDEOS(과목·학년별 검증 영상)에서 단원 제목·핵심어 키워드 매칭
     · 영상이 아직 없는 단원도 유튜브 공식 검색 카드로 빈칸 0건 (가짜 URL 없음)
     ========================================================== */
  var UNITV = window.LEARN_UNIT_VIDEOS || {};
  function unitWords(unit) {
    var out = [];
    function push(w) {
      w = String(w == null ? "" : w).trim();
      if (w.length >= 2 && out.indexOf(w) < 0) out.push(w);
    }
    push(unit.t);
    String(unit.t || "").split(/[\s·,]+/).forEach(push);
    (unit.keys || []).forEach(push);
    (unit.facts || []).forEach(function (f) { if (f && f.t) push(f.t); });
    return out;
  }
  function unitVideoList(unit, meta) {
    var out = [], seen = {};
    function add(v) {
      if (!v || !v.id || seen[v.id]) return;
      seen[v.id] = 1;
      out.push({ id: String(v.id), t: v.t || "", ch: v.ch || "" });
    }
    var uv = window.LEARN_UNIT_VIDEOS || UNITV || {};
    /* 초1~4의 새 학년별 단원에서는 상위 학년·다른 단원 영상을 채워 넣지 않는다.
       정확한 단원 id의 검증된 영상만, 없으면 학년·과목·단원명 검색 카드만 유지. */
    if (meta && meta.strictUnit) {
      var normalized = function (v) { return String(v || "").replace(/\s/g, ""); };
      var label = normalized(meta.gName);
      var numericGrade = label.replace("초", "") + "학년";
      (uv[unit.id] || []).forEach(function (v) {
        var t = normalized(v.t);
        if (t.indexOf(normalized(unit.t)) >= 0 && (t.indexOf(label) >= 0 || t.indexOf(numericGrade) >= 0)) add(v);
      });
      return out.slice(0, 2);
    }
    (uv[unit.id] || []).forEach(add);
    if (out.length < 2) {
      var words = unitWords(unit);
      var cand = [];
      Object.keys(DATA).forEach(function (k) {
        (DATA[k].videos || []).forEach(function (v) {
          var blob = String(v.t || "") + " " + String(v.q || "");
          var sc = 0;
          words.forEach(function (w) {
            if (w.length >= 2 && blob.indexOf(w) >= 0) sc += (w === unit.t ? 3 : 1);
          });
          if (sc >= 2) cand.push({ v: v, sc: sc });
        });
      });
      cand.sort(function (a, b) { return b.sc - a.sc; });
      cand.forEach(function (c) { if (out.length < 2) add(c.v); });
    }
    /* 단원에 맞는 영상을 못 찾으면 같은 과목·학년 영상으로 채워 빈칸을 만들지 않습니다 */
    if (out.length < 2 && meta && meta.subName) {
      var g = DATA[groupFor(meta.subName, meta.gid)];
      if (g && g.videos) g.videos.forEach(function (v) { if (out.length < 2) add(v); });
      if (out.length < 2) {
        Object.keys(DATA).forEach(function (k) {
          if (out.length >= 2) return;
          (DATA[k].videos || []).forEach(function (v) { if (out.length < 2) add(v); });
        });
      }
    }
    return out.slice(0, 2);
  }
  function unitHTML(unit, meta) {
    if (!unit || !unit.t) return "";
    meta = meta || {};
    var vids = unitVideoList(unit, meta);
    var q = [meta.gName || "", meta.subName || "", unit.t || ""].join(" ").trim();
    if (!meta.strictUnit && unit.keys && unit.keys.length) q += " " + unit.keys[0];
    var surl = "https://www.youtube.com/results?search_query=" + encodeURIComponent(q + " 수업");
    var cards = vids.map(function (v) {
      var thumb = "https://i.ytimg.com/vi/" + encodeURIComponent(v.id) + "/hqdefault.jpg";
      return '<a class="uv-card" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener">' +
        '<span class="uv-thumb" style="background-image:url(\'' + thumb + '\')"><i class="uv-play" aria-hidden="true">▶</i></span>' +
        '<b>' + esc(v.t) + '</b><em>' + esc(v.ch) + ' · 재생</em></a>';
    }).join("");
    var more = '<a class="uv-card uv-more" href="' + esc(surl) + '" target="_blank" rel="noopener">' +
      '<span class="uv-thumb uv-search"><i class="uv-play" aria-hidden="true">🔎</i></span>' +
      '<b>유튜브에서 ‘' + esc(unit.t) + '’ 수업 영상 ' + (meta.strictUnit && !vids.length ? '찾기' : '더 찾기') + '</b><em>YouTube 검색</em></a>';
    return '<section class="uv-sec" id="v12UnitVideos" aria-label="관련 수업 영상">' +
      '<div class="uv-h"><h2>📺 관련 수업 영상</h2><span>' + esc((meta.gName || "") + " " + (meta.subName || "")) + ' · ' + esc(unit.t) + '</span></div>' +
      '<div class="uv-row">' + cards + more + '</div>' +
      '<p class="uv-note">' + (meta.strictUnit && !vids.length ? '이 학년·단원에 맞는 영상은 검색으로 찾을 수 있어요.' : '영상을 누르면 유튜브에서 열립니다. 수업 영상을 본 뒤 <b>개념 확인 20문제</b>로 넘어가세요.') + '</p>' +
    '</section>';
  }
  window.OLVID = { sectionHTML: sectionHTML, rowHTML: rowHTML, groupFor: groupFor, data: DATA, unitHTML: unitHTML, unitVideoList: unitVideoList };
})();
