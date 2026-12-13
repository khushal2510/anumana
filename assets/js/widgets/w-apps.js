/* Markets, ML and systems figures. */
(function(){
const A=window.Anumana,D=A.defFig,P=A.plot,{hexA}=A;
const R=(id,label,min,max,value,o)=>Object.assign({id,type:'range',label,min,max,step:1,value},o||{});
D('orderbook',{title:'Reading an order book',sub:'A market order eats liquidity level by level, so large orders pay more',h:320,
 controls:[R('q','Market order size',1,150,25,{fmt:v=>v+' lots'}),{id:'side',type:'seg',label:'Side',value:'buy',options:[['buy','Buy'],['sell','Sell']]}],
 init(S){const r=A.rnd;S.bid=[];S.ask=[];for(let i=1;i<=10;i++){S.bid.push([100-i*.1,Math.round(8+r.u()*30)]);S.ask.push([100+i*.1,Math.round(8+r.u()*30)])}},
 draw(g,S){const C=A.COL,x=g.x;const all=[...S.bid,...S.ask];const mx=Math.max(...all.map(v=>v[1]))*1.15;const p=P.plot(g,[98.8,101.2],[0,mx],{xl:'price',xf:v=>v.toFixed(1),yl:'resting size'});const bw=p.X(100.1)-p.X(100)-3;
  const book=S.side==='buy'?S.ask:S.bid;let q=S.q,cost=0,fill=0;const used=book.map(([pr,sz])=>{const t=Math.min(sz,q);q-=t;fill+=t;cost+=t*pr;return t});
  S.bid.forEach(([pr,sz],i)=>{x.fillStyle=hexA(C.gain,S.side==='sell'&&used[i]>0?.95:.4);x.fillRect(p.X(pr)-bw/2,p.Y(sz),bw,p.Y(0)-p.Y(sz))});S.ask.forEach(([pr,sz],i)=>{x.fillStyle=hexA(C.loss,S.side==='buy'&&used[i]>0?.95:.4);x.fillRect(p.X(pr)-bw/2,p.Y(sz),bw,p.Y(0)-p.Y(sz))});
  const used2=book.map((b,i)=>used[i]);used2.forEach((t,i)=>{if(t>0){x.fillStyle=C.warn;const[pr]=book[i];x.fillRect(p.X(pr)-bw/2,p.Y(t),bw,p.Y(0)-p.Y(t))}});
  const mid=(S.bid[0][0]+S.ask[0][0])/2;S.avg=fill?cost/fill:0;S.fill=fill;S.slip=(S.side==='buy'?S.avg-mid:mid-S.avg);S.last=fill?book[used.map((t,i)=>t>0?i:-1).filter(i=>i>=0).pop()][0]:mid;S.mid=mid},
 readouts(S){return[['Mid price',S.mid.toFixed(3)],['Filled',S.fill+' of '+S.q],['Average price',S.avg.toFixed(3),'a'],['Slippage vs mid',(S.slip*100).toFixed(1)+' cents',S.slip>.15?'r':'g'],['Levels walked',Math.max(0,Math.round((Math.abs(S.last-S.mid)-.05)/.1)+1)]]}});
D('payoff',{title:'Option payoff at expiry',sub:'Combine legs to see classic strategies',h:320,
 controls:[{id:'strat',type:'select',label:'Strategy',value:'call',options:[['call','Long call'],['put','Long put'],['straddle','Long straddle'],['spread','Bull call spread'],['strangle','Short strangle'],['cc','Covered call']]},R('K','Strike',70,130,100,{fmt:v=>v}),R('w','Width',5,30,10,{fmt:v=>v}),R('prem','Premium paid per option',1,15,5,{fmt:v=>v})],
 draw(g,S){const C=A.COL,x=g.x,K=S.K,w=S.w,pr=S.prem;const c=(s,k)=>Math.max(0,s-k),pu=(s,k)=>Math.max(0,k-s);
  const f={call:s=>c(s,K)-pr,put:s=>pu(s,K)-pr,straddle:s=>c(s,K)+pu(s,K)-2*pr,spread:s=>c(s,K)-c(s,K+w)-pr*.55,strangle:s=>-(c(s,K+w)+pu(s,K-w))+pr*1.6,cc:s=>(s-100)-c(s,K)+pr}[S.strat];
  const ys=Array.from({length:61},(_,i)=>f(70+i));const lo=Math.min(...ys),hi=Math.max(...ys),pad=(hi-lo)*.15+3;const p=P.plot(g,[70,130],[lo-pad,hi+pad],{xl:'price at expiry',yl:'profit'});
  P.area(p,s=>Math.max(0,f(s)),[70,130],0,hexA(C.gain,.2),120);P.area(p,s=>Math.min(0,f(s)),[70,130],0,hexA(C.loss,.2),120);P.curve(p,f,[70,130],C.accent,2.8,300);
  const be=[];for(let s=70;s<130;s+=.05){if(f(s)*f(s+.05)<0)be.push(s)}be.forEach(b=>P.dot(x,p.X(b),p.Y(0),5,C.warn,C.bg));S.be=be;S.max=hi;S.min=lo},
 readouts(S){return[['Max profit',S.max>=60?'unbounded (in window)':S.max.toFixed(1),'g'],['Max loss',S.min<=-60?'large':S.min.toFixed(1),'r'],['Break-even',S.be.map(b=>b.toFixed(1)).join(' and ')||'none','a']]}});
D('bond',{title:'Bond price and yield',sub:'Price moves opposite to yield; long bonds move more (duration)',h:320,
 controls:[R('c','Coupon',0,10,4,{fmt:v=>v+'%'}),R('T','Years to maturity',1,30,10,{fmt:v=>v}),R('y','Yield',1,15,4,{fmt:v=>v+'%'})],
 draw(g,S){const C=A.COL,x=g.x;const pv=(y,T,c)=>{y/=100;let s=0;for(let t=1;t<=T;t++)s+=c/Math.pow(1+y,t);return s+100/Math.pow(1+y,T)};const p=P.plot(g,[.5,15],[40,200],{xl:'yield (%)',yl:'price per 100'});
  [[S.T,C.accent,'T='+S.T],[2,C.fg3,'2y'],[30,C.warn,'30y']].forEach(([T,col,l])=>P.curve(p,y=>pv(y,T,S.c),[.5,15],col,T===S.T?2.8:1.4,100,T===S.T?null:[4,4]));
  const price=pv(S.y,S.T,S.c);P.dot(x,p.X(S.y),p.Y(price),6,C.accent,C.bg);S.price=price;const h=.01;S.dur=-(pv(S.y+h,S.T,S.c)-pv(S.y-h,S.T,S.c))/(2*h)/price*100;S.dv01=Math.abs(pv(S.y+.01,S.T,S.c)-price)},
 readouts(S){return[['Price',S.price.toFixed(2),'a'],['Trades at',S.price>100.01?'premium':S.price<99.99?'discount':'par'],['Modified duration',S.dur.toFixed(2)+' yr'],['Price change per +1bp',(-S.dv01).toFixed(3)]]}});
D('kmeans',{title:'k-means clustering',sub:'Click to add points. Step through assign and update',h:320,
 controls:[R('k','Clusters k',1,6,3,{fmt:v=>v}),{id:'b',type:'buttons',items:[{label:'Step',action:'step',pri:true},{label:'Run to convergence',action:'run'},{label:'Random data',action:'data'},{label:'Re-seed centres',action:'seed'}]}],
 init(S){const r=A.rnd,cs=[[2,2],[7,3],[4,7.5]];S.pts=[];for(let i=0;i<90;i++){const c=cs[i%3];S.pts.push([c[0]+r.n()*.9,c[1]+r.n()*.9])}S.ph=0;S.it=0;S.lab=null;S.cen=null;S.seed=1},
 actions:{data(S){const r=A.rnd,n=2+Math.floor(r.u()*3);const cs=Array.from({length:n},()=>[1+r.u()*8,1+r.u()*8]);S.pts=[];for(let i=0;i<100;i++){const c=cs[i%n];S.pts.push([c[0]+r.n()*.8,c[1]+r.n()*.8])}S.cen=null;S.lab=null;S.it=0;S.ph=0},seed(S){S.cen=null;S.lab=null;S.it=0;S.ph=0},
  step(S){km(S)},run(S){for(let i=0;i<40;i++){km(S);if(S.done)break}}},
 onChange(id,S){if(id==='k'){S.cen=null;S.lab=null;S.it=0;S.ph=0}},
 draw(g,S){const C=A.COL,x=g.x;const p=P.plot(g,[0,10],[0,10],{});S.p=p;S.pts.forEach((v,i)=>P.dot(x,p.X(v[0]),p.Y(v[1]),3.6,S.lab?hexA(C.cat[S.lab[i]%6],.8):hexA(C.fg2,.7)));
  if(S.cen)S.cen.forEach((c,i)=>{x.beginPath();x.arc(p.X(c[0]),p.Y(c[1]),9,0,7);x.fillStyle=C.cat[i%6];x.fill();x.lineWidth=2.5;x.strokeStyle=C.bg;x.stroke()});
  if(S.cen&&S.lab){let w=0;S.pts.forEach((v,i)=>{const c=S.cen[S.lab[i]];w+=(v[0]-c[0])**2+(v[1]-c[1])**2});S.wcss=w}},
 readouts(S){return[['Iteration',S.it],['Within-cluster sum of squares',S.wcss!==undefined?S.wcss.toFixed(1):'-','a'],['State',S.done?'converged: assignments stopped changing':'press Step']]},
 pointer:{down(q,S){S.pts.push([S.p.iX(q.x),S.p.iY(q.y)]);S.lab=null;S.done=false}}});
function km(S){const k=S.k;if(!S.cen){const idx=[...S.pts.keys()].sort(()=>A.rnd.u()-.5).slice(0,k);S.cen=idx.map(i=>S.pts[i].slice());S.lab=null;S.done=false;S.it=0;return}
 const old=S.lab;S.lab=S.pts.map(v=>{let b=0,bd=1e9;S.cen.forEach((c,i)=>{const d=(v[0]-c[0])**2+(v[1]-c[1])**2;if(d<bd){bd=d;b=i}});return b});
 S.cen=S.cen.map((c,i)=>{const m=S.pts.filter((_,j)=>S.lab[j]===i);return m.length?[m.reduce((a,v)=>a+v[0],0)/m.length,m.reduce((a,v)=>a+v[1],0)/m.length]:c});S.it++;S.done=!!old&&old.every((v,i)=>v===S.lab[i])}
D('logistic',{title:'Logistic regression',sub:'Gradient descent bends the sigmoid to separate the classes; watch the loss fall',h:320,animate:true,play:true,
 controls:[R('lr','Learning rate',1,60,12,{map:v=>v/20,fmt:v=>v.toFixed(2)}),R('sep','Class separation',1,40,18,{map:v=>v/10,fmt:v=>v.toFixed(1)}),{id:'b',type:'button',label:'New data',action:'data'}],
 init(S){gen(S)},onChange(id,S){if(id==='sep')gen(S)},actions:{data(S){gen(S)}},
 tick(S){for(let i=0;i<3;i++){let gw=0,gb=0,L=0;S.X.forEach((v,k)=>{const z=S.w*v+S.b,pz=1/(1+Math.exp(-z)),e=pz-S.Y[k];gw+=e*v;gb+=e;L-=S.Y[k]*Math.log(pz+1e-12)+(1-S.Y[k])*Math.log(1-pz+1e-12)});const n=S.X.length;S.w-=S.lr*gw/n;S.b-=S.lr*gb/n;S.L=L/n;S.hist.push(S.L);if(S.hist.length>200)S.hist.shift()}},
 draw(g,S){const C=A.COL,x=g.x;const p=P.plot(g,[-5,5],[-.1,1.1],{yf:v=>v.toFixed(1)});S.X.forEach((v,k)=>P.dot(x,p.X(v),p.Y(S.Y[k]),4,hexA(S.Y[k]?C.gain:C.loss,.8)));P.curve(p,t=>1/(1+Math.exp(-(S.w*t+S.b))),[-5,5],C.accent,2.8,200);
  x.strokeStyle=hexA(C.fg3,.7);x.setLineDash([4,4]);const db=-S.b/S.w;if(Number.isFinite(db)&&Math.abs(db)<5){x.beginPath();x.moveTo(p.X(db),p.pad.t);x.lineTo(p.X(db),g.h-p.pad.b);x.stroke()}x.setLineDash([]);
  const q=[g.w-150,10,136,56];x.fillStyle=hexA(C.bg,.8);x.fillRect(...q);x.strokeStyle=C.line;x.strokeRect(...q);P.text(x,'training loss',q[0]+8,q[1]+14,C.fg3,11);const h=S.hist,mx=Math.max(...h,.1);x.strokeStyle=C.warn;x.lineWidth=1.8;x.beginPath();h.forEach((v,i)=>{const px=q[0]+8+i/Math.max(1,h.length-1)*120,py=q[1]+q[3]-6-v/mx*34;i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()},
 readouts(S){return[['Weight w',S.w.toFixed(2)],['Bias b',S.b.toFixed(2)],['Loss (log-loss)',(S.L||0).toFixed(3),'a'],['Boundary at x =',(-S.b/S.w).toFixed(2)]]}});
function gen(S){const r=A.rnd,s=S.sep!==undefined?S.sep:1.8;S.X=[];S.Y=[];for(let i=0;i<60;i++){const y=i%2;S.Y.push(y);S.X.push((y?1:-1)*s*.6+r.n()*1.1)}S.w=0;S.b=0;S.L=Math.log(2);S.hist=[]}
D('floatbits',{title:'How a double is stored',sub:'Type a number; see its 64 bits and the error that comes with them',h:210,
 controls:[{id:'v',type:'select',label:'Value',value:'0.1',options:[['0.1','0.1'],['0.2','0.2'],['0.3','0.3'],['1','1'],['0.5','0.5'],['3.14159265358979','π ≈'],['16777217','16777217 (2²⁴ + 1)'],['1e16','1e16'],['-2.5','−2.5']]},{id:'cmp',type:'toggle',label:'Also show 0.1 + 0.2',value:false}],
 draw(g,S){const C=A.COL,x=g.x;const val=S.cmp?0.1+0.2:+S.v;const b=new DataView(new ArrayBuffer(8));b.setFloat64(0,val);let bits='';for(let i=0;i<8;i++)bits+=b.getUint8(i).toString(2).padStart(8,'0');S.bits=bits;S.val=val;
  const cs=Math.min(14,(g.w-20)/65);const ox=(g.w-cs*65)/2;const seg=[[0,1,C.loss,'sign'],[1,12,C.warn,'exponent (11)'],[12,64,C.accent,'fraction / mantissa (52)']];
  for(let i=0;i<64;i++){const s=seg.find(s=>i>=s[0]&&i<s[1]);const px=ox+i*cs+(i>=1?cs*.5:0)+(i>=12?cs*.5:0);x.fillStyle=hexA(s[2],bits[i]==='1'?.9:.18);x.beginPath();x.roundRect(px,40,cs-1.5,34,3);x.fill();x.fillStyle=bits[i]==='1'?C.bg:C.fg3;x.font='500 10px '+A.MONO;x.textAlign='center';x.fillText(bits[i],px+cs/2-.7,61)}
  seg.forEach(([a,b2,c,l])=>{const x0=ox+a*cs+(a>=1?cs*.5:0)+(a>=12?cs*.5:0),x1=ox+b2*cs+(b2>=1?cs*.5:0)+(b2>=12?cs*.5:0);x.strokeStyle=c;x.lineWidth=2;x.beginPath();x.moveTo(x0,84);x.lineTo(x1-3,84);x.stroke();P.text(x,l,(x0+x1)/2,102,c,11.5,'center')});
  P.text(x,'exact stored value:  '+val.toPrecision(21).replace(/0+$/,''),ox,140,C.fg,13,'left',A.MONO);const eps=Math.pow(2,Math.floor(Math.log2(Math.abs(val)||1))-52);P.text(x,'spacing between neighbouring doubles here: '+eps.toExponential(2),ox,164,C.fg2,12.5,'left',A.MONO);if(S.cmp)P.text(x,'0.1 + 0.2 === 0.3 → '+(0.1+0.2===0.3)+'   (compare with a tolerance instead)',ox,188,C.loss,12.5,'left',A.MONO)},
 readouts(S){const e=parseInt(S.bits.slice(1,12),2);return[['Sign',S.bits[0]==='1'?'−':'+'],['Exponent (biased)',e+' → 2^'+(e-1023)],['Value',S.val.toPrecision(17),'a']]}});
D('structpad',{title:'Struct layout and padding',sub:'Field order changes size; size changes how many fit in a cache line',h:250,
 controls:[{id:'ord',type:'select',label:'Field order',value:'bad',options:[['bad','char, double, char, int'],['good','double, int, char, char (largest first)'],['pack','packed (no padding, may be slow or UB)']]}],
 draw(g,S){const C=A.COL,x=g.x;const F={bad:[['char',1],['double',8],['char',1],['int',4]],good:[['double',8],['int',4],['char',1],['char',1]],pack:[['char',1],['double',8],['char',1],['int',4]]}[S.ord];let off=0,cells=[];let maxa=1;F.forEach(([n,sz])=>{const al=S.ord==='pack'?1:sz;maxa=Math.max(maxa,al);while(off%al){cells.push(['pad',off,1]);off++}cells.push([n,off,sz]);off+=sz});if(S.ord!=='pack')while(off%maxa){cells.push(['pad',off,1]);off++}S.size=off;S.used=F.reduce((a,f)=>a+f[1],0);
  const cs=Math.min(40,(g.w-24)/Math.max(16,off));const ox=12;cells.forEach(([n,o,sz])=>{const col=n==='pad'?hexA(C.loss,.35):n==='double'?C.accent:n==='int'?C.gain:C.warn;x.fillStyle=col;x.beginPath();x.roundRect(ox+o*cs+1,50,sz*cs-2,50,4);x.fill();if(sz*cs>26){x.fillStyle=n==='pad'?C.loss:C.bg;x.font='500 11px '+A.MONO;x.textAlign='center';x.fillText(n==='pad'?'pad':n,ox+o*cs+sz*cs/2,79)}});
  for(let i=0;i<=off;i+=Math.max(1,Math.ceil(off/16))){P.text(x,i,ox+i*cs,120,C.fg3,10.5,'center',A.MONO)}P.text(x,'byte offset',ox,144,C.fg3,11);P.text(x,`${Math.floor(64/off)} structs per 64-byte cache line`,ox,190,C.fg,14);P.text(x,'alignment rule: a field starts at a multiple of its own size',ox,214,C.fg2,12.5)},
 readouts(S){return[['sizeof',S.size+' bytes','a'],['Useful data',S.used+' bytes'],['Wasted on padding',(S.size-S.used)+' bytes',S.size>S.used?'r':'g']]}});
})();
