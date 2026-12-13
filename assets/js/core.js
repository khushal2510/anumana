/* Anumana core: helpers, state, theme, router, navigation, lesson renderer, palette. No dependencies. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fmt=(x,d=2)=>Number.isFinite(x)?x.toFixed(d):'n/a';
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const ST=Object.assign({done:{},solved:{},theme:'dark',last:null,collapsed:{},fs:14,lang:'python',drafts:{},best:0},store.get('anumana.v2',{}));
const save=()=>store.set('anumana.v2',ST);
/* seeded RNG (xorshift32) with normal sampler */
const rnd=(()=>{let s=(Math.random()*1e9|0)+1;return{seed(v){s=(v>>>0)||1},u(){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296},n(){let a=0;while(!a)a=this.u();return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*this.u())}}})();
const ndist=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
const ncdf=x=>{const t=1/(1+.2316419*Math.abs(x)),d=.3989423*Math.exp(-x*x/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>0?1-p:p};
/* colour helpers (tokens are hex) */
let COL={};
function readColors(){const cs=getComputedStyle(document.documentElement);const g=n=>cs.getPropertyValue(n).trim();
  COL={bg:g('--bg'),bg1:g('--bg-1'),surf:g('--bg-2'),bg2:g('--bg-1'),bg3:g('--bg-3'),bg4:g('--bg-4'),line:g('--line'),line2:g('--line-2'),text:g('--fg'),fg:g('--fg'),mute:g('--fg-2'),fg2:g('--fg-2'),fg3:g('--fg-3'),
  acc:g('--accent'),accent:g('--accent'),jade:g('--gain'),gain:g('--gain'),red:g('--loss'),loss:g('--loss'),warn:g('--warn'),blue:g('--c1'),c1:g('--c1'),c2:g('--c2'),c3:g('--c3'),c4:g('--c4'),c5:g('--c5'),c6:g('--c6'),grid:g('--grid'),fill:g('--accent-fill')};
  COL.cat=[COL.c1,COL.c2,COL.c3,COL.c4,COL.c5,COL.c6];return COL}
const rgb=h=>{h=h.trim();if(h[0]!=='#')return[128,128,128];if(h.length===4)return[1,2,3].map(i=>parseInt(h[i]+h[i],16));return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))};
const hexA=(h,a)=>{if(h.trim()[0]!=='#')return h;const[r,g,b]=rgb(h);return`rgba(${r},${g},${b},${a})`};
const mix=(h1,h2,t)=>{const a=rgb(h1),b=rgb(h2);return`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`};
function fit(c,h){const dpr=Math.min(2,window.devicePixelRatio||1);const w=c.clientWidth||c.parentElement.clientWidth||600;const hh=h||+c.getAttribute('height')||300;const W=Math.round(w*dpr),H=Math.round(hh*dpr);if(c.width!==W)c.width=W;if(c.height!==H)c.height=H;c.style.height=hh+'px';const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);return{x,w,h:hh}}
const MONO='"Geist Mono",ui-monospace,Menlo,Consolas,monospace', UI='"Geist",ui-sans-serif,system-ui,sans-serif';
function axes(x,W,H,pad,xl,yl){x.strokeStyle=COL.line2;x.fillStyle=COL.fg3;x.font='11px '+MONO;x.lineWidth=1;x.beginPath();x.moveTo(pad.l,pad.t);x.lineTo(pad.l,H-pad.b);x.lineTo(W-pad.r,H-pad.b);x.stroke();if(xl){x.textAlign='center';x.fillText(xl,(pad.l+W-pad.r)/2,H-4)}if(yl){x.save();x.translate(11,(pad.t+H-pad.b)/2);x.rotate(-Math.PI/2);x.textAlign='center';x.fillText(yl,0,0);x.restore()}}
function ticks(x,lo,hi,n,fn,horiz,W,H,pad,f=v=>fmt(v,2)){x.fillStyle=COL.fg3;x.font='10.5px '+MONO;for(let i=0;i<=n;i++){const v=lo+(hi-lo)*i/n,p=fn(v);x.strokeStyle=hexA(COL.line,.8);x.beginPath();if(horiz){x.textAlign='center';x.fillText(f(v),p,H-pad.b+14);x.moveTo(p,pad.t);x.lineTo(p,H-pad.b)}else{x.textAlign='right';x.fillText(f(v),pad.l-6,p+3);x.moveTo(pad.l,p);x.lineTo(W-pad.r,p)}x.stroke()}}
const readout=(el,items)=>{el.innerHTML=items.map(([l,v,c])=>`<div>${l}<b class="${c||''}">${v}</b></div>`).join('')};
/* disposal registry for per-page cleanup (rAF loops, listeners) */
let disposers=[];const onDispose=f=>{disposers.push(f)};
const themeListeners=[];const onTheme=f=>{themeListeners.push(f)};
const redrawAll=()=>themeListeners.forEach(f=>{try{f()}catch(e){console.error(e)}});
/* ---------- icons ---------- */
const I=(p,sw=1.8)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON={check:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>',2.6),chev:I('<path d="M6 9l6 6 6-6"/>'),search:I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>'),menu:I('<path d="M4 7h16M4 12h16M4 17h16"/>'),sun:I('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'),moon:I('<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>'),clock:I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),play:I('<path d="M7 5l12 7-12 7z" fill="currentColor"/>'),pause:I('<path d="M8 5v14M16 5v14" stroke-width="3"/>'),next:I('<path d="M6 5l9 7-9 7z" fill="currentColor"/><path d="M18 5v14"/>'),prev:I('<path d="M18 5l-9 7 9 7z" fill="currentColor"/><path d="M6 5v14"/>'),reset:I('<path d="M4 12a8 8 0 108-8H8"/><path d="M8 1v6H2" transform="translate(2 -1)"/>'),copy:I('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>'),run:I('<path d="M7 5l12 7-12 7z"/>'),link:I('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'),book:I('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19a2 2 0 012-2h13"/>'),code:I('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'),arrow:I('<path d="M5 12h14M13 6l6 6-6 6"/>')};
const LOGO='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="16" cy="16" r="13.2" stroke-width="1.6"/><path d="M6.5 21.5l4.2-3.6 3.3 2.6 4.1-6.4 2.8 2.2 4.6-6.6" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="23.1" cy="9.2" r="2.1" fill="var(--accent)" stroke="none"/></svg>';
/* ---------- syntax highlighting ---------- */
const KW={python:'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield None True False self',javascript:'async await break case catch class const continue default delete do else export extends finally for function if import in instanceof let new of return static super switch this throw try typeof var void while yield null undefined true false',cpp:'alignas auto break case catch class const constexpr continue default delete do else enum explicit false for friend goto if inline namespace new noexcept nullptr operator override private protected public return sizeof static struct switch template this throw true try typedef typename union using virtual volatile while'};
const TY={python:'int str float bool list dict set tuple range len print sum min max abs sorted enumerate zip map filter any all reversed isinstance type',javascript:'Array Map Set Object Math Number String Boolean Promise JSON Infinity NaN console',cpp:'int long short double float char bool void unsigned size_t string vector map set unordered_map unordered_set array pair tuple deque queue stack priority_queue uint8_t uint16_t uint32_t uint64_t int8_t int16_t int32_t int64_t std atomic mutex optional span'};
const HLRE={python:/(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|[fbrFBR]{0,2}"(?:\\.|[^"\\\n])*"|[fbrFBR]{0,2}'(?:\\.|[^'\\\n])*')|(\b\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?\b)|(@?[A-Za-z_]\w*)|([^\sA-Za-z_\d]+|\s+)/g,
 javascript:/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?n?\b)|([A-Za-z_$][\w$]*)|([^\sA-Za-z_$\d]+|\s+)/g,
 cpp:/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^[ \t]*#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d[\d']*\.?\d*(?:[eE][+-]?\d+)?[uUlLfF]*\b)|([A-Za-z_]\w*)|([^\sA-Za-z_\d]+|\s+)/gm};
