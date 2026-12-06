/* ==========================================================
   삼둥올백 v12 도서관 — 표지 · 삽화 생성기
   · 책마다 다른 팔레트 · 문양 · 제목 배치로 2:3 표지를 그립니다.
   · 외부 이미지 없이 SVG로만 그려 저작권 문제가 없습니다.
   ========================================================== */
(function () {
  "use strict";
  const O = (window.OLLIB = window.OLLIB || {});

  /* ---------------- 팔레트 ---------------- */
  const PAL = {
    ochre:   { bg: "#C08A3E", bg2: "#7E5218", ink: "#FFF6E2", ac: "#4A2E10", paper: "#FBF3E2" },
    crimson: { bg: "#9E3A34", bg2: "#5F1B18", ink: "#FFF3E8", ac: "#3F120F", paper: "#FBEDE6" },
    navy:    { bg: "#2C3E63", bg2: "#131F36", ink: "#F3F0E4", ac: "#0B1424", paper: "#EEF1F7" },
    forest:  { bg: "#3E5B43", bg2: "#1E3024", ink: "#F4F0DE", ac: "#142117", paper: "#EDF1E8" },
    plum:    { bg: "#6B3B5B", bg2: "#3F1F34", ink: "#FBEFE6", ac: "#2A1122", paper: "#F6ECF2" },
    sand:    { bg: "#D9C49E", bg2: "#B08F5C", ink: "#3A2C18", ac: "#6B4E28", paper: "#FBF6EA" },
    sky:     { bg: "#9FC1DC", bg2: "#6D97BD", ink: "#17324A", ac: "#2E5473", paper: "#EEF5FB" },
    moss:    { bg: "#7A8450", bg2: "#4E5730", ink: "#FBF6E4", ac: "#333A1F", paper: "#F5F6E7" },
    clay:    { bg: "#B4674A", bg2: "#7A3A26", ink: "#FFEFE4", ac: "#4A2113", paper: "#FAEEE7" },
    teal:    { bg: "#2F6D6A", bg2: "#174340", ink: "#E9F6F2", ac: "#0C2B29", paper: "#E9F4F1" },
    charcoal:{ bg: "#3A3A3E", bg2: "#1E1E22", ink: "#F1EFE8", ac: "#111114", paper: "#F1F1EF" },
    rose:    { bg: "#C77B87", bg2: "#95505C", ink: "#FFF4F2", ac: "#5E2A33", paper: "#FBEDEF" },
    indigo:  { bg: "#3B3F72", bg2: "#22254A", ink: "#EFEDF9", ac: "#141630", paper: "#EFEEF8" },
    mustard: { bg: "#C9A227", bg2: "#8A6B0E", ink: "#2E2405", ac: "#4F3D05", paper: "#FBF4DA" },
    coral:   { bg: "#EF7A63", bg2: "#C4513B", ink: "#FFF7F2", ac: "#7A2A1C", paper: "#FFF0EB" },
    violet:  { bg: "#7C5BA8", bg2: "#523577", ink: "#FBF6FF", ac: "#33204D", paper: "#F4EEFB" },
    mint:    { bg: "#79BFA9", bg2: "#4A9380", ink: "#0F3B31", ac: "#1F5D4D", paper: "#EBF7F2" },
    butter:  { bg: "#F2D27A", bg2: "#D3AE4E", ink: "#40320C", ac: "#6B5416", paper: "#FDF8E4" },
    slate:   { bg: "#5E7186", bg2: "#3B4A5B", ink: "#F0F4F8", ac: "#222D38", paper: "#EDF1F5" },
    peach:   { bg: "#E9A88C", bg2: "#C07C60", ink: "#3F2318", ac: "#6A3A28", paper: "#FCF0E9" },
    inkblack:{ bg: "#171A21", bg2: "#0A0C10", ink: "#E8E2CF", ac: "#C9A227", paper: "#F0EDE2" },
    cream:   { bg: "#F0E6D2", bg2: "#DCCDB0", ink: "#3B3020", ac: "#8A6B3A", paper: "#FDFAF2" }
  };

  /* ---------------- 문양 (100x100, 선 중심) ---------------- */
  const ST = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const M = {
    windmill: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M44 92 L50 40 L56 92 Z"/><path d="M42 92 h16"/>
      <path d="M50 42 L50 8"/><path d="M50 42 L82 60"/><path d="M50 42 L18 60"/><path d="M50 42 L50 76"/>
      <path d="M50 42 L68 14"/><path d="M50 42 L32 14"/><path d="M50 42 L14 34"/><path d="M50 42 L86 34"/>
      <circle cx="50" cy="42" r="3.5"/><path d="M20 92 h60"/></g>`,
    ship: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M18 70 h64 l-10 16 H28 Z"/><path d="M50 70 V18"/><path d="M50 22 L80 62 H50 Z"/><path d="M50 26 L26 62 H50 Z"/>
      <path d="M12 90 q10 -6 20 0 t20 0 t20 0 t20 0"/><path d="M50 18 l8 -6"/></g>`,
    sword: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M50 8 L56 70 L50 80 L44 70 Z"/><path d="M32 62 h36"/><path d="M50 80 v12"/><circle cx="50" cy="94" r="4"/>
      <path d="M50 26 v34" opacity=".5"/><path d="M24 48 l-8 -8 M76 48 l8 -8" opacity=".6"/></g>`,
    rose: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M50 44 c-8 -2 -12 -10 -8 -16 c4 -6 14 -6 18 1 c4 7 0 14 -6 16 c8 3 14 10 12 18 c-2 8 -12 12 -20 8 c-8 -4 -10 -14 -4 -20 c4 -4 10 -5 14 -2"/>
      <path d="M50 71 V92"/><path d="M50 80 c-10 2 -16 -2 -18 -8 c8 -2 14 1 18 6"/><path d="M50 86 c10 2 16 -2 18 -8 c-8 -2 -14 1 -18 6"/></g>`,
    moon: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M62 20 a32 32 0 1 0 0 60 a26 26 0 1 1 0 -60 Z"/><path d="M74 24 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z"/>
      <path d="M84 56 l1.4 4 4 1.4 -4 1.4 -1.4 4 -1.4 -4 -4 -1.4 4 -1.4 Z"/><circle cx="28" cy="30" r="1.6" fill="${c}"/><circle cx="22" cy="62" r="1.2" fill="${c}"/></g>`,
    star: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M50 12 L60 40 L90 42 L66 60 L74 88 L50 71 L26 88 L34 60 L10 42 L40 40 Z"/>
      <circle cx="50" cy="52" r="40" opacity=".35"/><circle cx="50" cy="52" r="30" opacity=".2"/></g>`,
    mountain: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M6 82 L34 34 L50 58 L64 24 L94 82 Z"/><path d="M64 24 l-6 10 h12 Z"/><path d="M34 34 l-5 8 h10 Z"/>
      <path d="M4 88 h92"/><circle cx="76" cy="22" r="6"/></g>`,
    tree: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M50 92 V56"/><path d="M50 68 l-12 -10 M50 74 l12 -12"/>
      <path d="M50 14 c14 0 24 10 24 22 c0 12 -10 20 -24 20 c-14 0 -24 -8 -24 -20 c0 -12 10 -22 24 -22 Z"/>
      <path d="M22 92 h56"/><path d="M38 40 c4 -6 8 -8 12 -8" opacity=".5"/></g>`,
    lantern: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M50 8 v10"/><path d="M34 26 h32 l6 34 h-44 Z"/><path d="M28 60 h44"/><path d="M40 66 h20 l-4 10 h-12 Z"/>
      <path d="M50 76 v10"/><path d="M22 26 h12 M66 26 h12" opacity=".6"/><path d="M42 38 v14 M50 38 v14 M58 38 v14" opacity=".45"/></g>`,
    bird: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M10 58 c14 -12 22 -12 34 0 c10 -12 20 -14 34 -2"/><path d="M44 58 c-4 10 -2 20 6 26 c8 -6 10 -16 6 -26"/>
      <path d="M56 84 l8 8 M50 84 l-6 8" opacity=".7"/><path d="M76 40 c2 -6 6 -8 12 -8" opacity=".5"/></g>`,
    key: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <circle cx="32" cy="34" r="16"/><circle cx="32" cy="34" r="5"/><path d="M42 46 L80 84"/><path d="M70 74 l8 -8"/><path d="M78 82 l8 -8"/>
      <path d="M20 22 l6 6" opacity=".5"/></g>`,
    castle: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M12 88 V42 h12 v-8 h8 v8 h8 V30 h8 v-8 h8 v8 h8 V42 h12 V88 Z"/><path d="M8 88 h84"/>
      <path d="M44 88 V66 a6 6 0 0 1 12 0 V88"/><path d="M22 56 h6 v8 h-6 Z M72 56 h6 v8 h-6 Z" opacity=".6"/>
      <path d="M32 30 V18 h6 v12" opacity=".8"/></g>`,
    crown: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M14 74 L20 34 L36 52 L50 26 L64 52 L80 34 L86 74 Z"/><path d="M14 82 h72"/>
      <circle cx="20" cy="30" r="4"/><circle cx="50" cy="22" r="4"/><circle cx="80" cy="30" r="4"/>
      <path d="M30 62 h40" opacity=".5"/></g>`,
    letter: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <rect x="12" y="26" width="76" height="52" rx="3"/><path d="M12 30 L50 58 L88 30"/><path d="M48 62 h20 l-3 14 h-14 Z" opacity=".9"/>
      <path d="M28 70 h10 M62 70 h10" opacity=".4"/></g>`,
    hourglass: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M26 10 h48 M26 90 h48"/><path d="M30 10 v8 c0 18 20 24 20 32 c0 -8 20 -14 20 -32 v-8"/>
      <path d="M30 90 v-8 c0 -18 20 -24 20 -32 c0 8 20 14 20 32 v8"/><path d="M40 84 h20" opacity=".6"/>
      <path d="M34 20 h32" opacity=".4"/></g>`,
    compass: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="30" opacity=".4"/><path d="M50 18 v8 M50 74 v8 M18 50 h8 M74 50 h8"/>
      <path d="M50 50 L66 28 L56 56 Z"/><circle cx="50" cy="50" r="3"/><path d="M34 68 l8 -8" opacity=".5"/></g>`,
    whale: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M14 56 c0 -14 16 -24 34 -24 c20 0 30 10 34 18 c-8 12 -18 18 -34 18 c-18 0 -34 -4 -34 -12 Z"/>
      <path d="M82 50 c8 -8 12 -6 10 2 c-2 8 -8 10 -12 6"/><path d="M26 58 q6 4 12 0"/><circle cx="34" cy="46" r="2.2" fill="${c}"/>
      <path d="M46 30 c0 -12 2 -16 4 -20 M50 26 c-4 -8 -8 -10 -12 -10 M50 26 c4 -8 8 -10 12 -10" opacity=".8"/></g>`,
    train: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <rect x="14" y="40" width="52" height="34" rx="4"/><path d="M66 46 h14 v28 h-14"/><path d="M20 40 V24 h18 v16"/>
      <circle cx="30" cy="80" r="7"/><circle cx="48" cy="80" r="7"/><circle cx="70" cy="80" r="7"/>
      <path d="M8 88 h84"/><path d="M24 30 c6 -8 10 -10 16 -10 M26 26 c8 -6 14 -8 20 -6" opacity=".6"/></g>`,
    rocket: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M50 8 c12 12 16 26 16 40 v18 H34 V48 c0 -14 4 -28 16 -40 Z"/><circle cx="50" cy="40" r="7"/>
      <path d="M34 50 l-12 14 v10 l12 -6 M66 50 l12 14 v10 l-12 -6"/><path d="M42 66 l-4 20 l12 -8 l12 8 l-4 -20"/></g>`,
    microscope: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M40 12 h14 v10 H40 Z"/><path d="M44 22 v22 l-10 10"/><path d="M48 22 l14 10 -8 16"/>
      <path d="M34 54 h32"/><path d="M30 62 h40 v8 H30 Z"/><path d="M24 88 h52"/><path d="M36 70 v18"/><circle cx="62" cy="44" r="3" opacity=".6"/></g>`,
    quill: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M78 14 c-20 4 -34 20 -40 40 l-4 16 16 -4 c20 -6 32 -20 28 -52 Z"/><path d="M34 70 L18 88"/>
      <path d="M44 52 c8 -8 16 -14 26 -20" opacity=".6"/><path d="M38 60 c6 -2 12 -2 18 2" opacity=".5"/></g>`,
    bell: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M50 14 c-14 0 -22 12 -22 28 c0 18 -6 24 -10 28 h64 c-4 -4 -10 -10 -10 -28 c0 -16 -8 -28 -22 -28 Z"/>
      <path d="M50 14 v-6"/><circle cx="50" cy="78" r="5"/><path d="M30 62 c2 -12 2 -22 0 -30" opacity=".5"/></g>`,
    gate: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M16 90 V40 h68 V90"/><path d="M8 40 h84 l-6 -14 H14 Z"/><path d="M36 90 V58 a14 14 0 0 1 28 0 V90"/>
      <path d="M22 52 h6 v8 h-6 Z M72 52 h6 v8 h-6 Z" opacity=".6"/><path d="M14 90 h72"/></g>`,
    scroll: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M24 18 h52 v58 h-52 Z"/><path d="M24 18 c-6 0 -8 4 -8 8 s4 8 8 8 M76 76 c6 0 8 -4 8 -8 s-4 -8 -8 -8"/>
      <path d="M34 32 h32 M34 42 h32 M34 52 h22 M34 62 h28" opacity=".55"/><circle cx="50" cy="72" r="4" opacity=".3"/></g>`,
    sun: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <circle cx="50" cy="50" r="20"/><path d="M50 12 v10 M50 78 v10 M12 50 h10 M78 50 h10 M23 23 l7 7 M70 70 l7 7 M77 23 l-7 7 M30 70 l-7 7"/></g>`,
    wave: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M6 40 q12 -12 24 0 t24 0 t24 0 t16 0"/><path d="M6 58 q12 -12 24 0 t24 0 t24 0 t16 0"/><path d="M6 76 q12 -12 24 0 t24 0 t24 0 t16 0" opacity=".6"/>
      <circle cx="74" cy="22" r="7"/></g>`,
    flower: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <circle cx="50" cy="46" r="8"/><path d="M50 38 c-4 -14 4 -22 8 -22 c4 8 2 18 -4 22 M58 46 c14 -4 22 4 22 8 c-8 4 -18 2 -22 -4 M50 54 c4 14 -4 22 -8 22 c-4 -8 -2 -18 4 -22 M42 46 c-14 4 -22 -4 -22 -8 c8 -4 18 -2 22 4"/>
      <path d="M50 70 v22"/><path d="M50 80 c-8 0 -12 -4 -12 -10 c8 0 12 4 12 10"/></g>`,
    crane: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M22 74 c4 -26 22 -44 44 -46"/><path d="M66 28 c8 -2 14 2 16 10 c-6 2 -12 0 -16 -4"/>
      <path d="M66 28 l-6 -10"/><path d="M30 60 c10 4 16 12 16 24"/><path d="M22 74 l-8 14 M26 74 l2 16" opacity=".7"/><path d="M46 56 c8 -8 18 -12 28 -14" opacity=".5"/></g>`,
    drum: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <ellipse cx="50" cy="30" rx="26" ry="9"/><path d="M24 30 v34 c0 5 12 9 26 9 s26 -4 26 -9 V30"/><path d="M24 40 c0 5 12 9 26 9 s26 -4 26 -9" opacity=".45"/>
      <path d="M28 20 L18 6 M72 20 L82 6"/><circle cx="16" cy="4" r="3"/></g>`,
    kite: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M50 8 L78 44 L50 82 L22 44 Z"/><path d="M50 8 V82 M22 44 H78"/><path d="M50 82 c-8 8 6 12 0 18" opacity=".8"/>
      <path d="M44 30 c4 -3 8 -3 12 0" opacity=".5"/></g>`,
    cup: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M22 34 h48 v20 c0 16 -10 26 -24 26 s-24 -10 -24 -26 Z"/><path d="M70 40 h10 a8 8 0 0 1 0 16 h-10"/>
      <path d="M18 88 h64"/><path d="M38 24 c0 -6 4 -8 4 -14 M52 24 c0 -6 4 -8 4 -14" opacity=".6"/></g>`,
    feather: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <path d="M72 12 c-24 8 -40 30 -46 58 l-4 18 18 -4 c28 -8 40 -30 32 -72 Z"/><path d="M24 84 L56 52"/>
      <path d="M56 32 l6 10 M48 42 l8 10 M42 54 l8 8" opacity=".55"/></g>`,
    mountainmoon: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <circle cx="62" cy="30" r="14"/><path d="M6 84 L36 40 L52 62 L66 44 L94 84 Z"/><path d="M4 90 h92"/><path d="M36 40 l-6 10 h12 Z" opacity=".6"/></g>`,
    sea: (c, w) => `<g ${ST} stroke="${c}" stroke-width="${w}">
      <circle cx="50" cy="34" r="12"/><path d="M4 62 q12 -10 24 0 t24 0 t24 0 t20 0"/><path d="M4 76 q12 -10 24 0 t24 0 t24 0 t20 0" opacity=".7"/>
      <path d="M4 90 q12 -10 24 0 t24 0 t24 0 t20 0" opacity=".45"/></g>`
  };

  function motif(name, color, width) {
    const f = M[name] || M.star;
    return f(color, width || 2);
  }

  /* ---------------- 글자 배치 ---------------- */
  function wrapText(text, per, max) {
    const t = String(text || "").replace(/\s+/g, " ").trim();
    // 띄어쓰기 우선, 없으면 글자 수로 자름
    const lines = [];
    let rest = t;
    while (rest && lines.length < max) {
      if (rest.length <= per) { lines.push(rest); rest = ""; break; }
      let cut = rest.lastIndexOf(" ", per);
      if (cut < Math.max(2, per - 4)) cut = per;
      lines.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) lines[lines.length - 1] = lines[lines.length - 1].replace(/.$/, "…");
    return lines;
  }

  /* ---------------- 표지 (200x300 = 2:3) ----------------
     · 도서관 제일 앞 책들과 같은 '따뜻한 클래식 일러스트' 표지로 72권을 통일합니다.
     · 책마다 다른 장면(팔레트 · 산 · 언덕 · 소품 실루엣)을 SVG로 직접 그려 넣고,
       그림 위에 명조 제목과 금장 테두리를 얹어 옛 동화책·위인전 표지처럼 만들었습니다.
  ---------------------------------------------------------- */
  const SCENE_FIG = {
    sea: "ship", river: "ship", storm: "ship", mountain: "mountain", forest: "pine",
    city: "house", castle: "tower", room: "house", desk: "reader", field: "windmill",
    garden: "flower", night: "star"
  };

  function coverScene(b, sp, uid, groundY) {
    const a = b.art || {};
    const scene = a.scene || "field";
    const water = scene === "sea" || scene === "river" || scene === "storm";
    const nightish = a.pal === "night";
    const h1 = groundY - 96;                 // 먼 산등성이
    const h2 = groundY - 64;                 // 중간 언덕
    const figs = (a.fig || []).slice(0, 2);
    const xs = figs.length > 1 ? [62, 142] : [102];
    let figSvg = "";
    if (!figs.length) {
      const t = SCENE_FIG[scene] || "star";
      figSvg = `<g transform="translate(102,${groundY}) scale(.6) translate(-50,-100)" opacity=".92" fill="${sp.dark}">${figure(t, sp.dark)}</g>`;
    } else {
      figs.forEach((f, i) => {
        const sx = xs[i] != null ? xs[i] : 102;
        const sz = Math.max(58, Math.min(106, (f.s || 46) * 1.75));
        figSvg += `<g transform="translate(${sx},${groundY}) scale(${(sz / 100).toFixed(3)}) translate(-50,-100)" opacity="${f.o != null ? f.o : 0.96}" fill="${f.c || sp.dark}">${figure(f.t, f.c || sp.dark)}</g>`;
      });
    }
    const birds = nightish
      ? `<g fill="${sp.sun}" opacity=".7"><circle cx="38" cy="92" r="1.2"/><circle cx="66" cy="110" r=".9"/><circle cx="112" cy="86" r="1.3"/><circle cx="150" cy="104" r=".9"/></g>`
      : `<g fill="none" stroke="${sp.dark}" stroke-width="1.1" stroke-linecap="round" opacity=".38">
           <path d="M28 104 q5 -5 10 0 q5 -5 10 0"/><path d="M52 92 q4 -4 8 0 q4 -4 8 0"/>
           <path d="M136 96 q4 -4 8 0 q4 -4 8 0"/><path d="M158 84 q4 -4 8 0 q4 -4 8 0"/></g>`;
    const stipple = (cx, cy, n, r, op) => {
      let g = "";
      for (let k = 0; k < n; k++) {
        const ang = (k * 2.39996);
        const rad = r * Math.sqrt((k + 0.5) / n);
        g += `<circle cx="${(cx + Math.cos(ang) * rad).toFixed(1)}" cy="${(cy + Math.sin(ang) * rad * 0.45).toFixed(1)}" r="${(k % 3 ? 1.5 : 1).toFixed(1)}"/>`;
      }
      return `<g fill="${sp.snow}" opacity="${op}">${g}</g>`;
    };
    return `
      <rect width="200" height="300" fill="url(#sky${uid})"/>
      <g opacity=".85"><circle cx="166" cy="46" r="34" fill="url(#glow${uid})"/></g>
      <circle cx="166" cy="46" r="15" fill="${sp.sun}"/>
      ${nightish ? `<circle cx="171" cy="42" r="12.5" fill="url(#sky${uid})" opacity=".92"/>` : ""}
      <g fill="#FFFFFF" opacity=".34">
        <ellipse cx="54" cy="86" rx="24" ry="8"/><ellipse cx="70" cy="80" rx="14" ry="6"/>
        <ellipse cx="128" cy="118" rx="18" ry="5.5" opacity=".65"/>
      </g>
      ${birds}
      <path d="M0 ${h1 + 20} C 12 ${h1 + 12} 20 ${h1 - 14} 33 ${h1 - 24} C 44 ${h1 - 33} 52 ${h1 - 2} 64 ${h1 + 6} C 78 ${h1 + 16} 90 ${h1 - 26} 103 ${h1 - 34} C 115 ${h1 - 41} 124 ${h1 - 2} 138 ${h1 + 8} C 152 ${h1 + 18} 164 ${h1 - 20} 176 ${h1 - 28} C 187 ${h1 - 35} 194 ${h1 - 6} 200 ${h1 + 2} L200 300 L0 300 Z" fill="${sp.hill}"/>
      <rect x="0" y="${h1 + 2}" width="200" height="30" fill="url(#haze${uid})"/>
      ${stipple(100, h1 + 6, 22, 78, .13)}
      <path d="M0 ${h2 + 16} C 34 ${h2 - 8} 66 ${h2 + 18} 102 ${h2 + 4} C 136 ${h2 - 12} 168 ${h2 + 16} 200 ${h2 + 2} L200 300 L0 300 Z" fill="${sp.land}"/>
      ${stipple(96, h2 + 16, 24, 70, .12)}
      ${water
        ? `<rect x="0" y="${h2 + 26}" width="200" height="${300 - h2 - 26}" fill="${sp.water}"/>
           <g stroke="${sp.snow}" stroke-width="1.5" opacity=".4" stroke-linecap="round" fill="none">
             <path d="M10 ${h2 + 46} q14 -6 28 0 t28 0"/><path d="M100 ${h2 + 40} q14 -6 28 0 t28 0"/>
             <path d="M24 ${h2 + 64} q16 -7 32 0 t32 0"/><path d="M112 ${h2 + 72} q14 -6 28 0 t28 0"/>
             <path d="M40 ${h2 + 94} q16 -7 32 0 t32 0" opacity=".7"/>
           </g>`
        : `<path d="M0 ${h2 + 40} C 44 ${h2 + 20} 92 ${h2 + 46} 132 ${h2 + 30} C 164 ${h2 + 16} 184 ${h2 + 38} 200 ${h2 + 32} L200 300 L0 300 Z" fill="${sp.dark}" opacity=".55"/>`}
      <path d="M0 ${groundY - 4} C 40 ${groundY - 16} 76 ${groundY + 2} 108 ${groundY - 6} C 144 ${groundY - 15} 172 ${groundY - 2} 200 ${groundY - 8} L200 300 L0 300 Z" fill="${sp.dark}" opacity=".9"/>
      <g stroke="${sp.snow}" stroke-width="1" opacity=".22" stroke-linecap="round">
        <path d="M14 ${groundY + 8} l4 -8 M22 ${groundY + 10} l3 -7 M180 ${groundY + 6} l-4 -8 M172 ${groundY + 9} l-3 -7"/>
      </g>
      <g opacity=".92">
        <g transform="translate(16,${groundY - 2}) scale(.5) translate(-50,-100)" fill="${sp.dark}">${figure("pine", sp.dark)}</g>
        <g transform="translate(186,${groundY - 8}) scale(.34) translate(-50,-100)" fill="${sp.dark}" opacity=".9">${figure("pine", sp.dark)}</g>
      </g>
      ${figSvg}
      <rect width="200" height="300" fill="url(#vig${uid})"/>
      <g opacity=".5"><rect x="9" y="9" width="182" height="282" fill="none" stroke="${sp.paper}" stroke-width=".8"/>
        <rect x="12" y="12" width="176" height="276" fill="none" stroke="${sp.paper}" stroke-width=".4" opacity=".7"/></g>
      <g stroke="${sp.paper}" stroke-width=".8" opacity=".55" fill="none">
        <path d="M9 9 h7 v2 h-5 v5 h-2 Z"/><path d="M191 9 h-7 v2 h5 v5 h2 Z"/>
        <path d="M9 291 h7 v-2 h-5 v-5 h-2 Z"/><path d="M191 291 h-7 v-2 h5 v-5 h2 Z"/>
      </g>`;
  }

  function cover(b) {
    const cv = b.cover || {};
    const p = PAL[cv.p] || PAL.navy;
    const a = b.art || {};
    const sp = SCENE_PAL[a.pal] || SCENE_PAL.day;
    const uid = "c" + String(b.id).replace(/[^a-zA-Z0-9]/g, "");
    const lines = (cv.tt && cv.tt.length ? cv.tt : wrapText(b.title, b.title.length > 9 ? 6 : 5, 3)).slice(0, 3);
    const cat = (O.CATS || []).find((c) => c.id === b.cat);
    const series = cv.series || "삼둥 문고";
    const serif = "'Nanum Myeongjo','Noto Serif KR',serif";
    const maxLen = lines.reduce((m, x) => Math.max(m, x.length), 1);
    const fs = Math.max(14, Math.min(lines.length >= 3 ? 19 : lines.length === 2 ? 22 : 25, Math.floor(158 / (maxLen * 1.02))));
    const step = Math.round(fs * 1.18);
    const ink = sp.dark;
    const groundY = 246;
    const first = 52;
    const authorY = first + (lines.length - 1) * step + 20;
    const defs = `<defs>
        <linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${sp.paper}"/><stop offset=".42" stop-color="${sp.sky}"/><stop offset="1" stop-color="${sp.sky}"/>
        </linearGradient>
        <radialGradient id="glow${uid}" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="${sp.sun}" stop-opacity=".6"/><stop offset="1" stop-color="${sp.sun}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="vig${uid}" cx=".5" cy=".45" r=".8">
          <stop offset=".52" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#241605" stop-opacity=".22"/>
        </radialGradient>
        <linearGradient id="top${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${sp.paper}" stop-opacity=".78"/><stop offset="1" stop-color="${sp.paper}" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="haze${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${sp.paper}" stop-opacity="0"/><stop offset="1" stop-color="${sp.paper}" stop-opacity=".34"/>
        </linearGradient>
      </defs>`;
    return `<svg class="lib-cover-svg" viewBox="0 0 200 300" role="img" aria-label="${esc(b.title)} 표지">
      ${defs}
      ${coverScene(b, sp, uid, groundY)}
      <rect x="0" y="0" width="200" height="${Math.max(96, authorY + 16)}" fill="url(#top${uid})"/>
      <rect x="0" y="0" width="5" height="300" fill="#000" opacity=".16"/>
      <rect x="5" y="0" width="1" height="300" fill="${sp.paper}" opacity=".3"/>
      <text x="100" y="26" text-anchor="middle" font-family="${serif}" font-size="5.8" letter-spacing="2.4" fill="${ink}" opacity=".78">${esc(series)}</text>
      <line x1="76" y1="31" x2="124" y2="31" stroke="${ink}" stroke-width=".5" opacity=".42"/>
      ${lines.map((ln, i) => `<text x="100" y="${first + i * step}" text-anchor="middle" font-family="${serif}" font-weight="700" font-size="${fs}" fill="${ink}" letter-spacing="-1" paint-order="stroke" stroke="${sp.paper}" stroke-width="2.6" stroke-opacity=".55">${esc(ln)}</text>`).join("")}
      <line x1="72" y1="${authorY - 10}" x2="128" y2="${authorY - 10}" stroke="${ink}" stroke-width=".4" opacity=".34"/>
      <text x="100" y="${authorY}" text-anchor="middle" font-family="${serif}" font-size="7" fill="${ink}" opacity=".86" paint-order="stroke" stroke="${sp.paper}" stroke-width="2" stroke-opacity=".45">${esc(shortAuthor(b.author))}</text>
      </svg>`;
  }

  function shortAuthor(a) {
    const s = String(a || "").replace(/\s*지음$/, "").split(/[·,]/)[0].trim();
    return s.length > 16 ? s.slice(0, 15) + "…" : s;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------------- 삽화 (장면, 320x180) ---------------- */
  const SCENES = {
    sea: (p) => `<rect width="320" height="180" fill="${p.sky}"/><circle cx="248" cy="46" r="26" fill="${p.sun}" opacity=".9"/>
      <path d="M0 108 q40 -14 80 0 t80 0 t80 0 t80 0 V180 H0 Z" fill="${p.water}"/>
      <path d="M0 132 q40 -12 80 0 t80 0 t80 0 t80 0 V180 H0 Z" fill="${p.water2}"/>
      <path d="M0 156 q40 -10 80 0 t80 0 t80 0 t80 0 V180 H0 Z" fill="${p.land}"/>
      <path d="M96 108 h56 l-8 16 h-40 Z" fill="${p.dark}"/><path d="M124 108 V62" stroke="${p.dark}" stroke-width="3"/>
      <path d="M124 66 L164 104 H124 Z" fill="${p.art}" opacity=".95"/><path d="M124 70 L96 104 H124 Z" fill="${p.art}" opacity=".7"/>`,
    castle: (p) => `<rect width="320" height="180" fill="${p.sky}"/><circle cx="70" cy="44" r="20" fill="${p.sun}" opacity=".85"/>
      <path d="M0 128 L64 92 L128 128 L200 84 L266 128 L320 108 V180 H0 Z" fill="${p.hill}"/>
      <path d="M0 150 q60 -16 120 0 t120 0 t80 0 V180 H0 Z" fill="${p.land}"/>
      <g fill="${p.dark}"><rect x="196" y="84" width="72" height="52"/><rect x="206" y="66" width="14" height="70"/><rect x="246" y="66" width="14" height="70"/>
      <path d="M206 66 l7 -12 7 12 Z"/><path d="M246 66 l7 -12 7 12 Z"/><rect x="226" y="104" width="12" height="32"/></g>
      <g fill="${p.dark}"><path d="M28 146 c0 -20 12 -34 30 -34 c18 0 30 14 30 34 Z"/><rect x="56" y="144" width="4" height="20"/></g>`,
    mountain: (p) => `<rect width="320" height="180" fill="${p.sky}"/><circle cx="252" cy="40" r="18" fill="${p.sun}" opacity=".9"/>
      <path d="M0 180 L78 66 L132 132 L188 52 L268 180 Z" fill="${p.hill}"/>
      <path d="M188 52 l-14 24 h28 Z" fill="${p.snow}"/><path d="M78 66 l-12 22 h24 Z" fill="${p.snow}" opacity=".9"/>
      <path d="M0 180 L60 118 L120 180 Z" fill="${p.land}"/><path d="M0 180 h320 v-18 q-80 -14 -160 0 t-160 0 Z" fill="${p.land}" opacity=".9"/>
      <g fill="${p.dark}"><path d="M150 180 v-28 M150 160 l-8 -10 M150 166 l10 -12" stroke="${p.dark}" stroke-width="2.4"/></g>`,
    forest: (p) => `<rect width="320" height="180" fill="${p.sky}"/>
      <path d="M0 180 V96 L320 78 V180 Z" fill="${p.land}" opacity=".35"/>
      <g fill="${p.hill}"><path d="M30 180 V96 l22 -34 22 34 v84 Z"/><path d="M108 180 V80 l26 -40 26 40 v100 Z"/><path d="M208 180 V100 l22 -34 22 34 v80 Z"/><path d="M282 180 V86 l20 -32 20 32 v94 Z"/></g>
      <path d="M0 168 q80 -22 160 0 t160 0 V180 H0 Z" fill="${p.dark}" opacity=".85"/>
      <circle cx="252" cy="40" r="14" fill="${p.sun}" opacity=".7"/>`,
    room: (p) => `<rect width="320" height="180" fill="${p.sky}"/>
      <rect x="0" y="120" width="320" height="60" fill="${p.land}"/>
      <rect x="34" y="30" width="86" height="68" fill="${p.sun}" opacity=".55"/><path d="M77 30 v68 M34 64 h86" stroke="${p.dark}" stroke-width="2" opacity=".5"/>
      <rect x="180" y="42" width="104" height="78" rx="3" fill="${p.hill}"/><path d="M186 100 h92" stroke="${p.dark}" stroke-width="2" opacity=".5"/>
      <g fill="${p.dark}"><rect x="196" y="118" width="72" height="8"/><rect x="200" y="126" width="4" height="26"/><rect x="260" y="126" width="4" height="26"/>
      <path d="M206 80 c10 -10 22 -10 32 0" stroke="${p.dark}" stroke-width="2.5" fill="none"/></g>
      <circle cx="236" cy="56" r="10" fill="${p.land}" opacity=".8"/>`,
    night: (p) => `<rect width="320" height="180" fill="${p.night}"/>
      <circle cx="248" cy="40" r="18" fill="${p.sun}" opacity=".95"/><circle cx="240" cy="36" r="16" fill="${p.night}"/>
      <g fill="${p.sun}" opacity=".8"><circle cx="60" cy="34" r="1.6"/><circle cx="96" cy="58" r="1.3"/><circle cx="150" cy="28" r="1.8"/><circle cx="190" cy="66" r="1.2"/><circle cx="286" cy="70" r="1.4"/></g>
      <path d="M0 180 V124 L70 100 L140 126 L210 96 L280 126 L320 110 V180 Z" fill="${p.dark}"/>
      <path d="M0 180 v-26 q80 -14 160 0 t160 0 V180 Z" fill="${p.land}"/>
      <g><rect x="146" y="132" width="8" height="14" fill="${p.sun}" opacity=".9"/><circle cx="150" cy="148" r="10" fill="${p.sun}" opacity=".18"/></g>`,
    city: (p) => `<rect width="320" height="180" fill="${p.sky}"/><circle cx="58" cy="38" r="20" fill="${p.sun}" opacity=".85"/>
      <g fill="${p.hill}"><rect x="0" y="92" width="46" height="88"/><rect x="52" y="72" width="38" height="108"/><rect x="96" y="100" width="52" height="80"/><rect x="154" y="60" width="40" height="120"/><rect x="200" y="88" width="56" height="92"/><rect x="262" y="70" width="58" height="110"/></g>
      <g fill="${p.sun}" opacity=".55"><rect x="60" y="84" width="6" height="8"/><rect x="72" y="84" width="6" height="8"/><rect x="162" y="72" width="6" height="10"/><rect x="176" y="72" width="6" height="10"/><rect x="210" y="100" width="6" height="8"/><rect x="228" y="100" width="6" height="8"/><rect x="274" y="84" width="6" height="10"/></g>
      <path d="M0 172 h320 v8 H0 Z" fill="${p.dark}" opacity=".5"/>`,
    field: (p) => `<rect width="320" height="180" fill="${p.sky}"/><circle cx="262" cy="38" r="22" fill="${p.sun}" opacity=".9"/>
      <path d="M0 118 q80 -24 160 0 t160 0 V180 H0 Z" fill="${p.hill}"/>
      <path d="M0 142 q80 -18 160 0 t160 0 V180 H0 Z" fill="${p.land}"/>
      <g stroke="${p.dark}" stroke-width="2" opacity=".55"><path d="M20 180 v-26 M40 180 v-20 M60 180 v-30 M260 180 v-24 M286 180 v-30"/></g>
      <g fill="${p.art}" opacity=".9"><circle cx="150" cy="150" r="4"/><circle cx="170" cy="146" r="3"/><circle cx="140" cy="158" r="3"/></g>`,
    storm: (p) => `<rect width="320" height="180" fill="${p.night}"/>
      <g fill="${p.dark}" opacity=".95"><path d="M0 74 q40 -30 80 -10 q30 -26 70 -4 q40 -18 70 6 q50 -6 100 10 V104 H0 Z"/></g>
      <path d="M0 120 q40 -16 80 0 t80 0 t80 0 t80 0 V180 H0 Z" fill="${p.water}"/>
      <path d="M0 146 q40 -14 80 0 t80 0 t80 0 t80 0 V180 H0 Z" fill="${p.water2}"/>
      <path d="M150 40 l-18 36 h18 l-12 34 34 -46 h-20 l14 -24 Z" fill="${p.sun}" opacity=".95"/>
      <path d="M84 112 h48 l-6 14 h-36 Z" fill="${p.land}" opacity=".9"/>`,
    river: (p) => `<rect width="320" height="180" fill="${p.sky}"/><circle cx="64" cy="40" r="18" fill="${p.sun}" opacity=".85"/>
      <path d="M0 180 V96 L80 74 L150 96 L320 66 V180 Z" fill="${p.hill}"/>
      <path d="M0 180 v-30 q120 -34 320 -18 V180 Z" fill="${p.water}"/>
      <path d="M0 168 q100 -22 320 -10 V180 H0 Z" fill="${p.water2}"/>
      <g fill="${p.dark}"><path d="M180 148 h44 l-6 10 h-32 Z"/><path d="M202 148 v-20"/></g>`,
    desk: (p) => `<rect width="320" height="180" fill="${p.sky}"/>
      <rect x="0" y="132" width="320" height="48" fill="${p.land}"/><rect x="0" y="126" width="320" height="8" fill="${p.hill}"/>
      <g><rect x="70" y="60" width="76" height="58" rx="2" fill="${p.paper}"/><path d="M78 74 h60 M78 84 h60 M78 94 h44" stroke="${p.dark}" stroke-width="2" opacity=".45"/>
      <rect x="66" y="56" width="84" height="8" rx="2" fill="${p.art}"/></g>
      <g><rect x="196" y="86" width="12" height="42" fill="${p.art}"/><path d="M202 86 c-6 -12 -4 -22 4 -26 c6 8 6 18 0 26" fill="${p.dark}"/></g>
      <circle cx="240" cy="112" r="12" fill="${p.sun}" opacity=".8"/>`,
    garden: (p) => `<rect width="320" height="180" fill="${p.sky}"/>
      <path d="M0 180 V120 q80 -20 160 0 t160 0 V180 Z" fill="${p.land}"/>
      <g fill="${p.hill}"><circle cx="40" cy="110" r="24"/><circle cx="76" cy="118" r="18"/><circle cx="262" cy="112" r="26"/><circle cx="292" cy="122" r="18"/></g>
      <g fill="${p.art}"><circle cx="120" cy="136" r="5"/><circle cx="150" cy="128" r="4"/><circle cx="184" cy="140" r="5"/><circle cx="214" cy="130" r="4"/></g>
      <path d="M60 180 v-30 M100 180 v-22 M240 180 v-26" stroke="${p.dark}" stroke-width="2" opacity=".4"/>
      <circle cx="270" cy="38" r="18" fill="${p.sun}" opacity=".85"/>`
  };

  const SCENE_PAL = {
    dawn: { sky: "#F4C9A3", sun: "#FFF0D2", water: "#8FB4C6", water2: "#6E93A8", land: "#5B6E63", hill: "#8A8A6A", dark: "#2F3A35", night: "#1B2430", art: "#D9633F", snow: "#FFF8EC", paper: "#FFFDF6" },
    day: { sky: "#CFE3F2", sun: "#FFE9A8", water: "#7FAECB", water2: "#5C8CAB", land: "#6E8A5F", hill: "#8CA57A", dark: "#2F4038", night: "#243447", art: "#4E7BE8", snow: "#FFFFFF", paper: "#FFFFFF" },
    dusk: { sky: "#E7A48D", sun: "#FFD9A0", water: "#8C7FA8", water2: "#6C5F8B", land: "#4B4157", hill: "#6C5A6E", dark: "#2A2233", night: "#1A1524", art: "#F2C14E", snow: "#FBEFE0", paper: "#FFF9F2" },
    night: { sky: "#1F2A44", sun: "#F4E3B2", water: "#2C4560", water2: "#213650", land: "#141C2A", hill: "#233049", dark: "#0E1420", night: "#121A2A", art: "#E4A11B", snow: "#DCE6F5", paper: "#EEF1F7" },
    green: { sky: "#DDEBD8", sun: "#FFF3C4", water: "#8FC0B0", water2: "#6DA393", land: "#5C7A4E", hill: "#7E9C68", dark: "#2B3B2A", night: "#243528", art: "#E2795B", snow: "#FFFFFF", paper: "#FBFDF8" },
    warm: { sky: "#F7E3C6", sun: "#FFD98E", water: "#C9A87C", water2: "#B08F63", land: "#8A6A46", hill: "#B08D63", dark: "#3E2C1E", night: "#2B1E15", art: "#C0503A", snow: "#FFF7E8", paper: "#FFFDF6" }
  };

  /* ---------------- 장면 소품 (실루엣) ---------------- */
  const FIG = {
    windmill: (c) => `<g fill="${c}"><path d="M42 100 L48 46 H52 L58 100 Z"/><path d="M50 48 L50 8 H53 L53 48 Z"/><path d="M50 48 L86 62 L85 65 L50 52 Z"/><path d="M50 48 L14 62 L15 65 L50 52 Z"/><path d="M50 48 L64 14 L67 16 L53 50 Z"/><path d="M50 48 L36 14 L33 16 L47 50 Z"/><circle cx="50" cy="48" r="3.4"/></g>`,
    ship: (c) => `<g fill="${c}"><path d="M12 82 H88 L78 98 H22 Z"/><path d="M48 82 V10 H51 V82 Z"/><path d="M51 14 L84 76 H51 Z"/><path d="M48 20 L22 76 H48 Z"/></g>`,
    castle: (c) => `<g fill="${c}"><path d="M14 100 V46 H24 V36 H32 V46 H44 V28 H52 V36 H64 V46 H74 V36 H82 V46 H90 V100 Z"/><path d="M44 100 V74 A8 8 0 0 1 60 74 V100 Z" fill="#000" opacity=".25"/></g>`,
    pine: (c) => `<g fill="${c}"><path d="M50 6 L74 42 H62 L82 70 H18 L38 42 H26 Z"/><path d="M47 70 H53 V100 H47 Z"/></g>`,
    person: (c) => `<g fill="${c}"><circle cx="50" cy="18" r="11"/><path d="M34 32 H66 L72 66 H64 L60 100 H40 L36 66 H28 Z"/></g>`,
    reader: (c) => `<g fill="${c}"><circle cx="50" cy="16" r="10"/><path d="M36 28 H64 L70 62 H62 L58 100 H42 L38 62 H30 Z"/><path d="M58 50 h30 v22 h-30 Z" opacity=".9"/><path d="M60 54 h26 v14 h-26 Z" fill="#fff" opacity=".55"/></g>`,
    book: (c) => `<g fill="${c}"><path d="M50 24 C40 16 22 16 8 22 V88 C22 82 40 82 50 90 Z"/><path d="M50 24 C60 16 78 16 92 22 V88 C78 82 60 82 50 90 Z"/></g>`,
    sword: (c) => `<g fill="${c}"><path d="M48 4 H52 L56 72 H44 Z"/><path d="M28 70 H72 V76 H28 Z"/><path d="M47 78 H53 V94 H47 Z"/><circle cx="50" cy="96" r="4"/></g>`,
    horse: (c) => `<g fill="${c}"><path d="M18 92 H82 V98 H18 Z"/><path d="M28 92 V66 H44 V92 Z M56 92 V66 H72 V92 Z"/><path d="M26 66 C26 46 40 34 58 34 L74 24 L80 30 L68 44 C76 50 78 58 76 66 Z"/><path d="M40 34 L44 20 H48 L46 36 Z"/></g>`,
    lantern: (c) => `<g fill="${c}"><path d="M50 0 V14" stroke="${c}" stroke-width="3"/><path d="M36 22 H64 L70 58 H30 Z"/><path d="M34 58 H66 V64 H34 Z"/><path d="M44 64 H56 L54 76 H46 Z"/></g>`,
    torch: (c) => `<g fill="${c}"><path d="M46 40 H54 V100 H46 Z"/><path d="M50 40 C40 30 42 18 50 8 C58 18 60 30 50 40 Z"/></g>`,
    rocket: (c) => `<g fill="${c}"><path d="M50 2 C64 16 70 34 70 52 V78 H30 V52 C30 34 36 16 50 2 Z"/><path d="M30 56 L14 76 V92 L30 84 Z"/><path d="M70 56 L86 76 V92 L70 84 Z"/><circle cx="50" cy="38" r="7" fill="#fff" opacity=".55"/></g>`,
    telescope: (c) => `<g fill="${c}"><path d="M18 76 L74 30 L84 42 L28 88 Z"/><path d="M40 84 L52 96 M64 96 L40 62" stroke="${c}" stroke-width="5"/></g>`,
    crown: (c) => `<g fill="${c}"><path d="M12 76 L20 32 L38 54 L50 22 L62 54 L80 32 L88 76 Z"/><path d="M12 82 H88 V90 H12 Z"/></g>`,
    whale: (c) => `<g fill="${c}"><path d="M6 60 C10 40 32 30 56 30 C78 30 88 42 92 54 C82 70 64 78 44 76 C22 74 6 70 6 60 Z"/><path d="M92 52 C102 42 110 44 108 54 C106 64 98 66 92 60 Z"/></g>`,
    train: (c) => `<g fill="${c}"><path d="M8 40 H64 V78 H8 Z"/><path d="M64 48 H84 V78 H64 Z"/><path d="M14 40 V20 H34 V40 Z"/><circle cx="22" cy="84" r="8"/><circle cx="44" cy="84" r="8"/><circle cx="74" cy="84" r="8"/></g>`,
    gate: (c) => `<g fill="${c}"><path d="M10 100 V40 H90 V100 H74 V60 H26 V100 Z"/><path d="M4 40 L50 16 L96 40 V46 L50 24 L4 46 Z"/></g>`,
    moon: (c) => `<g fill="${c}"><path d="M62 4 A34 34 0 1 0 62 72 A26 26 0 1 1 62 4 Z"/></g>`,
    star: (c) => `<g fill="${c}"><path d="M50 4 L60 36 L94 38 L67 58 L76 92 L50 72 L24 92 L33 58 L6 38 L40 36 Z"/></g>`,
    tower: (c) => `<g fill="${c}"><path d="M38 100 V24 H62 V100 Z"/><path d="M34 24 L50 4 L66 24 Z"/><path d="M42 40 h6 v10 h-6 Z M54 40 h6 v10 h-6 Z" fill="#fff" opacity=".35"/></g>`,
    house: (c) => `<g fill="${c}"><path d="M14 100 V50 L50 24 L86 50 V100 Z"/><path d="M40 100 V74 H60 V100 Z" fill="#000" opacity=".25"/></g>`,
    bird: (c) => `<g fill="${c}"><path d="M6 60 C20 44 32 44 44 58 C54 44 68 42 82 54 C70 52 62 56 56 64 C46 74 26 74 6 60 Z"/></g>`,
    mountain: (c) => `<g fill="${c}"><path d="M-4 100 L48 18 L86 78 L108 46 L140 100 Z"/></g>`
  };
  function figure(name, c) { const f = FIG[name]; return f ? f(c) : ""; }

  function art(b) {
    const a = b.art || {};
    const p = SCENE_PAL[a.pal] || SCENE_PAL.day;
    const sc = SCENES[a.scene] || SCENES.field;
    const uid = "a" + String(b.id).replace(/[^a-zA-Z0-9]/g, "");
    return `<svg class="lib-art-svg" viewBox="0 0 320 180" role="img" aria-label="${esc(a.cap || b.title + " 삽화")}">
      <defs><clipPath id="cp${uid}"><rect width="320" height="180" rx="10"/></clipPath></defs>
      <g clip-path="url(#cp${uid})">${sc(p)}
      ${(a.fig || []).map((f) => `<g transform="translate(${f.x || 160},${f.y || 176}) scale(${(f.s || 46) / 100}) translate(-50,-100)" opacity="${f.o != null ? f.o : 1}">${figure(f.t, f.c || p.dark)}</g>`).join("")}
      ${a.extra ? `<g transform="translate(0,0)">${a.extra}</g>` : ""}
      <rect width="320" height="180" fill="#000" opacity=".04"/></g>
    </svg>`;
  }

  O.cover = cover;
  O.art = art;
  O.PAL = PAL;
  O.motif = motif;
  O.wrapText = wrapText;
  O.esc = esc;
})();
