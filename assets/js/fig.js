/* Fig: declarative live figures.  <fig data-w="name">caption html</fig> mounts Anumana.widgets[name].
   def = {title, sub, h, animate, play, controls[], init(S,api), draw(g,S,api), readouts(S), actions{}, pointer{down,move,up}, drag} */
(function(){
'use strict';
const A=window.Anumana;const {$,$$,esc,clamp,hexA,fit}=A;
const widgets=A.widgets={};
const def=(name,d)=>{widgets[name]=d};
function niceTicks(lo,hi,n){n=n||5;const span=hi-lo||1;const raw=span/n;const p=Math.pow(10,Math.floor(Math.log10(raw)));const f=raw/p;const s=(f<1.5?1:f<3?2:f<7?5:10)*p;const out=[];for(let v=Math.ceil(lo/s-1e-9)*s;v<=hi+1e-9;v+=s)out.push(+v.toFixed(12));return out}
const short=v=>{const a=Math.abs(v);if(a>=1e6)return (v/1e6).toFixed(1)+'M';if(a>=1e4)return (v/1e3).toFixed(0)+'k';if(a>=1000)return (v/1e3).toFixed(1)+'k';if(a>=100)return v.toFixed(0);if(a>=10)return v.toFixed(1).replace(/\.0$/,'');if(a>=1)return v.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');if(a===0)return '0';return v.toFixed(3).replace(/0+$/,'').replace(/\.$/,'')};
/* plot frame: grid, ticks, axes; returns mappers */
function plot(g,xr,yr,o){o=o||{};const C=A.COL,x=g.x,W=g.w,H=g.h;const pad=o.pad||{l:o.yl?50:42,r:14,t:14,b:o.xl?38:28};
  const X=v=>pad.l+(v-xr[0])/(xr[1]-xr[0])*(W-pad.l-pad.r),Y=v=>H-pad.b-(v-yr[0])/(yr[1]-yr[0])*(H-pad.t-pad.b);
  const iX=px=>xr[0]+(px-pad.l)/(W-pad.l-pad.r)*(xr[1]-xr[0]),iY=py=>yr[0]+(H-pad.b-py)/(H-pad.t-pad.b)*(yr[1]-yr[0]);
  x.save();x.lineWidth=1;x.font='11px '+A.MONO;
  if(!o.nogrid){const xt=o.xt||niceTicks(xr[0],xr[1],o.nx||6),yt=o.yt||niceTicks(yr[0],yr[1],o.ny||5);
    x.strokeStyle=hexA(C.line,.9);x.fillStyle=C.fg3;x.beginPath();xt.forEach(v=>{const p=Math.round(X(v))+.5;x.moveTo(p,pad.t);x.lineTo(p,H-pad.b)});yt.forEach(v=>{const p=Math.round(Y(v))+.5;x.moveTo(pad.l,p);x.lineTo(W-pad.r,p)});x.stroke();
    x.textAlign='center';xt.forEach(v=>x.fillText((o.xf||short)(v),X(v),H-pad.b+15));x.textAlign='right';yt.forEach(v=>x.fillText((o.yf||short)(v),pad.l-7,Y(v)+4))}
  x.strokeStyle=C.line2;x.beginPath();x.moveTo(pad.l+.5,pad.t);x.lineTo(pad.l+.5,H-pad.b+.5);x.lineTo(W-pad.r,H-pad.b+.5);x.stroke();
  if(o.zero!==false&&yr[0]<0&&yr[1]>0){x.strokeStyle=hexA(C.fg3,.5);x.beginPath();x.moveTo(pad.l,Math.round(Y(0))+.5);x.lineTo(W-pad.r,Math.round(Y(0))+.5);x.stroke()}
  x.fillStyle=C.fg3;x.font='11.5px '+A.UI;if(o.xl){x.textAlign='center';x.fillText(o.xl,(pad.l+W-pad.r)/2,H-6)}if(o.yl){x.save();x.translate(12,(pad.t+H-pad.b)/2);x.rotate(-Math.PI/2);x.textAlign='center';x.fillText(o.yl,0,0);x.restore()}
  x.restore();return{X,Y,iX,iY,pad,x,W,H}}
function clip(P){const{x,pad,W,H}=P;x.save();x.beginPath();x.rect(pad.l,pad.t-2,W-pad.l-pad.r,H-pad.t-pad.b+4);x.clip()}
function curve(P,fn,xr,color,w,n,dash){const{x,X,Y}=P;n=n||240;x.save();clip(P);x.strokeStyle=color;x.lineWidth=w||2;x.lineJoin='round';if(dash)x.setLineDash(dash);x.beginPath();let pen=false;for(let i=0;i<=n;i++){const v=xr[0]+(xr[1]-xr[0])*i/n,y=fn(v);if(!Number.isFinite(y)){pen=false;continue}if(!pen){x.moveTo(X(v),Y(y));pen=true}else x.lineTo(X(v),Y(y))}x.stroke();x.restore()}
function poly(P,xs,ys,color,w,dash){const{x,X,Y}=P;x.save();clip(P);x.strokeStyle=color;x.lineWidth=w||2;x.lineJoin='round';if(dash)x.setLineDash(dash);x.beginPath();xs.forEach((v,i)=>i?x.lineTo(X(v),Y(ys[i])):x.moveTo(X(v),Y(ys[i])));x.stroke();x.restore()}
function area(P,fn,xr,y0,color,n){const{x,X,Y}=P;n=n||200;x.save();clip(P);x.fillStyle=color;x.beginPath();x.moveTo(X(xr[0]),Y(y0));for(let i=0;i<=n;i++){const v=xr[0]+(xr[1]-xr[0])*i/n;x.lineTo(X(v),Y(fn(v)))}x.lineTo(X(xr[1]),Y(y0));x.closePath();x.fill();x.restore()}
function dot(x,px,py,r,color,ring){x.beginPath();x.arc(px,py,r,0,7);x.fillStyle=color;x.fill();if(ring){x.lineWidth=2;x.strokeStyle=ring;x.stroke()}}
function text(x,s,px,py,color,size,align,font){x.font=(size||11.5)+'px '+(font||A.UI);x.fillStyle=color;x.textAlign=align||'left';x.fillText(s,px,py)}
function arrow(x,x0,y0,x1,y1,color,w){const a=Math.atan2(y1-y0,x1-x0),h=8;x.save();x.strokeStyle=color;x.fillStyle=color;x.lineWidth=w||2;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-h*Math.cos(a-.4),y1-h*Math.sin(a-.4));x.lineTo(x1-h*Math.cos(a+.4),y1-h*Math.sin(a+.4));x.closePath();x.fill();x.restore()}
function legend(x,items,px,py){x.font='12px '+A.UI;let cx=px;items.forEach(([c,l])=>{x.fillStyle=c;x.fillRect(cx,py-8,10,3);x.fillStyle=A.COL.fg2;x.textAlign='left';x.fillText(l,cx+15,py-4);cx+=22+x.measureText(l).width+12})}
function hist(data,lo,hi,bins){const h=new Array(bins).fill(0);const bw=(hi-lo)/bins;data.forEach(v=>{const i=Math.floor((v-lo)/bw);if(i>=0&&i<bins)h[i]++});return h}
A.plot={niceTicks,short,plot,clip,curve,poly,area,dot,text,arrow,legend,hist};

function ctlHTML(c,id){
  if(c.type==='button')return`<div class="ctl btns"><button class="btn sm" data-act="${c.action}">${esc(c.label)}</button></div>`;
  if(c.type==='buttons')return`<div class="ctl btns">${c.items.map(b=>`<button class="btn sm ${b.pri?'pri':''}" data-act="${b.action}">${esc(b.label)}</button>`).join('')}</div>`;
  if(c.type==='select')return`<label class="ctl"><span class="cl">${esc(c.label)}</span><select data-c="${c.id}">${c.options.map(o=>`<option value="${esc(o[0])}"${String(o[0])===String(c.value)?' selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`;
  if(c.type==='toggle')return`<label class="ctl tgl"><input type="checkbox" data-c="${c.id}"${c.value?' checked':''}><span class="cl">${esc(c.label)}</span></label>`;
  if(c.type==='seg')return`<div class="ctl"><span class="cl">${esc(c.label)}</span><div class="seg" data-c="${c.id}">${c.options.map(o=>`<button type="button" data-v="${esc(o[0])}" class="${String(o[0])===String(c.value)?'on':''}">${esc(o[1])}</button>`).join('')}</div></div>`;
  return`<label class="ctl"><span class="cl">${esc(c.label)}<output></output></span><input type="range" data-c="${c.id}" min="${c.min}" max="${c.max}" step="${c.step||1}" value="${c.value}"></label>`}
function mountFig(el){
  const name=el.dataset.w,d=widgets[name];if(!d){el.outerHTML=`<div class="note pit"><b>Missing widget</b><p>${esc(name)}</p></div>`;return}
  const cap=el.innerHTML.trim();const ctls=(typeof d.controls==='function'?d.controls():d.controls)||[];const h=d.h||300;
  const fig=document.createElement('figure');fig.className='fig';
  fig.innerHTML=`<div class="fh"><div class="ft"><b>${esc(el.dataset.title||d.title||name)}</b>${d.sub?`<span>${esc(d.sub)}</span>`:''}</div>${d.play?`<button class="btn sm" data-act="__play" aria-label="Pause">${A.ICON.pause} Pause</button>`:''}<button class="btn sm ghost ic" data-act="__reset" aria-label="Reset" title="Reset">${A.ICON.reset}</button></div><div class="fstage${d.drag?' drag':''}"><canvas height="${h}" role="img" aria-label="${esc(d.title||name)}"></canvas></div>${d.readouts?'<div class="readouts"></div>':''}${ctls.length?`<div class="ctls">${ctls.map(ctlHTML).join('')}</div>`:''}${cap?`<figcaption>${cap}</figcaption>`:''}`;
  el.replaceWith(fig);
  const cv=$('canvas',fig),S={t:0,playing:true};const api={fig,cv,redraw,set,ctl:id=>$(`[data-c="${id}"]`,fig),S,A,g:null};
  const raw={};
  function readCtl(c){const e=$(`[data-c="${c.id}"]`,fig);if(!e)return;let v;if(c.type==='toggle')v=e.checked;else if(c.type==='select')v=e.value;else if(c.type==='seg')v=$('.on',e)?.dataset.v;else{const r=+e.value;raw[c.id]=r;v=c.map?c.map(r):r;const p=(r-c.min)/(c.max-c.min)*100;e.style.setProperty('--p',p+'%');const o=$('output',e.parentElement);if(o)o.textContent=c.fmt?c.fmt(v):A.plot.short(v)}S[c.id]=v}
  function set(id,v){const c=ctls.find(c=>c.id===id);if(!c)return;const e=$(`[data-c="${id}"]`,fig);if(c.type==='toggle')e.checked=!!v;else if(c.type==='select')e.value=v;else if(c.type==='seg')$$('button',e).forEach(b=>b.classList.toggle('on',b.dataset.v===String(v)));else e.value=c.inv?c.inv(v):v;readCtl(c);redraw()}
  ctls.forEach(c=>{if(!c.id||c.type==='button'||c.type==='buttons')return;readCtl(c);const e=$(`[data-c="${c.id}"]`,fig);if(c.type==='seg'){$$('button',e).forEach(b=>b.onclick=()=>{$$('button',e).forEach(x=>x.classList.toggle('on',x===b));readCtl(c);d.onChange&&d.onChange(c.id,S,api);redraw()})}else e.addEventListener(c.type==='range'?'input':'change',()=>{readCtl(c);d.onChange&&d.onChange(c.id,S,api);redraw()})});
  $$('[data-act]',fig).forEach(b=>b.onclick=()=>{const a=b.dataset.act;if(a==='__reset'){ctls.forEach(c=>{if(!c.id||c.type==='button'||c.type==='buttons')return;const e=$(`[data-c="${c.id}"]`,fig);if(c.type==='toggle')e.checked=!!c.value;else if(c.type==='select')e.value=c.value;else if(c.type==='seg')$$('button',e).forEach(x=>x.classList.toggle('on',x.dataset.v===String(c.value)));else e.value=c.value;readCtl(c)});S.t=0;d.init&&d.init(S,api);redraw()}else if(a==='__play'){S.playing=!S.playing;b.innerHTML=S.playing?A.ICON.pause+' Pause':A.ICON.play+' Play';if(S.playing)loop()}else{d.actions&&d.actions[a]&&d.actions[a](S,api);redraw()}});
  d.init&&d.init(S,api);
  function redraw(){if(!cv.isConnected)return;const g=fit(cv,h);g.t=S.t;api.g=g;g.x.clearRect(0,0,g.w,g.h);try{d.draw(g,S,api)}catch(e){console.error(name,e)}if(d.readouts){const r=d.readouts(S,api);if(r)A.readout($('.readouts',fig),r)}}
  /* pointer interaction */
  if(d.pointer){const P=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};let down=false;
    cv.addEventListener('pointerdown',e=>{down=true;cv.setPointerCapture(e.pointerId);d.pointer.down&&d.pointer.down(P(e),S,api);redraw()});
    cv.addEventListener('pointermove',e=>{if(down||d.pointer.hover){d.pointer.move&&d.pointer.move(P(e),S,api,down);redraw()}});
    const up=e=>{if(!down)return;down=false;d.pointer.up&&d.pointer.up(P(e),S,api);redraw()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up)}
  /* visibility + animation */
  let vis=true,raf=0,last=0;function loop(){cancelAnimationFrame(raf);if(!d.animate||!vis||!S.playing||A.reduced&&!d.forceAnimate)return;raf=requestAnimationFrame(ts=>{const dt=Math.min(.05,(ts-last)/1000||.016);last=ts;S.t+=dt;api.dt=dt;d.tick&&d.tick(S,dt,api);redraw();loop()})}
  const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){last=performance.now();redraw();loop()}else cancelAnimationFrame(raf)});io.observe(fig);
  const ro=new ResizeObserver(()=>redraw());ro.observe(fig);
  A.onTheme(redraw);A.onDispose(()=>{cancelAnimationFrame(raf);io.disconnect();ro.disconnect()});
  redraw();return api}
A.mountFig=mountFig;A.defFig=def;
})();
