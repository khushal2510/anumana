/* Stepper: algorithm step-through visualisers.
   <step data-v="name">caption</step> mounts Anumana.steps[name].
   def = {title, sub, inputs[{id,label,value,type,options,width}], code[], lang, presets[{label,values}], frames(inp)->[{line,msg,vars,view}], render(view,frame,inp)->html} */
(function(){
'use strict';
const A=window.Anumana;const {$,$$,esc,hl}=A;
const steps=A.steps={};A.defStep=(n,d)=>{steps[n]=d};
/* ---- tiny DOM morph so CSS transitions play between frames ---- */
function morph(host,html){const t=document.createElement('template');t.innerHTML=html;patch(host,t.content)}
function patch(a,b){const an=a.childNodes,bn=b.childNodes;if(an.length!==bn.length||!same(a,b)){a.innerHTML='';[...bn].forEach(n=>a.appendChild(n.cloneNode(true)));return}
  for(let i=0;i<bn.length;i++){const x=an[i],y=bn[i];if(x.nodeType===3){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue}else{if(x.tagName!==y.tagName){a.replaceChild(y.cloneNode(true),x);continue}
    for(const at of [...x.attributes])if(!y.hasAttribute(at.name))x.removeAttribute(at.name);for(const at of [...y.attributes])if(x.getAttribute(at.name)!==at.value)x.setAttribute(at.name,at.value);patch(x,y)}}}
function same(a,b){const x=a.childNodes,y=b.childNodes;if(x.length!==y.length)return false;for(let i=0;i<x.length;i++){if(x[i].nodeType!==y[i].nodeType)return false;if(x[i].nodeType===1&&x[i].tagName!==y[i].tagName)return false}return true}
/* ---- reusable renderers ---- */
const V={};A.V=V;
V.arr=(vals,o)=>{o=o||{};const cls=o.cls||{},ptr=o.ptr||{};return`<div class="arr">${vals.map((v,i)=>`<div class="ac ${cls[i]||''}">${(ptr[i]||[]).length?`<span class="pt ${(ptr[i][0][1])||''}">${ptr[i].map(p=>esc(p[0])).join('·')}</span>`:''}${esc(v)}${o.ix===false?'':`<span class="ix">${o.base0===false?i+1:i}</span>`}</div>`).join('')}</div>`};
V.label=t=>`<div class="slabel">${esc(t)}</div>`;
V.grid=(rows,o)=>{o=o||{};const cf=o.cls||(()=>'');const cols=Math.max(...rows.map(r=>r.length))+(o.rowH?1:0);let h=`<div class="sgrid${o.big?' big':''}" style="grid-template-columns:repeat(${cols},auto)">`;
  if(o.colH){if(o.rowH)h+='<div class="gc h"></div>';o.colH.forEach(c=>h+=`<div class="gc h">${esc(c)}</div>`)}
  rows.forEach((r,i)=>{if(o.rowH)h+=`<div class="gc h">${esc(o.rowH[i]??'')}</div>`;r.forEach((v,j)=>h+=`<div class="gc ${cf(i,j,v)}">${v===null||v===undefined?'':esc(v)}</div>`)});return h+'</div>'};
V.pills=(list,cls)=>`<div class="srow">${list.map((p,i)=>`<span class="pill ${cls?cls(i,p):''}">${esc(p)}</span>`).join('')||'<span class="pill out">empty</span>'}</div>`;
V.stack=(list,title)=>`<div>${V.label(title||'stack (top is highest)')}<div class="stack">${list.map((p,i)=>`<span class="pill ${i===list.length-1?'new':''}">${esc(p)}</span>`).join('')}</div></div>`;
V.bars=(vals,cls)=>{const m=Math.max(1,...vals);return`<div class="bars">${vals.map((v,i)=>`<i class="${(cls&&cls[i])||''}" style="height:${Math.max(2,v/m*100)}%"></i>`).join('')}</div>`};
V.bits=(n,width,hit)=>{let h='<div class="bits">';for(let i=width-1;i>=0;i--){const b=(n>>>i)&1;h+=`<div class="bit ${b?'one':''} ${hit&&hit.includes(i)?'hit':''}">${b}</div>`}return h+'</div>'};
V.timeline=(ivs,cls,max)=>{max=max||Math.max(...ivs.map(i=>i[1]));return`<div class="tl">${ivs.map((iv,k)=>`<div class="lane"><div class="iv ${(cls&&cls[k])||''}" style="left:${iv[0]/max*100}%;width:${Math.max(1.5,(iv[1]-iv[0])/max*100)}%">${iv[0]}–${iv[1]}</div></div>`).join('')}<div class="ruler"><span>0</span><span>${max}</span></div></div>`};
/* generic node/edge SVG.  nodes:[{id,x,y,label}], edges:[[a,b,w?]], st:{n:{id:cls},e:{'a-b':cls},d:{id:'text'}} */
V.graph=(nodes,edges,st,o)=>{st=st||{};o=o||{};const W=o.w||560,H=o.h||260,R=o.r||17,pos={};nodes.forEach(n=>pos[n.id]=n);
  let s=`<svg class="svg-st" viewBox="0 0 ${W} ${H}" role="img" aria-label="graph">`;
  edges.forEach(([a,b,w])=>{const p=pos[a],q=pos[b];const k=a+'-'+b,k2=b+'-'+a;const c=(st.e&&(st.e[k]||st.e[k2]))||'';const dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1;
    s+=`<g><line class="e ${c}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>${o.dir?`<path d="M${q.x-dx/L*(R+2)-dy/L*5-dx/L*8},${q.y-dy/L*(R+2)+dx/L*5-dy/L*8} L${q.x-dx/L*(R+2)},${q.y-dy/L*(R+2)} L${q.x-dx/L*(R+2)+dy/L*5-dx/L*8},${q.y-dy/L*(R+2)-dx/L*5-dy/L*8}" class="e ${c}"/>`:''}${w!==undefined?`<text class="w" x="${(p.x+q.x)/2+dy/L*10}" y="${(p.y+q.y)/2-dx/L*10}">${w}</text>`:''}</g>`});
  nodes.forEach(n=>{const c=(st.n&&st.n[n.id])||'';s+=`<g class="n ${c}"><circle cx="${n.x}" cy="${n.y}" r="${R}"/><text x="${n.x}" y="${n.y}">${esc(n.label??n.id)}</text>${st.d&&st.d[n.id]!==undefined?`<text class="dl" x="${n.x}" y="${n.y-R-9}">${esc(st.d[n.id])}</text>`:''}</g>`});
  return s+'</svg>'};
/* binary tree from level-order array (null = missing). */
V.tree=(arr,st,o)=>{st=st||{};o=o||{};const W=o.w||560,levels=Math.max(1,Math.ceil(Math.log2(arr.length+1)));const H=o.h||(levels*58+30),nodes=[],edges=[];
  arr.forEach((v,i)=>{if(v===null||v===undefined)return;const d=Math.floor(Math.log2(i+1)),k=i-(2**d-1),cnt=2**d;nodes.push({id:i,x:W*(k+.5)/cnt,y:28+d*58,label:v});if(i>0){const p=(i-1)>>1;if(arr[p]!==null&&arr[p]!==undefined)edges.push([p,i])}});
  return V.graph(nodes,edges,st,{w:W,h:H,r:o.r||16})};
/* ---- stepper mount ---- */
function parseVal(inp,c){const raw=inp[c.id];if(c.type==='ints')return String(raw).split(/[\s,]+/).filter(Boolean).map(Number);if(c.type==='int')return parseInt(raw,10);if(c.type==='num')return parseFloat(raw);return raw}
function mountStep(el){const name=el.dataset.v,d=steps[name];if(!d){el.outerHTML=`<div class="note pit"><b>Missing visualiser</b><p>${esc(name)}</p></div>`;return}
  const cap=el.innerHTML.trim();const root=document.createElement('div');root.className='step';root.tabIndex=0;root.setAttribute('role','group');root.setAttribute('aria-label',d.title+' step-through');
  const ins=d.inputs||[];
  root.innerHTML=`<div class="fh"><div class="ft"><b>${esc(el.dataset.title||d.title)}</b>${d.sub?`<span>${esc(d.sub)}</span>`:''}</div></div>
  ${ins.length||d.presets?`<div class="sin">${ins.map(c=>c.type==='select'?`<label>${esc(c.label)}<select data-i="${c.id}">${c.options.map(o=>`<option value="${esc(o[0])}"${String(o[0])===String(c.value)?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`:`<label>${esc(c.label)}<input type="text" data-i="${c.id}" value="${esc(c.value)}" spellcheck="false" style="width:${c.width||180}px" aria-label="${esc(c.label)}"></label>`).join('')}${d.presets?`<label>Examples<select data-p>${d.presets.map((p,i)=>`<option value="${i}">${esc(p.label)}</option>`).join('')}</select></label>`:''}</div>`:''}
  <div class="sbody"><div class="sstage" aria-live="polite"></div><aside class="sside"><div class="scode"></div><div class="svars"></div></aside></div>
  <div class="sctl"><button class="btn sm ic" data-a="first" aria-label="Restart">${A.ICON.reset}</button><button class="btn sm ic" data-a="prev" aria-label="Step back">${A.ICON.prev}</button><button class="btn sm pri" data-a="play" style="min-width:84px">${A.ICON.play} Play</button><button class="btn sm ic" data-a="next" aria-label="Step forward">${A.ICON.next}</button><input type="range" min="0" max="0" value="0" aria-label="Scrub through steps"><div class="seg" data-sp><button data-s="1400">0.5×</button><button data-s="800" class="on">1×</button><button data-s="400">2×</button><button data-s="160">5×</button></div><span class="cnt"></span></div>
  <div class="smsg"></div>${cap?`<div class="fig"><figcaption style="border:0">${cap}</figcaption></div>`:''}`;
  el.replaceWith(root);
  const stage=$('.sstage',root),code=$('.scode',root),vars=$('.svars',root),msg=$('.smsg',root),sl=$('input[type=range]',root),cnt=$('.cnt',root),pb=$('[data-a=play]',root);
  if(d.code){code.innerHTML=d.code.map((l,i)=>`<div data-l="${i}">${hl(l,d.lang||'python')||' '}</div>`).join('')}else $('.sside',root).style.display='none',$('.sbody',root).style.gridTemplateColumns='1fr';
  let frames=[],idx=0,timer=0,ms=800,inp={},prevVars={};
  function readInputs(){inp={};ins.forEach(c=>{const e=$(`[data-i="${c.id}"]`,root);inp[c.id]=e.value});const parsed={};ins.forEach(c=>parsed[c.id]=parseVal(inp,c));return parsed}
  function rebuild(keep){let p;try{p=readInputs();frames=d.frames(p);if(!frames.length)throw new Error('No steps produced')}catch(e){frames=[{msg:`<span style="color:var(--loss)">Input problem: ${esc(e.message)}</span>`,view:'',vars:{}}];}
    idx=keep?Math.min(idx,frames.length-1):0;sl.max=frames.length-1;stop();show()}
  function show(){const f=frames[idx];morph(stage,d.render?d.render(f.view,f,inp):f.view);msg.innerHTML=f.msg||'';A.katex&&f.msg&&/\\\(/.test(f.msg)&&A.katex(msg);
    $$('.scode div',root).forEach(x=>x.classList.toggle('on',f.line!==undefined&&(Array.isArray(f.line)?f.line.includes(+x.dataset.l):+x.dataset.l===f.line)));
    const v=f.vars||{};vars.innerHTML=Object.keys(v).map(k=>`<span>${esc(k)} <b class="${prevVars[k]!==undefined&&String(prevVars[k])!==String(v[k])?'ch':''}">${esc(typeof v[k]==='object'?JSON.stringify(v[k]):v[k])}</b></span>`).join('');prevVars=v;
    sl.value=idx;sl.style.setProperty('--p',(frames.length>1?idx/(frames.length-1)*100:100)+'%');cnt.textContent=`${idx+1} / ${frames.length}`;const last=idx===frames.length-1;$('[data-a=next]',root).disabled=last;$('[data-a=prev]',root).disabled=idx===0}
  function stop(){clearTimeout(timer);timer=0;pb.innerHTML=A.ICON.play+' Play'}
  function tick(){if(idx>=frames.length-1){stop();return}idx++;show();timer=setTimeout(tick,ms)}
  function play(){if(timer){stop();return}if(idx>=frames.length-1){idx=0;prevVars={};show()}pb.innerHTML=A.ICON.pause+' Pause';timer=setTimeout(tick,ms*.6)}
  pb.onclick=play;$('[data-a=next]',root).onclick=()=>{stop();if(idx<frames.length-1){idx++;show()}};$('[data-a=prev]',root).onclick=()=>{stop();if(idx>0){idx--;show()}};$('[data-a=first]',root).onclick=()=>{stop();idx=0;prevVars={};show()};
  sl.oninput=()=>{stop();idx=+sl.value;show()};
  $$('[data-sp] button',root).forEach(b=>b.onclick=()=>{ms=+b.dataset.s;$$('[data-sp] button',root).forEach(x=>x.classList.toggle('on',x===b))});
  let deb=0;$$('[data-i]',root).forEach(e=>{e.addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(()=>rebuild(false),250)});e.addEventListener('change',()=>rebuild(false))});
  const ps=$('[data-p]',root);if(ps)ps.onchange=()=>{const p=d.presets[+ps.value];Object.keys(p.values).forEach(k=>{const e=$(`[data-i="${k}"]`,root);if(e)e.value=p.values[k]});rebuild(false)};
  root.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type==='text'||e.target.tagName==='SELECT')return;if(e.key==='ArrowRight'){e.preventDefault();$('[data-a=next]',root).click()}else if(e.key==='ArrowLeft'){e.preventDefault();$('[data-a=prev]',root).click()}else if(e.key===' '&&e.target===root){e.preventDefault();play()}});
  const io=new IntersectionObserver(es=>{if(!es[0].isIntersecting)stop()});io.observe(root);A.onDispose(()=>{stop();io.disconnect()});
  rebuild(false)}
A.mountStep=mountStep;
})();
