/* Counting, probability and statistics figures. */
(function(){
const A=window.Anumana,D=A.defFig,P=A.plot,{hexA}=A;
const R=(id,label,min,max,value,o)=>Object.assign({id,type:'range',label,min,max,step:1,value},o||{});
const binom=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r)};
D('pascal',{title:"Pascal's triangle and combinations",sub:'Each entry is the sum of the two above; row n holds C(n, k)',h:330,drag:true,
 controls:[R('n','Rows',3,12,8,{fmt:v=>v})],init(S){S.sel=[5,2]},
 draw(g,S){const C=A.COL,x=g.x,n=S.n,cw=Math.min(54,(g.w-20)/(n+1)),rh=(g.h-30)/(n+1);S.cells=[];const [sn,sk]=S.sel;
  for(let r=0;r<n;r++)for(let k=0;k<=r;k++){const cx=g.w/2+(k-r/2)*cw,cy=24+r*rh;S.cells.push([r,k,cx,cy]);const on=r===sn&&k===sk,par=(r===sn+1)&&false;const isParent=sn>0&&r===sn-1&&(k===sk||k===sk-1);
   x.fillStyle=on?C.accent:isParent?hexA(C.gain,.28):hexA(C.fg3,.12);x.beginPath();x.roundRect(cx-cw*.42,cy-rh*.4,cw*.84,rh*.8,6);x.fill();x.fillStyle=on?C.bg:C.fg;x.font='500 '+Math.max(10,Math.min(14,cw*.28))+'px '+A.MONO;x.textAlign='center';x.textBaseline='middle';x.fillText(binom(r,k),cx,cy+1)}x.textBaseline='alphabetic'},
 readouts(S){const[n,k]=S.sel;return[['Selected','C('+n+', '+k+') = '+binom(n,k),'a'],['Meaning',binom(n,k)+' ways to choose '+k+' from '+n],['Row sum','2^'+n+' = '+Math.pow(2,n)],['Parents',n>0?(k>0?binom(n-1,k-1):0)+' + '+(k<n?binom(n-1,k):0):'none']]},
 pointer:{down(q,S){let b=null,bd=26;S.cells.forEach(c=>{const d=Math.hypot(c[2]-q.x,c[3]-q.y);if(d<bd){bd=d;b=c}});if(b)S.sel=[b[0],b[1]]},move(q,S,api,dn){if(dn){let b=null,bd=26;S.cells.forEach(c=>{const d=Math.hypot(c[2]-q.x,c[3]-q.y);if(d<bd){bd=d;b=c}});if(b)S.sel=[b[0],b[1]]}}}});
D('dice',{title:'Sample space of two dice',sub:'Click an outcome to condition on it; choose an event to highlight',h:340,
 controls:[{id:'ev',type:'select',label:'Event A',value:'sum7',options:[['sum7','Sum is 7'],['sum9p','Sum ≥ 9'],['dbl','Doubles'],['one6','At least one 6'],['even','Sum is even']]},{id:'cond',type:'select',label:'Given B',value:'none',options:[['none','(nothing)'],['first6','First die is 6'],['gt7','Sum > 7'],['odd','Sum is odd']]}],
 draw(g,S){const C=A.COL,x=g.x;const f={sum7:(a,b)=>a+b===7,sum9p:(a,b)=>a+b>=9,dbl:(a,b)=>a===b,one6:(a,b)=>a===6||b===6,even:(a,b)=>(a+b)%2===0}[S.ev],h={none:()=>true,first6:(a,b)=>a===6,gt7:(a,b)=>a+b>7,odd:(a,b)=>(a+b)%2===1}[S.cond];
  const s=Math.min((g.w-70)/6,(g.h-50)/6),ox=(g.w-s*6)/2+14,oy=22;let nA=0,nB=0,nAB=0;
  for(let a=1;a<=6;a++)for(let b=1;b<=6;b++){const A_=f(a,b),B_=h(a,b);if(B_)nB++;if(A_)nA++;if(A_&&B_)nAB++;const cx=ox+(b-1)*s,cy=oy+(a-1)*s;x.fillStyle=!B_?hexA(C.fg3,.07):A_?hexA(C.accent,.85):hexA(C.fg3,.22);x.beginPath();x.roundRect(cx+2,cy+2,s-4,s-4,6);x.fill();x.fillStyle=!B_?C.fg3:A_?C.bg:C.fg2;x.font='500 12px '+A.MONO;x.textAlign='center';x.fillText(a+'+'+b,cx+s/2,cy+s/2+4)}
  x.fillStyle=C.fg3;x.font='11px '+A.UI;for(let i=1;i<=6;i++){x.fillText(i,ox+(i-.5)*s,oy-6);x.textAlign='right';x.fillText(i,ox-6,oy+(i-.5)*s+4);x.textAlign='center'}S.n=[nA,nB,nAB]},
 readouts(S){const[nA,nB,nAB]=S.n;return[['P(A)',nA+'/36 = '+(nA/36).toFixed(3)],['P(B)',S.cond==='none'?'1':nB+'/36'],['P(A and B)',nAB+'/36'],['P(A | B)',nB?nAB+'/'+nB+' = '+(nAB/nB).toFixed(3):'n/a','a'],['Independent?',nB&&Math.abs(nAB/nB-nA/36)<1e-9?'yes':'no',nB&&Math.abs(nAB/nB-nA/36)<1e-9?'g':'']]}});
