/* ==========================================================
   삼둥올백 v11 — 공식 삼둥이 캐릭터 (제공받은 원본 컷)
   · attachments 60163(gif) · 60167 · 60166 의 칸별 표정/포즈를 잘라 사용합니다.
   · 화면마다 상황에 맞는 포즈를 고릅니다.
   · 캐릭터 이름은 게임 설정값(힘 · 바람 · 삼둥)만 씁니다. 가족 실명은 쓰지 않습니다.
   ========================================================== */
(function () {
  "use strict";
  const BASE = "assets/images/v11/";

  const POSES = {
    him_good: { t: "좋아!!", who: "힘" },
    him_laugh: { t: "아하하하~", who: "힘" },
    him_oh: { t: "헉!!", who: "힘" },
    him_best: { t: "최고!!", who: "힘" },
    him_eat: { t: "먹자!!", who: "힘" },
    him_sleep: { t: "졸려~", who: "힘" },
    him_study: { t: "열공!!", who: "힘" },
    him_run: { t: "지금 갈게!!", who: "힘" },
    him_love: { t: "너무 좋아~", who: "힘" },
    him_what: { t: "뭐라고?", who: "힘" },
    him_aha: { t: "아~ 그래!!", who: "힘" },
    him_cry: { t: "우앙~~!!", who: "힘" },
    him_cheer: { t: "화이팅!!", who: "힘" },
    him_thanks: { t: "고마워요~", who: "힘" },
    him_sorry: { t: "죄송해요..", who: "힘" },
    him_bye: { t: "다녀올게요~!!", who: "힘" },
    him_song: { t: "음악", who: "힘" },
    him_rain: { t: "비", who: "힘" },
    him_angry: { t: "화나", who: "힘" },
    him_puppy: { t: "강아지", who: "힘" },
    him_idea: { t: "아이디어", who: "힘" },
    trio_cheer: { t: "화이팅!!", who: "삼둥이" },
    trio_love: { t: "사랑해~", who: "삼둥이" },
    baram_best: { t: "최고!!", who: "바람" },
    baram_wow: { t: "대박!!", who: "바람" }
  };

  function pose(name, size, cls) {
    const n = POSES[name] ? name : "him_good";
    const w = Math.round(size || 48);
    return `<img class="v11-kid ${cls || ""}" src="${BASE}${n}.png" width="${w}" height="${Math.round(w * 0.86)}" alt="" loading="lazy" decoding="async">`;
  }

  /* 기존 호출(CH.svg)과 호환 */
  function svg(id, size, mood) {
    if (id === "trio" || id === "samdung") return pose(mood === "wow" ? "trio_love" : "trio_cheer", size);
    if (id === "baram") return pose(mood === "wow" ? "baram_wow" : "baram_best", size);
    const map = { happy: "him_good", wow: "him_oh" };
    return pose(map[mood] || "him_study", size);
  }

  /* 봇교사 로봇 — 기존 PNG를 그대로 사용 */
  function bot(size) {
    const w = Math.round(size || 30);
    return `<img class="v11-kid" src="assets/images/bot-teacher.png" width="${w}" height="${Math.round(w * 1.2)}" alt="" decoding="async">`;
  }

  window.OLV11CHAR = { pose, svg, bot, POSES };
})();
