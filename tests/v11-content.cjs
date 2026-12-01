/* v11 콘텐츠 검사: node tests/v11-content.cjs */
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const root = path.resolve(__dirname, "..");
const ctx = { window: {}, console };
ctx.window.window = ctx.window;
vm.createContext(ctx);
["curriculum.js", "mathgen.js", "content.js"].forEach((f) => {
  vm.runInContext(fs.readFileSync(path.join(root, "assets/js/v11", f), "utf8"), ctx);
});
const C = ctx.window.OLV11C;
const META = ctx.window.OLC_META;
let units = 0, bad = [], dupTotal = 0, minUnique = 99;
let missing = [];
const grades = C.grades();
grades.forEach((g) => g.subs.forEach((s) => s.sems.forEach((sem) => sem.forEach((u) => {
  units++;
  const tb = C.textbook(u), nt = C.note(u);
  if (!tb.sections.length || !nt.cards.length) bad.push(u.id + " empty");
  if (!u.c.length) bad.push(u.id + " no concepts");
  [1, 2, 3].forEach((L) => {
    const ps = C.problems(u, L);
    if (ps.length !== 20) bad.push(`${u.id} L${L} count=${ps.length}`);
    const seen = new Set();
    ps.forEach((p, i) => {
      if (!p.q || !p.ch || p.ch.length < 2) bad.push(`${u.id} L${L} #${i + 1} malformed`);
      if (p.a < 0 || p.a >= p.ch.length) bad.push(`${u.id} L${L} #${i + 1} bad answer index`);
      const key = p.q.replace(/\s+/g, " ") + "|" + p.ch.slice().sort().join(",");
      if (seen.has(key)) dupTotal++;
      seen.add(key);
    });
    minUnique = Math.min(minUnique, seen.size);
  });
}))));
console.log("meta", META);
console.log("units", units, "index", C.indexCount);
console.log("problems", bad.length ? bad.slice(0, 12) : "ok");
console.log("duplicates", dupTotal, "minUniquePerLevel", minUnique);
// 샘플
const g = C.grade("m1");
const su = C.subjects("m1")[1];
const u = su.sems[0][0];
console.log("sample", u.t, u.k);
console.log(JSON.stringify(C.problems(u, 1).slice(0, 3), null, 1));
console.log(JSON.stringify(C.problems(C.unit("e6-1-0-0"), 3).slice(0, 2), null, 1));
console.log("search 분수", C.searchConcept("분수의 나눗셈").map((x) => x.u.gn + " " + x.u.t).slice(0, 4));
console.log("textbook secs", C.textbook(u).sections.length, "note cards", C.note(u).cards.length);
