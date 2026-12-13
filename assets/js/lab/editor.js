/* A small code editor: textarea over a highlighted <pre>. Tab/indent, auto-indent, bracket pairing, comment toggle, error line. */
(function(){
'use strict';
const A=window.Anumana;const {$,esc,hl}=A;
const PAIRS={'(':')','[':']','{':'}','"':'"',"'":"'"};const CLOSERS=new Set([')',']','}','"',"'"]);
function create(host,o){
  o=o||{};let lang=o.lang||'python';const unit=()=>lang==='javascript'?'  ':'    ';
  host.innerHTML='<div class="ed"><div class="gut" aria-hidden="true"></div><div class="sc"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Code editor"></textarea></div></div>';
  const root=$('.ed',host),gut=$('.gut',host),sc=$('.sc',host),pre=$('pre',host),ta=$('textarea',host);let errLine=null;const errBar=document.createElement('div');errBar.style.cssText='position:absolute;left:0;right:0;background:var(--loss-soft);pointer-events:none;display:none;border-left:2px solid var(--loss)';sc.insertBefore(errBar,pre);
  if(o.fontSize)root.style.fontSize=o.fontSize+'px';
  function paint(){const v=ta.value;pre.innerHTML=hl(v,lang)+'\n';const n=v.split('\n').length;let g='';for(let i=1;i<=n;i++)g+=(i===errLine?`<span class="er">${i}</span>`:i)+'\n';gut.innerHTML=g;placeErr()}
  function placeErr(){if(!errLine){errBar.style.display='none';return}const cs=getComputedStyle(pre);const lh=parseFloat(cs.lineHeight)||22;errBar.style.display='block';errBar.style.top=(parseFloat(cs.paddingTop)+(errLine-1)*lh)+'px';errBar.style.height=lh+'px'}
  function ins(text,from,to){ta.focus();if(from!==undefined)ta.setSelectionRange(from,to===undefined?from:to);const ok=document.execCommand&&(text===''?document.execCommand('delete'):document.execCommand('insertText',false,text));if(!ok){const s=ta.selectionStart,e=ta.selectionEnd;ta.setRangeText(text,s,e,'end');ta.dispatchEvent(new Event('input'))}}
  const lineStart=(v,p)=>v.lastIndexOf('\n',p-1)+1;
  ta.addEventListener('input',()=>{errLine=null;paint();o.onChange&&o.onChange(ta.value)});
  sc.addEventListener('scroll',()=>{gut.scrollTop=sc.scrollTop});
  ta.addEventListener('keydown',e=>{const v=ta.value,s=ta.selectionStart,en=ta.selectionEnd,mod=e.ctrlKey||e.metaKey;
    if(mod&&e.key==='Enter'){e.preventDefault();(e.shiftKey?o.onSubmit:o.onRun)&&(e.shiftKey?o.onSubmit:o.onRun)();return}
    if(mod&&e.key==='/'){e.preventDefault();const c=lang==='python'?'#':'//';const a=lineStart(v,s);let b=en;if(en>s&&v[en-1]==='\n')b=en-1;const seg=v.slice(a,b),lines=seg.split('\n');const all=lines.every(l=>!l.trim()||l.trimStart().startsWith(c));const out=lines.map(l=>{if(!l.trim())return l;if(all){return l.replace(new RegExp('^(\\s*)'+c.replace('/','\\/')+' ?'),'$1')}const ind=l.match(/^\s*/)[0];return ind+c+' '+l.slice(ind.length)}).join('\n');ins(out,a,b);ta.setSelectionRange(a,a+out.length);return}
    if(e.key==='Tab'){e.preventDefault();const u=unit();if(s===en&&!e.shiftKey){ins(u);return}const a=lineStart(v,s);const seg=v.slice(a,en);const lines=seg.split('\n');const out=lines.map(l=>e.shiftKey?l.replace(new RegExp('^( {1,'+u.length+'}|\\t)'),''):(l.length||lines.length===1?u+l:l)).join('\n');ins(out,a,en);ta.setSelectionRange(a,a+out.length);return}
    if(e.key==='Enter'&&!mod&&!e.shiftKey){e.preventDefault();const a=lineStart(v,s);const line=v.slice(a,s);let ind=line.match(/^[ \t]*/)[0];const prev=v[s-1],next=v[s];const opener=(lang==='python'?/:\s*(#.*)?$/.test(line):false)||/[\[{(]$/.test(line.trimEnd());
      if(prev&&PAIRS[prev]&&PAIRS[prev]===next&&'([{'.includes(prev)){ins('\n'+ind+unit()+'\n'+ind);const p=s+1+ind.length+unit().length;ta.setSelectionRange(p,p);return}
      ins('\n'+ind+(opener?unit():''));return}
    if(e.key==='Backspace'&&s===en&&s>0){const prev=v[s-1],next=v[s];if(PAIRS[prev]&&PAIRS[prev]===next){e.preventDefault();ins('',s-1,s+1);return}
      const a=lineStart(v,s);const pre1=v.slice(a,s);if(pre1.length>0&&/^ +$/.test(pre1)&&pre1.length%unit().length===0){e.preventDefault();ins('',s-unit().length,s);return}}
    if(!mod&&!e.altKey&&s===en){const k=e.key;
      if(CLOSERS.has(k)&&v[s]===k&&(k!=='"'&&k!=="'"||true)){e.preventDefault();ta.setSelectionRange(s+1,s+1);return}
      if(PAIRS[k]){const nx=v[s];const quote=k==='"'||k==="'";if(quote&&/[\w]/.test(v[s-1]||''))return;if(!nx||/[\s)\]};,.:]/.test(nx)){e.preventDefault();ins(k+PAIRS[k]);const p=s+1;ta.setSelectionRange(p,p);return}}}
    else if(!mod&&!e.altKey&&s!==en&&PAIRS[e.key]&&'([{"\''.includes(e.key)){e.preventDefault();const sel=v.slice(s,en);ins(e.key+sel+PAIRS[e.key]);ta.setSelectionRange(s+1,s+1+sel.length)}
  });
  paint();ta.value=o.value||'';paint();
  return{el:ta,getValue:()=>ta.value,setValue(v){ta.value=v;errLine=null;paint()},setLang(l,v){lang=l;if(v!==undefined)ta.value=v;errLine=null;paint()},setError(n){errLine=n||null;paint();if(n){const cs=getComputedStyle(pre);const lh=parseFloat(cs.lineHeight)||22;const y=(n-1)*lh;if(y<sc.scrollTop||y>sc.scrollTop+sc.clientHeight-lh*2)sc.scrollTop=Math.max(0,y-sc.clientHeight/3)}},focus:()=>ta.focus(),setFontSize(px){root.style.fontSize=px+'px';paint()},getLang:()=>lang}
}
A.Editor={create};
})();
