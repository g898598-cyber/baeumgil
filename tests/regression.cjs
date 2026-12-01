/* Run with: node tests/regression.cjs (no dependencies or network). */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function boot(seed, unavailable = false) {
  const events = {}, windowEvents = {}, nodes = {app: {innerHTML: ''}};
  let persisted = seed ? JSON.stringify(seed) : null;
  let hash = '#/home';
  const element = () => ({
    dataset: {}, classList: {toggle() {}, contains() {return false;}},
    setAttribute() {}, remove() {}, focus() {}, scrollIntoView() {}
  });
  const location = {protocol: 'https:'};
  Object.defineProperty(location, 'hash', {
    get: () => hash,
    set: value => { hash = value; windowEvents.hashchange?.(); }
  });
  const context = {
    console, URLSearchParams, Date, setTimeout() {}, clearTimeout() {},
    location, navigator: {},
    localStorage: {
      getItem() { if(unavailable) throw Error('unavailable'); return persisted; },
      setItem(key, value) { if(unavailable) throw Error('unavailable'); persisted = value; }
    },
    document: {
      getElementById: id => nodes[id] || null,
      querySelector: () => null, querySelectorAll: () => [],
      createElement: element, body: {appendChild() {}},
      addEventListener: (name, fn) => {events[name] = fn;}
    },
    window: {addEventListener: (name, fn) => {windowEvents[name] = fn;}, scrollTo() {}}
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(root,'assets/js/data.js'),'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(root,'assets/js/app.js'),'utf8'), context);
  return {
    context,
    html: () => nodes.app.innerHTML,
    saved: () => JSON.parse(persisted),
    navigate: value => {location.hash = value;},
    click(act, data = {}) {
      const button = {...element(), dataset: {act, ...data}};
      events.click({target: {closest: selector => selector === '[data-act]' ? button : null}, preventDefault() {}});
    }
  };
}

const app = boot({activeChild:'yul', read:['b1'], done:['legacy-unit'], tests:{}, fav:[], tt:[]});
assert.deepEqual(app.saved().childRecords.yul.read, ['b1'], 'old records migrate to the active child');
app.click('pick-child', {cid:'seol'});
app.click('read', {bid:'b2'});
app.click('done', {uid:'new-unit'});
app.click('fav-add', {key:'book:b2',title:'Book',sub:'Phonics',href:'#/library'});
assert.deepEqual(app.saved().childRecords.yul.read, ['b1']);
assert.deepEqual(app.saved().childRecords.seol.read, ['b2']);
assert.deepEqual(app.saved().childRecords.yul.done, ['legacy-unit']);
assert.deepEqual(app.saved().childRecords.seol.done, ['new-unit']);
app.click('pick-child', {cid:'yul'});
app.click('fav-add', {key:'book:b2',title:'Book',sub:'Phonics',href:'#/library'});
assert.equal(app.saved().fav.length, 2, 'each child can save the same resource');
app.click('unfav', {key:'book:b2'});
assert.equal(app.saved().fav[0].child, 'seol', 'unfavourite does not affect another child');

app.navigate('#/search?q='+encodeURIComponent('초6 수학'));
assert.match(app.html(), /aria-label="학습 자료 검색"/);
assert.match(app.html(), /비와 비율/);
assert.match(app.html(), /단원 /, 'grade abbreviations match course units as well as printouts');
app.navigate('#/track/'+encodeURIComponent('무료강의')+'?stage=high');
assert.match(app.html(), /res-title">EBSi 수능강의/);
assert.doesNotMatch(app.html(), /res-title">EBS 초등/);

app.navigate('#/leveltest/low');
const answers = vm.runInContext('QUESTIONS.low.map(q=>q.a)', app.context);
for(const a of answers) {app.click('answer',{i:String(a)}); app.click('lt-next');}
assert.equal(app.saved().childRecords.yul.tests.low.score, 100);
assert.match(app.html(), /다음 학습 포인트/);
assert.doesNotMatch(app.html(), /보충 포인트/);
app.click('pick-child',{cid:'seol'});
assert.equal(app.saved().childRecords.seol.tests.low, undefined);

const bank = vm.runInContext('Object.values(QUESTIONS).map(qs=>qs.map(q=>({area:q.area,a:q.a,n:q.choices.length})))', app.context);
for(const questions of bank) {
  assert.equal(questions.length,15);
  const areas = {};
  for(const q of questions) {assert.ok(q.a>=0 && q.a<q.n); areas[q.area]=(areas[q.area]||0)+1;}
  assert.deepEqual(Object.values(areas),[3,3,3,3,3]);
}
assert.doesNotThrow(() => boot(null, true).html());
console.log('PASS: migration, per-child records/favourites/tests, search, filters, scoring, 45-question bank, unavailable storage');
