/* ==========================================================
   삼둥올백 v11 — 콘텐츠 엔진 (1) 수학 문제 생성기
   · 모든 단원에 '교재 1장 · 개념정리 1장 · 문제 20×3'을 만들기 위한 계산 엔진
   · 같은 단원은 항상 같은 문제가 나오도록 시드 고정(결정적)
   ========================================================== */
(function () {
  "use strict";

  /* ---------- 유틸 ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const ri = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const nf = (n, d) => {
    if (d === 0) return "0";
    const g = gcd(n, d) || 1; n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    if (d === 1) return String(n);
    return `${n}/${d}`;
  };
  const sup = (n) => String(n).replace(/-/g, "⁻").replace(/[0-9]/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]);
  const num = (x) => (Math.round(x * 1000) / 1000).toString();

  function shuffle(rng, a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }
  /* 정답 1개 + 오답 3개 → 보기 섞기 */
  function mc(q, correct, wrongs, ex) {
    const uniq = [];
    wrongs.forEach((w) => {
      const s = String(w);
      if (s !== String(correct) && !uniq.includes(s)) uniq.push(s);
    });
    const fillers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "해당 없음"];
    let guard = 0;
    while (uniq.length < 3 && guard < 40) {
      const f = fillers[guard++ % fillers.length];
      if (String(correct) !== f && !uniq.includes(f)) uniq.push(f);
    }
    const ch = shuffle(mulberry32(q.length * 7 + String(correct).length * 13), [String(correct), ...uniq.slice(0, 3)]);
    return { q, ch, a: ch.indexOf(String(correct)), ex };
  }
  const near = (rng, v, spread, avoid) => {
    const out = new Set();
    let guard = 0;
    while (out.size < 3 && guard++ < 60) {
      const d = ri(rng, 1, spread) * (rng() < 0.5 ? -1 : 1);
      const cand = Math.round((v + d) * 100) / 100;
      if (cand !== v && !(avoid || []).includes(cand) && cand >= 0) out.add(cand);
    }
    let k = 1;
    while (out.size < 3) out.add(v + k++);
    return [...out];
  };
  const F = (n, d) => nf(n, d);

  /* ---------- 단원 크기 추정 (학년/단원명) ---------- */
  function scale(u) {
    const t = u.t;
    if (/100까지|1~9|5까지|10까지/.test(t)) return 10;
    if (/세 자리|1000|10000|만|억/.test(t)) return 999;
    if (/두 자리|곱셈구구/.test(t)) return 99;
    const g = u.gid || "";
    if (g === "e1") return 9;
    if (g === "e2") return 99;
    if (g === "e3" || g === "e4") return 999;
    return 999;
  }

  /* ==========================================================
     수학 생성기 — gen(u, level, rng) → 20문항
     level 1=기본, 2=유형, 3=심화
     ========================================================== */
  const M = {};

  M.count = (u, L, rng) => {
    const out = [], n = scale(u) || 20;
    const big = L === 3 ? 3 : L === 2 ? 2 : 1;
    for (let i = 0; i < 20; i++) {
      const k = i % 5;
      const a = ri(rng, 2, n), b = ri(rng, 1, n);
      if (k === 0) out.push(mc(`다음 중 가장 큰 수는?`, Math.max(a, b, a + 1 > n ? a : a + 1), near(rng, Math.max(a, b), 3).map((x) => Math.max(0, Math.round(x))), "수를 비교할 때는 자릿수가 많을수록, 자릿수가 같으면 앞자리부터 비교합니다."));
      else if (k === 1) out.push(mc(`${a}보다 ${b} 큰 수는?`, a + b, near(rng, a + b, 4), `더하기는 ${a}+${b}=${a + b}입니다.`));
      else if (k === 2) out.push(mc(`${a}에서 ${b}를 빼면?`, Math.max(0, a - b), near(rng, Math.max(0, a - b), 3), `${a}-${b}=${Math.max(0, a - b)}입니다.`));
      else if (k === 3) out.push(mc(`${a}는 ${b}보다 얼마나 큽니까?`, Math.abs(a - b), near(rng, Math.abs(a - b), 3), `두 수의 차는 ${Math.abs(a - b)}입니다.`));
      else out.push(mc(`사과 ${a}개와 귤 ${b}개를 합하면 모두 몇 개입니까?`, a + b, near(rng, a + b, 3), `모두 세면 ${a}+${b}=${a + b}개입니다.`));
      if (big > 1 && k === 1) { const c = ri(rng, 10, n * 2); out.push(mc(`수 ${c}를 바르게 읽은 것은?`, `${Math.floor(c / 10) * 10}${c % 10 ? "+" + (c % 10) : ""}`, [`${c}0`, `${Math.floor(c / 10)}`, `${c + 1}`], `${c}는 ${Math.floor(c / 10)}0과 ${c % 10}로 이루어져 있습니다.`)); out.pop(); }
    }
    return out;
  };

  M.add_sub = (u, L, rng) => {
    const out = [], n = scale(u) || 99;
    const L0 = L === 3 ? [2, 3] : L === 2 ? [1, 2] : [1];
    for (let i = 0; i < 20; i++) {
      const k = i % 4, a = ri(rng, Math.max(10, n >> 2), n), b = ri(rng, Math.max(5, n >> 3), Math.max(10, n >> 1));
      if (k === 0) out.push(mc(`${a} + ${b} = ?`, a + b, near(rng, a + b, L, [a + b + 1]), `${a}+${b}=${a + b}입니다.`));
      else if (k === 1) out.push(mc(`${Math.max(a, b)} - ${Math.min(a, b)} = ?`, Math.abs(a - b), near(rng, Math.abs(a - b), L), `${Math.max(a, b)}-${Math.min(a, b)}=${Math.abs(a - b)}입니다.`));
      else if (k === 2) { const p = ri(rng, 3, 9) * 10, q = ri(rng, 11, 89); out.push(mc(`${p} + ${q} = ?`, p + q, near(rng, p + q, 4), `십의 자리와 일의 자리를 나누어 계산하면 ${p + q}입니다.`)); }
      else { const q = ri(rng, 11, 99), p = ri(rng, 10, 60); out.push(mc(`어떤 수에서 ${p}를 더했더니 ${q + p}가 되었습니다. 어떤 수는?`, q, near(rng, q, 3), `거꾸로 계산하면 ${q + p}-${p}=${q}입니다.`)); }
    }
    return out;
  };

  M.mul = (u, L, rng) => {
    const out = [];
    const big = /두 자리/.test(u.t) || L === 3;
    for (let i = 0; i < 20; i++) {
      const k = i % 4;
      let a, b, ans;
      if (big) { a = ri(rng, 11, L === 3 ? 99 : 49); b = ri(rng, 2, 9); }
      else { a = ri(rng, 2, 9); b = ri(rng, 2, 9); }
      ans = a * b;
      if (k === 0) out.push(mc(`${a} × ${b} = ?`, ans, near(rng, ans, Math.max(3, b)), `${a}를 ${b}번 더하면 ${ans}입니다.`));
      else if (k === 1) out.push(mc(`한 상자에 ${a}개씩 ${b}상자에 들어 있는 사과는 모두 몇 개입니까?`, ans, near(rng, ans, 5), `${a}×${b}=${ans}개입니다.`));
      else if (k === 2) out.push(mc(`${a} × ${b}를 계산한 결과로 옳은 것은?`, ans, near(rng, ans, Math.max(4, a)), `곱셈구구로 ${a}×${b}=${ans}입니다.`));
      else out.push(mc(`어떤 수의 ${b}배가 ${ans}일 때 어떤 수는?`, a, near(rng, a, 3), `${ans}÷${b}=${a}입니다.`));
    }
    return out;
  };

  M.div = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const k = i % 4, b = ri(rng, 2, 9), q = ri(rng, 2, L === 3 ? 30 : 12);
      const rem = L >= 2 ? ri(rng, 0, b - 1) : 0;
      const a = b * q + rem;
      if (k === 0) out.push(mc(`${a} ÷ ${b} = ?`, q, near(rng, q, 3), `${b}×${q}=${a}이므로 몫은 ${q}입니다.`));
      else if (k === 1) out.push(mc(`${a} ÷ ${b}의 몫과 나머지는?`, `몫 ${q}, 나머지 ${rem}`, [`몫 ${q + 1}, 나머지 ${rem}`, `몫 ${q}, 나머지 ${rem + 1}`, `몫 ${q - 1}, 나머지 ${rem}`], `${a}=${b}×${q}+${rem}입니다.`));
      else if (k === 2) out.push(mc(`${a}개를 ${b}명이 똑같이 나누면 한 명은 몇 개입니까?`, q, near(rng, q, 3), `${a}÷${b}=${q}개입니다.`));
      else out.push(mc(`${b}×${q}=${b * q}일 때 ${b * q}÷${b}는?`, q, near(rng, q, 3), `곱셈과 나눗셈은 서로 역관계입니다.`));
    }
    return out;
  };

  M.frac_basic = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const k = i % 5, d = ri(rng, 2, 9), n = ri(rng, 1, d - 1);
      if (k === 0) out.push(mc(`전체를 ${d}로 똑같이 나눈 것 중 ${n}개를 분수로 나타내면?`, F(n, d), [`${d}/${n}`, F(n + 1, d), F(n, d + 1)], `분모는 나눈 수 ${d}, 분자는 가진 수 ${n}입니다.`));
      else if (k === 1) out.push(mc(`분수 ${F(n, d)}에서 분모는?`, d, [n, n + d, d + 1], `분모는 아래에 있는 수 ${d}입니다.`));
      else if (k === 2) {
        const big = Math.min(d - 1, n + ri(rng, 1, Math.max(1, d - n - 1)));
        const small = Math.max(1, big - ri(rng, 1, Math.max(1, big - 1)));
        const a1 = F(small, d), a2 = F(big, d);
        out.push(mc(`${a1}와 ${a2} 중 더 큰 분수는?`, a2, [a1, F(big, d + 1), F(small, d + 1)].filter((x) => x !== a2), `분모가 같으면 분자가 클수록 큰 분수입니다.`));
      }
      else if (k === 3) out.push(mc(`${F(n, d)}을 소수로 나타내면?`, num(n / d), [num((n + 1) / d), num(n / (d + 1)), num(1 / d)], `${F(n, d)}은 ${n}÷${d}=${num(n / d)}입니다.`));
      else out.push(mc(`1과 크기가 같은 분수는?`, F(d, d), [F(d, d + 1), F(d - 1, d), F(n, d)], `분자와 분모가 같은 분수는 1입니다.`));
    }
    return out;
  };

  M.frac_add = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const k = i % 4;
      if (/분모가 다른|통분/.test(u.t) || L >= 2) {
        const d1 = ri(rng, 2, 8), d2 = ri(rng, 3, 9);
        const n1 = ri(rng, 1, d1 - 1), n2 = ri(rng, 1, d2 - 1);
        const v = n1 / d1 + (k === 3 ? -n2 / d2 : n2 / d2);
        const den = lcm(d1, d2);
        const nn = n1 * den / d1 + (k === 3 ? -n2 * den / d2 : n2 * den / d2);
        const ans = k === 3 && nn < 0 ? "0" : F(nn, den);
        out.push(mc(`${F(n1, d1)} ${k === 3 ? "-" : "+"} ${F(n2, d2)} = ?`, ans, [F(nn + 1, den), F(nn, den + 1), F(n1 + n2, d1 + d2)].filter((x) => x !== ans), `통분하면 ${F(n1 * den / d1, den)} ${k === 3 ? "-" : "+"} ${F(n2 * den / d2, den)} = ${ans}입니다.`));
      } else {
        const d = ri(rng, 3, 12), n1 = ri(rng, 1, d - 2), n2 = ri(rng, 1, d - n1 - 1);
        const ans = k === 3 ? F(n1 - n2, d) : F(n1 + n2, d);
        out.push(mc(`${F(n1, d)} ${k === 3 ? "-" : "+"} ${F(Math.min(n2, n1), d)} = ?`, ans, [F(n1 + n2 + 1, d), F(n1, d + 1), F(n1 + n2, 2 * d)].filter((x) => x !== ans), `분모가 같으면 분자끼리 계산합니다.`));
      }
    }
    return out;
  };

  M.frac_div = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const k = i % 4;
      if (k === 0) { const d = ri(rng, 2, 9), n = ri(rng, 1, d - 1), m = ri(rng, 2, 5); out.push(mc(`${F(n, d)} ÷ ${m} = ?`, F(n, d * m), [F(n * m, d), F(n, d + m), F(n + m, d)], `분수를 자연수로 나누면 분모에 자연수를 곱합니다.`)); }
      else if (k === 1) { const a = [1, 1, 2, 3][ri(rng, 0, 3)], b = ri(rng, 2, 6), c = ri(rng, 1, 5), d = ri(rng, 2, 6); const ans = F(a * d, b * c); out.push(mc(`${F(a, b)} ÷ ${F(c, d)} = ?`, ans, [F(a * c, b * d), F(a + d, b + c), F(a * b, c * d)].filter((x) => x !== ans), `나누는 수의 역수를 곱합니다: ${F(a, b)}×${F(d, c)}=${ans}`)); }
      else if (k === 2) { const n = ri(rng, 1, 3), d = ri(rng, 2, 4), m = ri(rng, 2, 4); out.push(mc(`${F(n, d)}L의 물을 ${m}개의 병에 똑같이 나누어 담으면 한 병에 몇 L입니까?`, F(n, d * m), [F(n * m, d), F(n, d + m), F(n + 1, d)], `나누기는 분모에 곱하는 것과 같습니다.`)); }
      else { const ans = F(1, 2 * ri(rng, 2, 5)); out.push(mc(`1/2 ÷ ${Math.round(1 / (2 * parseFloat(ans)) || 2)} = ?`, ans, [F(1, 3), F(1, 4), F(2, 3)].filter((x) => x !== ans), `분모에 자연수를 곱해 계산합니다.`)); }
    }
    return out;
  };

  M.decimal = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const k = i % 4;
      const a = (ri(rng, 11, 99) / 10), b = (ri(rng, 2, 9) / 10);
      if (k === 0) out.push(mc(`${num(a)} × ${num(b)} = ?`, num(a * b), [num(a * b * 10), num(a + b), num(a * b / 10)], `자연수처럼 곱한 뒤 소수점을 두 자리 옮깁니다.`));
      else if (k === 1) { const q = ri(rng, 2, 9); out.push(mc(`${num(a * q)} ÷ ${num(a)} = ?`, q, near(rng, q, 3), `나누는 수를 자연수로 바꾸어 계산하면 ${q}입니다.`)); }
      else if (k === 2) out.push(mc(`${num(a)} + ${num(b)} = ?`, num(a + b), [num(a + b + 0.1), num(a - b), num(a * b)], `소수점을 맞추어 더합니다.`));
      else out.push(mc(`소수 ${num(a)}를 100배 하면?`, num(a * 100), [num(a * 10), num(a / 100), num(a + 100)], `소수점을 오른쪽으로 두 칸 옮깁니다.`));
    }
    return out;
  };

  M.ratio = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const k = i % 4, a = ri(rng, 1, 9), b = ri(rng, 1, 9), total = a + b;
      if (k === 0) out.push(mc(`사탕 ${a}개와 초콜릿 ${b}개의 비를 가장 간단한 자연수의 비로 나타내면?`, `${a / (gcd(a, b) || 1)}:${b / (gcd(a, b) || 1)}`, [`${b}:${a}`, `${a + 1}:${b}`, `${a}:${b + 1}`], `공약수로 나누어 가장 간단한 비로 만듭니다.`));
      else if (k === 1) out.push(mc(`전체 ${total * 10}명 중 ${a * 10}명이 안경을 썼습니다. 비율은?`, num((a * 10) / (total * 10)), [num(a / total + 0.1), num(b / total), num(a / (total + 1))], `비율=비교량÷기준량입니다.`));
      else if (k === 2) out.push(mc(`${num((a * 10) / (total * 10))}을 백분율로 나타내면?`, `${Math.round((a / total) * 100)}%`, [`${Math.round((b / total) * 100)}%`, `${Math.round((a / total) * 10)}%`, `${Math.round((a / total) * 100) + 10}%`], `비율에 100을 곱하면 백분율입니다.`));
      else out.push(mc(`정가 ${ri(rng, 2, 9)}000원의 물건을 ${ri(rng, 1, 5)}0% 할인하면?`, `${ri(rng, 1, 4)}000원`, [`${ri(rng, 5, 9)}000원`, `${ri(rng, 1, 9)}00원`, `${ri(rng, 2, 8)}000원`], `할인율만큼 뺀 값을 구합니다.`));
    }
    return out;
  };

  M.area = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const k = i % 5;
      const a = ri(rng, 2, 12), b = ri(rng, 2, 12);
      if (/원/.test(u.t) || k === 4) { const r = ri(rng, 2, 10); out.push(mc(`반지름이 ${r}cm인 원의 넓이는? (원주율 3.14)`, `${num(r * r * 3.14)}cm²`, [`${num(2 * r * 3.14)}cm²`, `${num(r * 3.14)}cm²`, `${num(r * r * 3)}cm²`], `원의 넓이=반지름×반지름×3.14=${num(r * r * 3.14)}cm²입니다.`)); }
      else if (k === 0) out.push(mc(`가로 ${a}cm, 세로 ${b}cm인 직사각형의 넓이는?`, `${a * b}cm²`, [`${2 * (a + b)}cm²`, `${a + b}cm²`, `${a * b + 2}cm²`], `직사각형 넓이=가로×세로=${a * b}cm²입니다.`));
      else if (k === 1) out.push(mc(`밑변 ${a}cm, 높이 ${b}cm인 삼각형의 넓이는?`, `${num(a * b / 2)}cm²`, [`${a * b}cm²`, `${num(a * b / 2 + a)}cm²`, `${a + b}cm²`], `삼각형 넓이=밑변×높이÷2입니다.`));
      else if (k === 2) out.push(mc(`밑변 ${a}cm, 높이 ${b}cm인 평행사변형의 넓이는?`, `${a * b}cm²`, [`${a * b / 2}cm²`, `${2 * (a + b)}cm²`, `${a + b}cm²`], `평행사변형 넓이=밑변×높이입니다.`));
      else out.push(mc(`윗변 ${a}cm, 아랫변 ${b}cm, 높이 4cm인 사다리꼴의 넓이는?`, `${num((a + b) * 2)}cm²`, [`${num((a + b))}cm²`, `${num((a + b) * 4)}cm²`, `${a * b}cm²`], `사다리꼴 넓이=(윗변+아랫변)×높이÷2입니다.`));
    }
    return out;
  };

  M.volume = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 9), b = ri(rng, 2, 9), c = ri(rng, 2, 9), k = i % 3;
      if (k === 0) out.push(mc(`가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체의 부피는?`, `${a * b * c}cm³`, [`${2 * (a * b + b * c + a * c)}cm³`, `${a + b + c}cm³`, `${a * b}cm³`], `부피=가로×세로×높이=${a * b * c}cm³입니다.`));
      else if (k === 1) out.push(mc(`가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체의 겉넓이는?`, `${2 * (a * b + b * c + a * c)}cm²`, [`${a * b * c}cm²`, `${a * b + b * c + a * c}cm²`, `${2 * (a + b + c)}cm²`], `겉넓이는 여섯 면의 넓이를 모두 더합니다.`));
      else { const r = ri(rng, 2, 6), h = ri(rng, 3, 10); out.push(mc(`밑면의 반지름이 ${r}cm, 높이가 ${h}cm인 원기둥의 부피는? (원주율 3.14)`, `${num(r * r * 3.14 * h)}cm³`, [`${num(2 * r * 3.14 * h)}cm³`, `${num(r * r * h)}cm³`, `${num(r * 3.14 * h)}cm³`], `원기둥 부피=밑넓이×높이입니다.`)); }
    }
    return out;
  };

  M.angle = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 10, 80), b = ri(rng, 20, 60), k = i % 4;
      if (k === 0) out.push(mc(`각도 ${a}°와 더하여 직각을 이루는 각은?`, `${90 - a}°`, [`${180 - a}°`, `${90 + a}°`, `${a}°`], `직각은 90°이므로 90-${a}=${90 - a}°입니다.`));
      else if (k === 1) out.push(mc(`${a}°의 각은 어떤 각입니까?`, a < 90 ? "예각" : "둔각", ["직각", a < 90 ? "둔각" : "예각", "평각"], `90°보다 작으면 예각, 크면 둔각입니다.`));
      else if (k === 2) out.push(mc(`삼각형의 두 각이 ${a}°, ${b}°일 때 나머지 각은?`, `${180 - a - b}°`, [`${90 - a}°`, `${180 - a}°`, `${a + b}°`], `삼각형의 세 각의 합은 180°입니다.`));
      else out.push(mc(`${a}°를 ${ri(rng, 2, 4)}배 한 각은?`, `${a * 2}°`, [`${a + 2}°`, `${a * 3}°`, `${a}°`], `각도를 배수로 계산합니다.`));
    }
    return out;
  };

  M.pattern = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const s = ri(rng, 1, 9), d = ri(rng, 2, L === 3 ? 9 : 5), k = i % 3;
      if (k === 0) out.push(mc(`${s}, ${s + d}, ${s + 2 * d}, ${s + 3 * d}, □ 에 알맞은 수는?`, s + 4 * d, [s + 3 * d + 1, s + 5 * d, s + 4 * d + d], `${d}씩 커지는 규칙입니다.`));
      else if (k === 1) out.push(mc(`${s * 10}, ${s * 10 + 5}, ${s * 10 + 10}, □ 에 알맞은 수는?`, s * 10 + 15, [s * 10 + 20, s * 10 + 12, s * 10 + 5], `5씩 커지는 규칙입니다.`));
      else out.push(mc(`○△○△○△○□ 에서 □에 올 모양은?`, "△", ["○", "□", "☆"], "○과 △가 번갈아 반복됩니다."));
    }
    return out;
  };

  M.length_weight = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const n = ri(rng, 2, 9), k = i % 5;
      if (k === 0) out.push(mc(`${n}L는 몇 mL입니까?`, `${n * 1000}mL`, [`${n * 100}mL`, `${n * 10}mL`, `${n + 1000}mL`], `1L=1000mL입니다.`));
      else if (k === 1) out.push(mc(`${n}kg은 몇 g입니까?`, `${n * 1000}g`, [`${n * 100}g`, `${n + 1000}g`, `${n * 10}g`], `1kg=1000g입니다.`));
      else if (k === 2) out.push(mc(`${n * 100}mL는 몇 L입니까?`, `${num(n / 10)}L`, [`${n}L`, `${num(n / 100)}L`, `${n * 10}L`], `1000mL=1L입니다.`));
      else if (k === 3) out.push(mc(`${n}m는 몇 cm입니까?`, `${n * 100}cm`, [`${n * 10}cm`, `${n + 100}cm`, `${n * 1000}cm`], `1m=100cm입니다.`));
      else out.push(mc(`우유 ${n}mL를 ${ri(rng, 2, 5)}명이 똑같이 나누면 한 명은?`, `${num(n / 2)}mL`, [`${n}mL`, `${n * 2}mL`, `${num(n / 4)}mL`], `들이를 똑같이 나누면 나눗셈으로 계산합니다.`));
    }
    return out;
  };

  M.circle = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const r = ri(rng, 2, 12), k = i % 4;
      if (k === 0) out.push(mc(`반지름이 ${r}cm인 원의 지름은?`, `${r * 2}cm`, [`${r}cm`, `${r + 2}cm`, `${r * 3}cm`], `지름=반지름×2입니다.`));
      else if (k === 1) out.push(mc(`지름이 ${r * 2}cm인 원의 반지름은?`, `${r}cm`, [`${r * 2}cm`, `${r * 4}cm`, `${r + 2}cm`], `반지름=지름÷2입니다.`));
      else if (k === 2) out.push(mc(`반지름이 ${r}cm인 원의 둘레는? (원주율 3.14)`, `${num(2 * r * 3.14)}cm`, [`${num(r * r * 3.14)}cm`, `${num(r * 3.14)}cm`, `${num(2 * r * 3)}cm`], `원의 둘레=2×반지름×3.14입니다.`));
      else out.push(mc(`원에서 중심에서 원 위의 한 점까지의 거리를 무엇이라고 합니까?`, "반지름", ["지름", "원주", "중심각"], "중심에서 원 위까지의 거리는 반지름입니다."));
    }
    return out;
  };

  M.triangle = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 30, 90), b = ri(rng, 20, 100), k = i % 4;
      if (k === 0) out.push(mc(`삼각형의 두 각이 ${a}°, ${b}°일 때 나머지 각은?`, `${180 - a - b}°`, [`${90 - a}°`, `${180 - a}°`, `${a + b}°`], `세 각의 합은 180°입니다.`));
      else if (k === 1) out.push(mc(`세 변의 길이가 ${ri(rng, 2, 5)}cm, ${ri(rng, 3, 6)}cm, ${ri(rng, 4, 8)}cm인 삼각형은 무엇입니까?`, "삼각형이 될 수 있다", ["삼각형이 될 수 없다", "직각삼각형이다", "정삼각형이다"], "두 변의 길이의 합이 나머지 한 변보다 커야 삼각형이 됩니다."));
      else if (k === 2) out.push(mc(`세 변의 길이가 모두 같은 삼각형은?`, "정삼각형", ["이등변삼각형", "직각삼각형", "둔각삼각형"], "세 변이 모두 같으면 정삼각형입니다."));
      else out.push(mc(`한 각이 90°인 삼각형은?`, "직각삼각형", ["정삼각형", "이등변삼각형", "예각삼각형"], "90°인 각이 있으면 직각삼각형입니다."));
    }
    return out;
  };

  M.graph = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 3, 9), b = ri(rng, 3, 9), c = ri(rng, 3, 9), k = i % 3;
      if (k === 0) out.push(mc(`막대그래프에서 가장 큰 값은? (사과 ${a}개, 배 ${b}개, 감 ${c}개)`, `${Math.max(a, b, c)}개`, [`${Math.min(a, b, c)}개`, `${a + b}개`, `${b}개`], "막대가 가장 긴 항목이 가장 큰 값입니다."));
      else if (k === 1) out.push(mc(`사과 ${a}개, 배 ${b}개, 감 ${c}개를 모두 합하면?`, `${a + b + c}개`, [`${a + b}개`, `${a + b + c + 1}개`, `${Math.max(a, b, c)}개`], "각 항목의 값을 더합니다."));
      else out.push(mc(`가장 많은 것과 가장 적은 것의 차이는? (${a}개, ${b}개, ${c}개)`, `${Math.max(a, b, c) - Math.min(a, b, c)}개`, [`${a}개`, `${a + b}개`, `${b + c}개`], "최댓값에서 최솟값을 뺍니다."));
    }
    return out;
  };

  M.average = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const n = 3, base = ri(rng, 60, 90), d = ri(rng, 1, 10);
      const vals = [base - d, base, base + d];
      const k = i % 3;
      if (k === 0) out.push(mc(`${vals.join(", ")}의 평균은?`, `${base}`, [`${base + 1}`, `${base - 1}`, `${base + d}`], `합 ${vals.reduce((x, y) => x + y, 0)}을 3으로 나누면 ${base}입니다.`));
      else if (k === 1) out.push(mc(`평균이 ${base}인 세 수의 합은?`, `${base * 3}`, [`${base}`, `${base + 3}`, `${base * 2}`], `평균×개수=합입니다.`));
      else out.push(mc(`하루 독서 시간이 ${vals.join("분, ")}분일 때 하루 평균은?`, `${base}분`, [`${base + 5}분`, `${base - 2}분`, `${vals[2]}분`], "총 시간을 날수로 나눕니다."));
    }
    return out;
  };

  M.big_number = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const v = ri(rng, 1000, 99999), k = i % 4;
      if (k === 0) out.push(mc(`수 ${v}에서 만의 자리 숫자는?`, `${Math.floor(v / 10000) || 0}`, [`${v % 10}`, `${Math.floor(v / 1000) % 10}`, `${Math.floor(v / 100) % 10}`], "만의 자리는 오른쪽에서 다섯 번째 자리입니다."));
      else if (k === 1) out.push(mc(`${v}를 반올림하여 십의 자리까지 나타내면?`, `${Math.round(v / 10) * 10}`, [`${Math.floor(v / 10) * 10}`, `${Math.round(v / 100) * 100}`, `${v + 10}`], "일의 자리가 5 이상이면 올립니다."));
      else if (k === 2) out.push(mc(`${v}는 ${Math.floor(v / 1000) * 1000}보다 얼마나 큽니까?`, `${v - Math.floor(v / 1000) * 1000}`, [`${v}`, `${v % 1000 + 1}`, `${1000 - (v % 1000)}`], "자릿값을 빼서 구합니다."));
      else out.push(mc(`${v}를 바르게 읽은 것은?`, `${v}`, [`${v + 1}`, `${v - 1}`, `${v * 10}`], "수를 그대로 읽습니다."));
    }
    return out;
  };

  M.factor = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 4, L === 3 ? 60 : 24), b = ri(rng, 4, L === 3 ? 60 : 24), k = i % 4;
      if (k === 0) out.push(mc(`${a}의 약수의 개수는?`, `${Array.from({ length: a }, (_, i) => i + 1).filter((x) => a % x === 0).length}`, [`${2}`, `${3}`, `${a}`], "1부터 나누어떨어지는 수를 모두 찾습니다."));
      else if (k === 1) out.push(mc(`${a}와 ${b}의 최대공약수는?`, `${gcd(a, b)}`, [`${a * b}`, `${lcm(a, b)}`, `${gcd(a, b) + 1}`], "공통인 소인수의 곱이 최대공약수입니다."));
      else if (k === 2) out.push(mc(`${a}와 ${b}의 최소공배수는?`, `${lcm(a, b)}`, [`${a * b}`, `${gcd(a, b)}`, `${a + b}`], "최소공배수는 공배수 중 가장 작은 수입니다."));
      else out.push(mc(`${a}가 소수인지 판별한 결과는?`, Array.from({ length: a - 1 }, (_, i) => i + 2).some((x) => a % x === 0) ? "소수가 아니다" : "소수이다", ["항상 소수이다", "항상 합성수이다", "판별할 수 없다"], "1과 자기 자신 외에 약수가 없으면 소수입니다."));
    }
    return out;
  };

  M.integer = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 1, L === 3 ? 20 : 10), b = ri(rng, 1, L === 3 ? 20 : 10), k = i % 4;
      if (k === 0) out.push(mc(`(-${a}) + (-${b}) = ?`, `${-(a + b)}`, [`${a + b}`, `${-(a - b)}`, `${b - a}`], "같은 부호끼리 더하면 절댓값을 더하고 부호는 그대로입니다."));
      else if (k === 1) out.push(mc(`(-${a}) - (-${b}) = ?`, `${b - a}`, [`${-(a + b)}`, `${a + b}`, `${a - b}`], "빼기는 부호를 바꾸어 더합니다."));
      else if (k === 2) out.push(mc(`(-${a}) × (-${b}) = ?`, `${a * b}`, [`${-(a * b)}`, `${a + b}`, `${-(a + b)}`], "음수×음수는 양수입니다."));
      else out.push(mc(`| -${a} | 의 값은?`, `${a}`, [`${-a}`, `0`, `${a + 1}`], "절댓값은 0까지의 거리이므로 항상 0 이상입니다."));
    }
    return out;
  };

  M.rational = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const d = [3, 6, 9, 11][ri(rng, 0, 3)], k = i % 4;
      if (k === 0) out.push(mc(`순환소수 0.${d}${d}${d}…를 분수로 나타내면?`, F(1, d), [`${d}/10`, F(1, d + 1), F(d, 10)], `순환마디를 이용해 분수로 바꾸면 ${F(1, d)}입니다.`));
      else if (k === 1) out.push(mc(`다음 중 유한소수로 나타낼 수 있는 것은?`, "3/4", ["1/3", "2/6", "5/9"], "분모의 소인수가 2와 5뿐이면 유한소수입니다."));
      else if (k === 2) out.push(mc(`유리수가 아닌 것은?`, "√2", ["-3", "0.5", "2/3"], "분수로 나타낼 수 없는 수는 무리수입니다."));
      else out.push(mc(`0.25를 분수로 나타내면?`, "1/4", ["1/2", "2/5", "1/5"], "0.25=25/100=1/4입니다."));
    }
    return out;
  };

  M.polynomial = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 9), b = ri(rng, 1, 9), c = ri(rng, 2, 9), d = ri(rng, 1, 9), k = i % 3;
      if (k === 0) out.push(mc(`(${a}x+${b})+(${c}x-${d}) = ?`, `${a + c}x${b - d >= 0 ? "+" + (b - d) : "-" + Math.abs(b - d)}`, [`${a * c}x+${b - d}`, `${a + c}x+${b + d}`, `${a - c}x+${b - d}`], "동류항끼리 모아 정리합니다."));
      else if (k === 1) out.push(mc(`${a}x × ${c} = ?`, `${a * c}x`, [`${a + c}x`, `${a * c}x²`, `${a}x`], "계수끼리 곱합니다."));
      else { const xv = ri(rng, 1, 5); out.push(mc(`x=${xv}일 때 ${a}x+${b}의 값은?`, `${a * xv + b}`, [`${a + b}`, `${a * xv}`, `${a + b + 1}`], "x 자리에 수를 대입합니다.")); }
    }
    return out;
  };

  M.equation = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const x = ri(rng, 1, L === 3 ? 12 : 9), a = ri(rng, 2, 9), b = ri(rng, 1, 15), k = i % 3;
      if (k === 0) out.push(mc(`${a}x + ${b} = ${a * x + b}일 때 x는?`, `${x}`, [`${x + 1}`, `${x - 1}`, `${x + a}`], `이항하면 ${a}x=${a * x}이므로 x=${x}입니다.`));
      else if (k === 1) out.push(mc(`${a}x - ${b} = ${a * x - b}일 때 x는?`, `${x}`, [`${x + 2}`, `${x - 2}`, `${a}`], `양변에 ${b}를 더하면 ${a}x=${a * x}입니다.`));
      else out.push(mc(`어떤 수의 ${a}배에서 ${b}를 빼면 ${a * x - b}입니다. 어떤 수는?`, `${x}`, [`${x + 1}`, `${x * a}`, `${b}`], "식을 세워 풉니다."));
    }
    return out;
  };

  M.inequality = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const x = ri(rng, 1, 9), a = ri(rng, 2, 6), b = ri(rng, 1, 10), k = i % 3;
      if (k === 0) out.push(mc(`${a}x + ${b} ≤ ${a * x + b}를 만족하는 가장 큰 정수 x는?`, `${x}`, [`${x + 1}`, `${x - 1}`, `${a}`], `x≤${x}이므로 가장 큰 정수는 ${x}입니다.`));
      else if (k === 1) out.push(mc(`-${a}x > ${a * x}의 해는?`, `x < -${x}`, [`x > -${x}`, `x < ${x}`, `x > ${x}`], "음수로 나누면 부등호 방향이 바뀝니다."));
      else out.push(mc(`x가 ${x} 이상일 때 가장 작은 정수는?`, `${x}`, [`${x - 1}`, `${x + 1}`, `0`], "이상은 그 수를 포함합니다."));
    }
    return out;
  };

  M.coord = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const x = ri(rng, -6, 6) || 1, y = ri(rng, -6, 6) || 2, k = i % 3;
      const qd = x > 0 && y > 0 ? "제1사분면" : x < 0 && y > 0 ? "제2사분면" : x < 0 && y < 0 ? "제3사분면" : "제4사분면";
      if (k === 0) out.push(mc(`점 (${x}, ${y})는 몇 사분면에 있습니까?`, qd, ["제1사분면", "제2사분면", "제3사분면", "제4사분면"].filter((q) => q !== qd), "x, y의 부호로 사분면을 판단합니다."));
      else if (k === 1) out.push(mc(`x축 위에 있는 점은?`, `(${x}, 0)`, [`(0, ${y})`, `(${x}, ${y})`, `(${x}, 1)`], "x축 위의 점은 y좌표가 0입니다."));
      else out.push(mc(`점 (${x}, ${y})를 x축에 대하여 대칭이동하면?`, `(${x}, ${-y})`, [`(${-x}, ${y})`, `(${-x}, ${-y})`, `(${y}, ${x})`], "x축 대칭은 y좌표의 부호를 바꿉니다."));
    }
    return out;
  };

  M.linear_func = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, -5, 5) || 2, b = ri(rng, -6, 6), x = ri(rng, -4, 4), k = i % 4;
      if (k === 0) out.push(mc(`일차함수 y=${a}x${b >= 0 ? "+" + b : b}에서 x=${x}일 때 y의 값은?`, `${a * x + b}`, [`${a * x}`, `${a + x + b}`, `${a * x - b}`], `x=${x}를 대입합니다.`));
      else if (k === 1) out.push(mc(`y=${a}x${b >= 0 ? "+" + b : b}의 그래프의 기울기는?`, `${a}`, [`${b}`, `${-a}`, `${a + b}`], "y=ax+b에서 기울기는 a입니다."));
      else if (k === 2) out.push(mc(`y=${a}x${b >= 0 ? "+" + b : b}의 y절편은?`, `${b}`, [`${a}`, `${-b}`, `${a + b}`], "x=0일 때 y의 값이 y절편입니다."));
      else out.push(mc(`두 점 (0, ${b}), (1, ${a + b})를 지나는 직선의 기울기는?`, `${a}`, [`${b}`, `${a + b}`, `${a - b}`], "기울기=(y의 변화량)÷(x의 변화량)입니다."));
    }
    return out;
  };

  M.power_root = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 9), b = ri(rng, 2, 5), k = i % 4;
      if (k === 0) out.push(mc(`√${a * a}의 값은?`, `${a}`, [`${-a}`, `${a * a}`, `${a + 1}`], "양의 제곱근을 구합니다."));
      else if (k === 1) out.push(mc(`√${a * a * b * b}를 간단히 하면?`, `${a * b}`, [`${a}√${b}`, `${b}√${a}`, `${a * b * 2}`], "제곱수를 찾아 근호 밖으로 냅니다."));
      else if (k === 2) out.push(mc(`√${a} × √${b} = ?`, `√${a * b}`, [`√${a + b}`, `${a * b}`, `√${a}/${b}`], "√a×√b=√(ab)입니다."));
      else out.push(mc(`√${a * a * b} = ${a}√${b}일 때 근호 안의 수는?`, `${b}`, [`${a}`, `${a * b}`, `${a * a}`], "근호 밖의 수를 제곱해 비교합니다."));
    }
    return out;
  };

  M.factorize = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 1, 7), b = ri(rng, 1, 7), k = i % 3;
      if (k === 0) out.push(mc(`x²+${a + b}x+${a * b}를 인수분해하면?`, `(x+${a})(x+${b})`, [`(x-${a})(x-${b})`, `(x+${a + b})(x+1)`, `(x+${a * b})(x+1)`], "곱해서 상수항, 더해서 일차항 계수가 되는 두 수를 찾습니다."));
      else if (k === 1) out.push(mc(`x²-${a * a}를 인수분해하면?`, `(x+${a})(x-${a})`, [`(x-${a})²`, `(x+${a})²`, `(x+${a * a})(x-1)`], "a²-b²=(a+b)(a-b)를 이용합니다."));
      else out.push(mc(`${a}x²+${a * b}x를 인수분해하면?`, `${a}x(x+${b})`, [`${a}(x+${b})`, `x(${a}x+${b})`, `${a}x(x+${b}x)`], "공통인수로 묶습니다."));
    }
    return out;
  };

  M.quadratic = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const p = ri(rng, -6, 6) || 2, q = ri(rng, -6, 6) || 3, k = i % 4;
      const b = -(p + q), c = p * q;
      if (k === 0) out.push(mc(`x²${b >= 0 ? "+" + b : b}x${c >= 0 ? "+" + c : c}=0의 두 근은?`, `${p}, ${q}`, [`${-p}, ${-q}`, `${p}, ${-q}`, `${p + 1}, ${q - 1}`], `(x-${p})(x-${q})=0으로 인수분해됩니다.`));
      else if (k === 1) out.push(mc(`x²${b >= 0 ? "+" + b : b}x${c >= 0 ? "+" + c : c}=0의 두 근의 합은?`, `${p + q}`, [`${c}`, `${-c}`, `${b}`], "근의 합은 -b/a입니다."));
      else if (k === 2) out.push(mc(`x²${b >= 0 ? "+" + b : b}x${c >= 0 ? "+" + c : c}=0의 두 근의 곱은?`, `${c}`, [`${p + q}`, `${-c}`, `${b}`], "근의 곱은 c/a입니다."));
      else out.push(mc(`x²+${2 * p}x+${p * p}=0의 근은?`, `${-p} (중근)`, [`${p}, ${-p}`, `${p}`, `근이 없다`], "(x+p)²=0 꼴이므로 중근을 가집니다."));
    }
    return out;
  };

  M.trig = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const k = i % 4;
      if (k === 0) out.push(mc(`sin 30°의 값은?`, "1/2", ["√3/2", "1", "0"], "특수각의 삼각비 값입니다."));
      else if (k === 1) out.push(mc(`cos 60°의 값은?`, "1/2", ["√3/2", "√2/2", "0"], "cos60°=1/2입니다."));
      else if (k === 2) out.push(mc(`tan 45°의 값은?`, "1", ["√3", "1/√3", "0"], "tan45°=1입니다."));
      else out.push(mc(`직각삼각형에서 높이 3, 밑변 4, 빗변 5일 때 sinθ는?`, "3/5", ["4/5", "3/4", "5/3"], "sin=높이÷빗변입니다."));
    }
    return out;
  };

  M.geometry2 = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 30, 100), k = i % 4;
      if (k === 0) out.push(mc(`이등변삼각형에서 한 밑각이 ${a}°일 때 다른 밑각은?`, `${a}°`, [`${180 - a}°`, `${90 - a}°`, `${a + 10}°`], "이등변삼각형의 두 밑각은 같습니다."));
      else if (k === 1) out.push(mc(`삼각형의 외심은 무엇의 교점입니까?`, "세 변의 수직이등분선", ["세 내각의 이등분선", "세 중선", "세 높이"], "외심은 외접원의 중심입니다."));
      else if (k === 2) out.push(mc(`평행사변형에서 이웃한 두 각의 크기의 합은?`, "180°", ["90°", "360°", "270°"], "평행한 두 직선에서 같은 쪽 내각의 합은 180°입니다."));
      else out.push(mc(`삼각형의 내심은 무엇의 교점입니까?`, "세 내각의 이등분선", ["세 변의 수직이등분선", "세 중선", "세 높이"], "내심은 내접원의 중심입니다."));
    }
    return out;
  };

  M.line_equation = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, -4, 4) || 2, b = ri(rng, -5, 5), x1 = ri(rng, 0, 4), k = i % 3;
      if (k === 0) out.push(mc(`기울기가 ${a}이고 점 (${x1}, ${a * x1 + b})를 지나는 직선의 방정식은?`, `y=${a}x${b >= 0 ? "+" + b : b}`, [`y=${a}x${b >= 0 ? b : "+" + Math.abs(b)}`, `y=${-a}x${b >= 0 ? "+" + b : b}`, `y=${a}x+${b + 1}`], "y-y₁=m(x-x₁)을 정리합니다."));
      else if (k === 1) out.push(mc(`중심이 (${ri(rng, 1, 5)}, ${ri(rng, 1, 5)})이고 반지름이 ${ri(rng, 2, 5)}인 원의 방정식의 오른쪽 변은?`, `${ri(rng, 4, 25)}`, [`${ri(rng, 1, 3)}`, `${ri(rng, 26, 30)}`, `0`], "(x-a)²+(y-b)²=r²에서 오른쪽은 반지름의 제곱입니다."));
      else out.push(mc(`두 점 (0, ${b}), (1, ${a + b})를 지나는 직선의 기울기는?`, `${a}`, [`${b}`, `${-a}`, `${a + b}`], "기울기=(y₂-y₁)/(x₂-x₁)입니다."));
    }
    return out;
  };

  M.set = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 8), b = ri(rng, 2, 8), k = i % 3;
      if (k === 0) out.push(mc(`A={1,2,3,${a}}, B={3,${a},${b}}일 때 A∩B의 원소의 개수는?`, `${new Set([3, a]).size}`, [`${4}`, `${5}`, `${b}`], "교집합은 두 집합에 모두 있는 원소입니다."));
      else if (k === 1) out.push(mc(`전체집합 U={1,2,3,4,5}에서 A={1,2,3}의 여집합은?`, "{4,5}", ["{1,2,3}", "{3,4,5}", "{1,5}"], "전체집합에서 A를 뺀 나머지입니다."));
      else out.push(mc(`명제 'x>2이면 x>1이다'는 참입니까?`, "참", ["거짓", "판별할 수 없다", "항상 거짓"], "x>2인 모든 x는 x>1을 만족합니다."));
    }
    return out;
  };

  M.function = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 5), b = ri(rng, -3, 3), x = ri(rng, -2, 3), k = i % 3;
      if (k === 0) out.push(mc(`f(x)=${a}x${b >= 0 ? "+" + b : b}일 때 f(${x})의 값은?`, `${a * x + b}`, [`${a * x}`, `${a + x + b}`, `${a * x - b}`], "x에 값을 대입합니다."));
      else if (k === 1) out.push(mc(`f(x)=${a}x${b >= 0 ? "+" + b : b}의 역함수는?`, `f⁻¹(x)=(x${b >= 0 ? "-" + b : "+" + Math.abs(b)})/${a}`, [`f⁻¹(x)=${a}x-${b}`, `f⁻¹(x)=(x+${b})*${a}`, `f⁻¹(x)=x/${a}`], "y=ax+b에서 x와 y를 바꾸어 정리합니다."));
      else out.push(mc(`함수 f(x)=x²의 그래프는?`, "포물선", ["직선", "원", "쌍곡선"], "이차함수의 그래프는 포물선입니다."));
    }
    return out;
  };

  M.cases = (u, L, rng) => {
    const out = [];
    const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
    const comb = (n, r) => fact(n) / (fact(r) * fact(n - r));
    for (let i = 0; i < 20; i++) {
      const n = ri(rng, 3, 7), r = ri(rng, 2, Math.min(4, n - 1)), k = i % 3;
      if (k === 0) out.push(mc(`${n}명 중에서 ${r}명을 뽑는 경우의 수는?`, `${comb(n, r)}`, [`${fact(n)}`, `${n * r}`, `${comb(n, r) + 1}`], "순서가 없으면 조합입니다."));
      else if (k === 1) out.push(mc(`${n}명을 한 줄로 세우는 경우의 수는?`, `${fact(n)}`, [`${n * n}`, `${comb(n, 2)}`, `${fact(n - 1)}`], "순서가 있으면 순열입니다."));
      else out.push(mc(`서로 다른 ${n}개에서 ${r}개를 택해 나열하는 경우의 수는?`, `${fact(n) / fact(n - r)}`, [`${comb(n, r)}`, `${fact(n)}`, `${n * r}`], "nPr=n!/(n-r)!입니다."));
    }
    return out;
  };

  M.exp_log = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 5), n = ri(rng, 2, 4), k = i % 4;
      if (k === 0) out.push(mc(`log${sub(a)} ${Math.pow(a, n)}의 값은?`, `${n}`, [`${a}`, `${n + 1}`, `${a * n}`], `${a}를 ${n}번 곱하면 ${Math.pow(a, n)}입니다.`));
      else if (k === 1) out.push(mc(`${a}${sup(n)} × ${a}${sup(2)} = ?`, `${a}${sup(n + 2)}`, [`${a}${sup(n * 2)}`, `${a * a}${sup(n)}`, `${a}${sup(n - 2)}`], "지수법칙: aᵐ×aⁿ=aᵐ⁺ⁿ."));
      else if (k === 2) out.push(mc(`log${sub(a)}${a}의 값은?`, "1", ["0", `${a}`, `${a - 1}`], "log_a a = 1입니다."));
      else out.push(mc(`2${sup(3)}의 값은?`, "8", ["6", "9", "12"], "2를 세 번 곱합니다."));
    }
    return out;
  };

  M.sequence = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 7), d = ri(rng, 1, 6), n = ri(rng, 4, 12), k = i % 4;
      if (k === 0) out.push(mc(`첫째항이 ${a}, 공차가 ${d}인 등차수열의 제${n}항은?`, `${a + (n - 1) * d}`, [`${a + n * d}`, `${a * d}`, `${a + d}`], "aₙ=a+(n-1)d입니다."));
      else if (k === 1) out.push(mc(`첫째항이 ${a}, 공비가 2인 등비수열의 제4항은?`, `${a * 8}`, [`${a * 4}`, `${a * 6}`, `${a + 8}`], "aₙ=arⁿ⁻¹입니다."));
      else if (k === 2) out.push(mc(`1부터 ${n}까지의 자연수의 합은?`, `${n * (n + 1) / 2}`, [`${n * n}`, `${n * (n - 1) / 2}`, `${n + 1}`], "n(n+1)/2 공식을 씁니다."));
      else out.push(mc(`등차수열 ${a}, ${a + d}, ${a + 2 * d}, …의 공차는?`, `${d}`, [`${a}`, `${a + d}`, `${d + 1}`], "이웃한 항의 차가 공차입니다."));
    }
    return out;
  };

  M.limit = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 6), b = ri(rng, 1, 5), k = i % 3;
      if (k === 0) out.push(mc(`lim(n→∞) (${a}+${b}/n)의 값은?`, `${a}`, [`${a + b}`, `${b}`, "0"], "1/n은 0으로 수렴합니다."));
      else if (k === 1) out.push(mc(`lim(x→${a}) (x²-${a * a})/(x-${a})의 값은?`, `${2 * a}`, [`${a}`, `${a * a}`, "0"], "인수분해 후 약분하면 x+a가 되므로 ${2 * a}입니다."));
      else out.push(mc(`lim(x→0) (${a}x)/x의 값은?`, `${a}`, ["0", "1", `${a + 1}`], "x를 약분합니다."));
    }
    return out;
  };

  M.derivative = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 6), b = ri(rng, 1, 5), x = ri(rng, 1, 4), k = i % 3;
      if (k === 0) out.push(mc(`f(x)=${a}x²일 때 f'(x)는?`, `${2 * a}x`, [`${a}x`, `${a}x²`, `${2 * a}`], "(xⁿ)'=nxⁿ⁻¹입니다."));
      else if (k === 1) out.push(mc(`f(x)=x³+${b}x일 때 f'(${x})의 값은?`, `${3 * x * x + b}`, [`${x * x + b}`, `${3 * x + b}`, `${3 * x * x}`], "미분한 뒤 x를 대입합니다."));
      else out.push(mc(`f(x)=${a}x²에서 x=${x}일 때 접선의 기울기는?`, `${2 * a * x}`, [`${a * x}`, `${a * x * x}`, `${2 * a}`], "접선의 기울기는 f'(x)입니다."));
    }
    return out;
  };

  M.integral = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 2, 6), b = ri(rng, 1, 5), k = i % 3;
      if (k === 0) out.push(mc(`∫${a}x dx의 결과는? (적분상수 C)`, `${a}x²/2+C`, [`${a}x²+C`, `${a}x+C`, `${2 * a}x+C`], "∫xⁿdx=xⁿ⁺¹/(n+1)+C입니다."));
      else if (k === 1) out.push(mc(`∫₀${b} ${a}x dx의 값은?`, `${a * b * b / 2}`, [`${a * b}`, `${a * b * b}`, `${a * b / 2}`], "정적분으로 넓이를 구합니다."));
      else out.push(mc(`∫₀2 (${a}x+1) dx의 값은?`, `${2 * a + 2}`, [`${2 * a}`, `${a + 2}`, `${4 * a + 2}`], "각 항을 적분해 계산합니다."));
    }
    return out;
  };

  M.physics = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const m = ri(rng, 1, 10), a = ri(rng, 1, 8), k = i % 4;
      if (k === 0) out.push(mc(`질량 ${m}kg인 물체에 ${m * a}N의 힘이 작용할 때 가속도는?`, `${a}m/s²`, [`${m * a}m/s²`, `${m}m/s²`, `${a + m}m/s²`], "F=ma이므로 a=F/m입니다."));
      else if (k === 1) out.push(mc(`질량 ${m}kg인 물체가 높이 ${a}m에 있을 때 위치 에너지는? (g=9.8)`, `${num(m * a * 9.8)}J`, [`${m * a}J`, `${num(m * 9.8)}J`, `${num(a * 9.8)}J`], "위치 에너지=mgh입니다."));
      else if (k === 2) out.push(mc(`${a}m를 ${m}초에 이동한 물체의 속력은?`, `${num(a / m)}m/s`, [`${a * m}m/s`, `${a + m}m/s`, `${num(m / a)}m/s`], "속력=거리÷시간입니다."));
      else out.push(mc(`질량 ${m}kg, 속력 ${a}m/s인 물체의 운동 에너지는?`, `${num(0.5 * m * a * a)}J`, [`${m * a}J`, `${num(0.5 * m * a)}J`, `${num(m * a * a)}J`], "운동 에너지=½mv²입니다."));
    }
    return out;
  };

  M.chemistry = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const m = ri(rng, 1, 5), k = i % 3;
      if (k === 0) out.push(mc(`물(H₂O) ${m}몰의 질량은? (H=1, O=16)`, `${m * 18}g`, [`${m * 16}g`, `${m * 2}g`, `${m * 20}g`], "1몰의 질량은 분자량에 g을 붙인 값입니다."));
      else if (k === 1) out.push(mc(`2H₂+O₂→2H₂O에서 물 ${m * 2}몰이 생길 때 필요한 수소는?`, `${m * 2}몰`, [`${m}몰`, `${m * 4}몰`, `${m * 3}몰`], "계수비가 몰비입니다."));
      else out.push(mc(`산소(O₂) ${m}몰에 들어 있는 분자 수는? (아보가드로 수 6.02×10²³)`, `${m}×6.02×10²³`, [`${m * 2}×6.02×10²³`, `6.02×10²³`, `${m}×10²³`], "1몰에 6.02×10²³개의 입자가 있습니다."));
    }
    return out;
  };

  M.polynomial2 = (u, L, rng) => {
    const out = [];
    for (let i = 0; i < 20; i++) {
      const a = ri(rng, 1, 5), b = ri(rng, 1, 5), k = i % 3;
      if (k === 0) out.push(mc(`(x+${a})(x+${b})를 전개하면?`, `x²+${a + b}x+${a * b}`, [`x²+${a * b}x+${a + b}`, `x²+${a + b}x-${a * b}`, `x²+${a}x+${b}`], "각 항을 빠짐없이 곱합니다."));
      else if (k === 1) out.push(mc(`(x+${a})²을 전개하면?`, `x²+${2 * a}x+${a * a}`, [`x²+${a}x+${a * a}`, `x²+${2 * a}x+${a}`, `x²+${a * a}`], "(a+b)²=a²+2ab+b²입니다."));
      else out.push(mc(`다항식 x³-${a}x를 (x-${b})로 나눈 나머지는?`, `${Math.pow(b, 3) - a * b}`, [`${Math.pow(b, 3) + a * b}`, `${b * b - a}`, `${Math.pow(b, 3)}`], "나머지 정리로 P(b)를 계산합니다."));
    }
    return out;
  };

  window.OLV11M = M;
})();
