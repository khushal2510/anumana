/* Mock round: a timed, role-shaped set of problems with self-grading and a weak-topic summary. */
(function(){
const A=window.Anumana;const {$,$$,esc,ST,save}=A;
const CAT={prob:'Probability',stats:'Statistics',markets:'Markets',code:'Coding',linalg:'Linear algebra',puzzle:'Puzzles',sys:'Systems',mental:'Mental maths'};
const ROLES={qr:{n:'Quant researcher',w:{prob:3,stats:2,markets:1,puzzle:1,mental:1},lab:['quant']},qd:{n:'Quant developer',w:{sys:2,code:2,prob:1,puzzle:1},lab:['hashing','two-pointers','dp','graph','heap']},ml:{n:'ML researcher',w:{stats:2,linalg:2,prob:2,code:1},lab:['quant','math']}};
let st=null,timer=null;
const pick=(arr,n)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
A.pages.mock={
 async render(parts,root){
  document.title='Mock round · Anumāna';$('#crumb').innerHTML='<a href="#/">Home</a><span>/</span><b>Mock round</b>';
  await A.loadScript('data/bank.js');const B=window.BANK;ST.bank=ST.bank||{};
  const setup=()=>{clearInterval(timer);st=null;root.innerHTML=`<div class="phead"><div class="kicker">Practice<i></i>Timed</div><h1>Mock round</h1><p>A random set shaped like a real round for your role. Work on paper, talk out loud, and only then open each solution and grade yourself honestly. Problems you got wrong before are drawn first.</p></div>
   <div class="mockcfg"><div><label>Role</label><div class="seg" id="mr">${Object.entries(ROLES).map(([k,r],i)=>`<button data-v="${k}" class="${i?'':'on'}">${r.n}</button>`).join('')}</div></div>
   <div><label>Length</label><div class="seg" id="ml"><button data-v="30" class="on">30 min · 4 problems</button><button data-v="45">45 min · 6</button><button data-v="60">60 min · 8</button></div></div>
   <div><button class="btn pri" id="mgo">Start the clock</button></div></div>`;
   let role='qr',len=30;$$('#mr button').forEach(b=>b.onclick=()=>{role=b.dataset.v;$$('#mr button').forEach(x=>x.classList.toggle('on',x===b))});$$('#ml button').forEach(b=>b.onclick=()=>{len=+b.dataset.v;$$('#ml button').forEach(x=>x.classList.toggle('on',x===b))});
   $('#mgo').onclick=()=>start(role,len)};
  const start=(role,len)=>{const R=ROLES[role],n=len/30*2+2;const pool=[];Object.entries(R.w).forEach(([c,w])=>{const cs=B.filter(p=>p.c===c);const missed=cs.filter(p=>!ST.bank[p.id]);pick(missed.length?missed:cs,w).forEach(p=>pool.push(p))});
   let items=pick(pool,n);while(items.length<n){const p=pick(B,1)[0];if(!items.includes(p))items.push(p)}
   st={role,len,items,grade:{},left:len*60};
   root.innerHTML=`<div class="mockbar"><b>${R.n}</b><span class="sp"></span><span class="mono" id="mt"></span><button class="btn sm" id="mend">Finish</button></div><div class="bank" id="mb">${items.map((p,i)=>`<details class="bp" open data-i="${i}"><summary><span class="mono muted">${i+1}</span><b>${esc(p.t)}</b><span class="tag">${CAT[p.c]}</span></summary><div class="bq">${p.q}</div><details class="check"><summary>Show solution</summary><div class="ba">${p.a}</div></details><div class="bf"><span class="muted" style="font-size:13px">Your result:</span><div class="seg" data-g="${i}"><button data-v="2">Right</button><button data-v="1">Partly</button><button data-v="0">Wrong</button></div></div></details>`).join('')}</div>
   <p class="muted" style="margin-top:20px">Want a coding round too? Open ${R.lab.slice(0,3).map(l=>`<a href="#/lab">${l}</a>`).join(', ')} problems in the <a href="#/lab">code lab</a> with its timer.</p>`;
   A.katex(root);$$('details.check',root).forEach(d=>d.addEventListener('toggle',()=>{if(d.open)A.katex(d)}));
   $$('[data-g]',root).forEach(g=>$$('button',g).forEach(b=>b.onclick=()=>{st.grade[g.dataset.g]=+b.dataset.v;$$('button',g).forEach(x=>x.classList.toggle('on',x===b))}));
   const tick=()=>{const m=Math.floor(st.left/60),s=st.left%60;$('#mt').textContent=`${m}:${String(s).padStart(2,'0')}`;$('#mt').style.color=st.left<300?'var(--loss)':'';if(st.left--<=0){clearInterval(timer);finish()}};tick();timer=setInterval(tick,1000);$('#mend').onclick=finish};
  const finish=()=>{clearInterval(timer);const it=st.items;let pts=0;const by={};it.forEach((p,i)=>{const g=st.grade[i]??0;pts+=g;by[p.c]=(by[p.c]||0)+g;if(g===2)ST.bank[p.id]=1;else delete ST.bank[p.id]});save();
   const max=it.length*2,pct=Math.round(pts/max*100);const weak=Object.entries(by).sort((a,b)=>a[1]-b[1]).slice(0,2).map(x=>CAT[x[0]]);
   root.innerHTML=`<div class="phead"><div class="kicker">Result</div><h1>${pct}%</h1><p>${pts} of ${max} points across ${it.length} problems. ${pct>=75?'Solid. Now speed and clarity of explanation matter more than coverage.':pct>=45?'A reasonable base. Work the topics below, then retry with fresh problems.':'Early days. Go back to the lessons for the weakest topics, then try again.'}</p></div>
   <div class="note int"><b>Weakest topics this round</b><p>${weak.join(' and ')||'n/a'}. Problems you marked right are saved in the problem bank; the rest will be drawn first next time.</p></div>
   <p style="display:flex;gap:10px"><button class="btn pri" id="again">Another round</button><a class="btn" href="#/problems">Open the problem bank</a></p>`;$('#again').onclick=setup};
  setup();A.onDispose(()=>clearInterval(timer));
 }};
})();
