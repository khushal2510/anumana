/* Runner: executes user code in Web Workers. JavaScript runs natively; Python runs in Pyodide (WebAssembly CPython, loaded from jsDelivr on first use).
   A runaway program is stopped by terminating its worker (a watchdog per test), so an infinite loop cannot freeze the page. */
(function(){
'use strict';
const A=window.Anumana;
const PYODIDE_URL='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
const PY_WORKER=`
self.emit=function(s){postMessage(JSON.parse(s))};
let py=null;
onmessage=async function(ev){const d=ev.data;
  try{
    if(d.kind==='init'){importScripts('${PYODIDE_URL}pyodide.js');postMessage({t:'status',s:'Downloading Python runtime'});py=await loadPyodide({indexURL:'${PYODIDE_URL}'});postMessage({t:'status',s:'Starting Python'});py.runPython(d.harness);postMessage({t:'ready'});return}
    if(d.code&&/\\b(import|from)\\s+(numpy|scipy|pandas)/.test(d.code)){postMessage({t:'status',s:'Loading numpy'});await py.loadPackagesFromImports(d.code)}
    postMessage({t:'start'});
    if(d.kind==='tests')py.globals.get('run_tests')(d.code,JSON.stringify(d.spec));
    else if(d.kind==='snippet')py.globals.get('run_snippet')(d.code);
  }catch(e){postMessage({t:'fatal',err:'Runtime error: '+(e&&e.message||e),line:null,out:''})}
};`;
let jsW=null,pyW=null,pyReady=null,pyStatus=()=>{};
const blobWorker=src=>new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
function getJs(){if(!jsW)jsW=blobWorker(A.HARNESS_JS);return jsW}
function killJs(){if(jsW){jsW.terminate();jsW=null}}
function killPy(){if(pyW){pyW.terminate();pyW=null;pyReady=null}}
function getPy(onStatus){if(onStatus)pyStatus=onStatus;if(pyReady)return pyReady;pyReady=new Promise((res,rej)=>{let w;try{w=blobWorker(PY_WORKER)}catch(e){rej(e);return}pyW=w;const to=setTimeout(()=>{killPy();rej(new Error('Timed out while loading the Python runtime. Check your connection and try again, or use JavaScript.'))},90000);
  w.onmessage=e=>{const m=e.data;if(m.t==='status')pyStatus(m.s);else if(m.t==='ready'){clearTimeout(to);w.onmessage=null;res(w)}else if(m.t==='fatal'){clearTimeout(to);killPy();rej(new Error('Could not load the Python runtime from cdn.jsdelivr.net ('+String(m.err||'').replace(/^Runtime error: /,'').slice(0,120)+'). It needs internet access the first time you run Python. JavaScript mode works offline.'))}};
  w.onerror=e=>{clearTimeout(to);killPy();rej(new Error('Could not start the Python runtime (it is downloaded from cdn.jsdelivr.net, so it needs internet access). JavaScript mode works offline.'))};
  w.postMessage({kind:'init',harness:A.HARNESS_PY})});pyReady.catch(()=>{pyReady=null});return pyReady}
/* run tests; resolves {fatal?, results[], complete} */
function runTests({lang,code,spec,onResult,onStatus}){
  return new Promise(async resolve=>{const results=[];let w;
    try{w=lang==='python'?await getPy(onStatus):getJs()}catch(e){resolve({fatal:{err:e.message},results,complete:false});return}
    let wd=0,started=false;const limit=spec.limit||(lang==='python'?6000:3000);let cur=0;
    const finish=o=>{clearTimeout(wd);w.onmessage=null;resolve(Object.assign({results,complete:false},o))};
    const arm=()=>{clearTimeout(wd);wd=setTimeout(()=>{const r={i:cur,ok:false,tle:true,err:'Time limit exceeded ('+(limit/1000)+' s). Your solution is too slow for this input size: look for a better algorithm.',ms:limit,out:''};results.push(r);onResult&&onResult(r);lang==='python'?killPy():killJs();resolve({results,complete:false,killed:true})},limit)};
    w.onmessage=e=>{const m=e.data;
      if(m.t==='status'){onStatus&&onStatus(m.s)}
      else if(m.t==='start'){started=true;arm()}
      else if(m.t==='res'){results.push(m);onResult&&onResult(m);cur=m.i+1;arm()}
      else if(m.t==='fatal'){finish({fatal:m})}
      else if(m.t==='done'){finish({complete:true})}};
    w.onerror=e=>{finish({fatal:{err:'Runtime error: '+(e.message||'worker crashed')}})};
    if(lang!=='python')arm();
    w.postMessage({kind:'tests',code,spec})})}
function runSnippet({lang,code,onStatus,limit}){
  return new Promise(async resolve=>{let w;try{w=lang==='python'?await getPy(onStatus):getJs()}catch(e){resolve({err:e.message});return}
    let wd=0;const lim=limit||(lang==='python'?15000:5000);const arm=()=>{clearTimeout(wd);wd=setTimeout(()=>{lang==='python'?killPy():killJs();resolve({err:'Stopped: the program ran for more than '+lim/1000+' s (infinite loop?).'})},lim)};
    w.onmessage=e=>{const m=e.data;if(m.t==='status')onStatus&&onStatus(m.s);else if(m.t==='start')arm();else if(m.t==='snip'){clearTimeout(wd);w.onmessage=null;resolve(m)}else if(m.t==='fatal'){clearTimeout(wd);w.onmessage=null;resolve({err:m.err})}};
    w.onerror=e=>{clearTimeout(wd);resolve({err:e.message||'worker crashed'})};
    if(lang!=='python')arm();w.postMessage({kind:'snippet',code})})}
A.Runner={runTests,runSnippet,warm:(onStatus)=>getPy(onStatus),killAll:()=>{killJs();killPy()}};
})();
