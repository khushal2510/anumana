/* Problem bank: worked probability, statistics, markets, systems and mental-maths questions. */
(function(){
const A=window.Anumana;const {$,$$,esc,ST,save}=A;
const CAT={prob:'Probability',stats:'Statistics',markets:'Markets',code:'Coding',linalg:'Linear algebra',puzzle:'Puzzles',sys:'Systems',mental:'Mental maths'};
const DN=['','Warm-up','Medium','Hard'];
let f={q:'',c:'',d:0,s:''},timer=null;
A.pages.problems={
 async render(parts,root){
  document.title='Problem bank · Anumāna';$('#crumb').innerHTML='<a href="#/">Home</a><span>/</span><b>Problem bank</b>';
  await A.loadScript('data/bank.js');const B=window.BANK;ST.bank=ST.bank||{};
  const cnt=c=>B.filter(p=>p.c===c).length;
  root.innerHTML=`<div class="phead"><div class="kicker">Practice<i></i>${B.length} worked problems</div><h1>Problem bank</h1><p>Interview-style questions with full solutions. Try each on paper first, with the timer running, then open the solution. Mark the ones you got right; the ones you miss come back in the mock round.</p></div>
  <div class="lfilters"><input type="search" id="bq" placeholder="Filter by keyword" aria-label="Filter problems"><select id="bc" aria-label="Topic"><option value="">All topics</option>${Object.keys(CAT).map(k=>`<option value="${k}">${CAT[k]} (${cnt(k)})</option>`).join('')}</select>
  <div class="seg" id="bd"><button data-v="0" class="on">All</button><button data-v="1">Warm-up</button><button data-v="2">Medium</button><button data-v="3">Hard</button></div>
  <select id="bs" aria-label="Status"><option value="">Any status</option><option value="todo">Not yet right</option><option value="done">Got right</option></select><span class="sp"></span><span class="mono muted" id="bn"></span></div>
  <div class="bank" id="bl"></div>`;
  const draw=()=>{const q=f.q.toLowerCase();const L=B.filter(p=>(!f.c||p.c===f.c)&&(!f.d||p.d===f.d)&&(!q||(p.t+' '+p.q).toLowerCase().includes(q))&&(!f.s||(f.s==='done')===!!ST.bank[p.id]));
   $('#bn').textContent=`${L.length} shown · ${B.filter(p=>ST.bank[p.id]).length} of ${B.length} right`;
   $('#bl').innerHTML=L.map(p=>`<details class="bp" data-id="${p.id}"><summary><span class="pst${ST.bank[p.id]?' ok':''}">${ST.bank[p.id]?A.ICON.check:''}</span><b>${esc(p.t)}</b><span class="tag">${CAT[p.c]}</span><span class="tag ${['','gain','warn','loss'][p.d]}">${DN[p.d]}</span></summary><div class="bq">${p.q}</div><details class="check"><summary>Show solution</summary><div class="ba">${p.a}</div></details><div class="bf"><button class="btn sm ${ST.bank[p.id]?'pri':''}" data-m="${p.id}">${ST.bank[p.id]?'Marked right':'I got it right'}</button><button class="btn sm ghost" data-t="1">Start 5 min timer</button><span class="mono muted tm"></span></div></details>`).join('')||'<p class="muted">No problems match.</p>';
   $$('.bp',root).forEach(d=>d.addEventListener('toggle',()=>{if(d.open)A.katex(d)}));
   $$('details.check',root).forEach(d=>d.addEventListener('toggle',()=>{if(d.open)A.katex(d)}));
   $$('[data-m]',root).forEach(b=>b.onclick=()=>{const id=b.dataset.m;if(ST.bank[id])delete ST.bank[id];else ST.bank[id]=1;save();const open=$$('.bp[open]',root).map(x=>x.dataset.id);draw();open.forEach(i=>{const e=$(`.bp[data-id="${i}"]`,root);if(e){e.open=true;A.katex(e)}})});
   $$('[data-t]',root).forEach(b=>b.onclick=()=>{clearInterval(timer);let t=300;const el=b.parentElement.querySelector('.tm');const tick=()=>{el.textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;if(t--<=0){clearInterval(timer);el.textContent='time'}};tick();timer=setInterval(tick,1000)})};
  $('#bq').oninput=e=>{f.q=e.target.value;draw()};$('#bc').onchange=e=>{f.c=e.target.value;draw()};$('#bs').onchange=e=>{f.s=e.target.value;draw()};
  $$('#bd button').forEach(b=>b.onclick=()=>{f.d=+b.dataset.v;$$('#bd button').forEach(x=>x.classList.toggle('on',x===b));draw()});
  draw();A.onDispose(()=>clearInterval(timer));
 }};
})();