const LANGSET={};for(const l in KW){LANGSET[l]={kw:new Set(KW[l].split(' ')),ty:new Set(TY[l].split(' '))}}
function hl(code,lang){lang=({py:'python',js:'javascript',cpp:'cpp','c++':'cpp'})[lang]||lang;const re=HLRE[lang];if(!re)return esc(code);const S=LANGSET[lang];let out='';re.lastIndex=0;let m;
  while((m=re.exec(code))){if(m[0]==='')break;const t=m[0];
    if(m[1]!==undefined)out+=`<span class="tk-com">${esc(t)}</span>`;
    else if(m[2]!==undefined)out+=`<span class="tk-str">${esc(t)}</span>`;
    else if(m[3]!==undefined)out+=`<span class="tk-num">${esc(t)}</span>`;
    else if(m[4]!==undefined){if(S.kw.has(t))out+=`<span class="tk-kw">${esc(t)}</span>`;else if(S.ty.has(t))out+=`<span class="tk-ty">${esc(t)}</span>`;else if(code[re.lastIndex]==='(')out+=`<span class="tk-fn">${esc(t)}</span>`;else out+=esc(t)}
    else out+=esc(t)}
  return out}
/* ---------- script loader ---------- */
const loaded={};
const BASE=(()=>{const s=document.currentScript;return s?s.src.replace(/[^/]*$/,''):'assets/js/'})();
const loadScript=src=>loaded[src]||(loaded[src]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=/^https?:|^\//.test(src)?src:BASE+src;s.onload=res;s.onerror=()=>{delete loaded[src];rej(new Error('Could not load '+src))};document.head.appendChild(s)}));
/* ---------- math ---------- */
const MATH={delimiters:[{left:'$$',right:'$$',display:true},{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false,strict:false};
function katex(el){if(window.renderMathInElement){try{renderMathInElement(el,MATH)}catch(e){}}else window.addEventListener('load',()=>{try{renderMathInElement&&renderMathInElement(el,MATH)}catch(e){}},{once:true})}
/* ---------- toast / theme ---------- */
let toastT;function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),1800)}
function setTheme(t,silent){ST.theme=t;document.documentElement.dataset.theme=t;save();const b=$('#theme');if(b){b.innerHTML=t==='dark'?ICON.sun:ICON.moon;b.setAttribute('aria-label',t==='dark'?'Switch to light theme':'Switch to dark theme')}readColors();if(!silent)redrawAll()}
/* ---------- course manifest, progress ---------- */
const TRACKS=()=>window.MANIFEST||[];
const trackOf=id=>TRACKS().find(t=>t.id===id);
const lessonKey=(t,l)=>t+'/'+l;
function trackProgress(t){const n=t.lessons.length;const d=t.lessons.filter(l=>ST.done[lessonKey(t.id,l.id)]).length;return{n,d}}
function totalProgress(){let n=0,d=0;TRACKS().forEach(t=>{const p=trackProgress(t);n+=p.n;d+=p.d});const pn=(window.PIDX||[]).length,pd=Object.keys(ST.solved).length;return{n,d,pn,pd}}
/* ---------- navigation ---------- */
const PAGES_NAV=[{id:'lab',title:'Code lab',icon:'code'},{id:'sims',title:'Simulators'},{id:'problems',title:'Problem bank'},{id:'mock',title:'Mock round'}];
function buildNav(){const el=$('#navtree');let h='';
  h+=`<div class="ngroup"><a class="navitem" data-r="" href="#/"><span class="st"></span><span class="nt">Home</span></a></div>`;
  TRACKS().forEach(t=>{const cT=location.hash.replace(/^#\/?/,'').split('/')[0];const shut=ST.collapsed[t.id]!==undefined?ST.collapsed[t.id]:t.id!==cT;const p=trackProgress(t);
    h+=`<div class="ngroup${shut?' shut':''}" data-g="${t.id}"><button class="nghead" aria-expanded="${!shut}">${esc(t.title)}<span class="cnt">${p.d}/${p.n}</span><span class="chev">${ICON.chev}</span></button><div class="nglist">`+
    t.lessons.map(l=>`<a class="navitem${ST.done[lessonKey(t.id,l.id)]?' done':''}" data-r="${t.id}/${l.id}" href="#/${t.id}/${l.id}"><span class="st">${ICON.check}</span><span class="nt">${esc(l.title)}</span></a>`).join('')+`</div></div>`;
  });
  h+=`<div class="ngroup"><button class="nghead" style="cursor:default">Practice</button><div class="nglist">`+PAGES_NAV.map(p=>`<a class="navitem" data-r="${p.id}" href="#/${p.id}"><span class="st"></span><span class="nt">${p.title}</span></a>`).join('')+`</div></div>`;
  el.innerHTML=h;
  $$('.nghead[aria-expanded]',el).forEach(b=>b.onclick=()=>{const g=b.parentElement;g.classList.toggle('shut');ST.collapsed[g.dataset.g]=g.classList.contains('shut');b.setAttribute('aria-expanded',!g.classList.contains('shut'));save()});
  refreshNav()}
function refreshNav(){const cur=location.hash.replace(/^#\/?/,'');$$('.ngroup[data-g]').forEach(g=>{if(ST.collapsed[g.dataset.g]===undefined){const sh=g.dataset.g!==cur.split('/')[0];g.classList.toggle('shut',sh);const b=g.querySelector('.nghead');if(b)b.setAttribute('aria-expanded',!sh)}});const total=totalProgress();
  $$('.navitem').forEach(a=>{const r=a.dataset.r;const on=r===cur||(r&&cur.startsWith(r+'/')&&r.split('/').length===1)||(r&&r.split('/').length===1&&cur.startsWith(r+'/'));a.classList.toggle('on',r===cur||(PAGES_NAV.some(p=>p.id===r)&&cur.split('/')[0]===r));if(a.classList.contains('on')){const g=a.closest('.ngroup');if(g&&g.classList.contains('shut')&&!a.matches('[data-r=""]')){/* keep shut state but expose active */}}});
  TRACKS().forEach(t=>{const g=$(`.ngroup[data-g="${t.id}"]`);if(!g)return;const p=trackProgress(t);$('.cnt',g).textContent=p.d+'/'+p.n;$$('.navitem[data-r]',g).forEach((a,i)=>{const l=t.lessons[i];if(l)a.classList.toggle('done',!!ST.done[lessonKey(t.id,l.id)])})});
  const pct=total.n?Math.round(100*total.d/total.n):0;$('#navpct').textContent=`${total.d} of ${total.n} lessons · ${total.pd} of ${total.pn} problems`;$('#navbar').style.width=pct+'%';
  const on=$('.navitem.on');if(on&&!reduced&&on.scrollIntoView&&!on._seen){on._seen=1;on.scrollIntoView({block:'nearest'})}}
/* ---------- router ---------- */
const pages={};const PAGE_FILES={'':'pages/home.js',lab:'lab/lab-ui.js',sims:'pages/sims.js',problems:'pages/problems.js',mock:'pages/mock.js'};
let curPage=null,routeSeq=0;
const crumbs=(parts)=>{$('#crumb').innerHTML=parts.map((p,i)=>i===parts.length-1?`<b>${esc(p[0])}</b>`:`<a href="${p[1]}">${esc(p[0])}</a><span>/</span>`).join('')};
async function route(){const seq=++routeSeq;const parts=location.hash.replace(/^#\/?/,'').split('/').filter(Boolean).map(decodeURIComponent);const a=parts[0]||'';
  disposers.forEach(f=>{try{f()}catch(e){}});disposers=[];themeListeners.length=0;if(curPage&&curPage.dispose){try{curPage.dispose()}catch(e){}}curPage=null;
  const root=$('#page');root.className='page';root.innerHTML='';window.scrollTo(0,0);$('#nav').classList.remove('open');
  try{
    if(PAGE_FILES[a]!==undefined){await loadScript(PAGE_FILES[a]);if(seq!==routeSeq)return;curPage=pages[a||'home'];await curPage.render(parts.slice(1),root)}
    else if(trackOf(a)){const t=trackOf(a);if(parts[1]){await renderLesson(t,parts[1],root,seq)}else renderTrack(t,root)}
    else{root.innerHTML=`<div class="phead"><h1>Page not found</h1><p>That address does not exist. <a href="#/">Go home</a>.</p></div>`;document.title='Not found · Anumāna'}
  }catch(e){console.error(e);root.innerHTML=`<div class="phead"><h1>Something went wrong</h1><p>${esc(e.message)}</p></div>`}
  if(seq!==routeSeq)return;
  if(!root.classList.contains('view-enter'))root.classList.add('view-enter');refreshNav();katex(root);revealInit(root);
  if(a&&a!=='lab')ST.last=parts.join('/');save();$('#sbar').style.transform='scaleX(0)'}
function renderTrack(t,root){document.title=t.title+' · Anumāna';crumbs([['Home','#/'],[t.title]]);
  root.innerHTML=`<div class="phead"><div class="kicker">Track<i></i>${t.lessons.length} lessons</div><h1>${esc(t.title)}</h1><p>${esc(t.blurb||'')}</p></div><div class="plist" style="max-width:860px">`+
  t.lessons.map((l,i)=>`<a class="prow" style="grid-template-columns:28px minmax(0,1fr) 70px" href="#/${t.id}/${l.id}"><span class="pst" style="${ST.done[lessonKey(t.id,l.id)]?'background:var(--gain);border-color:var(--gain);color:var(--bg)':''}">${ICON.check}</span><span class="pt"><span>${i+1}. ${esc(l.title)}</span></span><span class="pd" style="color:var(--fg-3)">${l.min} min</span></a>`).join('')+`</div>`}
async function renderLesson(t,id,root,seq){const idx=t.lessons.findIndex(l=>l.id===id);if(idx<0){root.innerHTML=`<div class="phead"><h1>Lesson not found</h1><p><a href="#/${t.id}">Back to ${esc(t.title)}</a></p></div>`;return}
  const meta=t.lessons[idx];await loadScript('content/'+t.id+'.js');if(seq!==routeSeq)return;const L=(window.LESSONS[t.id]||{})[id];if(!L)throw new Error('Lesson content missing: '+t.id+'/'+id);
  document.title=meta.title+' · '+t.title+' · Anumāna';crumbs([['Home','#/'],[t.title,'#/'+t.id],[meta.title]]);
  const prev=t.lessons[idx-1],next=t.lessons[idx+1];const key=lessonKey(t.id,id);
  root.innerHTML=`<div class="lesson"><article class="lesson-main"><header class="lhead"><div class="kicker">${esc(t.title)}<i></i>${idx+1} of ${t.lessons.length}</div><h1>${esc(meta.title)}</h1><p class="lede">${esc(meta.summary||'')}</p><div class="lmeta"><span class="m">${ICON.clock} ${meta.min} min read</span>${meta.level?`<span class="tag">${esc(meta.level)}</span>`:''}</div></header><div class="lbody">${L}</div>
  <div class="donebar"><p id="donetxt"></p><span class="sp"></span><button class="btn" id="donebtn"></button></div>
  <nav class="lfoot" aria-label="Lesson navigation">${prev?`<a href="#/${t.id}/${prev.id}"><small>Previous</small><b>${esc(prev.title)}</b></a>`:'<span></span>'}${next?`<a class="next" href="#/${t.id}/${next.id}"><small>Next</small><b>${esc(next.title)}</b></a>`:'<span></span>'}</nav></article><aside class="toc" aria-label="On this page"><h5>On this page</h5><div id="tocl"></div></aside></div>`;
  const body=$('.lbody',root);postProcess(body);buildToc(body);
  const db=$('#donebtn'),dt=$('#donetxt');const upd=()=>{const d=!!ST.done[key];db.innerHTML=d?ICON.check+' Completed':'Mark as complete';db.classList.toggle('pri',!d);dt.textContent=d?'Nice. This lesson is marked complete.':'Finished reading? Mark it complete to track your progress.'};upd();
  db.onclick=()=>{if(ST.done[key])delete ST.done[key];else{ST.done[key]=1;toast('Lesson completed')}save();upd();refreshNav()};
  window.__lessonNav={prev:prev&&`#/${t.id}/${prev.id}`,next:next&&`#/${t.id}/${next.id}`}}
function postProcess(body){
  $$('pre[data-lang]',body).forEach(pre=>{const lang=pre.dataset.lang;const code=pre.textContent.replace(/^\n+|\s+$/g,'');const run=pre.hasAttribute('data-run')&&(lang==='python'||lang==='javascript');
    const w=document.createElement('div');w.className='codeblock'+(pre.hasAttribute('data-wide')?' wide':'');const name={python:'Python',javascript:'JavaScript',cpp:'C++'}[lang]||lang;
    w.innerHTML=`<div class="ch"><span>${name}</span><span class="sp"></span>${run?`<button class="btn sm ghost" data-a="run">${ICON.run} Run</button>`:''}<button class="btn sm ghost" data-a="copy">${ICON.copy} Copy</button></div><pre><code>${hl(code,lang)}</code></pre>`;
    w.dataset.src=code;w.dataset.lang=lang;pre.replaceWith(w);
    $('[data-a=copy]',w).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(code).then(()=>toast('Copied'),()=>{})};
    if(run)$('[data-a=run]',w).onclick=()=>window.Anumana.runSnippet(w,code,lang)});
  $$('fig[data-w]',body).forEach(f=>window.Anumana.mountFig&&window.Anumana.mountFig(f));
  $$('step[data-v]',body).forEach(f=>window.Anumana.mountStep&&window.Anumana.mountStep(f));
  $$('input[data-k]',body).forEach(cb=>{const k=cb.dataset.k;cb.checked=!!ST.done[k];cb.onchange=()=>{if(cb.checked)ST.done[k]=1;else delete ST.done[k];save();refreshNav()}});
  $$('details.check',body).forEach(d=>{d.addEventListener('toggle',()=>{if(d.open)katex(d)})});
  $$('table',body).forEach(t=>{if(!t.parentElement.classList.contains('tblw')){const w=document.createElement('div');w.className='tblw';t.replaceWith(w);w.appendChild(t)}});
}
function buildToc(body){const hs=$$('h2,h3',body);const box=$('#tocl');if(!box)return;const used={};
  box.innerHTML=hs.map(h=>{let id=h.id||h.textContent.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'s';if(used[id])id+='-'+(++used[id]);else used[id]=1;h.id=id;const a=document.createElement('a');a.className='anc';a.href='javascript:void 0';a.textContent='#';a.setAttribute('aria-label','Copy link to section');a.onclick=e=>{e.preventDefault();h.scrollIntoView({behavior:reduced?'auto':'smooth'})};h.prepend(a);return`<a href="javascript:void 0" data-t="${id}" class="${h.tagName==='H3'?'sub':''}">${esc(h.textContent.replace(/^#/,''))}</a>`}).join('');
  $$('a[data-t]',box).forEach(a=>a.onclick=e=>{e.preventDefault();$('#'+a.dataset.t).scrollIntoView({behavior:reduced?'auto':'smooth'})});
  if(!hs.length||!('IntersectionObserver'in window))return;let act=null;
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){act=e.target.id;$$('a[data-t]',box).forEach(a=>a.classList.toggle('on',a.dataset.t===act))}})},{rootMargin:'-80px 0px -70% 0px'});hs.forEach(h=>io.observe(h));onDispose(()=>io.disconnect())}
function revealInit(root){if(reduced||!('IntersectionObserver'in window)){$$('.rv',root).forEach(e=>e.classList.add('in'));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('.rv',root).forEach(e=>io.observe(e));onDispose(()=>io.disconnect())}
/* ---------- command palette ---------- */
let palItems=[],palSel=0;
function buildPalette(){const items=[];TRACKS().forEach(t=>t.lessons.forEach(l=>items.push({k:'Lesson',t:l.title,s:t.title,h:`#/${t.id}/${l.id}`,kw:(l.kw||'')+' '+(l.heads||'')})));
  (window.PIDX||[]).forEach(p=>items.push({k:'Problem',t:p.title,s:p.pattern+' · '+p.diff,h:`#/lab/${p.id}`,kw:p.tags||''}));
  PAGES_NAV.forEach(p=>items.push({k:'Page',t:p.title,s:'',h:'#/'+p.id,kw:''}));
  items.push({k:'Page',t:'Home',s:'',h:'#/',kw:''},{k:'Action',t:'Toggle theme',s:'',a:()=>setTheme(ST.theme==='dark'?'light':'dark'),kw:'dark light'});
  (window.GLOSS||[]).forEach(g=>items.push({k:'Term',t:g[0],s:g[1].slice(0,70),h:'#/ref/glossary',kw:''}));palItems=items}
function palSearch(q){q=q.trim().toLowerCase();if(!q)return palItems.filter(i=>i.k==='Lesson'||i.k==='Page').slice(0,12);const ws=q.split(/\s+/);
  return palItems.map(i=>{const hay=(i.t+' '+i.s+' '+i.kw).toLowerCase();let sc=0;for(const w of ws){const p=hay.indexOf(w);if(p<0)return null;sc+=(i.t.toLowerCase().startsWith(w)?0:i.t.toLowerCase().includes(w)?3:8)+p/100}return{i,sc}}).filter(Boolean).sort((a,b)=>a.sc-b.sc).slice(0,40).map(x=>x.i)}
function palRender(){const q=$('#palq').value;const res=palSearch(q);palSel=0;$('#pall').innerHTML=res.length?res.map((r,n)=>`<li data-n="${n}" class="${n?'':'on'}"><span class="k">${r.k}</span><span>${esc(r.t)}</span><small>${esc(r.s)}</small></li>`).join(''):'<li style="cursor:default;color:var(--fg-3)">No matches</li>';$('#pall')._res=res;$$('#pall li[data-n]').forEach(li=>{li.onclick=()=>palGo(res[+li.dataset.n]);li.onmousemove=()=>{palSet(+li.dataset.n)}})}
function palSet(n){const lis=$$('#pall li[data-n]');if(!lis.length)return;palSel=(n+lis.length)%lis.length;lis.forEach((l,i)=>l.classList.toggle('on',i===palSel));lis[palSel].scrollIntoView({block:'nearest'})}
function palGo(r){if(!r)return;closePal();if(r.a)r.a();else location.hash=r.h}
function openPal(){if(!palItems.length)buildPalette();$('#pal').classList.add('on');const q=$('#palq');q.value='';palRender();setTimeout(()=>q.focus(),10)}
function closePal(){$('#pal').classList.remove('on')}
/* ---------- boot ---------- */
function boot(){
  document.documentElement.classList.remove('no-js');
  setTheme(ST.theme||'dark',true);$('#theme').onclick=()=>setTheme(ST.theme==='dark'?'light':'dark');
  $('#brand').innerHTML=LOGO+'<span><b>Anumāna</b><small>अनुमान</small></span>';
  $('#searchbtn').innerHTML=ICON.search+'<span>Search</span><kbd>Ctrl K</kbd>';$('#searchbtn2').innerHTML=ICON.search;$('#menubtn').innerHTML=ICON.menu;
  $('#searchbtn').onclick=$('#searchbtn2').onclick=openPal;$('#menubtn').onclick=()=>$('#nav').classList.toggle('open');
  if(/Mac|iPhone|iPad/.test(navigator.platform))$('#searchbtn kbd').textContent='⌘ K';
  $('#pal').onclick=e=>{if(e.target.id==='pal')closePal()};$('#palq').oninput=palRender;
  $('#palq').onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();palSet(palSel+1)}else if(e.key==='ArrowUp'){e.preventDefault();palSet(palSel-1)}else if(e.key==='Enter'){palGo($('#pall')._res[palSel])}else if(e.key==='Escape')closePal()};
  addEventListener('keydown',e=>{const tag=(e.target.tagName||'').toLowerCase();const typing=tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal()}
    else if(!typing&&e.key==='/'){e.preventDefault();openPal()}
    else if(e.key==='Escape'){closePal();$('#nav').classList.remove('open')}
    else if(!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const n=window.__lessonNav;if(e.key===']'&&n&&n.next)location.hash=n.next;else if(e.key==='['&&n&&n.prev)location.hash=n.prev;else if(e.key==='t')setTheme(ST.theme==='dark'?'light':'dark')}});
  addEventListener('scroll',()=>{const h=document.documentElement;const p=h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight);$('#sbar').style.transform=`scaleX(${clamp(p,0,1)})`},{passive:true});
  addEventListener('hashchange',route);
  buildNav();window.addEventListener('load',()=>katex($('#page')));
  Promise.all([loadScript('data/problems-index.js').catch(()=>{}),loadScript('data/gloss.js').catch(()=>{})]).then(()=>{buildNav();return route()});
}
window.Anumana={$,$$,esc,clamp,fmt,store,ST,save,rnd,ndist,ncdf,hexA,mix,fit,axes,ticks,readout,readColors,get COL(){return COL},onDispose,onTheme,redrawAll,ICON,hl,loadScript,katex,toast,setTheme,pages,route,refreshNav,reduced,MONO,UI,openPal,rgb};
window.addEventListener('DOMContentLoaded',()=>{readColors();boot()});
})();