D('bayesfreq',{title:"Bayes with natural frequencies",sub:'Out of 1,000 people: who tests positive, and how many of those are really sick?',h:300,
 controls:[R('prev','Prevalence',1,500,10,{map:v=>v/10,fmt:v=>v.toFixed(1)+'%'}),R('sens','Sensitivity (true positive rate)',50,100,90,{fmt:v=>v+'%'}),R('fpr','False positive rate',0,50,5,{fmt:v=>v+'%'})],
 draw(g,S){const C=A.COL,x=g.x;const N=1000,sick=Math.round(N*S.prev/100),tp=Math.round(sick*S.sens/100),fn=sick-tp,fp=Math.round((N-sick)*S.fpr/100),tn=N-sick-fp;S.c=[tp,fp,fn,tn];
  const cols=50,rows=20,cs=Math.min((g.w-20)/cols,(g.h-50)/rows),ox=(g.w-cols*cs)/2,oy=8;let i=0;const order=[[tp,C.gain],[fn,C.warn],[fp,C.loss],[tn,hexA(C.fg3,.28)]];
  order.forEach(([n,c])=>{for(let k=0;k<n;k++,i++){const col=i%cols,row=Math.floor(i/cols);x.fillStyle=c;x.beginPath();x.arc(ox+col*cs+cs/2,oy+row*cs+cs/2,cs*.36,0,7);x.fill()}});
  const ly=g.h-14;[[C.gain,'true positive'],[C.warn,'missed'],[C.loss,'false alarm'],[C.fg3,'healthy, negative']].reduce((cx,[c,l])=>{x.fillStyle=c;x.beginPath();x.arc(cx+5,ly-3,4,0,7);x.fill();x.fillStyle=C.fg2;x.font='12px '+A.UI;x.textAlign='left';x.fillText(l,cx+14,ly);return cx+30+x.measureText(l).width},ox)},
 readouts(S){const[tp,fp]=S.c;const pp=tp/Math.max(1,tp+fp);return[['Positive tests',tp+fp],['of which truly sick',tp,'g'],['P(sick | positive)',(pp*100).toFixed(1)+'%',pp<.5?'r':'g'],['Prior was',S.prev.toFixed(1)+'%']]}});
D('lln',{title:'The law of large numbers',sub:'The running average settles; the noise shrinks like 1/√n',h:300,animate:true,play:true,
 controls:[{id:'d',type:'select',label:'Each draw is',value:'die',options:[['die','A fair die (mean 3.5)'],['coin','Coin: 1 or 0 (mean 0.5)'],['cauchy','Cauchy (no mean!)']]},R('paths','Paths',1,12,5,{fmt:v=>v})],
 init(S){S.P=[];S.N=0},onChange(id,S){S.P=[];S.N=0},
 tick(S,dt){if(S.N>=3000)return;const draw=()=>S.d==='die'?1+Math.floor(A.rnd.u()*6):S.d==='coin'?(A.rnd.u()<.5?1:0):Math.tan(Math.PI*(A.rnd.u()-.5));while(S.P.length<S.paths)S.P.push({s:0,a:[]});S.P.length=S.paths;const steps=Math.max(1,Math.round(dt*500));for(let k=0;k<steps&&S.N<3000;k++){S.N++;S.P.forEach(p=>{p.s+=draw();p.a.push(p.s/S.N)})}},
 draw(g,S){const C=A.COL,mu=S.d==='die'?3.5:S.d==='coin'?.5:0;const yr=S.d==='die'?[1.5,5.5]:S.d==='coin'?[0,1]:[-6,6];const p=P.plot(g,[1,Math.max(20,S.N)],yr,{xl:'number of draws',yf:v=>v});P.poly(p,[1,Math.max(20,S.N)],[mu,mu],C.gain,1.5,[5,4]);
  S.P.forEach((q,i)=>P.poly(p,q.a.map((_,j)=>j+1),q.a,hexA(C.cat[i%6]||C.accent,.85),1.6))},
 readouts(S){const v=S.P.map(q=>q.a[q.a.length-1]);return[['Draws',S.N],['Averages now',v.map(x=>x.toFixed(2)).join(' · ')||'-','a'],['Spread',v.length?(Math.max(...v)-Math.min(...v)).toFixed(3):'-'],['Note',S.d==='cauchy'?'The mean does not exist, so averaging never settles.':'Spread ~ σ/√n']]}});
