/* ==========================================================
   삼둥올백 — 발음 재생 엔진 (2026-12-02)
   · 안드로이드 앱: 네이티브 AndroidTTS 브리지(TextToSpeech)를 먼저 씁니다.
   · 웹: speechSynthesis → 안 되면 WebAudio 신호음까지 단계적으로 시도합니다.
   · 단어·문장·영어책·영어 문제 어디서나 같은 엔진(OLSAY)을 씁니다.
   ========================================================== */
(function () {
  "use strict";

  const RATE_NORMAL = 0.9;
  const RATE_SLOW = 0.65;

  function bridge() {
    const b = window.AndroidTTS;
    return b && typeof b.speakRate === "function" ? b : null;
  }

  /* 글자 구성으로 언어를 고릅니다. (영어책 문장은 영어 음성, 안내문은 한국어 음성) */
  function langOf(text) {
    const t = String(text || "");
    const latin = (t.match(/[A-Za-z]/g) || []).length;
    const hangul = (t.match(/[\uAC00-\uD7A3]/g) || []).length;
    if (latin > hangul) return "en-US";
    if (hangul > 0) return "ko-KR";
    return "en-US";
  }

  /* 2026-12-22 #81122 — Web Audio 합성음(oscillator) 코드를 완전히 없앴습니다.
     예전에는 아래 say() 끝에서 신호음(660·880Hz 사인파)을 냈는데, 그 합성음(기계 소리)을 없앴습니다. */

  let lastSpoken = "";
  function say(text, opts) {
    const t = String(text || "").trim();
    if (!t) return false;
    const o = opts || {};
    const lang = o.lang || langOf(t);
    const rate = Number(o.rate || (o.slow ? RATE_SLOW : RATE_NORMAL));
    const repeat = Math.max(1, Math.min(5, Number(o.repeat || 1)));
    lastSpoken = t;

    const b = bridge();
    if (b) {
      try {
        b.speakRate(t, lang, rate, repeat);
        return true;
      } catch (e) { }
    }

    if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function") {
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const voices = synth.getVoices() || [];
        const want = lang.slice(0, 2).toLowerCase();
        let voice = voices.find((v) => String(v.lang || "").toLowerCase().replace("_", "-") === lang.toLowerCase());
        if (!voice) voice = voices.find((v) => String(v.lang || "").toLowerCase().indexOf(want) === 0);
        for (let i = 0; i < repeat; i++) {
          const u = new window.SpeechSynthesisUtterance(t);
          u.lang = lang;
          u.rate = rate;
          u.pitch = 1;
          if (voice) u.voice = voice;
          synth.speak(u);
        }
        return true;
      } catch (e) { }
    }

    /* 2026-12-22 #81122 — 기기 음성도 인터넷 음성도 없으면 아무 소리도 내지 않고 조용히 끝냅니다. */
    return false;
  }

  function stop() {
    stopStream();
    try { const b = bridge(); if (b && typeof b.stop === "function") b.stop(); } catch (e) { }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { }
  }

  /* ==========================================================
     인터넷 음성(TTS) 스트림 (2026-12-16 추가 / 같은 날 속도·연결 손봄)
     · 기기에 음성이 없거나(안드로이드 웹뷰·인앱브라우저) speechSynthesis가
       실패하는 환경에서 도서관 한글·영어책 오디오를 재생하기 위한 대체 경로입니다.
     · 구글 번역 음성을 170자 이하 조각으로 나누어 <audio> 두 개로 번갈아 재생하고,
       다음 조각은 앞 조각을 읽는 동안 미리 받아 두어 문장 사이가 끊기지 않게 잇습니다.
     · 기기 음성(speechSynthesis·AndroidTTS)이 정상이면 이 경로는 쓰지 않습니다.
     ========================================================== */
  /* 구글 번역 음성은 원래 낮은 속도(한국어 1.0배 ≈ 초당 6자)로 읽습니다.
     기기 음성용으로 낮춰 둔 배속(0.82~0.95)을 여기에 그대로 쓰면 엿가락처럼 늘어지므로,
     스트림에서는 언어별 기준 속도로 되돌려 계산합니다.
       · 한국어: 1.0배 선택 → 1.10배 (또렷한 정상 낭독 속도)
       · 영어  : 1.0배 선택 → 1.00배 (원어민 보통 속도)
     1.2배·1.5배를 고르면 그만큼 더 빨라지고, 아무리 느리게 골라도 1.0배 아래로는 내리지 않습니다. */
  const STREAM_BASE = { ko: 1.10, en: 1.00 };
  const STREAM_MIN = { ko: 1.02, en: 0.98 };
  function streamRate(requested, lang) {
    const k = String(lang || "ko").slice(0, 2).toLowerCase() === "en" ? "en" : "ko";
    const want = Number(requested);
    const rel = isFinite(want) && want > 0 ? want : 1;
    const r = STREAM_BASE[k] * rel;
    return Math.max(STREAM_MIN[k], Math.min(2, Math.round(r * 100) / 100));
  }
  let deviceBroken = false;
  function voicesOf() {
    try {
      const s = window.speechSynthesis;
      return s && typeof s.getVoices === "function" ? (s.getVoices() || []) : [];
    } catch (e) { return []; }
  }
  /* 이 기기에서 지금 언어를 기기 음성으로 읽을 수 있는지 */
  function canDevice(lang) {
    if (bridge()) return true;
    if (deviceBroken) return false;
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== "function") return false;
    const want = String(lang || "ko").slice(0, 2).toLowerCase();
    return voicesOf().some(function (v) {
      return String(v.lang || "").toLowerCase().replace("_", "-").indexOf(want) === 0;
    });
  }
  function markDeviceBad() { deviceBroken = true; }

  function chunksOf(text, maxLen) {
    const LIM = maxLen || 170;
    const src = String(text || "").replace(/\s+/g, " ").trim();
    if (!src) return [];
    const sents = src.match(/[^.!?。？！]+[.!?。？！]*|[.!?。？！]+/g) || [src];
    const out = [];
    let cur = "";
    function put(s) {
      s = String(s || "").trim(); if (!s) return;
      if (s.length > LIM) {
        if (cur) { out.push(cur); cur = ""; }
        let rest = s;
        while (rest.length > LIM) {
          const head = rest.slice(0, LIM);
          let cut = Math.max(head.lastIndexOf(", "), head.lastIndexOf("，"), head.lastIndexOf(" "), head.lastIndexOf(". "));
          if (cut < LIM * 0.4) cut = LIM;
          out.push(rest.slice(0, cut).trim());
          rest = rest.slice(cut).trim();
        }
        if (rest) cur = rest;
      } else if (cur && (cur.length + 1 + s.length) > LIM) {
        out.push(cur); cur = s;
      } else {
        cur = cur ? cur + " " + s : s;
      }
    }
    sents.forEach(put);
    if (cur) out.push(cur);
    return out.filter(function (x) { return !!(x && x.length); });
  }

  const stream = { frame: null, audios: [], waiting: null, epoch: 0, chunks: [], idx: 0, opts: null, alt: false, turn: 0, rate: 1, retryN: 0 };
  /* 구글 번역 음성은 다른 사이트의 Referer가 붙으면 404를 돌려줍니다.
     그래서 Referer를 보내지 않는(no-referrer) 숨은 같은 출처 iframe 안에서 오디오를 재생합니다.
     조각을 미리 받아 곧바로 이어 붙일 수 있게 <audio>를 두 개 만듭니다. */
  function whenAudio(cb) {
    if (stream.audios.length >= 2) { cb(stream.audios[0], stream.audios[1]); return; }
    stream.waiting = stream.waiting || [];
    stream.waiting.push(cb);
    if (stream.frame) return;
    const f = document.createElement("iframe");
    f.setAttribute("aria-hidden", "true");
    f.setAttribute("tabindex", "-1");
    f.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden;pointer-events:none";
    f.srcdoc = '<!doctype html><html><head><meta name="referrer" content="no-referrer"></head><body></body></html>';
    f.onload = function () {
      const made = [];
      try {
        for (let i = 0; i < 2; i++) {
          const a = new f.contentWindow.Audio();
          a.preload = "auto";
          a.setAttribute("playsinline", "");
          made.push(a);
        }
      } catch (e) { made.length = 0; }
      stream.audios = made;
      const q = stream.waiting || []; stream.waiting = [];
      for (let i = 0; i < q.length; i++) { try { q[i](made[0] || null, made[1] || null); } catch (e) { } }
    };
    stream.frame = f;
    (document.body || document.documentElement).appendChild(f);
  }
  /* 2026-12-26 — 첫 탭 즉시 재생: 탭하는 순간 iframe 과 <audio> 두 개가 이미 만들어져 있어야
     사용자 제스처가 살아 있는 같은 호출 안에서 cur.play() 를 동기로 부를 수 있습니다.
     (예전에는 첫 탭에서 iframe 을 만들느라 onload 뒤에야 play() 가 불려 모바일 웹뷰에서 차단되고
      두 번째 탭에야 소리가 났습니다) */
  function warmStream() {
    try { if (stream.audios.length >= 2 || stream.frame) return; whenAudio(function () { }); } catch (e) { }
  }
  try {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", warmStream, { once: true });
    else warmStream();
    document.addEventListener("pointerdown", warmStream, true);
    document.addEventListener("touchstart", warmStream, true);
  } catch (e) { }
  function stopStream() {
    stream.epoch++;
    stream.chunks = []; stream.idx = 0; stream.opts = null; stream.alt = false;
    for (let i = 0; i < stream.audios.length; i++) {
      const a = stream.audios[i];
      if (!a) continue;
      try {
        a.onended = null; a.onerror = null;
        a.pause(); a.removeAttribute("src"); a.load();
      } catch (e) { }
    }
  }
  function ttsUrl(text, lang, alt) {
    const tl = String(lang || "ko").slice(0, 2).toLowerCase() || "ko";
    const q = encodeURIComponent(text);
    return alt
      ? "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=" + tl + "&q=" + q
      : "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" + tl + "&q=" + q;
  }
  /* 지금 조각을 재생하고, 다음 조각은 재생하는 동안 미리 받아 둡니다. */
  function streamPlay(epoch, tries) {
    if (epoch !== stream.epoch) return;
    const o = stream.opts || {};
    if (stream.idx >= stream.chunks.length) {
      if (typeof o.onend === "function") { try { o.onend(); } catch (e) { } }
      return;
    }
    whenAudio(function (a0, a1) {
      if (epoch !== stream.epoch) return;
      if (!a0 || !a1) {
        stream.epoch++;
        if (typeof o.onerror === "function") { try { o.onerror(); } catch (e) { } }
        return;
      }
      const cur = stream.turn % 2 === 0 ? a0 : a1;
      const nxt = stream.turn % 2 === 0 ? a1 : a0;
      const idx = stream.idx;
      const want = ttsUrl(stream.chunks[idx], o.lang, stream.alt);
      try {
        if (cur.getAttribute("src") !== want) cur.setAttribute("src", want);   /* 미리 받아 둔 조각이면 그대로 씁니다 */
        cur.defaultPlaybackRate = stream.rate;
        cur.playbackRate = stream.rate;
      } catch (e) { }
      cur.onended = function () {
        if (epoch !== stream.epoch) return;
        stream.retryN = 0;
        stream.idx++;
        if (stream.idx >= stream.chunks.length) {
          if (typeof o.onend === "function") { try { o.onend(); } catch (e) { } }
          return;
        }
        stream.turn = 1 - stream.turn;
        streamPlay(epoch, 0);   /* 미리 받아 둔 다음 조각으로 곧바로 이어서 */
      };
      cur.onerror = function () {
        if (epoch !== stream.epoch) return;
        if (!stream.alt) { stream.alt = true; stream.retryN = 0; streamPlay(epoch, 0); return; }
        /* 2026-12-24 — 일시적인 네트워크 흔들림이면 바로 끊지 않고 3회 조용히 다시 받아 이어 읽습니다 */
        if ((stream.retryN || 0) < 3) {
          stream.retryN = (stream.retryN || 0) + 1;
          var dl = [600, 1800, 4200][stream.retryN - 1] || 4200;
          setTimeout(function () { if (epoch === stream.epoch) streamPlay(epoch, 0); }, dl);
          return;
        }
        stream.epoch++;
        stream.retryN = 0;
        try { cur.pause(); } catch (e) { }
        if (typeof o.onerror === "function") { try { o.onerror(); } catch (e) { } }
      };
      /* 다음 조각을 미리 받아 두어 문장과 문장 사이가 끊기지 않게 합니다. */
      if (idx + 1 < stream.chunks.length) {
        const nextSrc = ttsUrl(stream.chunks[idx + 1], o.lang, stream.alt);
        try {
          if (nxt.getAttribute("src") !== nextSrc) {
            nxt.onended = null; nxt.onerror = null;
            nxt.setAttribute("src", nextSrc);
            nxt.load();
          }
          nxt.defaultPlaybackRate = stream.rate;
          nxt.playbackRate = stream.rate;
        } catch (e) { }
      }
      let p = null;
      try { p = cur.play(); } catch (e) { p = null; }
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          if (epoch !== stream.epoch) return;
          if ((tries || 0) < 2) {
            setTimeout(function () { streamPlay(epoch, (tries || 0) + 1); }, 250);
          } else if (typeof o.onerror === "function") {
            stream.epoch++;
            try { o.onerror(); } catch (e) { }
          }
        });
      }
    });
  }
  function streamSay(text, opts) {
    const src = String(text || "").replace(/\s+/g, " ").trim();
    if (!src) return false;
    const o = opts || {};
    let chunks = chunksOf(src, 170);
    const repeat = Math.max(1, Math.min(5, Number(o.repeat || 1)));
    if (repeat > 1) {
      const one = chunks; chunks = [];
      for (let i = 0; i < repeat; i++) chunks = chunks.concat(one);
    }
    if (!chunks.length) return false;
    stopStream();
    const epoch = stream.epoch;
    stream.chunks = chunks; stream.idx = 0; stream.opts = o; stream.alt = false; stream.turn = 0; stream.retryN = 0;
    stream.rate = streamRate(o.rate, o.lang);   /* 기기 음성용 느린 배속을 그대로 쓰지 않습니다 */
    streamPlay(epoch, 0);
    return true;
  }

  window.OLSAY = {
    say: say,
    speak: say,
    stop: stop,
    langOf: langOf,
    last: function () { return lastSpoken; },
    supported: function () { return !!bridge() || "speechSynthesis" in window; },
    canDevice: canDevice,
    markDeviceBad: markDeviceBad,
    streamRate: streamRate,
    streamSay: streamSay,
    stopStream: stopStream,
    warmStream: warmStream
  };
})();
