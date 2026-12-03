/* ==========================================================
   삼둥올백 — 게임랜드 (2026-12-02)
   5가지 실제 조작 게임: 수학 어드벤처 · 영어 단어 블록 · 우주 탐험 · 미로 탈출 · 삼둥이 요리
   · Canvas 2D, 터치/드래그/점프/충돌 판정, WebAudio 효과음
   · 공식 삼둥이 캐릭터(힘·바람·삼둥)만 사용합니다. 가족 실명은 쓰지 않습니다.
   ========================================================== */
(function () {
  "use strict";

  const BASE = "assets/images/v11/";
  const KEY = "olbaek.games.v1";
  const IMGS = {};
  function img(name) {
    if (!IMGS[name]) {
      const i = new Image();
      i.src = BASE + name + ".png";
      IMGS[name] = i;
    }
    return IMGS[name];
  }
  ["him_cheer", "him_good", "him_best", "him_idea", "baram_best", "baram_wow", "trio_cheer", "trio_love"].forEach(img);

  let SAVE = {};
  try { SAVE = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { SAVE = {}; }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { } }
  function bestOf(id) { return (SAVE[id] && Number(SAVE[id].best)) || 0; }
  function record(id, score) {
    const b = bestOf(id);
    const rec = SAVE[id] || { plays: 0 };
    rec.plays = (rec.plays || 0) + 1;
    rec.best = Math.max(b, Math.round(score));
    if (rec.best > b) rec.newBest = true;
    SAVE[id] = rec; persist();
  }

  /* ---------------- 효과음 ---------------- */
  let AC = null;
  function tone(freq, dur, type, vol, delay) {
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      AC = AC || new A();
      if (AC.state === "suspended") AC.resume();
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type || "sine"; o.frequency.value = freq;
      g.gain.value = vol == null ? 0.06 : vol;
      o.connect(g); g.connect(AC.destination);
      const t0 = AC.currentTime + (delay || 0);
      o.start(t0); o.stop(t0 + (dur || 0.1));
    } catch (e) { }
  }
  const SFX = {
    coin: () => { tone(880, 0.08, "square", 0.05); tone(1320, 0.1, "square", 0.045, 0.07); },
    jump: () => tone(520, 0.12, "triangle", 0.05),
    wrong: () => { tone(220, 0.16, "sawtooth", 0.045); tone(160, 0.2, "sawtooth", 0.04, 0.1); },
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, "sine", 0.06, i * 0.1)); },
    pop: () => tone(700, 0.07, "sine", 0.05),
    step: () => tone(300, 0.04, "square", 0.02)
  };

  /* ---------------- 공통 그리기 도움 ---------------- */
  function rr(c, x, y, w, h, r, fill, stroke) {
    const rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad);
    c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad);
    c.arcTo(x, y, x + w, y, rad);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); }
  }
  function txt(c, s, x, y, o) {
    const p = o || {};
    c.save();
    c.font = `${p.weight || 700} ${p.size || 16}px Pretendard, system-ui, -apple-system, sans-serif`;
    c.fillStyle = p.color || "#171717";
    c.textAlign = p.align || "left";
    c.textBaseline = p.base || "alphabetic";
    c.fillText(s, x, y);
    c.restore();
  }
  function star(c, x, y, r, fill) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (Math.PI / 5) * i;
      const rad = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    c.closePath(); c.fillStyle = fill || "#FFC83D"; c.fill();
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------------- 게임 정의 ---------------- */
  const GAMES = {};
  const LIST = [
    ["math", "수학 어드벤처", "점프해서 숫자 코인 먹기", "him_cheer", "#E8F3FF"],
    ["word", "영어 단어 블록", "떨어지는 글자 받기", "baram_best", "#FFF3E0"],
    ["space", "우주 탐험", "정답 행성 찾기", "him_idea", "#EFE9FF"],
    ["maze", "미로 탈출", "미로 속 미션 풀기", "trio_cheer", "#E7F7EF"],
    ["cook", "삼둥이 요리", "재료 골라 요리 완성", "trio_love", "#FFEDEF"]
  ];

  /* ===== 1. 수학 어드벤처 ===== */
  GAMES.math = {
    hint: "화면을 누르면 점프해요. 정답 숫자 코인을 먹고 돌을 넘으세요.",
    init(E) {
      E.player = { x: 62, y: 0, vy: 0, ground: true, inv: 0 };
      E.groundY = E.h - 118;
      E.player.y = E.groundY;
      E.speed = 150;
      E.coins = []; E.rocks = [];
      E.spawn = 0.8;
      E.q = newQ();
      E.parts = [];
      E.t = 0;
    },
    update(E, dt) {
      const p = E.player;
      E.t += dt;
      p.vy += 1500 * dt;
      p.y += p.vy * dt;
      if (p.y >= E.groundY) { p.y = E.groundY; p.vy = 0; p.ground = true; }
      if (p.inv > 0) p.inv -= dt;
      E.speed = Math.min(210, E.speed + dt * 3.2);
      E.spawn -= dt;
      if (E.spawn <= 0) {
        E.spawn = Math.max(0.8, 1.75 - E.speed / 300);
        const r = Math.random();
        if (r < 0.52) {
          const vals = shuffle([E.q.ans, Math.random() < 0.5 ? E.q.ans + 1 : Math.max(0, E.q.ans - 1)]);
          vals.forEach((v, i) => E.coins.push({ x: E.w + 60 + i * 58, y: E.groundY - (Math.random() < 0.55 ? 62 : 26), v, hit: false }));
        } else {
          E.rocks.push({ x: E.w + 40, w: 22 + Math.random() * 12, h: 20 + Math.random() * 14 });
        }
      }
      E.coins.forEach((c) => (c.x -= E.speed * dt));
      E.rocks.forEach((r) => (r.x -= E.speed * dt));
      E.coins = E.coins.filter((c) => c.x > -40 && !c.hit);
      E.rocks = E.rocks.filter((r) => r.x > -40);
      E.parts.forEach((q) => { q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt; });
      E.parts = E.parts.filter((q) => q.life > 0);

      E.coins.forEach((c) => {
        if (Math.abs(c.x - (p.x + 17)) < 22 && Math.abs(c.y - (p.y - 22)) < 26) {
          c.hit = true;
          if (c.v === E.q.ans) {
            E.add(10); SFX.coin(); E.flash("정답! +10", "#218C4B");
            for (let i = 0; i < 8; i++) E.parts.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 120, life: 0.6, col: "#FFC83D" });
            E.q = newQ();
          } else {
            E.hurt(); E.flash("앗, 다른 숫자!", "#D9463E");
          }
        }
      });
      E.rocks.forEach((r) => {
        if (r.x < p.x + 30 && r.x + r.w > p.x && p.y > E.groundY - r.h) {
          if (p.inv <= 0) { E.hurt(); p.inv = 1.1; E.flash("돌에 부딪혔어요", "#D9463E"); }
          r.x = -99;
        }
      });
    },
    jump(E) {
      const p = E.player;
      if (p.ground) { p.vy = -560; p.ground = false; SFX.jump(); }
    },
    draw(E) {
      const c = E.c;
      const sky = c.createLinearGradient(0, 0, 0, E.h);
      sky.addColorStop(0, "#DDEBFF"); sky.addColorStop(1, "#F7FBFF");
      c.fillStyle = sky; c.fillRect(0, 0, E.w, E.h);
      c.fillStyle = "#CFE3C8";
      for (let i = 0; i < 4; i++) {
        const x = ((i * 160 - (E.t * 18) % 640) + 640) % 640 - 80;
        c.beginPath(); c.arc(x, E.groundY - 6, 54, Math.PI, 0); c.fill();
      }
      c.fillStyle = "#8FBF7A"; c.fillRect(0, E.groundY + 6, E.w, E.h - E.groundY);
      c.fillStyle = "#7AAC66"; c.fillRect(0, E.groundY + 6, E.w, 8);

      E.rocks.forEach((r) => { rr(c, r.x, E.groundY - r.h + 6, r.w, r.h, 6, "#8A7A66", "#6E6150"); });
      E.coins.forEach((cc) => {
        c.beginPath(); c.arc(cc.x, cc.y, 15, 0, Math.PI * 2);
        c.fillStyle = "#FFD34D"; c.fill(); c.strokeStyle = "#E0A400"; c.lineWidth = 2; c.stroke();
        txt(c, String(cc.v), cc.x, cc.y + 5, { size: 13, align: "center", color: "#6B4A00" });
      });
      const im = img("him_cheer");
      const bob = E.player.ground ? Math.sin(E.t * 9) * 2 : 0;
      if (E.player.inv > 0 && Math.floor(E.t * 12) % 2 === 0) c.globalAlpha = 0.45;
      if (im.complete && im.naturalWidth) c.drawImage(im, E.player.x, E.player.y - 44 + bob, 36, 42);
      else { c.beginPath(); c.arc(E.player.x + 17, E.player.y - 22, 16, 0, Math.PI * 2); c.fillStyle = "#F26B5E"; c.fill(); }
      c.globalAlpha = 1;
      E.parts.forEach((q) => { c.globalAlpha = Math.max(0, q.life); c.fillStyle = q.col; c.fillRect(q.x, q.y, 4, 4); });
      c.globalAlpha = 1;

      rr(c, 12, 12, E.w - 24, 44, 14, "rgba(255,255,255,0.92)", "#DCE7F5");
      txt(c, `${E.q.a} + ${E.q.b} = ?`, 26, 41, { size: 20, color: "#173B7A" });
      txt(c, `❤ ${E.hearts}`, E.w - 26, 41, { size: 16, color: "#D9463E", align: "right" });
    }
  };
  function newQ() {
    const a = 2 + Math.floor(Math.random() * 8), b = 1 + Math.floor(Math.random() * 8);
    return { a, b, ans: a + b };
  }

  /* ===== 2. 영어 단어 블록 ===== */
  const WORDS = ["cat", "dog", "book", "apple", "school", "happy", "water", "pencil", "friend", "music", "green", "table"];
  GAMES.word = {
    hint: "손가락으로 바구니를 좌우로 움직여 알파벳을 순서대로 받으세요.",
    init(E) {
      E.basket = { x: E.w / 2, w: 84 };
      E.blocks = []; E.spawn = 0.4; E.speed = 195; E.qi = 0; E.at = 0;
      E.word = pickWord();
      E.parts = []; E.t = 0;
    },
    update(E, dt) {
      E.t += dt;
      E.spawn -= dt;
      E.speed = Math.min(330, E.speed + dt * 3.2);
      if (E.spawn <= 0) {
        E.spawn = Math.max(0.45, 1.05 - E.speed / 500);
        const need = E.word[E.at];
        const r = Math.random();
        let letter = need;
        if (r > 0.62) {
          const pool = "abcdefghijklmnopqrstuvwxyz".split("").filter((x) => x !== need);
          letter = pool[Math.floor(Math.random() * pool.length)];
        }
        E.blocks.push({ x: 26 + Math.random() * (E.w - 52), y: -24, v: E.speed * (0.85 + Math.random() * 0.5), l: letter });
      }
      E.blocks.forEach((b) => (b.y += b.v * dt));
      E.blocks = E.blocks.filter((b) => {
        if (b.y > E.h - 92 && b.y < E.h - 46 && Math.abs(b.x - E.basket.x) < E.basket.w / 2 + 8) {
          if (b.l === E.word[E.at]) {
            E.at++; E.add(4); SFX.pop();
            if (E.at >= E.word.length) { E.add(15); SFX.win(); E.flash(`"${E.word}" 완성!`, "#218C4B"); E.word = pickWord(); E.at = 0; }
          } else { E.hurt(); SFX.wrong(); E.flash("다른 글자!", "#D9463E"); }
          return false;
        }
        return b.y < E.h + 30;
      });
    },
    move(E, x) { E.basket.x = Math.max(46, Math.min(E.w - 46, x)); },
    draw(E) {
      const c = E.c;
      const bg = c.createLinearGradient(0, 0, 0, E.h);
      bg.addColorStop(0, "#FFF6E6"); bg.addColorStop(1, "#FFFDF7");
      c.fillStyle = bg; c.fillRect(0, 0, E.w, E.h);

      E.blocks.forEach((b) => {
        rr(c, b.x - 17, b.y - 17, 34, 34, 9, "#FFE9A8", "#E4B94B");
        txt(c, b.l.toUpperCase(), b.x, b.y + 6, { size: 17, align: "center", color: "#7A5300" });
      });

      rr(c, E.basket.x - E.basket.w / 2, E.h - 84, E.basket.w, 34, 12, "#218C4B", "#176537");
      txt(c, "받아요", E.basket.x, E.h - 62, { size: 12, color: "#fff", align: "center" });
      const im = img("baram_best");
      if (im.complete && im.naturalWidth) c.drawImage(im, E.basket.x - 18, E.h - 122, 36, 34);

      rr(c, 12, 10, E.w - 24, 62, 14, "#FFFFFF", "#F0E0C2");
      txt(c, "만들 단어", 26, 32, { size: 12, color: "#A0752B" });
      const slot = Math.min(34, (E.w - 60) / E.word.length);
      E.word.split("").forEach((ch, i) => {
        const x = 26 + i * slot;
        rr(c, x, 40, slot - 6, 24, 7, i < E.at ? "#DFF3E6" : "#F3F4F6", i === E.at ? "#218C4B" : "#E5E7EB");
        txt(c, i < E.at ? ch.toUpperCase() : "_", x + (slot - 6) / 2, 58, { size: 14, align: "center", color: i < E.at ? "#218C4B" : "#9CA3AF" });
      });
      txt(c, `❤ ${E.hearts}`, E.w - 26, 32, { size: 15, color: "#D9463E", align: "right" });
    }
  };
  function pickWord() { return WORDS[Math.floor(Math.random() * WORDS.length)]; }

  /* ===== 3. 우주 탐험 ===== */
  const SPACE_Q = [
    ["태양에서 가장 가까운 행성은?", ["수성", "금성", "지구"]],
    ["지구의 위성은?", ["달", "화성", "태양"]],
    ["8 × 7 = ?", ["56", "54", "64"]],
    ["사과의 영어 단어는?", ["apple", "orange", "grape"]],
    ["물의 화학식은?", ["H₂O", "CO₂", "O₂"]],
    ["대한민국의 수도는?", ["서울", "부산", "인천"]],
    ["1년은 몇 개월?", ["12", "10", "24"]],
    ["곤충의 다리는 몇 개?", ["6", "8", "4"]]
  ];
  /* 2026-12-03 · 전상숙 님 지시(#21949) — 한 문제를 풀면 곧바로 다음 문제로
     · 정답을 터치하는 즉시 남은 오답 행성을 모두 지우고 0.22초 뒤 새 문제를 띄운다.
     · (예전에는 오답 행성이 화면 아래로 다 떨어질 때까지 기다린 뒤 1.4초를 더 기다려 답답했다.)
     · 행성은 화면 위쪽에서 바로 보이게 띄우고, 3개를 다 놓치면 0.25초 뒤 넘어간다. */
  const SPACE_NEXT = 0.22;

  GAMES.space = {
    hint: "우주선이 손가락을 따라와요. 정답 행성을 터치하세요.",
    init(E) {
      E.ship = { x: E.w / 2, y: E.h - 66 };
      E.planets = []; E.stars = [];
      for (let i = 0; i < 44; i++) E.stars.push({ x: Math.random() * E.w, y: Math.random() * E.h, r: Math.random() * 1.6 + 0.4, v: 12 + Math.random() * 30 });
      E.spawn = 0.15; E.qi = 0; E.q = SPACE_Q[0]; E.t = 0;
    },
    update(E, dt) {
      E.t += dt;
      E.ship.y = E.h - 66;
      E.stars.forEach((s) => { s.y += s.v * dt; if (s.y > E.h) { s.y = -4; s.x = Math.random() * E.w; } });
      E.spawn -= dt;
      if (E.spawn <= 0 && E.planets.length === 0) {
        E.spawn = 0.6;
        E.q = SPACE_Q[Math.floor(Math.random() * SPACE_Q.length)];
        const opts = shuffle(E.q[1].slice());
        opts.forEach((label, i) => {
          E.planets.push({
            x: E.w * (0.25 + 0.25 * i), y: 118 + i * 54, r: 34, label,
            ok: label === E.q[1][0], col: ["#FFB4A2", "#A5D8FF", "#FFD6A5"][i % 3], done: false, born: 0
          });
        });
      }
      let missed = false;
      E.planets.forEach((p) => {
        if (p.born < 1) p.born = Math.min(1, p.born + dt * 8);
        p.y += 74 * dt;
        if (p.y > E.h + 70) { p.done = true; missed = true; }
      });
      if (missed && !E.planets.some((p) => !p.done)) { E.planets = []; E.spawn = Math.min(E.spawn, 0.25); }
      else E.planets = E.planets.filter((p) => !p.done || p.y < E.h + 80);
    },
    tap(E, x, y) {
      E.ship.x = x;
      const hit = E.planets.find((p) => !p.done && Math.hypot(p.x - x, p.y - y) < p.r + 8);
      if (!hit) return;
      if (hit.ok) {
        E.add(12); SFX.win(); E.flash("정답! +12", "#218C4B");
        E.planets = [];          /* 오답 행성까지 그 자리에서 지운다 */
        E.spawn = SPACE_NEXT;    /* 0.22초 뒤 다음 문제 */
      } else {
        hit.done = true; E.hurt(); SFX.wrong(); E.flash("다른 행성이에요", "#D9463E");
        if (!E.planets.some((p) => !p.done)) { E.planets = []; E.spawn = Math.min(E.spawn, 0.25); }
      }
    },
    move(E, x) { E.ship.x = Math.max(30, Math.min(E.w - 30, x)); },
    draw(E) {
      const c = E.c;
      const g = c.createLinearGradient(0, 0, 0, E.h);
      g.addColorStop(0, "#141A3C"); g.addColorStop(1, "#2A1B4A");
      c.fillStyle = g; c.fillRect(0, 0, E.w, E.h);
      E.stars.forEach((s) => { c.globalAlpha = 0.35 + Math.random() * 0.5; c.fillStyle = "#fff"; c.fillRect(s.x, s.y, s.r, s.r); });
      c.globalAlpha = 1;

      E.planets.forEach((p) => {
        if (p.done) return;
        const pr = p.r * (0.74 + 0.26 * (p.born == null ? 1 : p.born));
        c.beginPath(); c.arc(p.x, p.y, pr, 0, Math.PI * 2); c.fillStyle = p.col; c.fill();
        c.strokeStyle = "rgba(255,255,255,0.65)"; c.lineWidth = 3; c.stroke();
        txt(c, p.label, p.x, p.y + 5, { size: p.label.length > 4 ? 10 : 13, align: "center", color: "#22304A" });
      });

      /* 우주선 */
      const s = E.ship;
      c.save(); c.translate(s.x, s.y);
      c.beginPath(); c.moveTo(0, -20); c.lineTo(15, 16); c.lineTo(0, 9); c.lineTo(-15, 16); c.closePath();
      c.fillStyle = "#8ED0FF"; c.fill(); c.strokeStyle = "#E9F6FF"; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.arc(0, 6, 4, 0, Math.PI * 2); c.fillStyle = "#FFD34D"; c.fill();
      c.restore();

      rr(c, 10, 10, E.w - 20, 52, 14, "rgba(255,255,255,0.94)", "#C9D7F0");
      txt(c, E.q[0], 22, 34, { size: 13, color: "#22304A" });
      txt(c, `정답 행성을 터치!   ❤ ${E.hearts}`, 22, 52, { size: 11, color: "#5B6B87" });
    }
  };

  /* ===== 4. 미로 탈출 ===== */
  const MISSION = [
    ["'사과'의 영어 단어는?", ["apple", "orange", "melon"], 0],
    ["7 × 8 = ?", ["54", "56", "48"], 1],
    ["반대말이 '작다'인 말은?", ["크다", "짧다", "낮다"], 0],
    ["대한민국의 국화는?", ["무궁화", "진달래", "개나리"], 0],
    ["1/2 + 1/4 = ?", ["2/6", "3/4", "1/8"], 1],
    ["'Book'의 뜻은?", ["책", "의자", "가방"], 0]
  ];
  GAMES.maze = {
    hint: "방향 버튼이나 스와이프로 움직여 보물을 모으고 문에서 미션을 푸세요.",
    init(E) {
      E.cols = 9; E.rows = 15;
      E.cell = Math.floor(Math.min((E.w - 24) / E.cols, (E.h - 158) / E.rows));
      E.ox = Math.round((E.w - E.cell * E.cols) / 2);
      E.oy = Math.round(74 + (E.h - 150 - E.cell * E.rows) / 2);
      E.grid = makeMaze(E.cols, E.rows);
      E.p = { x: 0, y: 0 };
      E.goal = { x: E.cols - 1, y: E.rows - 1 };
      E.coins = [];
      for (let i = 0; i < 5; i++) {
        let cx, cy;
        do { cx = Math.floor(Math.random() * E.cols); cy = Math.floor(Math.random() * E.rows); } while ((cx === 0 && cy === 0) || (cx === E.goal.x && cy === E.goal.y));
        E.coins.push({ x: cx, y: cy, got: false });
      }
      E.mission = null; E.solved = false; E.t = 0; E.swipe = null;
    },
    update(E, dt) { E.t += dt; },
    step(E, dx, dy) {
      if (E.mission) return;
      const p = E.p;
      const nx = p.x + dx, ny = p.y + dy;
      if (nx < 0 || ny < 0 || nx >= E.cols || ny >= E.rows) return;
      const cell = E.grid[p.y][p.x];
      const bit = dx === 1 ? 1 : dx === -1 ? 2 : dy === 1 ? 4 : 8;
      if (cell & bit) return;
      p.x = nx; p.y = ny; SFX.step();
      const co = E.coins.find((c) => !c.got && c.x === nx && c.y === ny);
      if (co) { co.got = true; E.add(6); SFX.coin(); E.flash("보물 +6", "#B4530A"); }
      if (nx === E.goal.x && ny === E.goal.y && !E.solved && !E.mission) {
        const m = MISSION[Math.floor(Math.random() * MISSION.length)];
        E.mission = { q: m[0], opts: m[1], a: m[2] };
        E.flash("도착! 미션을 풀면 탈출!", "#218C4B");
      }
    },
    tap(E, x, y) {
      if (!E.mission) return;
      const box = missionBox(E);
      E.mission.opts.forEach((o, i) => {
        const by = box.y + 54 + i * 44;
        if (x > box.x + 12 && x < box.x + box.w - 12 && y > by && y < by + 36) {
          if (i === E.mission.a) {
            E.mission = null; E.solved = true; E.add(30); SFX.win();
            GAMES.maze.finishWin(E);
          } else { E.hurt(); SFX.wrong(); E.flash("다시 생각해 보세요", "#D9463E"); }
        }
      });
    },
    finishWin(E) {
      if (E.hearts > 0) E.finish("미로 탈출 성공!");
    },
    draw(E) {
      const c = E.c;
      c.fillStyle = "#F1F6F1"; c.fillRect(0, 0, E.w, E.h);
      const s = E.cell;
      for (let y = 0; y < E.rows; y++) for (let x = 0; x < E.cols; x++) {
        const cx = E.ox + x * s, cy = E.oy + y * s;
        c.fillStyle = "#FFFFFF"; c.fillRect(cx, cy, s, s);
        c.strokeStyle = "#BBD8C6"; c.lineWidth = 2;
        const cell = E.grid[y][x];
        c.beginPath();
        if (cell & 1) { c.moveTo(cx + s, cy); c.lineTo(cx + s, cy + s); }
        if (cell & 2) { c.moveTo(cx, cy); c.lineTo(cx, cy + s); }
        if (cell & 4) { c.moveTo(cx, cy + s); c.lineTo(cx + s, cy + s); }
        if (cell & 8) { c.moveTo(cx, cy); c.lineTo(cx + s, cy); }
        c.stroke();
      }
      E.coins.forEach((co) => { if (!co.got) star(c, E.ox + co.x * s + s / 2, E.oy + co.y * s + s / 2, s * 0.24, "#FFC83D"); });
      const gx = E.ox + E.goal.x * s + s / 2, gy = E.oy + E.goal.y * s + s / 2;
      txt(c, "🏁", gx, gy + 6, { size: 16, align: "center" });
      const im = img("trio_cheer");
      const px = E.ox + E.p.x * s + s / 2, py = E.oy + E.p.y * s + s / 2;
      if (im.complete && im.naturalWidth) c.drawImage(im, px - s * 0.36, py - s * 0.4, s * 0.72, s * 0.68);
      else { c.beginPath(); c.arc(px, py, s * 0.3, 0, Math.PI * 2); c.fillStyle = "#218C4B"; c.fill(); }

      rr(c, 10, 10, E.w - 20, 48, 12, "#FFFFFF", "#CFE3D6");
      txt(c, "미로 탈출 · 보물을 모아 문을 열고 🏁까지", 22, 30, { size: 12, color: "#2C4B3A" });
      txt(c, `❤ ${E.hearts}`, E.w - 24, 46, { size: 13, color: "#D9463E", align: "right" });

      if (E.mission) {
        const b = missionBox(E);
        c.fillStyle = "rgba(17,24,39,0.35)"; c.fillRect(0, 0, E.w, E.h);
        rr(c, b.x, b.y, b.w, b.h, 16, "#FFFFFF", "#D8E5DD");
        txt(c, "문을 열려면 정답을 고르세요", b.x + 16, b.y + 28, { size: 12, color: "#5B6B87" });
        txt(c, E.mission.q, b.x + 16, b.y + 48, { size: 14, color: "#171717" });
        E.mission.opts.forEach((o, i) => {
          const by = b.y + 54 + i * 44;
          rr(c, b.x + 12, by, b.w - 24, 36, 10, "#F2F8F4", "#CBE3D5");
          txt(c, o, b.x + 24, by + 23, { size: 13, color: "#20503A" });
        });
      }
    }
  };
  function missionBox(E) { return { x: 18, y: E.h / 2 - 90, w: E.w - 36, h: 200 }; }
  function makeMaze(cols, rows) {
    const g = [];
    for (let y = 0; y < rows; y++) { g.push([]); for (let x = 0; x < cols; x++) g[y].push(15); }
    const seen = g.map((r) => r.map(() => false));
    const stack = [[0, 0]];
    seen[0][0] = true;
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const nb = [];
      if (x > 0 && !seen[y][x - 1]) nb.push([x - 1, y, 2, 1]);
      if (x < cols - 1 && !seen[y][x + 1]) nb.push([x + 1, y, 1, 2]);
      if (y > 0 && !seen[y - 1][x]) nb.push([x, y - 1, 8, 4]);
      if (y < rows - 1 && !seen[y + 1][x]) nb.push([x, y + 1, 4, 8]);
      if (!nb.length) { stack.pop(); continue; }
      const [nx, ny, bit, back] = nb[Math.floor(Math.random() * nb.length)];
      g[y][x] &= ~bit; g[ny][nx] &= ~back;
      seen[ny][nx] = true; stack.push([nx, ny]);
    }
    return g;
  }

  /* ===== 5. 삼둥이 요리 ===== */
  const COOK_Q = [
    ["우유 1/2컵 + 1/4컵 = ?", ["3/4컵", "2/6컵", "1/8컵"], 0],
    ["3인분 고기 300g → 1인분은?", ["100g", "150g", "90g"], 0],
    ["설탕 2큰술의 두 배는?", ["4큰술", "3큰술", "2.5큰술"], 0],
    ["2인분 밥 2공기 → 3인분은?", ["3공기", "4공기", "5공기"], 0],
    ["물 500mL의 절반은?", ["250mL", "200mL", "300mL"], 0],
    ["계란 3개 중 1/3은?", ["1개", "2개", "1.5개"], 0],
    ["소금 10g을 2번 나누면 한 번에?", ["5g", "4g", "6g"], 0]
  ];
  GAMES.cook = {
    hint: "재료 카드를 손가락으로 끌어 냄비에 넣어 정답을 고르세요.",
    init(E) {
      E.q = COOK_Q[Math.floor(Math.random() * COOK_Q.length)];
      const opts = shuffle([0, 1, 2]);
      E.cards = opts.map((oi, i) => ({
        x: E.w / 2 + (i - 1) * 112 - 48, y: E.h - 268, w: 96, h: 74,
        label: E.q[1][oi], ok: oi === E.q[2], dx: 0, dy: 0, drag: false
      }));
      E.pot = { x: E.w / 2, y: E.h - 96, r: 56 };
      E.progress = 0; E.t = 0; E.steam = [];
      E.plate = [];
    },
    update(E, dt) { E.t += dt; E.steam.forEach((s) => { s.y -= 36 * dt; s.life -= dt; }); E.steam = E.steam.filter((s) => s.life > 0); },
    down(E, x, y) {
      E.cards.forEach((c) => {
        if (x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) { c.drag = true; c.gx = x - c.x; c.gy = y - c.y; }
      });
    },
    move(E, x, y) { E.cards.forEach((c) => { if (c.drag) { c.x = x - c.gx; c.y = y - c.gy; } }); },
    up(E, x, y) {
      E.cards.forEach((c) => {
        if (!c.drag) return;
        c.drag = false;
        if (Math.hypot(x - E.pot.x, y - E.pot.y) < E.pot.r + 14) {
          if (c.ok) {
            E.add(15); SFX.win(); E.progress++;
            for (let i = 0; i < 10; i++) E.steam.push({ x: E.pot.x + (Math.random() - 0.5) * 60, y: E.pot.y - 10, life: 0.9 });
            E.flash("맛있게 완성! +15", "#218C4B");
            if (E.progress >= 3) { E.add(25); E.finish("요리 완성! 삼둥이가 좋아해요"); return; }
            GAMES.cook.next(E);
          } else { E.hurt(); SFX.wrong(); E.flash("양이 맞지 않아요", "#D9463E"); }
        }
        if (E.cards.every((k) => !k.drag)) GAMES.cook.layout(E);
      });
    },
    layout(E) {
      const opts = shuffle([0, 1, 2]);
      E.cards.forEach((c, i) => {
        c.x = E.w / 2 + (i - 1) * 112 - 48; c.y = E.h - 268;
      });
    },
    next(E) {
      E.q = COOK_Q[Math.floor(Math.random() * COOK_Q.length)];
      const order = shuffle([0, 1, 2]);
      E.cards.forEach((c, i) => { c.label = E.q[1][order[i]]; c.ok = order[i] === E.q[2]; c.x = E.w / 2 + (i - 1) * 112 - 48; c.y = E.h - 268; });
    },
    draw(E) {
      const c = E.c;
      const g = c.createLinearGradient(0, 0, 0, E.h);
      g.addColorStop(0, "#FFF4EC"); g.addColorStop(1, "#FFFBEF");
      c.fillStyle = g; c.fillRect(0, 0, E.w, E.h);

      rr(c, 12, 12, E.w - 24, 64, 16, "#FFFFFF", "#F3D9C8");
      txt(c, "오늘의 요리 미션", 26, 34, { size: 12, color: "#B4632C" });
      txt(c, E.q[0], 26, 60, { size: 16, color: "#3A2A1E" });

      /* 조리대 */
      const counterY = Math.max(300, E.h - 402);
      c.fillStyle = "#F4E2D2"; c.fillRect(0, counterY, E.w, E.h - counterY);
      c.fillStyle = "#E7CDB6"; c.fillRect(0, counterY, E.w, 6);
      txt(c, "삼둥이 주방", 22, counterY + 26, { size: 12, color: "#9A6A45" });
      c.beginPath(); c.moveTo(18, counterY + 40); c.lineTo(E.w - 18, counterY + 40);
      c.strokeStyle = "#E7CDB6"; c.lineWidth = 1; c.stroke();

      /* 냄비 */
      c.beginPath(); c.ellipse(E.pot.x, E.pot.y, E.pot.r, E.pot.r * 0.52, 0, 0, Math.PI * 2);
      c.fillStyle = "#4B5563"; c.fill();
      c.beginPath(); c.ellipse(E.pot.x, E.pot.y - 8, E.pot.r - 6, E.pot.r * 0.42, 0, 0, Math.PI * 2);
      c.fillStyle = "#9CA3AF"; c.fill();
      txt(c, "냄비", E.pot.x, E.pot.y + 2, { size: 11, color: "#F9FAFB", align: "center" });
      E.steam.forEach((s) => { c.globalAlpha = Math.max(0, s.life); c.beginPath(); c.arc(s.x, s.y, 7, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill(); });
      c.globalAlpha = 1;

      E.cards.forEach((k) => {
        rr(c, k.x, k.y, k.w, k.h, 14, "#FFFFFF", k.drag ? "#218C4B" : "#EBD6C6");
        txt(c, k.label, k.x + k.w / 2, k.y + k.h / 2 + 6, { size: 17, align: "center", color: "#3A2A1E" });
      });
      txt(c, `완성 ${E.progress} / 3   ❤ ${E.hearts}`, E.w / 2, 96, { size: 12, align: "center", color: "#8A6A55" });
      const im = img("trio_love");
      if (im.complete && im.naturalWidth) c.drawImage(im, E.w - 96, counterY - 56, 64, 56);
    }
  };

  /* ---------------- 엔진 ---------------- */
  let overlay = null, cur = null, E = null, raf = 0, last = 0, running = false, done = false;

  function open(id) {
    const def = GAMES[id];
    if (!def) return;
    close();
    done = false;
    overlay = document.createElement("div");
    overlay.className = "olg-wrap";
    overlay.innerHTML = `
      <div class="olg-head">
        <button class="olg-x" data-olg="close" aria-label="나가기">✕</button>
        <div class="olg-title">${LIST.find((l) => l[0] === id)[1]}</div>
        <div class="olg-nums"><span id="olgScore">0</span>점<small id="olgBest"></small></div>
      </div>
      <div class="olg-stage"><canvas id="olgCanvas"></canvas></div>
      <div class="olg-foot"><span class="olg-hint">${def.hint}</span><span class="olg-life" id="olgLife"></span></div>`;
    document.body.appendChild(overlay);
    document.body.classList.add("olg-on");
    if (id === "maze") bindPad(overlay);

    const canvas = overlay.querySelector("canvas");
    const stage = overlay.querySelector(".olg-stage");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.min(stage.clientWidth || 390, 460);
    const h = Math.max(360, Math.min(stage.clientHeight || 560, window.innerHeight - 96));
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const c = canvas.getContext("2d");
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    E = {
      id, w, h, c, canvas, t: 0, score: 0, hearts: 3, parts: [], flashes: [],
      img,
      add(n) { E.score += n; const el = document.getElementById("olgScore"); if (el) el.textContent = E.score; },
      hurt() { E.hearts = Math.max(0, E.hearts - 1); E.pulse(); if (E.hearts <= 0) E.finish("게임 끝!"); },
      flash(msg, col) { E.flashes.push({ msg, col, life: 1.2 }); },
      finish(msg) {
        if (done) return;
        done = true; running = false;
        record(id, E.score);
        SFX.win();
        const b = bestOf(id);
        const box = document.createElement("div");
        box.className = "olg-over";
        box.innerHTML = `<div class="olg-card">
          <img src="${BASE}trio_cheer.png" alt="">
          <h3>${msg || "게임 끝!"}</h3>
          <p>이번 점수 <b>${Math.round(E.score)}</b>점 · 최고 <b>${b}</b>점</p>
          <div class="olg-acts">
            <button data-olg="again">다시 하기</button>
            <button data-olg="close" class="primary">게임랜드로</button>
          </div></div>`;
        overlay.appendChild(box);
        if (window.OLV11 && window.OLV11.addReward) window.OLV11.addReward(Math.max(5, Math.round(E.score / 4)), id);
        const be = document.getElementById("olgBest"); if (be) be.textContent = " · 최고 " + b;
      },
      pulse() { if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) { } }
    };
    const be = document.getElementById("olgBest");
    if (be) be.textContent = bestOf(id) ? " · 최고 " + bestOf(id) : "";

    def.init(E);
    bindPointer(canvas);
    running = true; last = 0;
    raf = requestAnimationFrame(loop);
  }

  function bindPointer(canvas) {
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      /* touchend 의 e.touches 는 빈 목록이라(예전엔 여기서 오류) changedTouches 까지 본다 */
      const p = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      return { x: p.clientX - r.left, y: p.clientY - r.top };
    };
    let down = false;
    const onDown = (e) => {
      const p = pos(e); down = true;
      if (cur && cur.down) cur.down(E, p.x, p.y);
      if (cur && cur.jump && E.id === "math") cur.jump(E);
      if (cur && cur.tap && E.id !== "maze") cur.tap(E, p.x, p.y);
      if (cur && cur.move && E.id !== "math") cur.move(E, p.x, p.y);
      if (cur && cur.tap && E.id === "maze") cur.tap(E, p.x, p.y);
      e.preventDefault();
    };
    const onMove = (e) => {
      if (!down) return;
      const p = pos(e);
      if (cur && cur.move) cur.move(E, p.x, p.y);
      if (E.id === "maze") trackSwipe(E, p);
      if (E.id === "math" && cur && cur.jump) { /* 점프는 down에서 한 번만 */ }
      e.preventDefault();
    };
    const onUp = (e) => {
      const p = pos(e); down = false;
      if (cur && cur.up) cur.up(E, p.x, p.y);
      e.preventDefault();
    };
    canvas.addEventListener("touchstart", onDown, { passive: false });
    canvas.addEventListener("touchmove", onMove, { passive: false });
    canvas.addEventListener("touchend", onUp, { passive: false });
    canvas.addEventListener("mousedown", onDown);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseup", onUp);
  }
  function trackSwipe(E, p) {
    if (!E.swipe) E.swipe = { x: p.x, y: p.y };
    const dx = p.x - E.swipe.x, dy = p.y - E.swipe.y;
    if (Math.abs(dx) > 26 || Math.abs(dy) > 26) {
      if (Math.abs(dx) > Math.abs(dy)) cur.step(E, dx > 0 ? 1 : -1, 0);
      else cur.step(E, 0, dy > 0 ? 1 : -1);
      E.swipe = { x: p.x, y: p.y };
    }
  }
  function bindPad(ov) {
    const pad = document.createElement("div");
    pad.className = "olg-pad";
    pad.innerHTML = `<button data-dir="up">▲</button><button data-dir="left">◀</button><button data-dir="down">▼</button><button data-dir="right">▶</button>`;
    ov.querySelector(".olg-foot").appendChild(pad);
    pad.addEventListener("click", (e) => {
      const b = e.target.closest("[data-dir]");
      if (!b) return;
      const d = b.dataset.dir;
      if (d === "up") cur.step(E, 0, -1);
      if (d === "down") cur.step(E, 0, 1);
      if (d === "left") cur.step(E, -1, 0);
      if (d === "right") cur.step(E, 1, 0);
    });
  }

  function loop(ts) {
    if (!running) return;
    if (cur !== GAMES[E.id]) cur = GAMES[E.id];
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    try {
      cur.update(E, dt);
      E.c.draw ? null : null;
      cur.draw(E);
      drawFlash(E);
    } catch (err) {
      running = false;
      console && console.error && console.error("game error", err);
    }
    raf = requestAnimationFrame(loop);
  }
  function drawFlash(E) {
    const c = E.c;
    /* 우주 탐험은 행성이 있는 자리를 가리지 않도록 우주선 위쪽에 띄운다 */
    const fy = (E.id === "space") ? E.h - 104 : 150;
    E.flashes.forEach((f, i) => {
      f.life -= 0.016;
      c.globalAlpha = Math.min(1, f.life);
      txt(c, f.msg, E.w / 2, fy + i * 26, { size: 18, align: "center", color: f.col });
      c.globalAlpha = 1;
    });
    E.flashes = E.flashes.filter((f) => f.life > 0);
  }

  function close() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null; cur = null; E = null;
    document.body.classList.remove("olg-on");
  }

  document.addEventListener("click", function (e) {
    const b = e.target.closest("[data-olg]");
    if (!b) return;
    const a = b.dataset.olg;
    if (a === "close") { e.preventDefault(); close(); return; }
    if (a === "again") { e.preventDefault(); const id = E ? E.id : null; if (id) open(id); return; }
    if (a === "play") { e.preventDefault(); open(b.dataset.id); return; }
  });

  window.OLGAMES = {
    open, close,
    state: function () { return E; },
    list: () => LIST.map(([id, name, sub, ch, bg]) => ({ id, name, sub, ch, bg, best: bestOf(id) })),
    best: bestOf
  };
})();
