/* Code lab UI: problem list + workspace (editor, runner, tests, hints, solution). */
(function(){
'use strict';
const A=window.Anumana;const {$,$$,esc,ST,save,ICON}=A;
const DN={easy:'Easy',medium:'Medium',hard:'Hard'},DC={easy:'d-easy',medium:'d-med',hard:'d-hard'};
const LANGS=[['python','Python'],['javascript','JavaScript']];const SIGK={python:'py',javascript:'js'};
const PATTERN_ORDER=['hashing','two-pointers','sliding-window','prefix-sum','binary-search','stack','heap','intervals','backtracking','dp','graph','greedy','bits','tree','linked','math','design','quant'];
let state={flt:{q:'',pat:'',diff:'',st:''},timer:0};
const P=()=>window.PROBLEMS,byId=id=>P().find(p=>p.id===id);
const patName=k=>(window.PATTERNS||{})[k]||k;
const ordered=()=>P().slice().sort((a,b)=>PATTERN_ORDER.indexOf(a.pattern)-PATTERN_ORDER.indexOf(b.pattern)||'emh'.indexOf(a.diff[0]==='m'?'m':a.diff[0])-'emh'.indexOf(b.diff[0]==='m'?'m':b.diff[0]));
const solved=id=>!!ST.solved[id];
const fv=(v,n=260)=>{if(v&&typeof v==='object'&&!Array.isArray(v)&&v.$gen)return`‹generated ${v.$gen}${v.n?`, n=${v.n}`:''}${v.rows?`, ${v.rows}×${v.cols}`:''}›`;let s;try{s=JSON.stringify(v)}catch(e){s=String(v)}return s.length>n?s.slice(0,n)+' …':s};
function pdisplay(p,t){if(p.cls){const ops=t.a[0],args=t.a[1];return ops.map((o,i)=>i?`${o}(${args[i].map(x=>fv(x,60)).join(', ')})`:`${o}(${args[0].map(x=>fv(x,60)).join(', ')})`).join('\n')}
  return p.params.map((n,i)=>`${n} = ${fv(t.a[i])}`).join('\n')}
const expdisplay=t=>t.eh?`‹large output, length ${t.eh[1]}›`:fv(t.e,400);

/* ------------------------------ list ------------------------------ */
function list(root){document.title='Code lab · Anumāna';A.$('#crumb').innerHTML='<a href="#/">Home</a><span>/</span><b>Code lab</b>';
  const all=P(),tot=all.length,sv=all.filter(p=>solved(p.id));const by=d=>[all.filter(p=>p.diff===d).length,sv.filter(p=>p.diff===d).length];
  root.innerHTML=`<div class="phead"><div class="kicker">Practice<i></i>${tot} problems</div><h1>Code lab</h1><p>Write code in your browser, run it against tests, and learn the pattern behind each problem. Python runs in WebAssembly, JavaScript runs natively; both execute in a sandboxed worker, so nothing leaves your machine.</p></div>
  <div class="lstats"><div>Solved<b>${sv.length} <small>/ ${tot}</small></b></div><div>Easy<b>${by('easy')[1]} <small>/ ${by('easy')[0]}</small></b></div><div>Medium<b>${by('medium')[1]} <small>/ ${by('medium')[0]}</small></b></div><div>Hard<b>${by('hard')[1]} <small>/ ${by('hard')[0]}</small></b></div></div>
  <div class="lfilters"><input type="search" id="lq" placeholder="Filter by title or tag" aria-label="Filter problems"><select id="lp" aria-label="Pattern"><option value="">All patterns</option>${PATTERN_ORDER.map(k=>`<option value="${k}">${esc(patName(k))}</option>`).join('')}</select>
  <div class="seg" id="ld"><button data-v="" class="on">All</button><button data-v="easy">Easy</button><button data-v="medium">Medium</button><button data-v="hard">Hard</button></div>
  <div class="seg" id="ls"><button data-v="" class="on">Any</button><button data-v="todo">To do</button><button data-v="done">Solved</button></div><span style="flex:1"></span><button class="btn" id="lrand">${ICON.arrow} Random unsolved</button></div>
  <div class="plist"><div class="phd"><span></span><span>Problem</span><span>Pattern</span><span>Level</span></div><div id="lrows"></div></div>`;
  const draw=()=>{const f=state.flt;const q=f.q.toLowerCase();const rows=ordered().filter(p=>(!f.pat||p.pattern===f.pat)&&(!f.diff||p.diff===f.diff)&&(!f.st||(f.st==='done')===solved(p.id))&&(!q||(p.title+' '+p.tags+' '+p.pattern).toLowerCase().includes(q)));
    $('#lrows').innerHTML=rows.map(p=>`<a class="prow ${solved(p.id)?'solved':''}" href="#/lab/${p.id}"><span class="pst">${ICON.check}</span><span class="pt"><span>${esc(p.title)}</span>${p.pattern==='quant'?'<span class="tag acc">quant</span>':''}</span><span class="pp">${esc(patName(p.pattern))}</span><span class="pd ${DC[p.diff]}">${DN[p.diff]}</span></a>`).join('')||'<div style="padding:28px;text-align:center;color:var(--fg-3)">No problems match these filters.</div>'};
  $('#lq').oninput=e=>{state.flt.q=e.target.value;draw()};$('#lp').onchange=e=>{state.flt.pat=e.target.value;draw()};
  const seg=(id,key)=>$$('button',$(id)).forEach(b=>b.onclick=()=>{$$('button',$(id)).forEach(x=>x.classList.toggle('on',x===b));state.flt[key]=b.dataset.v;draw()});seg('#ld','diff');seg('#ls','st');
  $('#lrand').onclick=()=>{const pool=all.filter(p=>!solved(p.id));const p=pool[Math.floor(Math.random()*pool.length)]||all[0];location.hash='#/lab/'+p.id};draw()}

/* ---------------------------- workspace ---------------------------- */
function workspace(id,root){const p=byId(id);if(!p){root.innerHTML='<div class="phead"><h1>Problem not found</h1><p><a href="#/lab">Back to the code lab</a></p></div>';return}
  root.className='page full';document.title=p.title+' · Code lab · Anumāna';$('#crumb').innerHTML=`<a href="#/">Home</a><span>/</span><a href="#/lab">Code lab</a><span>/</span><b>${esc(p.title)}</b>`;
  let lang=ST.lang||'python';if(!SIGK[lang])lang='python';let ed,running=false,last=null,sel=0,showSol=false,hintsShown=0,secs=0,tmrOn=true;
  const draftKey=l=>p.id+'|'+l;const starter=l=>p.sig[SIGK[l]];const getDraft=l=>ST.drafts[draftKey(l)]!==undefined?ST.drafts[draftKey(l)]:starter(l);
  const seq=ordered(),idx=seq.findIndex(x=>x.id===p.id),next=seq.slice(idx+1).find(x=>!solved(x.id))||seq[idx+1];
  root.innerHTML=`<div class="ws"><section class="wsl" aria-label="Problem"><div class="wtabs" role="tablist"><a class="back" href="#/lab">← All</a><button data-t="d" class="on" role="tab">Description</button><button data-t="h" role="tab">Hints</button><button data-t="s" role="tab">Solution</button><span class="sp"></span></div><div class="wpane" id="wpane"></div></section><div class="split" id="vs" role="separator" aria-orientation="vertical"></div>
  <section class="wsr" aria-label="Editor"><div class="wbar"><select id="lang" aria-label="Language">${LANGS.map(l=>`<option value="${l[0]}"${l[0]===lang?' selected':''}>${l[1]}</option>`).join('')}</select><span class="runstate" id="rst"></span><span class="sp"></span><span class="tmr" id="tmr" title="Time on this problem">0:00</span><button class="btn sm ghost ic" id="fsm" aria-label="Smaller text">A−</button><button class="btn sm ghost ic" id="fsp" aria-label="Larger text">A+</button><button class="btn sm ghost" id="reset" title="Restore starter code">Reset</button><button class="btn sm" id="run" title="Run the example tests (Ctrl+Enter)">${ICON.play} Run</button><button class="btn sm pri" id="submit" title="Run all tests (Ctrl+Shift+Enter)">Submit</button></div>
  <div class="edhost" id="edhost"></div><div class="hsplit" id="hs" role="separator" aria-orientation="horizontal"></div>
  <div class="con"><div class="ctabs"><button data-c="t" class="on">Tests</button><button data-c="o">Output</button><span class="res" id="cres"></span></div><div class="cbody" id="cbody"><span style="color:var(--fg-3)">Run your code to see results. <kbd>Ctrl</kbd> <kbd>Enter</kbd> runs the examples, <kbd>Ctrl</kbd> <kbd>Shift</kbd> <kbd>Enter</kbd> submits against every test.</span></div></div></section></div>`;
  /* left pane */
  const pane=$('#wpane');let tab='d';
  function drawPane(){if(tab==='d'){const vis=p.tests.filter(t=>!t.h);pane.innerHTML=`<h1>${esc(p.title)}</h1><div class="pmeta"><span class="tag ${p.diff==='easy'?'gain':p.diff==='medium'?'warn':'loss'}">${DN[p.diff]}</span><a class="tag acc" href="#/lab?p=${p.pattern}" data-pat="${p.pattern}">${esc(patName(p.pattern))}</a>${solved(p.id)?'<span class="tag gain">Solved</span>':''}</div>${p.desc}<h4>Examples</h4>${vis.slice(0,3).map(t=>`<pre class="ex"><span style="color:var(--fg-3)">${p.cls?'Calls':'Input'}</span>\n${esc(pdisplay(p,t))}\n<span style="color:var(--fg-3)">Output</span>\n${esc(expdisplay(t))}</pre>`).join('')}<h4>Notes</h4><ul><li>Keep the function or class name from the starter code.</li><li>Press <b>Submit</b> to run every test, including large inputs that check your complexity.</li></ul>`;A.katex(pane);const pl=$('[data-pat]',pane);if(pl)pl.onclick=e=>{e.preventDefault();state.flt={q:'',pat:pl.dataset.pat,diff:'',st:''};location.hash='#/lab'}}
    else if(tab==='h'){pane.innerHTML=`<h1>Hints</h1><p style="color:var(--fg-2)">Open them one at a time. Even a brief struggle before a hint makes it stick.</p>`+(p.hints.length?p.hints.map((h,i)=>`<div class="hint"><button data-h="${i}"><b>Hint ${i+1}</b><span style="color:var(--fg-3)">${i<hintsShown?'':'Show'}</span></button>${i<hintsShown?`<div class="hb"><p>${h}</p></div>`:''}</div>`).join(''):'<p>No hints for this one.</p>');$$('[data-h]',pane).forEach(b=>b.onclick=()=>{hintsShown=Math.max(hintsShown,+b.dataset.h+1);drawPane();A.katex(pane)});A.katex(pane)}
    else{if(!showSol){pane.innerHTML=`<h1>Solution</h1><p style="color:var(--fg-2)">The best use of a solution is after you have attempted the problem and compared your approach. Try the hints first.</p><button class="btn" id="revsol">Reveal solution</button>`;$('#revsol').onclick=()=>{showSol=true;drawPane()}}
      else{const sl=lang;pane.innerHTML=`<h1>Solution</h1><div class="pmeta"><span class="tag">${esc(p.sol.cx)}</span></div><p>${p.sol.why}</p><div class="seg" id="sseg" style="margin:6px 0 12px">${LANGS.map(l=>`<button data-l="${l[0]}" class="${l[0]===sl?'on':''}">${l[1]}</button>`).join('')}</div><div class="codeblock"><div class="ch"><span id="slabel"></span><span class="sp"></span><button class="btn sm ghost" id="usesol">Copy into editor</button></div><pre><code id="scode"></code></pre></div>`;
        const show=l=>{$('#slabel').textContent=l==='python'?'Python':'JavaScript';$('#scode').innerHTML=A.hl(p.sol[SIGK[l]],l);$$('#sseg button').forEach(b=>b.classList.toggle('on',b.dataset.l===l));$('#usesol').onclick=()=>{if(l!==lang){lang=l;$('#lang').value=l;ST.lang=l;save()}ed.setLang(lang,p.sol[SIGK[l]]);ST.drafts[draftKey(lang)]=ed.getValue();save();A.toast('Solution copied into the editor')}};
        $$('#sseg button').forEach(b=>b.onclick=()=>show(b.dataset.l));show(sl);A.katex(pane)}}}
  $$('.wtabs [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;$$('.wtabs [data-t]').forEach(x=>x.classList.toggle('on',x===b));drawPane()});drawPane();
  /* editor */
  ed=A.Editor.create($('#edhost'),{lang:lang==='python'?'python':'javascript',value:getDraft(lang),fontSize:ST.fs||14,onChange:v=>{ST.drafts[draftKey(lang)]=v;clearTimeout(ed._t);ed._t=setTimeout(save,500)},onRun:()=>run(false),onSubmit:()=>run(true)});
  $('#lang').onchange=e=>{ST.drafts[draftKey(lang)]=ed.getValue();lang=e.target.value;ST.lang=lang;save();ed.setLang(lang==='python'?'python':'javascript',getDraft(lang));if(lang==='python')warm();if(showSol)drawPane()};
  $('#reset').onclick=()=>{if(ed.getValue()!==starter(lang)&&!confirm('Replace your code with the starter code?'))return;delete ST.drafts[draftKey(lang)];save();ed.setValue(starter(lang))};
  $('#fsm').onclick=()=>{ST.fs=Math.max(11,(ST.fs||14)-1);ed.setFontSize(ST.fs);save()};$('#fsp').onclick=()=>{ST.fs=Math.min(22,(ST.fs||14)+1);ed.setFontSize(ST.fs);save()};
  $('#run').onclick=()=>run(false);$('#submit').onclick=()=>run(true);
  /* timer */
  const tm=setInterval(()=>{if(tmrOn){secs++;$('#tmr').textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')}},1000);A.onDispose(()=>{clearInterval(tm);A.Runner.killAll&&0});
  /* python warm-up */
  const rst=$('#rst');let warmed=false;function warm(){if(warmed)return;warmed=true;rst.innerHTML='<span class="spin"></span><span>Loading Python…</span>';A.Runner.warm(s=>{rst.lastChild.textContent=s+'…'}).then(()=>{rst.innerHTML='<span style="color:var(--gain)">● Python ready</span>';setTimeout(()=>{if(!running)rst.innerHTML=''},2500)},e=>{warmed=false;rst.innerHTML='';A.toast('Python runtime unavailable: '+e.message.slice(0,80))})}
  if(lang==='python')setTimeout(warm,300);
  /* splitters */
  const ws=$('.ws'),drag=(el,onmove)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('drag');const mv=ev=>onmove(ev);const up=()=>{el.classList.remove('drag');el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up)};el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up)})};
  drag($('#vs'),ev=>{const r=ws.getBoundingClientRect();ws.style.setProperty('--lw',Math.min(75,Math.max(22,(ev.clientX-r.left)/r.width*100))+'%')});
  drag($('#hs'),ev=>{const r=$('.wsr').getBoundingClientRect();const hh=$('.wbar').offsetHeight;const y=Math.min(r.height-130,Math.max(hh+110,ev.clientY-r.top));$('#edhost').style.flex='0 0 '+(y-hh)+'px'});
  /* console */
  let ctab='t';$$('.ctabs [data-c]').forEach(b=>b.onclick=()=>{ctab=b.dataset.c;$$('.ctabs [data-c]').forEach(x=>x.classList.toggle('on',x===b));drawCon()});
  function drawCon(){const cb=$('#cbody');if(!last){return}
    if(ctab==='o'){const outs=last.results.filter(r=>r.out).map(r=>`<b>Test ${r.gi+1}</b>\n${esc(r.out)}`).join('\n\n');cb.innerHTML=`<pre>${outs||'<span style="color:var(--fg-3)">Nothing was printed. Use print() in Python or console.log() in JavaScript to inspect values.</span>'}</pre>`;return}
    const L=last;let h='';
    if(L.fatal)h+=`<div class="verdict fail"><div>${L.fatal.line?'Error':'Could not run'}<small>${esc(L.fatal.err)}</small></div></div>`;
    else{const pass=L.results.filter(r=>r.ok).length,tot=L.total,bad=L.results.find(r=>!r.ok);const ms=Math.max(0,...L.results.map(r=>r.ms||0));
      if(!bad&&L.results.length===tot)h+=`<div class="verdict pass"><div>${L.all?'Accepted':'All example tests passed'}<small>${pass}/${tot} tests · slowest ${ms} ms${L.all?'':' · press Submit to run the hidden and large tests'}</small></div></div>`;
      else if(bad)h+=`<div class="verdict fail"><div>${bad.tle?'Time limit exceeded':bad.err?'Runtime error':'Wrong answer'} on test ${bad.gi+1}<small>${pass}/${tot} passed${bad.t_hidden?' · hidden test':''}</small></div></div>`;
      else h+=`<div class="verdict fail"><div>Stopped early<small>${pass}/${tot} passed</small></div></div>`}
    h+=`<div class="tcs">${L.results.map((r,i)=>`<button data-i="${i}" class="${r.ok?'p':r.tle?'t':'f'} ${i===sel?'on':''}"><i></i>${r.gi+1}${r.hid?' ·H':''}</button>`).join('')}</div>`;
    const r=L.results[sel]||L.results[0];if(r){const t=p.tests[r.gi];h+=`<dl class="tcd"><dt>${p.cls?'Calls':'Input'}${r.hid?' (hidden test)':''}</dt><dd>${esc(pdisplay(p,t))}</dd><dt>Expected</dt><dd>${esc(expdisplay(t))}</dd>${r.err?`<dt>Error</dt><dd class="bad">${esc(r.err)}</dd>`:`<dt>Your output</dt><dd class="${r.ok?'ok':'bad'}">${esc(r.got||'')}</dd>`}${r.out?`<dt>Printed</dt><dd>${esc(r.out)}</dd>`:''}</dl>`}
    cb.innerHTML=h;$$('.tcs button',cb).forEach(b=>b.onclick=()=>{sel=+b.dataset.i;drawCon()})}
  /* running */
  async function run(all){if(running)return;running=true;ed.setError(null);$('#run').disabled=$('#submit').disabled=true;const code=ed.getValue();
    const idxs=p.tests.map((t,i)=>i).filter(i=>all||!p.tests[i].h);const tests=idxs.map(i=>({a:p.tests[i].a,e:p.tests[i].e,eh:p.tests[i].eh}));
    const spec={fn:p.cls?p.fn.py:p.fn[SIGK[lang]],tests,cls:p.cls,unordered:p.unordered,tol:p.tol,limit:p.limit||undefined};
    rst.innerHTML='<span class="spin"></span><span>Running…</span>';$('#cres').textContent='';
    let r;try{r=await A.Runner.runTests({lang,code,spec,onStatus:s=>{rst.innerHTML=`<span class="spin"></span><span>${esc(s)}…</span>`}})}catch(e){r={fatal:{err:e.message},results:[]}}
    r.results.forEach(x=>{x.gi=idxs[x.i];x.hid=!!p.tests[x.gi].h});last={fatal:r.fatal,results:r.results,total:tests.length,all};
    const bad=r.results.find(x=>!x.ok);sel=bad?r.results.indexOf(bad):0;
    const line=(r.fatal&&r.fatal.line)||(bad&&bad.line);if(line)ed.setError(line);
    const okAll=!r.fatal&&!bad&&r.results.length===tests.length;
    $('#cres').innerHTML=r.fatal?'<span style="color:var(--loss)">Error</span>':okAll?'<span style="color:var(--gain)">'+(all?'Accepted':'Examples pass')+'</span>':'<span style="color:var(--loss)">Failed</span>';
    if(okAll&&all){const first=!solved(p.id);ST.solved[p.id]={lang,t:Date.now()};save();A.refreshNav();tmrOn=false;if(first)A.toast('Solved. Nice work.');
      $('#cbody').dataset.ok=1}
    rst.innerHTML='';ctab='t';$$('.ctabs [data-c]').forEach(x=>x.classList.toggle('on',x.dataset.c==='t'));drawCon();
    if(okAll&&all&&next){$('#cbody').insertAdjacentHTML('beforeend',`<div style="margin-top:14px"><a class="btn pri" href="#/lab/${next.id}">Next: ${esc(next.title)} →</a></div>`)}
    $('#run').disabled=$('#submit').disabled=false;running=false}
}

A.pages.lab={async render(parts,root){root.innerHTML='<div class="phead"><p>Loading…</p></div>';await A.loadScript('data/problems.js');await A.loadScript('lab/harness-src.js');await A.loadScript('lab/runner.js');await A.loadScript('lab/editor.js');
  if(parts[0])workspace(parts[0],root);else list(root)},dispose(){}};
})();
