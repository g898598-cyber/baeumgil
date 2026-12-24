/* ==========================================================
   삼둥올백 — 개념장(고밀도 한 장) + 지문·10문항 워크시트
   · 과목 화면의 「개념장 한 장 보기」 → #/concept/{학년}/{과목 이름}
   · 단원 화면의 「지문 + 10문항」        → #/read10/{세트 id}
   · 데이터: assets/js/concept-data.js (work/concept_cards 에서 생성)
   ========================================================== */
(function () {
  "use strict";

  var OL = window.OL;
  if (!OL) return;
  var esc = OL.esc;
  var BUNDLE = window.CONCEPT_CARDS || { cards: [] };
  var BUNCH = window.CONCEPT_BUNDLES || { cards: [] };
  var SETS = window.READING_SETS || [];

  /* ---------------- 찾기 ---------------- */
  function cardOf(gid, sname) {
    var list = BUNDLE.cards || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].grade === gid && list[i].subject === sname) return list[i];
    }
    return null;
  }
  /* 단원 묶음 카드(학기·단원 범위별 여러 장) — 학기 → 순서대로 */
  function bundleCards(gid, sname) {
    var out = [];
    var list = BUNCH.cards || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].grade === gid && list[i].subject === sname) out.push(list[i]);
    }
    out.sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
    return out;
  }
  /* 학년+과목의 개념장 목록. 묶음 카드가 있으면 그것만, 없으면 기존 한 장 카드 */
  function cardsOf(gid, sname) {
    var b = bundleCards(gid, sname);
    if (b.length) return b;
    var c = cardOf(gid, sname);
    return c ? [c] : [];
  }
  function cardById(id) {
    var i;
    for (i = 0; i < (BUNCH.cards || []).length; i++) if (BUNCH.cards[i].id === id) return BUNCH.cards[i];
    for (i = 0; i < (BUNDLE.cards || []).length; i++) if (BUNDLE.cards[i].id === id) return BUNDLE.cards[i];
    return null;
  }
  function cardLabel(c) {
    return c && c.semester ? (c.semester + " " + (c.range || "")) : "개념장 한 장";
  }
  function cardHref(gid, sname, c) {
    return "#/concept/" + gid + "/" + encodeURIComponent(sname) + (c && c.id ? "/" + encodeURIComponent(c.id) : "");
  }
  function setById(id) {
    for (var i = 0; i < SETS.length; i++) if (SETS[i].id === id) return SETS[i];
    return null;
  }
  function setForUnit(gid, sname, uname) {
    for (var i = 0; i < SETS.length; i++) {
      var s = SETS[i];
      if (s.grade === gid && s.subject === sname && s.unit === uname) return s;
    }
    return null;
  }

  /* v11 교육과정의 과목 이름이 개념장 이름과 다를 때
     (역사를 '사회'로 덮던 치환은 2026-12-16 복구 — 역사는 역사 요점정리로 이어집니다) */
  var ALIAS = {
    "수·연산": "수 개념", "영어(파닉스)": "영어", "동화·독서": "놀이·동화",
    "통합과학": "과학",
    "국어(문학)": "국어", "국어(독서)": "국어", "수학II": "수학", "영어II": "영어",
    "과학(물리·화학)": "과학", "과학(생명과학I)": "과학",
    "사회(생활과 윤리·한국지리)": "사회", "사회(한국지리·세계사)": "사회"
  };
  function cardOfAny(gid, sname) {
    return cardOf(gid, sname) || (ALIAS[sname] ? cardOf(gid, ALIAS[sname]) : null);
  }
  function cardsOfAny(gid, sname) {
    var list = cardsOf(gid, sname);
    if (list.length) return list;
    return ALIAS[sname] ? cardsOf(gid, ALIAS[sname]) : [];
  }
  /* 과목 화면에 붙는 개념장 입구 — 요점정리가 있으면 단원별 요점정리로,
     없으면(초1~4) 지금처럼 그림 개념장으로 */
  function rangesHTML(gid, sname, gname) {
    if (window.OLNOTES && OLNOTES.has(gid, sname)) {
      var uc = OLNOTES.unitCount(gid, sname);
      return "<a class='cc-cta' href='#/concept/" + gid + "/" + encodeURIComponent(sname) + "'>" +
        "<span class='cc-cta-ico'>▤</span>" +
        "<span class='cc-cta-b'><b>단원별 요점정리 보기</b><small>" + esc(gname || gid) + " " + esc(sname) + " · " + uc + "단원 · 단원별 핵심 정리(1장, 개념이 많으면 2장)</small></span>" +
        "<span class='cc-cta-go'>›</span></a>";
    }
    var list = cardsOfAny(gid, sname);
    if (!list.length) {
      return "";
    }
    var ico = OL.ICONS && OL.ICONS.doc ? OL.ICONS.doc : "▤";
    var go = OL.ICONS && OL.ICONS.chev ? OL.ICONS.chev : "›";
    var gn = gname || gid;
    if (list.length === 1) {
      var c0 = list[0];
      return "<a class=\"cc-cta\" href=\"" + cardHref(gid, sname, c0) + "\">" +
        "<span class=\"cc-cta-ico\">" + ico + "</span>" +
        "<span class=\"cc-cta-b\"><b>개념장 한 장 보기</b><small>" + esc(gn) + " " + esc(sname) + " · " + esc(cardLabel(c0)) + "</small></span>" +
        "<span class=\"cc-cta-go\">" + go + "</span></a>";
    }
    var chips = list.map(function (c) {
      return "<a class=\"cc-chip\" href=\"" + cardHref(gid, sname, c) + "\">" +
        (c.semester ? "<b>" + esc(c.semester) + "</b>" : "") + esc(c.range || "개념장") + "</a>";
    }).join("");
    return "<div class=\"cc-bundle-box\">" +
      "<div class=\"cc-bundle-t\"><span class=\"cc-cta-ico\">" + ico + "</span>" +
      "<span class=\"cc-cta-b\"><b>개념장 보기</b><small>" + esc(gn) + " " + esc(sname) + " · 단원 묶음 " + list.length + "장</small></span></div>" +
      "<div class=\"cc-bundle-chips\">" + chips + "</div></div>";
  }
  function gradeOf(gid) {
    var C = window.OLC;
    if (C && C.grades) {
      for (var i = 0; i < C.grades.length; i++) if (C.grades[i].id === gid) return C.grades[i];
    }
    return null;
  }
  function decode(v) {
    try { return decodeURIComponent(v || ""); } catch (e) { return String(v || ""); }
  }
  function courseOf(gid) {
    var g = gradeOf(gid);
    if (g && g.c) return g.c;
    if (/^k/.test(gid)) return "kids";
    if (/^e/.test(gid)) return "elem";
    if (/^m/.test(gid)) return "mid";
    return "high";
  }
  /* 과목 화면으로 돌아갈 주소 — v11 학년 화면이 있으면 그쪽으로 */
  function backHref(gid, sname) {
    var g = gradeOf(gid);
    if (g && g.subs) {
      for (var i = 0; i < g.subs.length; i++) {
        if (g.subs[i].n === sname) return "#/v/grade/" + gid + "/" + i + "/1";
      }
      return "#/v/grade/" + gid;
    }
    return "#/course/" + courseOf(gid) + "/" + gid;
  }

  /* 지문·10문항을 붙이는 과목 — 국어·국사(사회)·과학·영어 */
  var SHEET_SUBJECTS = { "국어": 1, "사회": 1, "과학": 1, "영어": 1, "영어(기초)": 1, "한국사": 1, "역사": 1, "역사·도덕": 1 };
  function sheetSubject(sname) { return !!SHEET_SUBJECTS[sname]; }

  /* ---------------- 개념장 그리기 ---------------- */
  function cellList(v) {
    if (Array.isArray(v)) {
      return "<ul>" + v.map(function (x) { return x ? "<li>" + esc(x) + "</li>" : ""; }).join("") + "</ul>";
    }
    return String(v == null ? "" : v).split("\n").map(function (x) {
      return x ? "<p>" + esc(x) + "</p>" : "";
    }).join("");
  }

  function cardHTML(card) {
    var t = card.table || { columns: [], rows: [], widths: [] };
    var cols = t.columns || [];
    var widths = t.widths || [];
    var head = "<tr>" + cols.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr>";
    var body = (t.rows || []).map(function (r, i) {
      return "<tr>" +
        "<td class=\"cc-unit\"><i>" + (i + 1) + "</i><b>" + esc(r[0]) + "</b></td>" +
        r.slice(1).map(function (c) { return "<td>" + cellList(c) + "</td>"; }).join("") +
        "</tr>";
    }).join("");
    var colgroup = widths.length === cols.length
      ? "<colgroup>" + widths.map(function (w) { return "<col style=\"width:" + esc(w) + "\">"; }).join("") + "</colgroup>" : "";

    var side = (card.tables || []).map(function (tb) {
      var keyed = !!tb.keyed;
      return "<table class=\"cc-side\"><tbody>" + (tb.rows || []).map(function (r) {
        if (keyed) {
          return "<tr><th>" + esc(r[0]) + "</th><td>" + cellList(r.slice(1).length === 1 ? r[1] : r.slice(1)) + "</td></tr>";
        }
        return "<tr><td>" + cellList(r[r.length - 1]) + "</td></tr>";
      }).join("") + "</tbody></table>";
    }).join("");

    var box = "";
    if (card.tip || (card.checks && card.checks.length)) {
      box = "<div class=\"cc-pair\">" +
        (card.tip ? "<div class=\"cc-box\"><b>TIP</b><p>" + esc(card.tip) + "</p></div>" : "") +
        (card.checks && card.checks.length ? "<div class=\"cc-box\"><b>체크</b><ul>" + card.checks.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></div>" : "") +
        "</div>";
    }
    var prac = card.practice && card.practice.length
      ? "<div class=\"cc-prac\"><b>연습해 보세요</b><ol>" + card.practice.map(function (q) { return "<li>" + esc(q) + "</li>"; }).join("") + "</ol></div>"
      : "";

    return "<div class=\"cc-card\">" +
      "<h1 class=\"cc-title\">" + esc(card.title_pre || "한 장으로 정리한 ") + "<mark>" + esc(card.title_hl || "") + "</mark></h1>" +
      "<div class=\"cc-sub\">" + esc(card.subtitle || "") + "</div>" +
      "<table class=\"cc-tb\">" + colgroup + "<thead>" + head + "</thead><tbody>" + body + "</tbody></table>" +
      side + box + prac +
      "<div class=\"cc-foot\"><span>삼둥올백 · " + esc(card.grade_label || "") + " " + esc(card.subject || "") + "</span><span>" + (card.unit_count || 0) + "단원 · 고밀도 개념장</span></div>" +
      "</div>";
  }

  function imgHTML(card) {
    var src = card.img;
    var srcset = card.img2x ? " srcset=\"" + esc(card.img) + " 1x, " + esc(card.img2x) + " 2x\"" : "";
    var img = "<img class=\"cc-img\" src=\"" + esc(src) + "\"" + srcset + " alt=\"" + esc((card.grade_label || "") + " " + (card.subject || "") + " " + cardLabel(card) + " 개념장") + "\" decoding=\"async\">";
    return "<a class=\"cc-img-link\" href=\"" + esc(card.img2x || card.img) + "\" target=\"_blank\" rel=\"noopener\" aria-label=\"개념장 크게 보기\">" + img + "</a>";
  }

  /* ---------------- 화면 0: 단원별 요점정리(노란 형광펜 · 단원별 핵심 정리 1장, 개념이 많으면 2장) ---------------- */
  function unitsHTML(gid, sname, active) {
    var units = OLNOTES.unitList(gid, sname);
    if (!units.length) return "";
    var sems = [], bySem = {};
    units.forEach(function (u) {
      var k = (u.sem == null ? "" : u.sem + "학기") || "단원";
      if (!bySem[k]) { bySem[k] = []; sems.push(k); }
      bySem[k].push(u);
    });
    var enc = encodeURIComponent(sname);
    return sems.map(function (sk) {
      var chips = bySem[sk].map(function (u) {
        var on = active && active.id === u.id;
        return "<a class='nt-unit" + (on ? " on" : "") + "' href='#/concept/" + gid + "/" + enc + "/" + encodeURIComponent(u.id) + "'>" +
          "<b>" + (u.no != null ? u.no + "단원" : esc(u.unit)) + "</b>" +
          (u.no != null ? "<span>" + esc(u.unit) + "</span>" : "") + "</a>";
      }).join("");
      return "<div class='nt-ug'><b>" + esc(sk) + "</b><div class='nt-chips'>" + chips + "</div></div>";
    }).join("");
  }
  function notesPage(gid, sname, gname, cardId) {
    var arr = OLNOTES.list(gid, sname);
    if (!arr.length) return null;
    var units = OLNOTES.unitList(gid, sname);
    var cid = decode(cardId || "");
    var sel = {};
    if (cid) {
      if (/^nt\d+$/.test(cid)) {
        var ui = Math.max(0, Math.min(units.length - 1, parseInt(cid.slice(2), 10) - 1));
        if (units[ui]) sel = { id: units[ui].id };
      } else {
        sel = { id: cid };
      }
    }
    var pick = OLNOTES.resolve(gid, sname, sel);
    var cur = pick[0] || arr[0];
    var act = null;
    units.forEach(function (u) { if (!act && u.parts.indexOf(cur) >= 0) act = u; });
    act = act || units[0];
    var pageChips = pick.length > 1 ? OLNOTES.chipsHTML(gid, sname, { id: cur.id }) : "";
    var body = "<div class='cc-wrap'>" +
      "<div class='cc-lead'><div class='cc-lead-t'>" + esc(gname) + " " + esc(sname) + " · 단원별 요점정리 " + units.length + "단원</div>" +
      "<div class='cc-lead-d'>원하는 단원을 누르면 <b>그 단원의 요점정리만</b> 나옵니다. 단원별 핵심 정리(1장, 개념이 많으면 2장)예요.</div></div>" +
      unitsHTML(gid, sname, act) +
      pageChips +
      "<div class='v12-viewer' id='v12Viewer' style='margin-top:10px'>" + OLNOTES.sheetsHTML(gid, sname, { id: cur.id }) + "</div>" +
      "<div class='action-bar' style='margin:14px 0 0'>" +
        "<a class='btn' href='" + backHref(gid, sname) + "'>과목으로</a>" +
      "</div>" +
      "<div class='act3'>" +
        "<button type='button' class='act3-print' data-act='nt-print'>🖨️ 인쇄</button>" +
        "<button type='button' data-act='nt-download' data-name='" + esc(cur.unit || cur.title || "요점정리") + "'>⬇️ 다운로드</button>" +
        "<button type='button' data-act='nt-share' data-name='" + esc(cur.unit || cur.title || "요점정리") + "'>" + (OL.ICONS && OL.ICONS.share ? OL.ICONS.share : "") + "공유하기</button>" +
      "</div></div>";
    setTimeout(function () { if (window.OLV12 && OLV12.postSheets) OLV12.postSheets(); }, 0);
    return { header: OL.headerHTML({ plain: true, title: "요점정리" }), body: body, section: "home", tab: false };
  }

  /* ---------------- 화면 1: 개념장 보기 ---------------- */
  function backPage(title, desc, href, label) {
    return {
      header: OL.headerHTML({ plain: true, title: title }),
      body: "<div class=\"card\"><div class=\"card-title\">" + esc(title) + "</div><div class=\"card-desc\">" + esc(desc) + "</div></div>" +
        "<div class=\"section\"><a class=\"btn primary\" href=\"" + href + "\">" + esc(label || "돌아가기") + "</a></div>",
      section: "home", tab: false
    };
  }

  function viewCard(gid, rawSubject, cardId) {
    var sname = decode(rawSubject);
    var g = gradeOf(gid);
    var gname = g ? g.n : gid;
    if (window.OLNOTES && OLNOTES.has(gid, sname)) return notesPage(gid, sname, gname, cardId ? decode(cardId) : "");
    var list = cardsOfAny(gid, sname);
    var card = null;
    if (cardId) card = cardById(decode(cardId));
    if (!card || list.indexOf(card) < 0) card = list.length ? list[0] : null;
    var back = backHref(gid, sname);
    if (!card) {
      return {
        header: OL.headerHTML({ plain: true, title: "개념장" }),
        body: "<div class=\"card\"><div class=\"card-title\">개념장을 준비하지 못했어요</div><div class=\"card-desc\">" +
          esc(gname + " " + sname) + " 개념장이 아직 없습니다. 단원 목록에서 학습지를 인쇄해 주세요.</div></div>" +
          "<div class=\"section\"><a class=\"btn primary\" href=\"" + back + "\">과목으로 돌아가기</a></div>",
        section: "home", tab: false
      };
    }
    var chips = list.length > 1 ? "<div class=\"cc-bundle-chips cc-bundle-chips--view\">" + list.map(function (c) {
      return "<a class=\"cc-chip" + (c.id === card.id ? " on" : "") + "\" href=\"" + cardHref(gid, sname, c) + "\">" +
        (c.semester ? "<b>" + esc(c.semester) + "</b>" : "") + esc(c.range || "개념장") + "</a>";
    }).join("") + "</div>" : "";
    var body = "<div class=\"cc-wrap\">" +
      "<div class=\"cc-lead\"><div class=\"cc-lead-t\">" + esc(gname) + " " + esc(sname) + " · " + esc(cardLabel(card)) + "</div>" +
      "<div class=\"cc-lead-d\">" + (card.img ? "단원 핵심 개념·자료·개념 체크를 한 장에 담았습니다. 그림을 누르면 크게 볼 수 있어요." : "단원별 핵심 개념·예시·확인 포인트를 한 장에 담았습니다.") + "</div></div>" +
      chips +
      "<div class=\"cc-paper\">" + (card.img ? imgHTML(card) : cardHTML(card)) + "</div>" +
      "<div class='action-bar' style='margin:14px 0 0'>" +
      "<a class=\"btn\" href=\"" + back + "\">과목으로</a>" +
      (card.img ? "<a class=\"btn dark\" href=\"" + esc(card.img2x || card.img) + "\" target=\"_blank\" rel=\"noopener\">크게 보기</a>" : "") +
      "</div>" +
      "<div class='act3'>" +
        "<button type='button' class='act3-print' data-act='cc-print'>🖨️ 인쇄</button>" +
        "<button type='button' data-act='cc-download' data-img='" + esc(card.img2x || card.img || "") + "'>⬇️ 다운로드</button>" +
        "<button type='button' data-act='cc-share' data-img='" + esc(card.img2x || card.img || "") + "' data-name='" + esc(gname + " " + sname + " " + cardLabel(card)) + "'>" + (OL.ICONS && OL.ICONS.share ? OL.ICONS.share : "") + "공유하기</button>" +
      "</div></div>";
    return { header: OL.headerHTML({ plain: true, title: "개념장" }), body: body, section: "home", tab: false };
  }

  /* ---------------- 화면 2: 지문 + 10문항 ---------------- */
  function passagesHTML(set) {
    return (set.passages || []).map(function (ps) {
      return "<div class=\"cc-ps\"><span class=\"cc-ps-lb\">[" + esc(ps.label) + "]</span><p>" + esc(ps.body) + "</p></div>";
    }).join("");
  }
  function vocabHTML(set) {
    return "<div class=\"cc-vocab\"><h2>핵심 어휘</h2><ul>" + (set.vocab || []).map(function (v) {
      return "<li><b>" + esc(v.word) + "</b><span>" + esc(v.meaning) + "</span></li>";
    }).join("") + "</ul></div>";
  }
  var MARKS = ["①", "②", "③", "④", "⑤"];
  function questionHTML(q) {
    var hasCh = !!(q.choices && q.choices.length);
    var prompt = esc(q.prompt) + (hasCh ? "  (    )" : "");
    var inner = "";
    if (hasCh) {
      var two = Math.max.apply(null, q.choices.map(function (c) { return c.length; })) <= 18;
      inner = "<ol class=\"cc-ch" + (two ? " two" : "") + "\">" + q.choices.map(function (c, i) {
        return "<li><i>" + MARKS[i] + "</i>" + esc(c) + "</li>";
      }).join("") + "</ol>";
    } else {
      var n = 1;
      if (q.type === "실생활 적용") n = 3;
      else if (q.type === "비교·대조") n = 2;
      else if (q.type === "설명 대상") n = 1;
      inner = "<div class=\"cc-lines\">" + new Array(n + 1).join("<span></span>") + "</div>";
    }
    return "<div class=\"cc-q\"><div class=\"cc-q-h\"><b>" + (q.no < 10 ? "0" : "") + q.no + "</b><small>" + esc(q.type || "") + "</small></div>" +
      "<p class=\"cc-q-p\">" + prompt + "</p>" + inner + "</div>";
  }
  function pageHTML(set, no, total, right, inner) {
    return "<div class=\"cc-page\">" +
      "<div class=\"cc-ws-head\"><span>" + esc(set.kind || "비문학 독해") + "</span><span>" + esc(right) + "</span></div>" +
      inner +
      "<div class=\"cc-pgnum\">" + no + " / " + total + "</div></div>";
  }
  function sheetPages(set) {
    var qs = set.questions || [];
    var p1 = "<h1 class=\"cc-ws-title\">" + esc(set.title) + "</h1>" + passagesHTML(set) + vocabHTML(set);
    var p2 = "<h2 class=\"cc-ws-h\">내용과 표현을 살펴보아요</h2><p class=\"cc-ws-sub\">지문을 읽고 물음에 답하세요.</p>" +
      qs.slice(0, 5).map(questionHTML).join("");
    var p3 = "<h2 class=\"cc-ws-h\">생각을 넓혀 보아요</h2><p class=\"cc-ws-sub\">지문의 근거를 떠올리며 답하세요.</p>" +
      qs.slice(5).map(questionHTML).join("");
    return [
      pageHTML(set, 1, 3, "읽기 지문", p1),
      pageHTML(set, 2, 3, "문제 1~5", p2),
      pageHTML(set, 3, 3, "문제 6~10", p3)
    ];
  }

  function viewSheet(setId) {
    var set = setById(setId);
    if (!set) return null;
    var pages = sheetPages(set);
    var body = "<div class=\"cc-wrap\">" +
      "<div class=\"cc-lead\"><div class=\"cc-lead-t\">" + esc(set.title) + "</div>" +
      "<div class=\"cc-lead-d\">" + esc(set.grade_label || "") + " " + esc(set.subject || "") + " · " + esc(set.unit || "") +
      " · 지문 + 10문항 · A4 3쪽</div></div>" +
      "<div class=\"doc-wrap\" id=\"ccWrap\">" +
      pages.map(function (p) { return "<div class=\"sheet-scale\"><div class=\"sheet-inner\">" + p + "</div></div>"; }).join("") +
      "</div>" +
      "<div class=\"action-bar\" style=\"margin:0\">" +
      "<button class=\"btn\" data-act=\"ws-print\">" + "PDF · 인쇄</button>" +
      "<a class=\"btn dark\" href=\"" + backHref(set.grade, set.subject) + "\">과목으로</a>" +
      "</div></div>";
    setTimeout(fit, 0);
    return { header: OL.headerHTML({ plain: true, title: "지문 + 10문항" }), body: body, section: "home", tab: false };
  }

  function fit() {
    var wraps = document.querySelectorAll("#ccWrap .sheet-scale");
    for (var i = 0; i < wraps.length; i++) {
      var w = wraps[i];
      var inner = w.querySelector(".sheet-inner");
      if (!inner) continue;
      var s = w.clientWidth / 688;
      inner.style.transform = "scale(" + s + ")";
      w.style.height = Math.round(973 * s) + "px";
    }
  }
  window.addEventListener("resize", function () { if (document.getElementById("ccWrap")) fit(); });

  /* ---------------- 인쇄(개념장 · 워크시트) ---------------- */
  function buildCardSheet(card) {
    if (card.img) {
      return "<section class=\"print-sheet cc-sheet\"><div class=\"cc-page cc-imgpage\">" +
        "<img src=\"" + esc(card.img2x || card.img) + "\" alt=\"개념장\">" +
        "</div></section>";
    }
    return "<section class=\"print-sheet cc-sheet\"><div class=\"cc-page cc-cardpage\">" + cardHTML(card) + "</div></section>";
  }
  function buildSheetSheets(set) {
    return sheetPages(set).map(function (p) {
      return "<section class=\"print-sheet cc-sheet\">" + p + "</section>";
    }).join("");
  }

  function doPrint(html) {
    var root = document.getElementById("printRoot");
    if (!root) return;
    root.innerHTML = html;
    setTimeout(function () { window.print(); }, 150);
  }

  function ccSaveBlob(b, name) {
    var a = document.createElement("a");
    a.download = name;
    a.href = URL.createObjectURL(b);
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    if (OL.toast) OL.toast("이미지를 다운로드했어요");
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!t) return;
    var act = t.getAttribute("data-act");
    if (act === "nt-download") {
      e.preventDefault();
      var nm1 = t.getAttribute("data-name") || "";
      if (window.OLV12 && OLV12.savePng) OLV12.savePng(nm1);
      else if (OL.toast) OL.toast("다운로드를 할 수 없어요");
      return;
    }
    if (act === "nt-share") {
      e.preventDefault();
      var nm2 = t.getAttribute("data-name") || "";
      if (window.OLV12 && OLV12.sharePng) OLV12.sharePng(nm2);
      else if (OL.toast) OL.toast("공유를 할 수 없어요");
      return;
    }
    if (act === "cc-download" || act === "cc-share") {
      e.preventDefault();
      var imgSrc = t.getAttribute("data-img");
      if (!imgSrc) { if (OL.toast) OL.toast("이 개념장은 이미지 파일이 없어 인쇄로 저장해 주세요"); return; }
      var isSh = act === "cc-share";
      var fn = (imgSrc.split("?")[0].split("/").pop() || "삼둥올백_개념장.png");
      if (fn.indexOf(".") < 0) fn += ".png";
      var getBlob0 = function () {
        return fetch(imgSrc, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error("img"); return r.blob(); });
      };
      if (!isSh) {
        getBlob0().then(function (b) { ccSaveBlob(b, fn); }).catch(function () { if (OL.toast) OL.toast("이미지를 불러오지 못했어요"); });
        return;
      }
      /* 2026-12-24 · 📤 공유 — 3대 앱 공용 공유 시트(BDShare): 카톡 피드 카드(그림+[공부하러 가기])·이미지 보내기·링크 복사·저장 */
      var cname = t.getAttribute("data-name") || document.title || "삼둥올백 개념장";
      var link = location.href;
      var ogUrl = location.origin + location.pathname.replace(/[^/]*$/, "") + "assets/og-share.png?v=5";
      var noteToast = function (m) { if (OL.toast) OL.toast(m); };
      if (window.BDShare) {
        window.BDShare.open({
          title: "공유하기",
          sub: cname + " · 삼둥올백",
          accent: "#2B5CE6",
          link: link,
          card: { title: cname + " · 삼둥올백", description: "단원 핵심 개념 요점정리 — 버튼을 누르면 이 개념장이 앱으로 열려요", link: link, buttonTitle: "공부하러 가기", imageUrl: ogUrl },
          getFile: function () { return getBlob0().then(function (b) { return new File([b], fn, { type: b.type || "image/png" }); }); },
          onSave: function (file) { ccSaveBlob(file, fn); return true; },
          saveLabel: "이미지 저장",
          saveSub: "개념장 이미지를 저장해요",
          photoLabel: "이미지로 보내기",
          photoSub: "휴대폰 공유창(카톡·문자·인스타)에 개념장 이미지로 보내요",
          photoTitle: cname + " · 삼둥올백",
          photoText: cname + " · 삼둥올백\n" + link,
          toast: noteToast
        });
        return;
      }
      getBlob0().then(function (b) {
        if (navigator.share && navigator.canShare && window.File) {
          var f = new File([b], fn, { type: b.type || "image/png" });
          if (navigator.canShare({ files: [f] })) {
            return navigator.share({ files: [f], title: cname }).catch(function (err) {
              if (err && err.name === "AbortError") return;
              ccSaveBlob(b, fn);
            });
          }
        }
        ccSaveBlob(b, fn);
      }).catch(function () { if (OL.toast) OL.toast("이미지를 불러오지 못했어요"); });
      return;
    }
    if (act === "nt-print") {
      e.preventDefault();
      document.body.classList.add("v12-active", "v12-printmode");
      setTimeout(function () {
        try { window.print(); } catch (err) { }
        setTimeout(function () { document.body.classList.remove("v12-printmode", "v12-active"); }, 1500);
      }, 100);
      return;
    }
    if (act === "nt-jump") {
      e.preventDefault();
      var ji = Number(t.getAttribute("data-i") || 0);
      var jw = document.querySelectorAll("#v12Viewer .v12-sheetwrap");
      if (jw[ji]) window.scrollTo(0, Math.max(0, jw[ji].getBoundingClientRect().top + window.pageYOffset - 90));
      Array.prototype.forEach.call(t.parentNode.querySelectorAll("button"), function (b) { b.classList.remove("on"); });
      t.classList.add("on");
      return;
    }
    if (act !== "cc-print" && act !== "ws-print") return;
    e.preventDefault();
    var m = (location.hash || "").replace(/^#\/?/, "").split("/");
    if (act === "cc-print" && m[0] === "concept") {
      var card = (m[3] && cardById(decode(m[3]))) || cardOfAny(m[1], decode(m[2]));
      if (card) doPrint(buildCardSheet(card));
      return;
    }
    if (act === "ws-print" && m[0] === "read10") {
      var set = null;
      for (var i = 0; i < SETS.length; i++) if (SETS[i].id === m[1]) set = SETS[i];
      if (set) doPrint(buildSheetSheets(set));
    }
  });

  window.OLConcept = {
    viewCard: viewCard,
    notesPage: notesPage,
    viewSheet: viewSheet,
    cardOf: cardOf,
    cardOfAny: cardOfAny,
    cardsOf: cardsOf,
    cardsOfAny: cardsOfAny,
    cardById: cardById,
    cardLabel: cardLabel,
    rangesHTML: rangesHTML,
    backHref: backHref,
    setById: setById,
    setForUnit: setForUnit,
    sheetSubject: sheetSubject,
    cardHTML: cardHTML
  };
})();
