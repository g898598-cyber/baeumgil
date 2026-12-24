/* ==========================================================
   삼둥올백 — 백그라운드·화면 꺼짐 이어듣기 공용 도우미 (2026-12-24)
   · Media Session(잠금화면·알림·블루투스·이어폰 버튼) 연결을 한 곳에서 처리합니다.
   · 앱(Android)의 포그라운드 미디어 서비스(window.AndroidMediaService)가 있으면
     재생 시작·갱신·일시정지·정지 때 조용히 알려 줍니다.
     (웹 브라우저에는 AndroidMediaService 가 없어 아무 일도 하지 않습니다 — 전부 선택적 호출)
   · 서비스 알림의 버튼을 누르면 Android 가 window.__olMediaAction('play'|'pause'|'stop'|...) 을
     불러 주고, 지금 재생 중인 플레이어가 등록해 둔 handlers 가 실행됩니다.
   ========================================================== */
(function () {
  "use strict";
  var app = "삼둥올백";
  var bound = null;        /* 지금 재생 중인 플레이어의 조작 함수들 */
  var nativeOn = false;    /* Android 포그라운드 서비스가 떠 있는지 */
  var nativePaused = false;

  function ms() {
    try { return (typeof navigator !== "undefined" && navigator.mediaSession) ? navigator.mediaSession : null; }
    catch (e) { return null; }
  }
  function native() {
    try { return window.AndroidMediaService || null; } catch (e) { return null; }
  }
  function metadata(o) {
    var m = ms(); if (!m || typeof MediaMetadata === "undefined") return;
    try {
      m.metadata = new MediaMetadata({
        title: o.title || app,
        artist: o.artist || app,
        album: o.album || app
      });
    } catch (e) { }
  }
  function state(s) {
    var m = ms(); if (!m || !s) return;
    try { m.playbackState = s; } catch (e) { }
  }
  function position(duration, pos, rate) {
    var m = ms(); if (!m || !m.setPositionState) return;
    try {
      if (duration > 1) m.setPositionState({
        duration: duration,
        position: Math.min(Math.max(0, pos || 0), duration),
        playbackRate: rate || 1
      });
    } catch (e) { }
  }
  function setHandlers(h) {
    bound = h || null;
    var m = ms(); if (!m) return;
    Object.keys(h || {}).forEach(function (k) {
      try { m.setActionHandler(k, h[k]); } catch (e) { }
    });
  }
  function syncNative(st, title, subtitle) {
    var n = native(); if (!n) return;
    try {
      if (st === "playing") {
        if (!nativeOn) { n.start(String(title || app), String(subtitle || "")); nativeOn = true; }
        else if (nativePaused) { n.resume(); }
        else { n.update(String(title || app), String(subtitle || "")); }
        nativePaused = false;
      } else if (st === "paused") {
        if (nativeOn && !nativePaused) { n.pause(); nativePaused = true; }
      } else if (st === "none") {
        if (nativeOn) { n.stop(); }
        nativeOn = false; nativePaused = false;
      }
    } catch (e) { }
  }
  /* 재생 상태·잠금화면 정보를 한 번에 갱신. o = {title, subtitle, artist, album, state, handlers, duration, position, rate} */
  function session(o) {
    o = o || {};
    if (o.handlers) setHandlers(o.handlers);
    if (o.title !== undefined) metadata({ title: o.title, artist: o.artist || app, album: o.album || app });
    if (o.state) state(o.state);
    if (o.duration !== undefined) position(o.duration, o.position || 0, o.rate || 1);
    if (o.state) syncNative(o.state, o.title || (bound && bound.__title) || app, o.subtitle !== undefined ? o.subtitle : (o.artist || ""));
  }
  /* 재생을 완전히 끝냈을 때 — 잠금화면 정보와 포그라운드 서비스를 함께 정리 */
  function end() {
    var m = ms();
    if (m) { try { m.metadata = null; m.playbackState = "none"; } catch (e) { } }
    syncNative("none");
  }
  window.__olMediaAction = function (act) {
    if (!bound) return;
    var fn = bound[act];
    if (typeof fn === "function") { try { fn(); } catch (e) { } }
  };
  window.OLAudioBg = {
    app: app,
    session: session,
    end: end,
    position: function (d, p, r) { position(d, p, r); },
    state: state,
    hardwareActive: function () { return nativeOn; }
  };
})();
