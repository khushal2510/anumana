/* Simulators page: 15 interactive labs (3D surfaces, Monte Carlo, order book, ...). */
(function(){
const A=window.Anumana;const {$,$$,esc,ST,save}=A;
const GROUPS=[['Probability and statistics',['clt','bayes','kelly','mental']],['Stochastic processes and markets',['gbm','bs','book','mm','frontier']],['Machine learning',['gd','overfit','pca']],['Systems',['pipe','ring','cache']]];
let LABS=null,cur=null;
A.pages.sims={
 async render(parts,root){
  document.title='Simulators · Anumāna';$('#crumb').innerHTML='<a href="#/">Home</a><span>/</span><b>Simulators</b>';
  await A.loadScript('sims/labs-html.js');await A.loadScript('sims/legacy.js');
  const L=A.LABHTML,by=Object.fromEntries(L.map(l=>[l.id,l]));
  root.innerHTML=`<div class="phead"><div class="kicker">Practice<i></i>${L.length} simulators</div><h1>Simulators</h1><p>Move a slider, predict what happens, then check. Every simulator is a concept from the lessons made tangible. Drag a 3D surface to rotate it.</p></div>
  <div class="simtabs">${GROUPS.map(([g,ids])=>`<div class="sg"><small>${esc(g)}</small><div>${ids.map(i=>`<button class="btn" data-l="${i}">${esc(by[i].name)}</button>`).join('')}</div></div>`).join('')}</div>
  <div id="labs">${L.map(l=>l.html).join('')}</div>`;
  LABS=A.sims.init(root);
  const inited={};
  const select=id=>{if(!LABS[id])id='clt';cur=id;LABS.__cur=id;$$('.lab',root).forEach(l=>l.classList.toggle('on',l.id==='lab-'+id));$$('.simtabs .btn',root).forEach(b=>b.classList.toggle('on',b.dataset.l===id));
    requestAnimationFrame(()=>{if(!inited[id]){inited[id]=1;LABS[id].init&&LABS[id].init()}LABS[id].draw();A.katex($('#lab-'+id,root))});
    if(parts[0]!==id)history.replaceState(null,'','#/sims/'+id);parts[0]=id;ST.lastSim=id;save()};
  $$('.simtabs .btn',root).forEach(b=>b.onclick=()=>{if(cur&&LABS[cur]&&LABS[cur].stop)LABS[cur].stop();select(b.dataset.l)});
  A.onTheme(()=>{if(cur&&inited[cur])LABS[cur].draw()});
  let rz;const onrz=()=>{clearTimeout(rz);rz=setTimeout(()=>{if(cur&&inited[cur])LABS[cur].draw()},120)};addEventListener('resize',onrz);A.onDispose(()=>removeEventListener('resize',onrz));
  select(parts[0]&&by[parts[0]]?parts[0]:(ST.lastSim&&by[ST.lastSim]?ST.lastSim:'clt'));
 },
 dispose(){if(LABS&&LABS.__dispose)LABS.__dispose();LABS=null;cur=null}
};
})();
