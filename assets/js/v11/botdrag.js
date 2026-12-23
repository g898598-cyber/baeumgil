/* ==========================================================
   삼둥올백 — 봇교사 버튼 끌어서 이동 (2026-12-23 v222)
   · 홈·모든 탭 화면의 봇교사 버튼(.v11-bot-btn)과 옛 화면 버튼(.tutor-fab.bot-fab)을
     손가락으로 끌어 화면 안쪽 어디로든 옮길 수 있습니다. (위치 고정 없음)
   · 짧은 탭(이동 거리 < 8px)은 기존처럼 봇교사 패널 열기 그대로 동작합니다.
   · 끌어서 옮긴 위치는 localStorage 에 저장되어 앱을 다시 열어도 그 자리에 있습니다.
   · 화면 크기·방향이 바뀌면 화면 밖으로 나가지 않게 안쪽으로 다시 맞춥니다.
   ========================================================== */
(function () {
  "use strict";
  var STORE_V11 = "baeumgil_bot_pos";
  var STORE_OLD = "baeumgil_bot_pos_old";
  var MARGIN = 8;        /* 화면 가장자리 최소 여백(px) */
  var THRESHOLD = 8;     /* 이만큼(px) 넘게 움직이면 '탭'이 아니라 '드래그' */

  function vw() { return window.innerWidth || document.documentElement.clientWidth || 360; }
  function vh() { return window.innerHeight || document.documentElement.clientHeight || 640; }

  function read(key) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || "null");
      if (v && isFinite(v.x) && isFinite(v.y)) return { x: Number(v.x), y: Number(v.y) };
    } catch (e) { }
    return null;
  }
  function write(key, x, y) {
    try { localStorage.setItem(key, JSON.stringify({ x: Math.round(x), y: Math.round(y) })); } catch (e) { }
  }
  function clampBox(x, y, w, h) {
    var maxX = Math.max(MARGIN, vw() - w - MARGIN);
    var maxY = Math.max(MARGIN, vh() - h - MARGIN);
    return { x: Math.min(Math.max(x, MARGIN), maxX), y: Math.min(Math.max(y, MARGIN), maxY) };
  }
  function place(el, b) {
    el.style.left = b.x + "px";
    el.style.top = b.y + "px";
    el.style.right = "auto";
    el.style.bottom = "auto";
  }

  function attach(btn, boxEl, key) {
    if (!btn || btn.__botDrag) return;
    btn.__botDrag = true;
    var drag = null;
    var swallowClick = false;
    var swallowTimer = null;

    function down(e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      var r = boxEl.getBoundingClientRect();
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, w: r.width, h: r.height, moved: false };
      try { btn.setPointerCapture(e.pointerId); } catch (err) { }
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved) {
        if (Math.abs(dx) < THRESHOLD && Math.abs(dy) < THRESHOLD) return;
        drag.moved = true;
        boxEl.classList.add("dragging");
        btn.classList.add("dragging");
      }
      if (e.cancelable) e.preventDefault();
      var b = clampBox(drag.ox + dx, drag.oy + dy, drag.w, drag.h);
      place(boxEl, b);
    }
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var d = drag; drag = null;
      try { btn.releasePointerCapture(e.pointerId); } catch (err) { }
      boxEl.classList.remove("dragging");
      btn.classList.remove("dragging");
      if (d.moved) {
        swallowClick = true;
        clearTimeout(swallowTimer);
        swallowTimer = setTimeout(function () { swallowClick = false; }, 400);
        var r = boxEl.getBoundingClientRect();
        var b = clampBox(r.left, r.top, r.width, r.height);
        place(boxEl, b);
        write(key, b.x, b.y);
      }
    }
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointermove", move);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointercancel", up);
    /* 끌고 난 뒤 바로 오는 click 한 번만 막는다 — 다시 탭하면 봇교사 패널이 정상적으로 열린다 */
    btn.addEventListener("click", function (e) {
      if (swallowClick) {
        swallowClick = false;
        clearTimeout(swallowTimer);
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    btn.addEventListener("contextmenu", function (e) { if (drag && drag.moved) e.preventDefault(); });
  }

  function applySaved(boxEl, key) {
    var saved = read(key);
    if (!saved) return;
    var r = boxEl.getBoundingClientRect();
    var b = clampBox(saved.x, saved.y, r.width || 48, r.height || 48);
    place(boxEl, b);
  }

  function scan() {
    var i;
    var v11 = document.querySelectorAll(".v11-bot-btn");
    for (i = 0; i < v11.length; i++) {
      var boxEl = v11[i].closest(".v11-bot") || v11[i];
      attach(v11[i], boxEl, STORE_V11);
      applySaved(boxEl, STORE_V11);
    }
    var old = document.querySelectorAll(".tutor-fab.bot-fab");
    for (i = 0; i < old.length; i++) {
      attach(old[i], old[i], STORE_OLD);
      applySaved(old[i], STORE_OLD);
    }
  }

  function reclamp() {
    var i;
    var v11 = document.querySelectorAll(".v11-bot-btn");
    for (i = 0; i < v11.length; i++) {
      var boxEl = v11[i].closest(".v11-bot") || v11[i];
      if (!boxEl.style.left) continue;
      var r = boxEl.getBoundingClientRect();
      var b = clampBox(r.left, r.top, r.width, r.height);
      place(boxEl, b);
      write(STORE_V11, b.x, b.y);
    }
    var old = document.querySelectorAll(".tutor-fab.bot-fab");
    for (i = 0; i < old.length; i++) {
      if (!old[i].style.left) continue;
      var ro = old[i].getBoundingClientRect();
      var bo = clampBox(ro.left, ro.top, ro.width, ro.height);
      place(old[i], bo);
      write(STORE_OLD, bo.x, bo.y);
    }
  }

  var timer = null;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; scan(); }, 30);
  }
  try {
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) { }
  window.addEventListener("resize", reclamp);
  window.addEventListener("orientationchange", function () { setTimeout(reclamp, 180); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", scan);
  else scan();

  window.OLBOTDRAG = { scan: scan, reclamp: reclamp };
})();
