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

  let audioCtx = null;
  function tone(freq, start, dur, gain) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = audioCtx || new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = "sine";
      o.frequency.value = freq;
      g.gain.value = gain == null ? 0.05 : gain;
      o.connect(g); g.connect(audioCtx.destination);
      const t0 = audioCtx.currentTime + (start || 0);
      o.start(t0); o.stop(t0 + (dur || 0.12));
    } catch (e) { }
  }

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

    /* 마지막 단계: 소리가 아예 없는 환경에서도 버튼이 조용히 죽지 않게 신호음을 냅니다. */
    tone(660, 0, 0.09, 0.06);
    tone(880, 0.12, 0.09, 0.06);
    if (repeat > 1) for (let i = 1; i < repeat; i++) { tone(660, 0.3 * i, 0.09, 0.05); tone(880, 0.3 * i + 0.12, 0.09, 0.05); }
    return false;
  }

  function stop() {
    try { const b = bridge(); if (b && typeof b.stop === "function") b.stop(); } catch (e) { }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { }
  }

  window.OLSAY = {
    say: say,
    speak: say,
    stop: stop,
    langOf: langOf,
    last: function () { return lastSpoken; },
    supported: function () { return !!bridge() || "speechSynthesis" in window; }
  };
})();
