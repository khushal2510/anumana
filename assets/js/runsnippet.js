/* Run buttons on lesson code blocks. Loads the runner lazily. */
(function(){const A=window.Anumana;
A.runSnippet=async function(block,code,lang){const btn=A.$('[data-a=run]',block);let out=A.$('.out',block);if(!out){out=document.createElement('div');block.appendChild(out)}
  out.className='out';out.innerHTML='<span class="lbl">Output</span><span class="runstate"><span class="spin"></span><span class="st">Running…</span></span>';btn.disabled=true;
  try{await A.loadScript('lab/harness-src.js');await A.loadScript('lab/runner.js');
    const r=await A.Runner.runSnippet({lang,code,onStatus:s=>{const e=A.$('.st',out);if(e)e.textContent=s+'…'}});
    out.className='out'+(r.err?' err':'');out.innerHTML='<span class="lbl">Output'+(r.ms?' · '+r.ms+' ms':'')+'</span>'+A.esc((r.out||'')+(r.err?(r.out?'\n':'')+r.err:'')||'(no output)')}
  catch(e){out.className='out err';out.textContent=e.message}
  btn.disabled=false}})();
