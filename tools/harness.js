/* Web Worker script: runs user JavaScript against a problem's tests. Source of truth for the JS runner;
   tools/build.py embeds it as a string in assets/js/lab/harness-src.js. Also executed under node (vm) for verification. */
'use strict';
var __out=[],__outLen=0;
function fv(v){if(typeof v==='string')return v;try{return JSON.stringify(v,function(k,x){return typeof x==='bigint'?x.toString()+'n':x===undefined?null:(typeof x==='number'&&!isFinite(x))?String(x):x})}catch(e){return String(v)}}
var __con=function(){var s=Array.prototype.map.call(arguments,fv).join(' ');if(__outLen<20000){__out.push(s);__outLen+=s.length+1}};
console.log=console.info=console.warn=console.error=console.debug=__con;
function Rng(seed){var a=seed>>>0;return{u:function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296},ri:function(lo,hi){return lo+Math.floor(this.u()*(hi-lo+1))}}}
function gen(s){var k=s.$gen,r=Rng(s.seed==null?1:s.seed),n=s.n==null?10:s.n,lo=s.lo==null?0:s.lo,hi=s.hi==null?100:s.hi,i,a=[];
  if(k==='ints'){for(i=0;i<n;i++)a.push(r.ri(lo,hi));return a}
  if(k==='sorted'){for(i=0;i<n;i++)a.push(r.ri(lo,hi));return a.sort(function(x,y){return x-y})}
  if(k==='perm'||k==='permdup'){for(i=1;i<=n;i++)a.push(i);for(i=n-1;i>0;i--){var j=r.ri(0,i),t=a[i];a[i]=a[j];a[j]=t}if(k==='permdup')a.push(r.ri(1,n));return a}
  if(k==='grid'){for(i=0;i<s.rows;i++){var row=[];for(var c=0;c<s.cols;c++)row.push(r.ri(0,99)<s.p?1:0);a.push(row)}if(s.free){a[0][0]=0;a[s.rows-1][s.cols-1]=0}return a}
  if(k==='chain'){for(i=0;i<n-1;i++)a.push(i+1);a.push(s.to==null?-1:s.to);return a}
  if(k==='pathcycle'){for(i=1;i<n;i++)a.push([i,i+1]);a.push([1,n]);return a}
  if(k==='trades'){var ts=0,pr=1000;for(i=0;i<n;i++){ts+=r.ri(0,3);pr=Math.max(1,pr+r.ri(-2,2));a.push([ts,pr,r.ri(1,9)])}return a}
  if(k==='floats'){for(i=0;i<n;i++)a.push(r.ri(lo,hi)/s.scale);return a}
  if(k==='toeplitz'){for(i=0;i<n;i++){var rw=[];for(var q=0;q<n;q++)rw.push((i===q?1:0)+0.5/(1+Math.abs(i-q)));a.push(rw)}return a}
  if(k==='seq'){for(i=0;i<n;i++)a.push(i);return a}
  if(k==='str'){var al=s.alpha||'abc',o='';for(i=0;i<n;i++)o+=al[r.ri(0,al.length-1)];return o}
  if(k==='walk'){var v=s.start==null?1000:s.start;for(i=0;i<n;i++){v=Math.max(1,v+r.ri(lo,hi));a.push(v)}return a}
  if(k==='pairs'){for(i=0;i<n;i++)a.push([r.ri(lo,hi),r.ri(lo,hi)]);return a}
  throw new Error('unknown generator '+k)}
function mat(a){if(a&&typeof a==='object'&&!Array.isArray(a)&&a.$gen)return gen(a);if(Array.isArray(a))return a.map(mat);return a}
function plain(v){if(v===undefined)return null;if(typeof v==='bigint')return Number(v);if(typeof v==='number'&&!isFinite(v))return String(v);if(v instanceof Set)return Array.from(v).map(plain).sort();if(v instanceof Map){var o={};v.forEach(function(x,k){o[String(k)]=plain(x)});return o}
  if(ArrayBuffer.isView(v))return Array.prototype.map.call(v,plain);if(Array.isArray(v))return v.map(plain);if(v&&typeof v==='object'){var r={};Object.keys(v).forEach(function(k){r[k]=plain(v[k])});return r}return v}
