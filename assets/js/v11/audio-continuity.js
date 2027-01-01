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
  /* 2026-12-25 · 대표님 확정 오디오 영구 지침 [#89969] ② — 오디오 포커스 처리
     · focusloss(일시적 상실: 전화 통화 등) → 멈춤 + focusLost=true → focusgain(GAIN) 때만 이어서 재생
     · 사용자가 직접 멈춘 경우(focusPausing 밖에서 paused)는 focusLost=false → focusgain 이 와도 재생 안 함
     · AUDIOFOCUS_LOSS(유튜브 등 다른 미디어) 뒤에는 Android 가 focusgain 을 보내지 않음 → 강제 재개 0회
     · duck/unduck: 짧은 안내·알림 때 잠깐 볼륨만 낮춤 */
  var focusLost = false, focusPausing = false;

  function ms() {
    try { return (typeof navigator !== "undefined" && navigator.mediaSession) ? navigator.mediaSession : null; }
    catch (e) { return null; }
  }
  function native() {
    try {
      var n = window.AndroidMediaService || null;
      if (!n) return null;
      /* 2026-12-29 v248 — 이 구형 브리지(start/update/pause → AUDIOFOCUS_GAIN 요청)는 부르지 않습니다.
         vc24 앱에서는 같은 앱 WebView <audio> 의 포커스를 빼앗아 소리가 곧바로 멈추고,
         vc25+ 앱에서는 네이티브 재생 큐(playQueue)가 알림·세션·포커스를 직접 관리합니다. */
      return null;
      /* 2026-12-29 — 삼둥올백 앱(vc24)의 MediaPlaybackService 는 소리를 내지 않고 스스로 AUDIOFOCUS_GAIN 을 요청하는
         구형 방식입니다. 그러면 같은 앱 WebView(Chromium)의 <audio> 가 AUDIOFOCUS_LOSS 를 받아 방금 시작한
         낭독이 0.3초 만에 멈춥니다(빛든말씀 smd-v2.7.71 과 같은 자기충돌 · "상단 카드는 뜨는데 누르면 바로 정지").
         그래서 낭독 큐(playQueue)를 가진 새 네이티브 서비스가 붙기 전에는 이 브리지를 부르지 않고
         웹 <audio> + MediaSession 으로만 재생합니다(목소리가 끊기지 않게). */
      if (typeof n.playQueue !== "function") return null;
      return n;
    } catch (e) { return null; }
  }
  function metadata(o) {
    var m = ms(); if (!m || typeof MediaMetadata === "undefined") return;
    try {
      var md = {
        title: o.title || app,
        artist: o.artist || app,
        album: o.album || app
      };
      /* 2026-12-27 #93616 — 알림창 미디어 카드에 책 표지 그림(artwork) 표시 */
      if (o.artwork && o.artwork.length) md.artwork = o.artwork;
      m.metadata = new MediaMetadata(md);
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
  /* 2027-01-01 #104121 — 상단 미디어 카드에 남는 조작 버튼(play·pause·stop·seek·prev·next)을 모두 해제 */
  var MEDIA_ACTIONS = ["play", "pause", "stop", "seekbackward", "seekforward", "seekto", "previoustrack", "nexttrack"];
  function clearHandlers() {
    var m = ms(); if (!m) return;
    MEDIA_ACTIONS.forEach(function (k) { try { m.setActionHandler(k, null); } catch (e) { } });
    bound = null;
  }
  function syncNative(st, title, subtitle, external) {
    var n = native(); if (!n) return;
    try {
      if (st === "playing") {
        if (!nativeOn) { n.start(String(title || app), String(subtitle || "")); nativeOn = true; }
        else if (nativePaused) { n.resume(); }
        else { n.update(String(title || app), String(subtitle || "")); }
        nativePaused = false;
      } else if (st === "paused") {
        if (nativeOn && !nativePaused) {
          /* 2026-12-25 — 포커스 상실·기기 사정으로 멈춘 경우는 pauseExternal() (사용자 정지가 아님) */
          if (external && typeof n.pauseExternal === "function") n.pauseExternal(); else n.pause();
          nativePaused = true;
        }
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
    if (o.title !== undefined) metadata({ title: o.title, artist: o.artist || app, album: o.album || app, artwork: o.artwork });
    if (o.state) state(o.state);
    if (o.duration !== undefined) position(o.duration, o.position || 0, o.rate || 1);
    if (o.state === "playing") focusLost = false;
    if (o.state === "paused" && !focusPausing) focusLost = false;   /* 사용자·앱이 직접 멈춘 것 → focusgain 으로 재개 금지 */
    if (o.state) syncNative(o.state, o.title || (bound && bound.__title) || app, o.subtitle !== undefined ? o.subtitle : (o.artist || ""), o.external !== undefined ? !!o.external : focusPausing);
  }
  /* CAN_DUCK — 지금 재생 중인 <audio> 들의 볼륨만 잠깐 낮춘다 */
  function setDuck(on) {
    try {
      var list = (typeof document !== "undefined" && document.querySelectorAll) ? document.querySelectorAll("audio") : [];
      for (var i = 0; i < list.length; i++) {
        var a = list[i];
        if (on) {
          if (!a.paused && !(a.dataset && a.dataset.olDuck != null)) {
            if (a.dataset) a.dataset.olDuck = String(a.volume);
            a.volume = Math.max(0.02, a.volume * 0.25);
          }
        } else if (a.dataset && a.dataset.olDuck != null) {
          try { a.volume = Number(a.dataset.olDuck); } catch (e) { }
          delete a.dataset.olDuck;
        }
      }
    } catch (e) { }
  }
  /* 재생을 완전히 끝냈을 때 — 잠금화면 정보·조작 핸들러와 포그라운드 서비스를 함께 정리.
     2027-01-01 #104121 — playbackState none + metadata null + setActionHandler(null) 까지 해야
     삼성 상단 미디어 카드가 완전히 사라집니다. (핸들러만 남으면 카드가 계속 붙어 있습니다) */
  function end() {
    var m = ms();
    if (m) {
      try { m.playbackState = "none"; } catch (e) { }
      try { m.metadata = null; } catch (e) { }
      try { if (typeof m.setPositionState === "function") m.setPositionState(); } catch (e) { }
    }
    clearHandlers();
    focusLost = false;
    syncNative("none");
  }
  /* 오디오 요소까지 완전히 비우는 종료: pause → currentTime 0 → src 제거 → load → MediaSession 정리 */
  function teardown(el) {
    try {
      if (el) {
        el.pause();
        el.currentTime = 0;
        el.removeAttribute("src");
        el.load();
      }
    } catch (e) { }
    end();
  }
  window.__olMediaAction = function (act) {
    /* 2026-12-25 · [#89969] ② — Android 오디오 포커스 변화 */
    if (act === "focusloss") {
      focusLost = true; focusPausing = true;
      try { if (bound && typeof bound.pause === "function") bound.pause(); } catch (e) { }
      focusPausing = false;
      return;
    }
    if (act === "focusgain") {
      var was = focusLost; focusLost = false;
      if (was) { try { if (bound && typeof bound.play === "function") bound.play(); } catch (e) { } }
      return;
    }
    if (act === "duck") { setDuck(true); return; }
    if (act === "unduck") { setDuck(false); return; }
    if (act === "pause" || act === "stop") focusLost = false;
    if (!bound) return;
    var fn = bound[act];
    if (typeof fn === "function") { try { fn(); } catch (e) { } }
  };
  window.OLAudioBg = {
    app: app,
    session: session,
    end: end,
    teardown: teardown,
    clearHandlers: clearHandlers,
    position: function (d, p, r) { position(d, p, r); },
    state: state,
    hardwareActive: function () { return nativeOn; }
  };
})();