D('clt',{title:'The central limit theorem',sub:'Averages of anything become bell-shaped; raise n and watch',h:310,
 controls:[{id:'src',type:'select',label:'One draw looks like',value:'exp',options:[['unif','Uniform'],['exp','Exponential (skewed)'],['bern','Bernoulli(0.1)'],['bimod','Two spikes'],['pareto','Heavy tail (Pareto 2.5)']]},R('n','Sample size n',1,100,1,{fmt:v=>v}),{id:'go',type:'button',label:'Draw 4000 new means',action:'go'}],
 init(S){S.seed=1},actions:{go(S){S.seed++}},
 draw(g,S){const C=A.COL,x=g.x;const SRC={unif:[()=>A.rnd.u(),.5,1/12],exp:[()=>-Math.log(1-A.rnd.u()),1,1],bern:[()=>A.rnd.u()<.1?1:0,.1,.09],bimod:[()=>A.rnd.u()<.5?-1:1,0,1],pareto:[()=>Math.pow(1-A.rnd.u(),-1/2.5),2.5/1.5,2.5/(1.5*1.5*.5)]}[S.src];const[f,m,v]=SRC;const Z=[];for(let i=0;i<4000;i++){let a=0;for(let j=0;j<S.n;j++)a+=f();Z.push((a/S.n-m)/Math.sqrt(v/S.n))}
  const B=44,lo=-4,hi=4,h=P.hist(Z,lo,hi,B),bw=(hi-lo)/B,dens=h.map(c=>c/4000/bw);const ym=Math.max(.45,Math.max(...dens)*1.1);const p=P.plot(g,[lo,hi],[0,ym],{xl:'standardised sample mean'});
  dens.forEach((d,i)=>{x.fillStyle=hexA(C.accent,.55);x.fillRect(p.X(lo+i*bw)+1,p.Y(d),p.X(lo+bw)-p.X(lo)-1,p.Y(0)-p.Y(d))});P.curve(p,t=>Math.exp(-t*t/2)/Math.sqrt(2*Math.PI),[lo,hi],C.fg,2,200);
  const mean=Z.reduce((a,b)=>a+b,0)/Z.length,sk=Z.reduce((a,b)=>a+Math.pow(b-mean,3),0)/Z.length;S.sk=sk;S.mx=Math.max(...Z)},
 readouts(S){return[['n',S.n],['Skewness of the means',S.sk.toFixed(2),Math.abs(S.sk)<.25?'g':'a'],['Largest standardised mean',S.mx.toFixed(1)],['Reading','Black curve is the normal the CLT predicts']]}});
D('ci',{title:'What a 95% confidence interval means',sub:'Repeat the experiment: about 95% of intervals catch the true mean',h:340,
 controls:[R('n','Sample size',5,200,30,{fmt:v=>v}),{id:'lvl',type:'seg',label:'Confidence',value:'95',options:[['80','80%'],['95','95%'],['99','99%']]},{id:'go',type:'button',label:'Run 100 experiments',action:'go'}],
 init(S){S.ivs=[]},actions:{go(S){S.re=1}},
 draw(g,S){const C=A.COL,x=g.x;const mu=10,sd=3,z={80:1.2816,95:1.96,99:2.5758}[S.lvl];if(!S.ivs.length||S.re||S.last!==S.n+'|'+S.lvl){S.re=0;S.last=S.n+'|'+S.lvl;S.ivs=[];for(let i=0;i<100;i++){let s=0,s2=0;for(let k=0;k<S.n;k++){const v=mu+sd*A.rnd.n();s+=v;s2+=v*v}const m=s/S.n,sdv=Math.sqrt(Math.max(1e-9,(s2-S.n*m*m)/(S.n-1))),hw=z*sdv/Math.sqrt(S.n);S.ivs.push([m-hw,m+hw])}}
  const p=P.plot(g,[7,13],[0,101],{nogrid:true,pad:{l:36,r:12,t:10,b:26},xt:[8,9,10,11,12]});x.strokeStyle=hexA(C.fg3,.5);x.beginPath();x.moveTo(p.X(10),p.pad.t);x.lineTo(p.X(10),g.h-p.pad.b);x.stroke();x.fillStyle=C.fg3;x.font='11px '+A.MONO;x.textAlign='center';[8,9,10,11,12].forEach(v=>x.fillText(v,p.X(v),g.h-8));
  let hit=0;S.ivs.forEach(([l,h],i)=>{const ok=l<=mu&&mu<=h;if(ok)hit++;x.strokeStyle=ok?hexA(C.accent,.7):C.loss;x.lineWidth=ok?1.2:2;const y=p.pad.t+4+i*((g.h-p.pad.t-p.pad.b-8)/100);x.beginPath();x.moveTo(p.X(Math.max(7,l)),y);x.lineTo(p.X(Math.min(13,h)),y);x.stroke()});S.hit=hit},
 readouts(S){return[['Intervals that contain the true mean (10)',S.hit+' of 100','a'],['Target',S.lvl+'%'],['Misses (red)',100-S.hit,'r'],['Width shrinks as','1/√n: quadruple n to halve it']]}});