function eq(a,b,tol){if(typeof a==='number'&&typeof b==='number'){if(Number.isInteger(a)&&Number.isInteger(b))return a===b;return Math.abs(a-b)<=tol*Math.max(1,Math.abs(b))}
  if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every(function(x,i){return eq(x,b[i],tol)});
  if(a&&b&&typeof a==='object'&&typeof b==='object'){var ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(function(k){return k in b&&eq(a[k],b[k],tol)})}
  return a===b}
function key(x){return JSON.stringify(x)}
function norm(v,m){if(m==='outer'&&Array.isArray(v))return v.slice().sort(function(a,b){return key(a)<key(b)?-1:key(a)>key(b)?1:0});if(m==='deep'&&Array.isArray(v))return v.map(function(x){return norm(x,'deep')}).sort(function(a,b){return key(a)<key(b)?-1:key(a)>key(b)?1:0});return v}
function digest(v){var s=JSON.stringify(v),h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return [h,s.length]}
function show(v){var s=fv(v);return s.length<=400?s:s.slice(0,400)+' … ('+s.length+' chars)'}
function errInfo(e,src){var line=null,m=/<anonymous>:(\d+):\d+/.exec(String(e&&e.stack||''));if(m)line=+m[1]-2;var txt=(e&&e.name||'Error')+': '+(e&&e.message||e);if(line&&line>0){var l=src.split('\n')[line-1];if(l!==undefined)txt='Line '+line+': '+txt+'\n    '+l.trim();else line=null}return{err:txt,line:line}}
function load(code,name){if(!/^[A-Za-z_$][\w$]*$/.test(name))throw new Error('bad name');return new Function(code+'\n;return typeof '+name+'!=="undefined"?'+name+':undefined;')()}
onmessage=function(ev){var d=ev.data;
  if(d.kind==='snippet'){__out=[];__outLen=0;var t0=Date.now();try{new Function(d.code)();postMessage({t:'snip',out:__out.join('\n'),ms:Date.now()-t0})}catch(e){var x=errInfo(e,d.code);postMessage({t:'snip',out:__out.join('\n'),err:x.err,line:x.line})}return}
  var spec=d.spec,code=d.code,fn;
  try{fn=load(code,spec.fn)}catch(e){var x=errInfo(e,code);postMessage({t:'fatal',err:x.err,line:x.line,out:''});return}
  if(typeof fn!=='function'){postMessage({t:'fatal',err:'Could not find `'+spec.fn+'`. Keep the function name from the starter code.',line:null,out:''});return}
  var tol=spec.tol==null?1e-6:spec.tol;
  for(var i=0;i<spec.tests.length;i++){var tc=spec.tests[i];__out=[];__outLen=0;var t0=(typeof performance!=='undefined'?performance:Date).now(),res={t:'res',i:i};
    try{var args=mat(JSON.parse(JSON.stringify(tc.a))),got;
      if(spec.cls){var ops=args[0],oa=args[1];var C=load(code,ops[0]);var obj=new C(...oa[0]);got=[null];for(var k=1;k<ops.length;k++){var mn=ops[k];if(typeof obj[mn]!=='function')mn=mn.replace(/_([a-z])/g,function(m,c){return c.toUpperCase()});var r=obj[mn](...oa[k]);got.push(r===undefined?null:r)}}
      else got=fn(...args);
      got=plain(got);var ok,dg;if(tc.eh){dg=digest(got);ok=dg[0]===tc.eh[0]&&dg[1]===tc.eh[1];res.got='(large output, compared by checksum; length '+dg[1]+', expected length '+tc.eh[1]+')'}else{ok=eq(norm(got,spec.unordered),norm(tc.e,spec.unordered),tol);res.got=show(got)}res.ok=ok;res.ms=Math.round(((typeof performance!=='undefined'?performance:Date).now()-t0)*100)/100}
    catch(e){var x=errInfo(e,code);res.ok=false;res.err=x.err;res.line=x.line;res.ms=0}
    res.out=__out.join('\n').slice(0,4000);postMessage(res)}
  postMessage({t:'done'})};
