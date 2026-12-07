/* 삼둥올백 v12 전과목 단원 자료 검사 — 실행: node tests/v12.cjs (외부 의존성 없음)
   1) index.js 목록과 45개 자료 파일이 서로 맞는지
   2) 단원마다 개념확인·유형·심화 20문항이 모두 있는지, 4지선다·정답 범위·해설이 맞는지
   3) 수학을 뺀 4과목 단원마다 지문이 있는지
*/
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const dir = path.join(root, "assets/js/v12");
const ctx = { window: {} };
ctx.window.window = ctx.window;
vm.createContext(ctx);
function run(file) {
  vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: file });
}
run(path.join(dir, "index.js"));
const IDX = ctx.window.OLBAEK_V12_INDEX;
assert.ok(IDX && Array.isArray(IDX.units), "index.js 목록을 읽지 못했습니다");

const files = fs.readdirSync(path.join(dir, "data")).filter((f) => f.endsWith(".js"));
assert.equal(files.length, 45, "자료 파일은 45개여야 합니다: " + files.length);

let units = 0, items = 0, passages = 0;
const badges = {};
for (const key of Object.keys(IDX.files)) {
  const file = path.join(dir, IDX.files[key]);
  assert.ok(fs.existsSync(file), "자료 파일이 없습니다: " + file);
  run(file);
  const d = ctx.window.OLBAEK_V12[key];
  assert.ok(d, "자료를 읽지 못했습니다: " + key);
  for (const uid of Object.keys(d.units)) {
    const u = d.units[uid];
    units++;
    assert.equal(u.id, uid, "단원 id 불일치 " + uid);
    assert.ok(u.t && u.facts && u.facts.length >= 2, "단원 개념이 부족합니다 " + uid);
    if (u.sub !== "math") {
      assert.ok(u.passage && d.passages[u.passage], "지문이 없습니다 " + uid);
      passages++;
    }
    for (const k of ["chk", "type", "deep"]) {
      const st = d.sets[uid + ":" + k];
      assert.ok(st && Array.isArray(st.items), "문항 세트가 없습니다 " + uid + ":" + k);
      assert.equal(st.items.length, 20, "20문항이 아닙니다 " + uid + ":" + k);
      for (const it of st.items) {
        items++;
        assert.equal(it.ch.length, 4, "보기가 4개가 아닙니다 " + uid + ":" + k);
        assert.ok(it.a >= 0 && it.a <= 3, "정답 번호 범위 오류 " + uid);
        assert.ok(String(it.sol || "").length >= 10, "해설이 짧습니다 " + uid);
        assert.equal(it.u, uid, "문항-단원 연결 오류 " + uid);
      }
    }
  }
  Object.keys(d.units).forEach((uid) => { badges[d.units[uid].sub] = (badges[d.units[uid].sub] || 0) + 1; });
}
assert.equal(units, IDX.unitCount, "단원 수가 목록과 다릅니다: " + units);
assert.ok(units >= 440, "단원은 440개 이상이어야 합니다: " + units);
assert.equal(items, IDX.itemCount, "문항 수가 목록과 다릅니다: " + items);
assert.equal(items, units * 60, "문항은 단원×60이어야 합니다");
assert.equal(Object.keys(IDX.files).length, 45, "목록의 파일 수가 45개가 아닙니다");
assert.equal(passages, units - badges.math, "지문 수가 수학 외 단원 수와 다릅니다");

/* 학년별 지문 분량 — 고등은 문학·비문학 900자/160단어 이상 */
const MIN = { elem: [250, 55], e5: [320, 70], e6: [320, 70], m1: [500, 120], m2: [500, 120], m3: [500, 120], h1: [900, 160], h2: [900, 160], h3: [900, 160] };
const POEM = new Set(["시", "동시", "현대시", "시조", "고전시가"]);
for (const key of Object.keys(IDX.files)) {
  const d = ctx.window.OLBAEK_V12[key];
  for (const uid of Object.keys(d.units)) {
    const u = d.units[uid];
    if (u.sub === "math") continue;
    const p = d.passages[u.passage];
    const lim = MIN[u.g];
    if (u.sub === "eng") {
      const w = p.en.join(" ").split(/\s+/).filter(Boolean).length;
      assert.ok(w >= lim[1], uid + ": 영어 지문 " + w + "단어 (최소 " + lim[1] + ")");
      assert.ok(String(p.ko || "").length >= lim[1] * 2, uid + ": 영어 해석이 짧습니다");
      assert.ok(p.vocab.length >= 4, uid + ": 영어 어휘는 4개 이상");
    } else {
      const chars = p.paras.join("").length;
      const need = Math.round(lim[0] * (POEM.has(p.kind) ? 0.55 : 1));
      assert.ok(chars >= need, uid + ": 지문 " + chars + "자 (최소 " + need + ")");
      assert.ok(p.paras.length >= (POEM.has(p.kind) ? 2 : (u.g.startsWith("h") ? 4 : 3)), uid + ": 지문 문단 부족");
    }
  }
}

/* 앱 연결 확인 */
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
assert.ok(/assets\/js\/v12\/index\.js/.test(html), "index.html에 v12 목록 스크립트가 없습니다");
assert.ok(/assets\/js\/v11\/v12lab\.js/.test(html), "index.html에 v12 화면 스크립트가 없습니다");
assert.ok(/assets\/css\/v12lab\.css/.test(html), "index.html에 v12 스타일이 없습니다");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
assert.ok(/assets\/js\/v12\/index\.js/.test(sw), "sw.js 캐시 목록에 v12가 없습니다");

console.log("PASS v12: 단원 " + units + " · 문항 " + items + " · 지문 " + passages + " · 파일 " + files.length);
