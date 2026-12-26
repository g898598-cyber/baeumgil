/* 초1~4 핀셋 회귀 검사: 실제 렌더 함수, 단원별 자료 및 그림 연결, 기존 저장 키 */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
const store=new Map([['samdung.v12.picks.v1','{"math-elem-1-1:chk":{"0":1}}'],['samdung.v12.wrong.v1','[]']]);
let html='',title='';
const ctx={console,URLSearchParams,Date,setTimeout(){},clearTimeout(){},location:{hash:''},localStorage:{getItem(k){return store.get(k)||null},setItem(k,v){store.set(k,v)}},document:{body:{classList:{add(){}}},querySelector(){return null},querySelectorAll(){return []},getElementById(){return null},addEventListener(){}},window:{addEventListener(){},OLV11:{shell(h,o){html=h;title=o.title;return true;}}}};
vm.createContext(ctx);
function run(f){vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f})}
for(const f of ['assets/js/v11/curriculum.js','assets/js/v11/mathgen.js','assets/js/v11/content.js','assets/js/concept-data.js','assets/js/concept-bundles.js','assets/js/v12/index.js','assets/js/v11/learn-videos.js','assets/js/v11/unit-videos.js','assets/js/v11/videos.js','assets/js/v11/v12lab.js'])run(f);
const w=ctx.window;
function render(...p){w.OLV12.render(['v12',...p],{})}
const phase=()=>new Promise(r=>setImmediate(r));
(async()=>{
let n=0,images=0,questionCount=0,noSubject=0;
for(const sub of ['kor','math','eng','soc','sci']){
 for(const g of ['e1','e2','e3','e4']){
  const name={kor:'국어',math:'수학',eng:['e1','e2'].includes(g)?'영어(기초)':'영어',soc:'사회',sci:'과학'}[sub];
  const src=w.OLV11C.grade(g).subs.find(s=>s.n===name);
  render(sub,g);
  const expect=src?.sems.flat()||[];
  const names=[...html.matchAll(/class='v12-u'[^>]*>.*?<span class='tx'><b>(.*?)<\/b>/g)].map(m=>m[1]);
  assert.deepEqual(names,Array.from(expect,u=>u.t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')),sub+' '+g);
  assert.match(html,/v12-junior-grade/);assert(!html.includes('단원 [개념]에서 그림 개념장을 봐요'));assert(html.includes("class='on' aria-current='page'>초"+g[1]));
  if(!src){assert.match(html,/통합교과 보기/);noSubject++;continue;}
  for(const u of expect){
   let id=[sub,g,u.sem,u.no].join('-');render(sub,g,String(u.sem),String(u.no),'concept');await phase();
   assert.equal(title,u.t);assert(html.includes('search_query='+encodeURIComponent('초'+g[1]+' '+({kor:'국어',math:'수학',eng:'영어',soc:'사회',sci:'과학'}[sub])+' '+u.t+' 수업')));assert(!html.includes('youtube.com/watch?v='),id+' unexpected unrelated video');
   let d=w.OLBAEK_V12[sub+'-'+g],v=d.units[id];assert(v);assert.equal(v.t,u.t);
   assert.equal(JSON.stringify(v.facts.map(f=>[f.t,f.d,f.ex])),JSON.stringify(u.c.map(f=>[f[0],f[1],f[2]||''])));
   let im=html.match(/class='v12-concept-img' src='([^']+)'/);
   if(im){const c=w.CONCEPT_BUNDLES.cards.find(c=>c.img===im[1]);assert(c&&c.grade===g&&c.semester===u.sem+'학기'&&c.units.includes(u.t),id+' '+im[1]);assert(fs.existsSync(path.join(root,im[1])));images++}
   else assert(html.includes(u.t)||html.includes(u.t.replace(/&/g,'&amp;')),id+' text fallback');
   if(v.passage){assert.equal(d.passages[v.passage].t,u.t);render(sub,g,String(u.sem),String(u.no),'pass');await phase();assert.match(html,/개념 읽기/);}
   for(let k of ['chk','type','deep']){
    const set=d.sets[id+':'+k];assert.equal(set.items.length,20,id+':'+k);
    for(let q of set.items){assert.equal(new Set(q.ch).size,4);assert(q.a>=0&&q.a<4);assert.equal(q.u,id);assert(v.keys.includes(q.con));questionCount++}
   }
   n++;
  }
 }
}
// Verify grade option routes and actual unit actions
render();const expected=w.OLBAEK_V12_INDEX.units.filter(u=>u.g!=='elem').length+n;assert(html.includes(expected+'단원 · '+(expected*60).toLocaleString()+'문항'));render('kor');assert.match(html,/초1~4 학년별 선택<\/small><span>55단원/);
render('math','e1');assert.match(html,/9까지의 수/);assert.match(html,/물건을 하나씩 짚으며 9까지 세어요/);
render('math','e2');assert.match(html,/세 자리 수/);assert(!html.includes('9까지의 수'));
render('math','e3');assert.match(html,/평면도형/);
render('math','e4');assert.match(html,/큰 수/);
render('math','elem');assert.match(html,/큰 수/);
render('math','e4','1','1','chk');await phase();assert.equal((html.match(/class='v12-sq'/g)||[]).length,20);assert.match(html,/큰 수/);
assert.equal(store.get('samdung.v12.picks.v1'),'{"math-elem-1-1:chk":{"0":1}}');assert.equal(store.get('samdung.v12.wrong.v1'),'[]');
console.log('PASS: '+n+' actual grade units, '+images+' matching image links, '+questionCount+' questions, '+noSubject+' unavailable subject pages, old progress retained');
})().catch(e=>{console.error(e);process.exit(1)})
