/* ==========================================================
   삼둥올백 v11 — 공식 삼둥이 캐릭터 (전상숙 님 제공 원본)
   · attachments 60163(gif) · 60167 · 60166 의 칸별 표정/포즈를 잘라 사용합니다.
   · 화면마다 상황에 맞는 포즈를 고릅니다.
   ========================================================== */
(function () {
  "use strict";
  const BASE = "assets/images/v11/";

  const POSES = {
    seol_good: { t: "좋아!!", who: "설" },
    seol_laugh: { t: "아하하하~", who: "설" },
    seol_oh: { t: "헉!!", who: "설" },
    seol_best: { t: "최고!!", who: "설" },
    seol_eat: { t: "먹자!!", who: "설" },
    seol_sleep: { t: "졸려~", who: "설" },
    seol_study: { t: "열공!!", who: "설" },
    seol_run: { t: "지금 갈게!!", who: "설" },
    seol_love: { t: "너무 좋아~", who: "설" },
    seol_what: { t: "뭐라고?", who: "설" },
    seol_aha: { t: "아~ 그래!!", who: "설" },
    seol_cry: { t: "우앙~~!!", who: "설" },
    seol_cheer: { t: "화이팅!!", who: "설" },
    seol_thanks: { t: "고마워요~", who: "설" },
    seol_sorry: { t: "죄송해요..", who: "설" },
    seol_bye: { t: "다녀올게요~!!", who: "설" },
    seol_song: { t: "음악", who: "설" },
    seol_rain: { t: "비", who: "설" },
    seol_angry: { t: "화나", who: "설" },
    seol_puppy: { t: "강아지", who: "설" },
    seol_idea: { t: "아이디어", who: "설" },
    trio_cheer: { t: "화이팅!!", who: "삼둥이" },
    trio_love: { t: "사랑해~", who: "삼둥이" },
    yul_best: { t: "최고!!", who: "율" },
    yul_wow: { t: "대박!!", who: "율" }
  };

  function pose(name, size, cls) {
    const n = POSES[name] ? name : "seol_good";
    const w = Math.round(size || 48);
    return `<img class="v11-kid ${cls || ""}" src="${BASE}${n}.png" width="${w}" height="${Math.round(w * 0.86)}" alt="" loading="lazy" decoding="async">`;
  }

  /* 기존 호출(CH.svg)과 호환 */
  function svg(id, size, mood) {
    if (id === "trio") return pose(mood === "wow" ? "trio_love" : "trio_cheer", size);
    if (id === "yul") return pose(mood === "wow" ? "yul_wow" : "yul_best", size);
    if (id === "gyeol") return pose("trio_love", size);
    const map = { happy: "seol_good", wow: "seol_oh" };
    return pose(map[mood] || "seol_study", size);
  }

  /* 봇교사(존) 로봇 — 기존 PNG를 그대로 사용 */
  function bot(size) {
    const w = Math.round(size || 30);
    return `<img class="v11-kid" src="assets/images/bot-teacher.png" width="${w}" height="${Math.round(w * 1.2)}" alt="" decoding="async">`;
  }

  window.OLV11CHAR = { pose, svg, bot, POSES };
})();
