/* 삼둥올백 — 단원 시험 기록과 개념별 복습. 시험지와 같은 기기 저장소 사용. */
window.OLUnitReports = function ({shell, loadData, subName, gradeName, kindName, txt, toast, downloadOneBlob, picks, valid}) {
  const subjects = new Set(["kor","math","eng","sci","soc","his","wh"]);
  const kinds = ["chk","type","deep"], prefix = "samdung.v12.report.1.";
  const fmt = n => Math.round(n * 1000) / 10 + "%";
  const pct = row => row.n ? fmt(row.ok / row.n) : "—";
  const tone = r => r.ok/r.n >= .9 ? "#00836e" : r.ok/r.n >= .8 ? "#215dd5" : "#c5591d";
  const concept = it => String(it.con || it.sk || "기타");
  const address = u => "#/v12/"+[u.sub,u.g,u.sem,u.no].join("/");
  const link = (sub,uid) => "#/v12/report/"+sub+(uid?"/"+uid:"");
  const label = u => gradeName(u.g,u.sub)+" · "+u.sem+"학기 "+u.no+"단원";
  const tag = g => /^e[1-3]$/.test(g)?"young":/^e/.test(g)?"older":/^m/.test(g)?"middle":"high";
  const empty = () => ({ok:0,n:0});
  const sum = rows => rows.reduce((a,r)=>({ok:a.ok+r.ok,n:a.n+r.n}),empty());
  const subset = (items,ans) => items.map((it,i)=>({it,i,p:ans[i]})).filter(x=>Number.isInteger(x.p)&&x.p>=0&&x.p<x.it.ch.length);
  const score = a => ({ok:a.filter(x=>x.p===x.it.a).length,n:a.length});
  let lastQuiz, current, drill, storageFailed=false;
  const memory = new Map();
  function get(key) {
    if(memory.has(key)) return memory.get(key);
    try {return JSON.parse(localStorage.getItem(prefix+key)||"null");} catch(_){return null;}
  }
  function put(key,obj) {
    try {localStorage.setItem(prefix+key,JSON.stringify(obj));memory.delete(key);}
    catch(_){memory.set(key,obj);storageFailed=true;toast("기기 저장 공간을 확인하세요. 이번 기록은 화면을 닫으면 사라질 수 있어요.");}
  }
  // Keep the first and most recent completed answers. A reset never removes these.
  function record(key,items,isNew) {
    const old=get(key);
    if(old&&!isNew)return old;
    const a=subset(items,picks[key]||{});
    if(!a.length||a.length!==items.length)return old;
    const latest=a.map(x=>x.p);
    const obj={first:old?old.first:latest,latest,at:isNew?Date.now():0,count:(old?old.count:0)+1};
    put(key,obj);return obj;
  }
  function showQuiz(c) {
    if(c.ctx==="unit"){
      record(c.key,c.items,false);
      location.hash=link(c.sub,c.uid)+"/"+c.kind;
    } else {
      lastQuiz={title:c.u.t,items:c.items,answers:{...picks[c.key]},back:location.hash};
      location.hash="#/v12/report/review";
    }
  }
  function groups(rows,key) {
    const map=new Map();
    for(const x of rows){const k=key(x);if(!map.has(k))map.set(k,[]);map.get(k).push(x);}
    return Array.from(map,([name,arr])=>({name,arr,...score(arr)})).sort((a,b)=>(b.n-b.ok)-(a.n-a.ok)||a.ok/a.n-b.ok/b.n);
  }
  function entries(u,d,kind,ans){
    return subset(d.sets[u.id+":"+kind].items,ans).map(x=>({...x,u,kind,c:concept(x.it)}));
  }
  const gradeOrder=g=>["elem","e1","e2","e3","e4","e5","e6","m1","m2","m3","h1","h2","h3","csat"].indexOf(g);
  function collect(d,sub,uid,focus){
    const rows=[];
    for(const u of Object.values(d.units)){
      if(u.sub!==sub || (uid&&u.id!==uid))continue;
      const latest=[],first=[],attempts=[];
      for(const kind of kinds){
        const key=u.id+":"+kind, set=d.sets[key];
        if(!set||!set.items.length)continue;
        const rec=record(key,set.items,false);
        if(focus&&focus===kind){
          const now=entries(u,d,kind,picks[key]||{});
          if(now.length<set.items.length){
            latest.push(...now);attempts.push({kind,partial:true,n:now.length,max:set.items.length});
            continue;
          }
        }
        if(!rec)continue;
        const a=entries(u,d,kind,rec.latest);
        if(a.length!==set.items.length)continue;
        latest.push(...a);first.push(...entries(u,d,kind,rec.first));
        attempts.push({kind,count:rec.count,at:rec.at,...score(a)});
      }
      if(latest.length||focus)rows.push({u,d,latest,attempts,first:score(first),...score(latest)});
    }
    return rows;
  }
  function shellView(html,title,g){
    return shell('<section class="olr '+tag(g||"m1")+'">'+html+'</section>',{tab:"me",back:true,title});
  }
  const chip=(url,text)=>'<a class="or-chip" href="'+txt(url)+'">'+txt(text)+'</a>';
  function menu(sub,grades,g){
    return '<div class="or-filters">'+chip("#/v/me","‹ 내 기록")+
      (grades.length>1?'<select aria-label="학년 선택" data-or-grade="'+sub+'">'+["all",...grades].map(id=>'<option value="'+id+'" '+(id===g?"selected":"")+'>'+(id==="all"?"전체 학년":txt(gradeName(id,sub)))+'</option>').join("")+'</select>':"")+
      chip("#/v12/"+sub,"단원 풀기 ›")+'</div>';
  }
  function blank(sub,msg){
    shellView(menu(sub,[])+'<div class="or-box"><h2>'+txt(subName(sub))+' 누적 분석</h2><p>'+msg+'</p>'+chip("#/v12/wrong","기존 오답 노트 보기")+'</div>',"학습 분석표");
  }
  async function open(parts,id){
    const [, ,sub,uid,focus]=parts;
    current=null;drill=null;
    if(sub==="review"){
      if(!lastQuiz){shellView(chip("#/v12/wrong","오답 노트로 돌아가기"),"오답분석");return;}
      const rows=subset(lastQuiz.items,lastQuiz.answers).map(x=>({...x,c:concept(x.it)}));
      draw({title:lastQuiz.title,rows,review:true,back:lastQuiz.back,units:[],note:"다시 푼 문제 · 누적 성적 제외"});return;
    }
    if(!subjects.has(sub)){shellView(chip("#/v/me","내 기록 보기"),"학습 분석표");return;}
    const unit=uid&&uid.startsWith(sub+"-")?uid:"";
    const grade=uid&&!unit?uid:"all";
    const keys=Object.keys(picks);
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(prefix))keys.push(k.slice(prefix.length));}}catch(_){}
    for(const k of memory.keys())keys.push(k);
    if(unit)keys.push(unit+":chk");
    const grades=[...new Set(keys.filter(k=>k.startsWith(sub+"-")&&/^[a-z]+-(e[1-6]|elem|[mh][1-3]|csat)-\d+-\d+:(chk|type|deep)$/.test(k)).map(k=>k.split("-")[1]))];
    grades.sort((a,b)=>gradeOrder(a)-gradeOrder(b));
    const wanted=grades.filter(g=>unit?g===unit.split("-")[1]:grade==="all"||g===grade);
    if(!wanted.length){blank(sub,"아직 완료한 시험이 없어요. 단원에서 문제 한 묶음을 끝내면 자동으로 기록돼요.");return;}
    shellView('<div class="or-box">시험 기록을 불러오고 있어요.</div>',"학습 분석표");
    const results=await Promise.all(wanted.map(async g=>{
      try{return collect(await loadData(sub,g),sub,unit,unit&&kinds.includes(focus)?focus:null);}
      catch(_){return null;}
    }));
    if(!valid(id))return;
    const units=results.flat().filter(Boolean).sort((a,b)=>gradeOrder(a.u.g)-gradeOrder(b.u.g)||a.u.sem-b.u.sem||a.u.no-b.u.no);
    const missing=wanted.filter((g,i)=>!results[i]);
    if(!units.length){blank(sub,missing.length?"자료를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.":"아직 완료한 시험이 없어요. 풀던 문제를 마치면 자동으로 기록돼요.");return;}
    const rows=units.flatMap(x=>x.latest),u=units[0].u,one=!!unit;
    const pending=units.flatMap(x=>x.attempts).find(x=>x.partial);
    const scope=one?label(u):grade!=="all"?gradeName(grade,sub):grades.length===1?gradeName(u.g,sub):"전체 학년";
    const note=pending?kindName(pending.kind)+" "+pending.n+"/"+pending.max+" 응답 · 미응답 제외, 완료 후 누적":"같은 시험은 최근 점수만 반영";
    draw({title:one?u.t:subName(sub)+" 누적 분석",sub,one,scope,units,rows,grades,grade,focus,pending,note,missing});
  }
  function bar(r){return '<div class="or-track"><i style="width:'+pct(r)+';background:'+tone(r)+'"></i></div>';}
  function answers(rows) {
    return rows.filter(x=>x.p!==x.it.a).map(x=>'<details class="or-question"><summary>'+txt((x.u?label(x.u)+" · "+kindName(x.kind)+" · ":"")+(x.i+1)+"번  "+x.c)+'</summary><b>'+txt(x.it.q)+'</b><p class="or-red">내 답 · '+txt(x.it.ch[x.p])+'</p><p class="or-green">정답 · '+txt(x.it.ch[x.it.a])+'</p>'+txt(x.it.sol||"")+'</details>').join("");
  }
  function draw(m){
    current=m;
    const {rows,units,sub,one,review}=m,u=units[0]?.u;
    const total=score(rows),wrong=total.n-total.ok,first=sum(units.map(v=>v.first));
    const concepts=groups(rows,x=>x.c),weak=concepts.filter(x=>x.ok<x.n);
    const repeat=weak.filter(x=>new Set(x.arr.filter(y=>y.p!==y.it.a).map(y=>y.u?.id)).size>1);
    const target=repeat[0]||weak[0];
    const latest=Math.max(0,...units.flatMap(x=>x.attempts.map(a=>a.at||0)));
    const at=latest?new Date(latest).toLocaleString("ko-KR"):"";
    Object.assign(m,{total,wrong,concepts,weak,first,at,target});
    let out='<div class="or-tools">'+chip(review?m.back:one?link(sub):"#/v/me",review?"‹ 문제":one?"‹ 누적 분석":"‹ 내 기록")+
      '<button data-or="save">↓ 저장</button><button class="or-share" data-or="share">공유</button></div>';
    if(storageFailed)out+='<p class="or-red">기기 저장 공간이 부족해 최근 기록이 사라질 수 있어요.</p>';
    if(m.missing?.length)out+='<p class="or-red">'+txt(m.missing.map(g=>gradeName(g,sub)).join(", "))+' 자료 로딩 실패 · 아래 합계에서 제외</p>';
    out+='<div class="or-head"><small>'+txt(review?"오답 다시 풀기":m.scope+(one?" · "+subName(sub):" · 전체 기간"))+'</small><h2>'+txt(m.title)+'</h2></div>';
    if(!one&&!review)out+=menu(sub,m.grades,m.grade).replace(chip("#/v/me","‹ 내 기록"),"");
    if(!total.n){shellView('<div class="or-box">아직 답한 문제가 없어요. 한 문제 이상 풀어 주세요.</div>'+chip(review?m.back:address(u)+"/"+m.focus,"문제 풀러 가기"),"오답분석",u?.g);return;}
    const retaken=units.some(x=>x.attempts.some(a=>a.count>1));
    out+='<div class="or-box"><div class="or-score"><div class="or-ring" style="--pct:'+pct(total)+'"><div><strong>'+pct(total)+'</strong><small>정답률</small></div></div><div class="or-numbers">'+
      [["정답",total.ok,"or-green"],["오답",wrong,"or-red"],[one||review?"응답":"단원",one||review?total.n:units.length,""]].map(([k,v,c])=>'<span>'+k+'<b class="'+c+'">'+v+'개</b></span>').join("")+'</div></div>'+
      '<p>총 '+total.n+'문제 · '+txt(m.note)+'</p>'+(retaken&&!m.pending?'<b>첫 시험 '+pct(first)+' → 최근 '+pct(total)+'</b>':"")+(at?'<small>최근 시험 '+txt(at)+'</small>':"")+'</div>';
    if(!one&&!review){
      out+='<div class="or-box"><h3>단원별 정답률</h3>'+units.map(r=>'<a class="or-row" href="'+link(sub,r.u.id)+'"><small>'+txt(label(r.u))+'</small><div><b>'+txt(r.u.t)+'</b><span>'+r.ok+' / '+r.n+'　<strong style="color:'+tone(r)+'">'+pct(r)+'</strong> ›</span></div>'+bar(r)+'</a>').join("")+'</div>';
    }else if(one){
      out+='<div class="or-box"><h3>시험 기록</h3>'+units[0].attempts.map(a=>'<div class="or-split"><span>'+kindName(a.kind)+'</span><b>'+(a.partial?a.n+'/'+a.max+' 응답 중':a.ok+' / '+a.n+' 정답 · '+a.count+'회 완료')+'</b></div>').join("")+'</div>';
    }
    if(target){
      const x=target.arr.find(y=>y.p!==y.it.a);
      const ref=x.u&&units.find(v=>v.u.id===x.u.id);
      const fact=ref?.u.facts?.find(f=>f.t===target.name);
      const help=fact?.k?.[0]||fact?.d||x.it.sol;
      m.help=help;
      out+='<div class="or-box or-focus"><small>'+(repeat.length?"여러 단원에서 반복된 오답":"먼저 복습할 개념")+'</small><h3>'+txt(target.name)+'</h3><b>'+target.n+'문제 중 '+(target.n-target.ok)+'개 오답</b><p>'+txt(help)+'</p>'+(ref?chip(address(ref.u),"개념 다시 보기 ›"):"")+'</div>';
    }
    if(target&&!review)out+='<button class="or-main" data-or="practice" data-index="'+concepts.indexOf(target)+'">비슷한 문제 다시 풀기 ›</button><div id="or-drill"></div>';
    out+='<div class="or-box"><h3>'+(wrong?"어떤 문제에서 막혔나요?":"잘한 개념")+'</h3><small>오답이 있는 개념을 누르면 문제와 풀이가 열려요.</small>';
    concepts.forEach((r,i)=>{
      out+='<details class="or-row" '+(one&&i===0&&wrong?"open":"")+'><summary><div><b>'+txt(r.name)+'</b><span>'+r.ok+' / '+r.n+' 정답　<em>오답 '+(r.n-r.ok)+'개</em> ›</span></div>'+bar(r)+'</summary>';
      if(r.ok<r.n){
        out+=answers(r.arr);
        if(!review)out+='<button class="or-practice" data-or="practice" data-index="'+i+'">비슷한 문제 다시 풀기 ›</button>';
      }else out+='<p>모두 맞혔어요!</p>';
      out+='</details>';
    });
    out+='</div>';
    if(!review){
      out+='<div id="or-progress">'+progress(m)+'</div>';
      if(one)out+=chip(address(u)+"/"+(m.focus||units[0].attempts[0].kind),"시험지로 돌아가기")+" "+chip(link(sub),subName(sub)+" 누적 분석 보기");
      out+='<p>이 기기에서 완료한 시험을 모았습니다. 유사 문제는 별도로 기록합니다.</p>';
    }else out+=chip(m.back,"문제로 돌아가기");
    shellView(out,one||review?"오답분석":"학습 분석표",u?.g);
  }
  function progress(m){
    const by=new Map();
    for(const row of m.units){
      const stats=get("practice:"+row.u.id)||[];
      for(const stat of stats){
        const key=row.u.id+"|"+stat.title;
        const arr=row.latest.filter(x=>x.c===stat.title);
        if(arr.length)by.set(key,{...stat,u:row.u,original:score(arr)});
      }
    }
    m.progress=[...by.values()].sort((a,b)=>b.at-a.at);
    return by.size?'<div class="or-box"><h3>유사 문제 연습 결과</h3>'+m.progress.map(r=>'<div class="or-row"><small>'+txt(label(r.u))+'</small><b>'+txt(r.title)+'</b><p>시험 '+r.original.ok+' / '+r.original.n+' → 최근 연습 '+r.ok+' / '+r.n+' 정답</p>'+bar(r)+'</div>').join("")+'</div>':"";
  }
  function shuffle(a){
    for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]];}
    return a;
  }
  // Only use generated arithmetic where the item's actual concept tag supports it.
  function extra(u,name){
    if(u.sub!=="math")return [];
    const out=[];
    function add(q,v,sol,choices){
      const vals=[...new Set([v,...choices,v+1,v+2,v+3].map(String))].slice(0,4);
      shuffle(vals);out.push({q,ch:vals,a:vals.indexOf(String(v)),sol});
    }
    for(let i=0;i<12;i++){
      const n=i+2;
      if(/^최대공약수( 구하기)?$/.test(name))add(2*n+"와 "+3*n+"의 최대공약수는?",n,"두 수는 "+n+"의 2배와 3배예요. 2와 3은 서로소이므로 최대공약수는 "+n+"입니다.",[2*n,3*n,6*n]);
      if(/^최소공배수( 구하기)?$/.test(name))add(2*n+"와 "+3*n+"의 최소공배수는?",6*n,"최대공약수가 "+n+"이므로 "+(2*n)+" × "+(3*n)+" ÷ "+n+" = "+(6*n)+"입니다.",[n,2*n,3*n]);
      if(name==="계산 순서"&&u.t.includes("혼합"))add(n*6+" ÷ 3 × 2 = ?",n*4,"왼쪽부터 "+(n*6)+" ÷ 3 = "+(n*2)+", "+(n*2)+" × 2 = "+(n*4)+"입니다.",[n,n*2,n*3]);
      if(name==="전개"&&u.t.includes("다항식"))add("(x − "+n+")(x + "+(2*n+1)+")에서 x의 계수는?",n+1,"일차항은 "+(2*n+1)+"x − "+n+"x입니다. 계수는 "+(n+1)+"입니다.",[3*n+1,-n-1,-n*(2*n+1)]);
      if(/자리의 숫자|몇백몇십몇|자리값/.test(name)&&u.t.includes("세 자리")){
        const h=2+i%8,o=(i*3%8)+1;
        add("백이 "+h+"개, 십이 0개, 일이 "+o+"개인 수는?",100*h+o,"십의 자리에 0을 써요. "+(100*h)+" + "+o+" = "+(100*h+o)+"입니다.",[10*h+o,100*h+10*o,100*o+h]);
      }
    }
    return out;
  }
  function startPractice(r){
    const wrong=r.arr.filter(x=>x.p!==x.it.a);
    const row=current.units.find(v=>v.u.id===wrong[0].u.id);
    const used=new Set(row.latest.map(x=>x.it.q));
    const sets=kinds.flatMap(k=>row.d.sets[row.u.id+":"+k]?.items||[]).filter(it=>concept(it)===r.name);
    const items=[];
    for(const it of [...shuffle(extra(row.u,r.name)),...shuffle(sets)]){
      if(used.has(it.q))continue;
      used.add(it.q);items.push(it);
      if(items.length===5)break;
    }
    const fresh=items.length;
    if(!fresh)items.push(...wrong.filter(x=>x.u.id===row.u.id).slice(0,5).map(x=>x.it));
    drill={items,fresh,u:row.u,title:r.name,p:[]};
    drawPractice();
  }
  function drawPractice(){
    const el=document.getElementById("or-drill");
    if(!el||!drill)return;
    const {items,fresh,u,title,p}=drill,n=items.length;
    const i=drill.step||0,cur=items[i],done=p[i]!=null;
    let html='<div class="or-box"><small>'+txt(label(u))+' · '+(fresh?"유사 문제":"새 문제가 없어 틀린 문제 복습")+' '+(i+1)+' / '+n+'</small><h3>'+txt(title)+'</h3><b>'+txt(cur.q)+'</b>';
    cur.ch.forEach((c,j)=>{html+='<button class="or-option '+(done?(j===cur.a?"right":p[i]===j?"miss":""):"")+'" data-or="answer" data-index="'+j+'" '+(done?"disabled":"")+'>'+(j+1)+'. '+txt(c)+'</button>';});
    if(done){
      html+='<p><b>'+(cur.a===p[i]?"정답이에요!":"정답은 "+(cur.a+1)+"번이에요.")+'</b> '+txt(cur.sol)+'</p>';
      if(i+1<n)html+='<button class="or-main" data-or="next">다음 문제 ›</button>';
      else{
        const ok=items.filter((x,k)=>x.a===p[k]).length;
        if(fresh){
          const key="practice:"+u.id;
          put(key,[...(get(key)||[]).filter(x=>x.title!==title),{title,at:Date.now(),ok,n}]);
          document.getElementById("or-progress").innerHTML=progress(current);
        }
        html+='<h3>복습 완료 · '+ok+' / '+n+' 정답</h3>'+chip(address(u),"단원 개념 다시 보기");
      }
    }
    el.innerHTML=html+'</div>';
    el.scrollIntoView({block:"center",behavior:"smooth"});
  }
  // Export from the same measured values as the visible report. No student data in URLs.
  function lines(m){
    const rows=[["title",m.title],["text",[m.scope,m.one&&subName(m.sub),m.at].filter(Boolean).join(" · ")],["score",pct(m.total)+"   정답 "+m.total.ok+"개   오답 "+m.wrong+"개   총 "+m.total.n+"개",m.total],["text",m.note]];
    if(m.missing?.length)rows.push(["text","일부 학년 미포함 · "+m.missing.join(", ")]);
    if(m.first.n&&!m.pending&&m.units.some(r=>r.attempts.some(a=>a.count>1)))rows.push(["text","첫 시험 "+pct(m.first)+" → 최근 "+pct(m.total)]);
    if(m.units.length){
      rows.push(["head",m.one?"단원 기록":"단원별 정답률"]);
      for(const r of m.units)rows.push(["bar",label(r.u)+"  "+r.u.t+"   "+r.ok+" / "+r.n+"  "+pct(r),r]);
    }
    if(m.target)rows.push(["head","먼저 복습할 개념 · "+m.target.name],["text",m.help||""]);
    rows.push(["head","개념별 정답과 오답"]);
    for(const r of m.concepts)rows.push(["bar",r.name+"   "+r.ok+" / "+r.n+" 정답 · 오답 "+(r.n-r.ok)+"개",r]);
    if(m.progress?.length){
      rows.push(["head","유사 문제 연습 결과"]);
      for(const r of m.progress)rows.push(["text",label(r.u)+" · "+r.title+"   시험 "+r.original.ok+"/"+r.original.n+" → 연습 "+r.ok+"/"+r.n]);
    }
    if(m.one||m.review)for(const x of m.rows.filter(x=>x.p!==x.it.a)){
      rows.push(["head",(x.kind?kindName(x.kind)+" · ":"")+(x.i+1)+"번 "+x.c],["text",x.it.q],["text","내 답 "+x.it.ch[x.p]+"   정답 "+x.it.ch[x.it.a]],["text",x.it.sol||""]);
    }
    return rows;
  }
  async function pictures(rows,accent){
    const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=3840;
    const ctx=canvas.getContext("2d"),blobs=[];
    let y;
    function begin(){
      ctx.fillStyle="#f5f8fd";ctx.fillRect(0,0,1080,3840);
      ctx.fillStyle=accent;ctx.fillRect(0,0,1080,102);
      ctx.fillStyle="white";ctx.font="bold 38px sans-serif";ctx.fillText("삼둥올백   /   학습 분석표",52,65);ctx.fillText(String(blobs.length+1),980,65);y=140;
    }
    async function finish(){
      const out=document.createElement("canvas");out.width=1080;out.height=y+40;
      out.getContext("2d").drawImage(canvas,0,0);
      blobs.push(await new Promise((resolve,reject)=>out.toBlob(b=>b?resolve(b):reject(Error("PNG")),"image/png")));
      out.width=1;out.height=1;
    }
    begin();
    for(const [type,str,r] of rows){
      if(type==="score"){
        ctx.save();
        const x=184,cy=y+152;
        ctx.fillStyle="#fff";ctx.fillRect(44,y+20,992,264);
        ctx.lineWidth=18;
        for(const [portion,color] of [[1,"#e2ecf6"],[r.ok/r.n,accent]]){
          ctx.beginPath();ctx.strokeStyle=color;
          ctx.save();ctx.translate(x,cy);ctx.rotate(-Math.PI/2);ctx.arc(0,0,103,0,Math.PI*2*portion);ctx.stroke();ctx.restore();
        }
        ctx.textAlign="center";ctx.fillStyle=accent;ctx.font="bold 46px sans-serif";
        ctx.fillText(pct(r),x,cy+3,177);
        ctx.font="28px sans-serif";ctx.fillStyle="#465c78";ctx.fillText("정답률",x,cy+48);
        [["맞힌 문제",r.ok,"#007c69"],["틀린 문제",r.n-r.ok,"#b3461a"],["전체 문제",r.n,accent]].forEach(([name,count,color],i)=>{
          const cx=434+220*i;
          ctx.fillStyle="#465c78";ctx.font="32px sans-serif";ctx.fillText(name,cx,cy-21);
          ctx.fillStyle=color;ctx.font="bold 48px sans-serif";ctx.fillText(count+"개",cx,cy+50,204);
        });
        ctx.restore();y+=304;continue;
      }
      const size=type==="title"?52:type==="head"?38:32;
      ctx.font=(size>32?"bold ":"")+size+"px sans-serif";
      const parts=[];let buf="";
      for(const c of String(str)){
        if(c==="\n"||ctx.measureText(buf+c).width>967){parts.push(buf);buf="";}
        if(c!=="\n")buf+=c;
      }
      if(buf)parts.push(buf);
      if(y+parts.length*(size+16)+94>3780){await finish();begin();ctx.font=(size>32?"bold ":"")+size+"px sans-serif";}
      if(type==="head")y+=16;
      ctx.fillStyle=type==="head"||type==="score"?accent:"#102b48";
      for(const part of parts){y+=size+16;ctx.fillText(part,54,y);}
      if(r){ctx.fillStyle="#dde5f1";ctx.fillRect(54,y+20,972,16);ctx.fillStyle=tone(r);ctx.fillRect(54,y+20,972*r.ok/r.n,16);y+=44;}
      y+=12;
    }
    await finish();return blobs;
  }
  async function exportReport(button,share){
    if(!current?.total.n)return;
    const m=current,rows=lines(m);
    const name=("삼둥올백_"+(m.one?subName(m.sub)+"_":"")+m.title+"_"+Date.now()).replace(/[^가-힣a-zA-Z0-9_-]/g,"_");
    button.disabled=true;
    try{
      const images=await pictures(rows,getComputedStyle(button.closest(".olr")).getPropertyValue("--brand").trim()||"#205cca");
      const names=images.map((_,i)=>name+(images.length>1?"_"+(i+1):"")+".png");
      if(share){
        const files=images.map((b,i)=>new File([b],names[i],{type:"image/png"}));
        const text=rows.map(r=>r[1]).join("\n");
        /* 2026-12-27 · 3대 앱 공통 공유 시트(BDShare) — 사진 그대로 1장 + 누르면 앱으로 열리는 주소 1개 */
        if(window.BDShare){
          const url=location.href;
          const ogUrl=location.origin+location.pathname.replace(/[^/]*$/,"")+"assets/og-share.png?v=5";
          window.BDShare.open({
            title:"공유하기", sub:m.title+" · 삼둥올백", accent:"#2B5CE6", link:url,
            card:{title:m.title+" · 삼둥올백", description:"학습 분석표 — 버튼을 누르면 이 분석 화면이 앱으로 열려요", link:url, buttonTitle:"공부하러 가기", imageUrl:ogUrl},
            getFile:()=>Promise.resolve(files[0]||null),
            onPhoto:()=>{ try{ navigator.share({title:m.title,files,text:text+"\n"+url}).catch(err=>{if(err&&err.name!=="AbortError")toast("공유할 수 없어요.");}); }catch(_){ toast("공유할 수 없어요."); } return true; },
            onSave:()=>{ images.forEach((b,i)=>downloadOneBlob(b,names[i])); return true; },
            saveLabel:"이미지 저장",
            photoLabel:"분석표 이미지로 보내기",
            photoSub:"휴대폰 공유창(카톡·문자·인스타)에 분석표 이미지로 보내요",
            photoTitle:m.title+" · 삼둥올백", photoText:text+"\n"+url,
            toast:toast
          });
          return;
        }
        if(navigator.share&&navigator.canShare?.({files})){await navigator.share({title:m.title,files,text:text+"\n"+location.href});return;}
        if(navigator.share){await navigator.share({title:m.title,text:text+"\n"+location.href});return;}
        if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);toast("공유할 분석표 내용을 복사했어요.");return;}
      }
      images.forEach((b,i)=>downloadOneBlob(b,names[i]));
      toast(share?"공유를 지원하지 않아 이미지로 저장했어요.":"분석표 PNG "+images.length+"장 저장 요청");
    }catch(e){if(e.name!=="AbortError")toast(share?"공유할 수 없어요. 저장 후 이미지를 보내 주세요.":"저장하지 못했어요. 브라우저에서 다시 시도해 주세요.");}
    finally{button.disabled=false;}
  }
  document.addEventListener("change",e=>{
    const el=e.target.closest?.("[data-or-grade]");
    if(el)location.hash=link(el.dataset.orGrade)+(el.value==="all"?"":"/"+el.value);
  });
  document.addEventListener("click",e=>{
    const el=e.target.closest?.(".olr [data-or]");
    if(!el||!current||el.disabled)return;
    const act=el.dataset.or,j=Number(el.dataset.index);
    if(act==="share"||act==="save")exportReport(el,act==="share");
    if(act==="practice")startPractice(current.concepts[j]);
    if(act==="answer"&&drill&&drill.p.length===(drill.step||0)){drill.p.push(j);drawPractice();}
    if(act==="next"&&drill&&drill.p.length<drill.items.length){drill.step=drill.p.length;drawPractice();}
  });
  return {open,showQuiz,complete:c=>record(c.key,c.items,true),preserve:c=>record(c.key,c.items,false)};
};
