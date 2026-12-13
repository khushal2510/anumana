/* Home: hero with a live implied-volatility surface, resume strip, role paths, tracks. */
(function(){
const A=window.Anumana;const {$,$$,esc,ST}=A;
const M=()=>window.MANIFEST||[];const tr=id=>M().find(t=>t.id===id);
const first=id=>{const t=tr(id);return t?`#/${id}/${t.lessons[0].id}`:'#/'};
const PATHS=[
 {k:'Quant researcher',d:'Probability, statistics, regression and market intuition, tested by puzzles and games.',steps:[['found','Foundations'],['math','Mathematics'],['markets','Markets'],['interview','Interview guide']],lab:'Problem bank + mock round'},
 {k:'Quant developer',d:'Algorithms, C++ and systems, tested by live coding and design discussions.',steps:[['ps','Problem solving'],['prog','Programming and systems'],['hft','HFT systems'],['interview','Interview guide']],lab:'Code lab'},
 {k:'ML researcher',d:'Learning theory, optimisation and models from scratch, plus the probability underneath.',steps:[['found','Foundations'],['math','Mathematics'],['ml','Machine learning'],['interview','Interview guide']],lab:'Simulators + code lab'}];
function hero(cv){const x=cv.getContext('2d');let t=0,yaw=-.7,pitch=.95,drag=null,raf=0,vis=true;
 const surf=(k,T,t)=>.17+.085*k*k-.05*k+.09*Math.exp(-2.6*T)+.012*Math.sin(3*k+2.2*T+t*.9);
 const draw=()=>{const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);const w=r.width,h=r.height;if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);const C=A.COL;const N=26;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);const S=Math.min(w,h)*.33;
  const P=(a,b,z)=>{const x1=a*cy-b*sy,y1=a*sy+b*cy;return[w/2+x1*S,h*.56+(y1*sp-z*cp*1.6)*S*.7+S*.12]};
  const Z=[];for(let i=0;i<=N;i++){Z.push([]);for(let j=0;j<=N;j++){const a=i/N*2-1,b=j/N*2-1;Z[i].push(surf(a,(b+1)/2,t))}}
  const zs=(v)=>(v-.1)/.35;x.lineWidth=1;
  const line=(pts,al)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.strokeStyle=A.hexA(C.accent,al);x.stroke()};
  for(let i=0;i<=N;i+=1){const a=i/N*2-1;line(Z[i].map((v,j)=>P(a,j/N*2-1,zs(v))),.18+.5*(1-Math.abs(a)))}
  for(let j=0;j<=N;j+=1){const b=j/N*2-1;line(Z.map((row,i)=>P(i/N*2-1,b,zs(row[j]))),.14+.4*(1-Math.abs(b)))}
  x.strokeStyle=A.hexA(C.fg3,.5);x.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].forEach(([a,b],i)=>{const p=P(a,b,-.15);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])});x.stroke()};
 const loop=()=>{raf=requestAnimationFrame(loop);if(!vis||document.hidden)return;if(!drag&&!A.reduced)yaw+=.0035;if(!A.reduced)t+=.016;draw()};
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch};cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!drag)return;yaw=drag.yaw+(e.clientX-drag.x)*.008;pitch=Math.max(.2,Math.min(1.4,drag.pitch+(e.clientY-drag.y)*.005))});const up=()=>drag=null;cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting});io.observe(cv);draw();loop();return()=>{cancelAnimationFrame(raf);io.disconnect()}}
let stop=null;
A.pages.home={
 async render(parts,root){
  document.title='Anumāna · Quant interview preparation';$('#crumb').innerHTML='<b>Home</b>';
  const man=M(),nl=man.reduce((a,t)=>a+t.lessons.length,0),done=Object.keys(ST.done).filter(k=>k.includes('/')).length;
  const np=(window.PIDX||[]).length,last=ST.last&&ST.last.split('/');let resume='';
  if(last&&last.length===2&&tr(last[0])){const t=tr(last[0]),l=t.lessons.find(x=>x.id===last[1]);if(l)resume=`<a class="resume" href="#/${last[0]}/${last[1]}"><div><small>Continue where you left off</small><b>${esc(l.title)}</b></div><span class="sp"></span><span class="tag">${esc(t.title)}</span><span aria-hidden="true">→</span></a>`}
  const tracks=man.map((t,i)=>{const d=t.lessons.filter(l=>ST.done[t.id+'/'+l.id]).length;const mins=t.lessons.reduce((a,l)=>a+(l.min||0),0);return`<a class="track" href="#/${t.id}"><span class="tn">${String(i+1).padStart(2,'0')}</span><h3>${esc(t.title)}</h3><p>${esc(t.blurb)}</p><div class="tf"><span>${t.lessons.length} lessons · ${Math.round(mins/6)/10} h</span><span>${d}/${t.lessons.length} done</span></div></a>`}).join('');
  root.innerHTML=`<section class="hero"><div><div class="kicker">अनुमान · anumāna · inference<i></i></div><h1>Prepare for quant interviews, <em>from first principles</em>.</h1><p class="lede">One free, open course for quant research, quant development and ML research roles at firms like Jane Street and HRT: from the basics to the hard parts, with something to move on every page and a real code lab that runs in your browser.</p>
  <div class="cta"><a class="btn pri" href="${first(tr('start')?'start':'found')}">Start the course</a><a class="btn" href="#/lab">Open the code lab</a><a class="btn ghost" href="#/sims">Simulators</a></div>
  <div class="facts"><span><b>${nl}</b>lessons</span><span><b>${np||87}</b>code problems</span><span><b>109</b>worked problems</span><span><b>15</b>simulators</span></div>${resume}</div>
  <div class="heroviz"><canvas id="heroCv" aria-label="Animated implied volatility surface: drag to rotate" role="img"></canvas><span class="cap">implied volatility surface · drag to rotate</span></div></section>
  <section class="sec"><h2>Choose your path</h2><p class="sub">The tracks overlap. Follow the order below for your target role, and use the code lab and problem bank alongside.</p>
  <div class="paths">${PATHS.map(p=>`<div class="path"><h3>${p.k}</h3><p>${p.d}</p><ol>${p.steps.filter(s=>tr(s[0])).map(s=>`<li><a href="${first(s[0])}">${s[1]}</a></li>`).join('')}</ol><small>Practice: ${p.lab}</small></div>`).join('')}</div></section>
  <section class="sec"><h2>The tracks</h2><p class="sub">${nl} lessons. ${done} complete. Your progress is saved in this browser only; there is no account.</p><div class="tracks">${tracks}</div></section>
  <section class="sec"><div class="three"><div><span class="ix">01</span><h3>Learn by moving things</h3><p>Concepts come with live figures that respond to your input, and algorithms come with step-through visualisers you can scrub, speed up and run on your own data.</p></div><div><span class="ix">02</span><h3>Practise for real</h3><p>Write code in the lab, run it against hidden tests, and get pattern-tagged hints. The mock round times you on role-shaped problem sets.</p></div><div><span class="ix">03</span><h3>Know what to expect</h3><p>Interview formats, what is tested, and public accounts of the HRT and Jane Street processes, hedged and sourced from what firms publish.</p></div></div></section>
  <p class="muted" style="margin-top:56px;font-size:13px;max-width:70ch">Anumāna is an independent study resource, not affiliated with any firm. Interview formats change; confirm details with each firm. Keyboard: <kbd>Ctrl</kbd> <kbd>K</kbd> search, <kbd>[</kbd> <kbd>]</kbd> previous and next lesson, <kbd>t</kbd> theme.</p>`;
  stop=hero($('#heroCv'));
 },
 dispose(){stop&&stop();stop=null}};
})();
