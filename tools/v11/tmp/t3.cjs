const fs=require('fs'),vm=require('vm'),path=require('path');
const root='/workspace/apps/baeumgil';
const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);
['curriculum.js','mathgen.js','content.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(root,'assets/js/v11',f),'utf8'),ctx));
const C=ctx.window.OLV11C;
const list=[];
C.grades().forEach(g=>g.subs.forEach(s=>s.sems.forEach(sem=>sem.forEach(u=>list.push(u)))));
for (const u of list){
  process.stdout.write(u.id+' '+u.m+' ');
  for (const L of [1,2,3]) { const t=Date.now(); C.problems(u,L); process.stdout.write((Date.now()-t)+' '); }
  process.stdout.write('\n');
}
