/* v12 도서관 콘텐츠 검사: node tests/library-content.cjs */
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const root = path.resolve(__dirname, "..");
const dir = path.join(root, "assets/js/v11/library");

const ctx = { window: {}, console, localStorage: null };
ctx.window.window = ctx.window;
vm.createContext(ctx);
function run(f) { vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx); }
ctx.window.OLV11CHAR = { svg: () => "" };
ctx.window.URLSearchParams = URLSearchParams;
ctx.window.document = { addEventListener() {}, querySelector() { return null; }, getElementById() { return null; }, createElement() { return {}; } };
ctx.window.location = { hash: "" };
ctx.window.localStorage = { getItem() { return null; }, setItem() {} };
ctx.document = ctx.window.document;
ctx.localStorage = ctx.window.localStorage;
ctx.location = ctx.window.location;
run("covers.js");
run("ui.js");
const files = fs.readdirSync(path.join(dir, "data")).filter((f) => f.endsWith(".js")).sort();
files.forEach((f) => run("data/" + f));
const O = ctx.window.OLLIB;

let bad = [], ids = {}, titles = {}, plots = 0, quizzes = 0;
const cats = new Set(O.CATS.map((c) => c.id));
const bands = new Set(O.BANDS.map((b) => b.id));
const scenes = ["sea", "castle", "mountain", "forest", "room", "night", "city", "field", "storm", "river", "desk", "garden"];

O.BOOKS.forEach((b) => {
  const e = (m) => bad.push(b.id + ": " + m);
  if (ids[b.id]) e("duplicate id");
  ids[b.id] = 1;
  if (titles[b.title.replace(/\s+/g, "")]) e("duplicate title " + b.title);
  titles[b.title.replace(/\s+/g, "")] = 1;
  ["title", "author", "orig", "era", "eraNote", "pd", "src"].forEach((k) => {
    if (!b[k] || String(b[k]).trim().length < 2) e("missing " + k);
  });
  if (!cats.has(b.cat)) e("bad cat " + b.cat);
  if (!b.g || !b.g.length || b.g.some((g) => !bands.has(g))) e("bad grades " + JSON.stringify(b.g));
  if (!b.cover || !b.cover.p || !b.cover.m) e("cover spec");
  if (O.PAL[b.cover.p] === undefined) e("unknown palette " + b.cover.p);
  if (!b.art || scenes.indexOf(b.art.scene) < 0) e("art scene " + (b.art && b.art.scene));
  if (!b.art || !b.art.cap) e("art caption");
  if (!Array.isArray(b.chars) || b.chars.length < 3) e("chars <3");
  (b.chars || []).forEach((c, i) => { if (!c.n || !c.d) e("char#" + i + " " + JSON.stringify(c)); });
  if (!Array.isArray(b.plot) || b.plot.length < 5) e("plot <5");
  plots += (b.plot || []).length;
  (b.plot || []).forEach((p, i) => {
    if (!p.h || p.h.length < 3) e("plot#" + i + " heading");
    if (!p.p || p.p.length < 95) e("plot#" + i + " body " + (p.p ? p.p.length : 0));
  });
  if (!b.theme || !b.theme.sum || !Array.isArray(b.theme.points) || b.theme.points.length < 2) e("theme");
  if (!Array.isArray(b.words) || b.words.length < 4) e("words <4");
  (b.words || []).forEach((w, i) => { if (!w.w || !w.m) e("word#" + i); });
  if (!Array.isArray(b.quiz) || b.quiz.length !== 5) e("quiz != 5");
  (b.quiz || []).forEach((q, i) => {
    quizzes++;
    if (!q.q) e("quiz#" + i + " question");
    if (!Array.isArray(q.ch) || q.ch.length !== 4) e("quiz#" + i + " choices");
    if (typeof q.a !== "number" || q.a < 0 || q.a > 3) e("quiz#" + i + " answer " + q.a);
    if (!q.e) e("quiz#" + i + " explain");
  });
  if (!b.essay || !b.essay.tip || !Array.isArray(b.essay.q) || b.essay.q.length < 2) e("essay");
});

const perCat = {};
O.BOOKS.forEach((b) => { perCat[b.cat] = (perCat[b.cat] || 0) + 1; });
console.log("books", O.BOOKS.length, "categories", O.CATS.length, "plot events", plots, "quiz items", quizzes);
console.log("per category", perCat);
const missingCats = [...cats].filter((c) => !perCat[c]);
console.log("empty categories", missingCats.length ? missingCats : "none");
console.log("issues", bad.length ? bad.slice(0, 20) : "ok", bad.length > 20 ? `(+${bad.length - 20})` : "");
process.exit(bad.length ? 1 : 0);