D('rwalk',{title:'Random walk',sub:'Many paths: the spread grows like √n, not n',h:320,animate:true,play:true,
 controls:[R('p','Walkers',1,60,25,{fmt:v=>v}),R('bias','Up-probability',40,60,50,{fmt:v=>v+'%'})],init(S){S.W=[];S.N=0},onChange(id,S){if(id==='p'){S.W=[];S.N=0}},
 tick(S,dt){while(S.W.length<S.p)S.W.push([0]);S.W.length=S.p;if(S.N>=400){return}const k=Math.max(1,Math.round(dt*60));for(let i=0;i<k&&S.N<400;i++){S.N++;S.W.forEach(w=>w.push(w[w.length-1]+(A.rnd.u()<S.bias/100?1:-1)))}},
 draw(g,S){const C=A.COL,N=Math.max(40,S.N),b=S.bias/100,drift=N*(2*b-1);const yr=[-3.2*Math.sqrt(N)+Math.min(0,drift),3.2*Math.sqrt(N)+Math.max(0,drift)];const p=P.plot(g,[0,N],yr,{xl:'steps'});
  const sd=(t)=>Math.sqrt(t*(1-(2*b-1)**2));P.curve(p,t=>t*(2*b-1)+2*sd(t),[0,N],hexA(C.gain,.8),1.5,100,[5,4]);P.curve(p,t=>t*(2*b-1)-2*sd(t),[0,N],hexA(C.gain,.8),1.5,100,[5,4]);
  S.W.forEach((w,i)=>P.poly(p,w.map((_,j)=>j),w,hexA(C.accent,.45),1.2));S.fin=S.W.map(w=>w[w.length-1])},
 readouts(S){const f=S.fin||[0],m=f.reduce((a,b)=>a+b,0)/f.length,sd=Math.sqrt(f.reduce((a,b)=>a+(b-m)**2,0)/f.length);return[['Steps',S.N],['Std of positions',sd.toFixed(2),'a'],['√n prediction',Math.sqrt(S.N*(1-(2*S.bias/100-1)**2)).toFixed(2)],['Dashed','±2σ envelope']]}});
D('birthday',{title:'The birthday paradox',sub:'Collisions arrive far earlier than intuition says',h:290,
 controls:[R('n','People in the room',2,80,23,{fmt:v=>v}),R('d','Days in a year',50,730,365,{fmt:v=>v})],
 draw(g,S){const C=A.COL,x=g.x;const pr=n=>{let q=1;for(let i=0;i<n;i++)q*=(S.d-i)/S.d;return 1-q};const p=P.plot(g,[2,80],[0,1],{xl:'people',yf:v=>(v*100)+'%'});P.curve(p,t=>pr(Math.round(t)),[2,80],C.accent,2.5,78);P.dot(x,p.X(S.n),p.Y(pr(S.n)),6,C.warn,C.bg);x.strokeStyle=hexA(C.fg3,.6);x.setLineDash([4,4]);x.beginPath();x.moveTo(p.pad.l,p.Y(.5));x.lineTo(g.w-p.pad.r,p.Y(.5));x.stroke();x.setLineDash([]);S.pr=pr(S.n);S.half=[...Array(200).keys()].find(n=>pr(n)>=.5)},
 readouts(S){return[['P(some shared birthday)',(S.pr*100).toFixed(1)+'%','a'],['Pairs of people',S.n*(S.n-1)/2],['People needed for 50%',S.half],['Why','Pairs grow like n²/2, not n']]}});
})();
