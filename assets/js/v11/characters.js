/* ==========================================================
   삼둥올백 v11 — 삼둥이 캐릭터 (설·율·결) SVG
   모든 화면에서 같은 얼굴·비율을 유지합니다.
   ========================================================== */
(function () {
  "use strict";
  const SKIN = "#FFE0C8", SKIN2 = "#FFD1B3", LINE = "#3A2A22";
  const HAIR = "#2B2320";
  const COLORS = {
    seol: { dress: "#F26B5E", dress2: "#D9503F", pin: "#E23B2E", hair: "long" },
    yul: { dress: "#4E7BE8", dress2: "#3A5FC4", pin: "#2B5CE6", hair: "short" },
    gyeol: { dress: "#5BBFA8", dress2: "#3E9C88", pin: "#2F8F7C", hair: "twin" }
  };

  function eyes(x1, x2, y, mood) {
    if (mood === "happy") return `<path d="M${x1 - 4} ${y} q4 -5 8 0" stroke="${LINE}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M${x2 - 4} ${y} q4 -5 8 0" stroke="${LINE}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    if (mood === "wow") return `<circle cx="${x1}" cy="${y}" r="3.4" fill="${LINE}"/><circle cx="${x2}" cy="${y}" r="3.4" fill="${LINE}"/><circle cx="${x1 + 1.2}" cy="${y - 1.2}" r="1.1" fill="#fff"/><circle cx="${x2 + 1.2}" cy="${y - 1.2}" r="1.1" fill="#fff"/>`;
    return `<ellipse cx="${x1}" cy="${y}" rx="2.6" ry="3.2" fill="${LINE}"/><ellipse cx="${x2}" cy="${y}" rx="2.6" ry="3.2" fill="${LINE}"/><circle cx="${x1 + 1}" cy="${y - 1.1}" r="0.9" fill="#fff"/><circle cx="${x2 + 1}" cy="${y - 1.1}" r="0.9" fill="#fff"/>`;
  }

  /* 한 명 — 100x120 viewBox */
  function kid(id, mood, cls) {
    const c = COLORS[id] || COLORS.yul;
    const isBoy = id === "yul";
    const hair = isBoy
      ? `<path d="M50 18c-16 0-27 10-27 24 0 4 1 7 3 9 1-9 6-13 10-16 4 4 9 6 14 6s10-2 14-6c4 3 9 7 10 16 2-2 3-5 3-9 0-14-11-24-27-24z" fill="${HAIR}"/>`
      : c.hair === "long"
        ? `<path d="M50 16c-18 0-29 12-29 27 0 6 2 11 5 14 0-8 2-14 5-18 5 5 12 7 19 7s14-2 19-7c3 4 5 10 5 18 3-3 5-8 5-14 0-15-11-27-29-27z" fill="${HAIR}"/><path d="M21 40c-3 10-3 22 1 32 2-6 2-14 1-22z" fill="${HAIR}"/><path d="M79 40c3 10 3 22-1 32-2-6-2-14-1-22z" fill="${HAIR}"/>`
        : `<path d="M50 16c-18 0-29 12-29 27 0 6 2 11 5 14 0-8 2-14 5-18 5 5 12 7 19 7s14-2 19-7c3 4 5 10 5 18 3-3 5-8 5-14 0-15-11-27-29-27z" fill="${HAIR}"/><circle cx="20" cy="46" r="7" fill="${HAIR}"/><circle cx="80" cy="46" r="7" fill="${HAIR}"/>`;
    return `<g class="${cls || ""}">
      ${hair}
      <ellipse cx="50" cy="52" rx="24" ry="23" fill="${SKIN}"/>
      ${isBoy ? "" : `<ellipse cx="27" cy="66" rx="4" ry="6" fill="${SKIN2}"/><ellipse cx="73" cy="66" rx="4" ry="6" fill="${SKIN2}"/>`}
      ${isBoy ? "" : `<path d="M26 34c4-8 12-11 24-11s20 3 24 11" fill="${HAIR}"/>`}
      ${isBoy ? `<path d="M30 36c5-9 12-12 20-12s15 3 20 12" fill="${HAIR}"/>` : ""}
      ${c.hair === "twin" ? `<circle cx="22" cy="40" r="6" fill="${HAIR}"/><circle cx="78" cy="40" r="6" fill="${HAIR}"/><circle cx="22" cy="41" r="2.4" fill="${c.pin}"/><circle cx="78" cy="41" r="2.4" fill="${c.pin}"/>` : ""}
      ${c.hair === "long" ? `<path d="M34 26c4-3 9-4 16-4" stroke="${c.pin}" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="26" r="3" fill="${c.pin}"/>` : ""}
      <ellipse cx="35" cy="58" rx="5" ry="3" fill="#FFB3A7" opacity=".75"/>
      <ellipse cx="65" cy="58" rx="5" ry="3" fill="#FFB3A7" opacity=".75"/>
      ${eyes(42, 58, 52, mood)}
      ${mood === "wow" ? `<ellipse cx="50" cy="64" rx="4" ry="5" fill="#B4483C"/><ellipse cx="50" cy="66" rx="2.4" ry="2.2" fill="#F58C7E"/>` : `<path d="M45 63q5 5 10 0" stroke="${LINE}" stroke-width="2" fill="none" stroke-linecap="round"/>`}
      <path d="M50 74c-13 0-22 8-24 20h48c-2-12-11-20-24-20z" fill="${c.dress}"/>
      <path d="M50 74c-5 0-8 2-10 5h20c-2-3-5-5-10-5z" fill="${c.dress2}"/>
      <circle cx="42" cy="88" r="2.4" fill="#FFF" opacity=".8"/><circle cx="58" cy="88" r="2.4" fill="#FFF" opacity=".8"/>
    </g>`;
  }

  function svg(id, size, mood) {
    const body = id === "trio"
      ? `<g transform="translate(2,16) scale(0.86)">${kid("gyeol", mood)}</g><g transform="translate(58,16) scale(0.86)">${kid("seol", mood)}</g><g transform="translate(30,0) scale(0.98)">${kid("yul", mood)}</g>`
      : kid(id, mood);
    const vb = id === "trio" ? "0 0 160 120" : "0 0 100 120";
    return `<svg class="v11-kid" viewBox="${vb}" width="${size}" height="${Math.round(size * (id === "trio" ? 0.75 : 1.2))}" aria-hidden="true">${body}</svg>`;
  }

  /* 봇교사(존) 로봇 — 기존 PNG와 같은 얼굴 톤의 간단 SVG */
  function bot(size) {
    return `<svg viewBox="0 0 100 120" width="${size}" height="${Math.round(size * 1.2)}" aria-hidden="true">
      <rect x="46" y="6" width="8" height="12" rx="4" fill="#8FB2FF"/><circle cx="50" cy="6" r="5" fill="#2B5CE6"/>
      <rect x="18" y="22" width="64" height="56" rx="22" fill="#E8F0FF" stroke="#2B5CE6" stroke-width="3"/>
      <circle cx="37" cy="48" r="7" fill="#2B5CE6"/><circle cx="63" cy="48" r="7" fill="#2B5CE6"/>
      <circle cx="39" cy="46" r="2.4" fill="#fff"/><circle cx="65" cy="46" r="2.4" fill="#fff"/>
      <path d="M40 62q10 8 20 0" stroke="#2B5CE6" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="24" y="80" width="52" height="30" rx="12" fill="#2B5CE6"/>
      <rect x="40" y="88" width="20" height="14" rx="5" fill="#8FB2FF"/>
      <path d="M18 90L6 100" stroke="#2B5CE6" stroke-width="4" stroke-linecap="round"/><circle cx="6" cy="102" r="4" fill="#2B5CE6"/>
    </svg>`;
  }

  window.OLV11CHAR = { svg, bot, COLORS };
})();
