/* Foundations figures: compounding, growth, derivative, integral, Taylor. */
(function(){
const A=window.Anumana,D=A.defFig,P=A.plot,{hexA}=A;
const R=(id,label,min,max,value,o)=>Object.assign({id,type:'range',label,min,max,step:1,value},o||{});
D('compound',{title:'Compounding and the number e',sub:'Same annual rate, more frequent compounding',h:300,
 controls:[R('r','Annual rate',1,100,20,{fmt:v=>v+'%'}),R('n','Compounding periods per year',1,365,1,{map:v=>v,fmt:v=>v}),R('T','Years',1,10,1)],
 draw(g,S){const C=A.COL,r=S.r/100,T=S.T,yr=[1,Math.max(1.5,Math.exp(r*T)*1.05)];const p=P.plot(g,[0,T],yr,{xl:'years',yl:'growth of 1'});
  P.curve(p,t=>Math.pow(1+r/S.n,S.n*t),[0,T],C.accent,2.5,200);P.curve(p,t=>Math.exp(r*t),[0,T],C.gain,1.5,200,[5,4]);P.curve(p,t=>1+r*t,[0,T],C.fg3,1.5,100,[2,4]);
  P.legend(g.x,[[C.accent,`${S.n}× per year`],[C.gain,'continuous e^(rt)'],[C.fg3,'simple interest']],p.pad.l+8,p.pad.t+12)},
 readouts(S){const r=S.r/100,v=Math.pow(1+r/S.n,S.n*S.T);return[['After '+S.T+' yr',v.toFixed(4)],['Continuous limit',Math.exp(r*S.T).toFixed(4),'a'],['Effective annual rate',((Math.pow(1+r/S.n,S.n)-1)*100).toFixed(2)+'%'],['Rule of 72 doubling',(72/S.r).toFixed(1)+' yr']]}});
D('growth',{title:'How fast things grow',sub:'Why complexity class matters more than constants',h:320,
 controls:[R('n','Input size n',1,200,30,{fmt:v=>v}),{id:'log',type:'toggle',label:'Log scale on y',value:true}],
 draw(g,S){const C=A.COL,N=S.n;const fs=[['1',n=>1,C.fg3],['log n',n=>Math.log2(Math.max(n,1)),C.c3],['n',n=>n,C.gain],['n log n',n=>n*Math.log2(Math.max(n,1)),C.accent],['n²',n=>n*n,C.warn],['2ⁿ',n=>Math.pow(2,n),C.loss]];
  const f=S.log?(v=>Math.log10(Math.max(v,1))):(v=>v);const ymax=S.log?Math.min(30,Math.log10(Math.pow(2,N))+.3,9):Math.min(N*N,4e4);const yr=[0,Math.max(1,S.log?Math.min(ymax,12):ymax)];
  const p=P.plot(g,[1,N],yr,{xl:'n',yl:S.log?'log₁₀ operations':'operations',yf:v=>S.log?'1e'+Math.round(v):P.short(v)});fs.forEach(([l,fn,c])=>P.curve(p,n=>f(fn(n)),[1,N],c,2,200));
  P.legend(g.x,fs.slice(0,3).map(x=>[x[2],x[0]]),p.pad.l+8,p.pad.t+12);P.legend(g.x,fs.slice(3).map(x=>[x[2],x[0]]),p.pad.l+8,p.pad.t+30)},
 readouts(S){const n=S.n,t=v=>v>1e12?'>1e12':Math.round(v).toLocaleString();return[['log n',t(Math.log2(n))],['n log n',t(n*Math.log2(n))],['n²',t(n*n)],['2ⁿ',t(Math.pow(2,n))],['at 10⁹ ops/s, 2ⁿ takes',Math.pow(2,n)/1e9>3.15e7?'> a year':Math.pow(2,n)/1e9>1?(Math.pow(2,n)/1e9).toFixed(1)+' s':'< 1 s','r']]}});
D('deriv',{title:'The derivative is a slope',sub:'Drag the point; shrink h to see the secant become the tangent',h:320,drag:true,
 controls:[{id:'f',type:'select',label:'Function',value:'sin',options:[['sin','sin(x)'],['sq','x²'],['cub','x³ − 3x'],['exp','eˣ'],['abs','|x|']]},R('h','Step h',0,100,60,{map:v=>Math.pow(10,-v/25)*1.5,fmt:v=>v.toExponential(1)})],
 init(S){S.x0=.8},
 draw(g,S){const C=A.COL;const F={sin:[Math.sin,Math.cos],sq:[x=>x*x,x=>2*x],cub:[x=>x*x*x-3*x,x=>3*x*x-3],exp:[Math.exp,Math.exp],abs:[Math.abs,x=>x<0?-1:1]}[S.f];const f=F[0],x0=S.x0,h=S.h;
  const yr=S.f==='exp'?[-1,8]:S.f==='cub'?[-4,4]:S.f==='sq'?[-1,6]:[-2.5,2.5];const p=P.plot(g,[-3,3],yr,{});S.p=p;P.curve(p,f,[-3,3],C.accent,2.5,300);
  const sec=(f(x0+h)-f(x0))/h,sl=F[1](x0);const line=(m,c,w,d)=>P.curve(p,x=>f(x0)+m*(x-x0),[-3,3],c,w,2,d);line(sec,C.warn,1.8);line(sl,C.gain,1.5,[5,4]);
  P.dot(g.x,p.X(x0),p.Y(f(x0)),6,C.accent,C.bg);P.dot(g.x,p.X(x0+h),p.Y(f(x0+h)),4.5,C.warn);S.sec=sec;S.sl=sl},
 readouts(S){return[['x',S.x0.toFixed(2)],['Secant slope (f(x+h)−f(x))/h',(S.sec||0).toFixed(4),'a'],['True derivative f′(x)',(S.sl||0).toFixed(4),'g'],['Error',Math.abs((S.sec||0)-(S.sl||0)).toExponential(1)]]},
 pointer:{down(q,S,api){S.x0=api.S.p.iX(q.x)},move(q,S,api,dn){if(dn)S.x0=Math.max(-2.9,Math.min(2.9,api.S.p.iX(q.x)))}}});
D('riemann',{title:'The integral as an area',sub:'Add up thin rectangles; the sum converges',h:320,
 controls:[{id:'f',type:'select',label:'Function',value:'sq',options:[['sq','x² on [0, 2]'],['sin','sin x on [0, π]'],['exp','eˣ on [0, 1]'],['inv','1/x on [1, e]']]},R('n','Rectangles',1,100,6),{id:'m',type:'seg',label:'Rule',value:'mid',options:[['left','Left'],['mid','Midpoint'],['right','Right']]}],
 draw(g,S){const C=A.COL;const T={sq:[x=>x*x,0,2,8/3],sin:[Math.sin,0,Math.PI,2],exp:[Math.exp,0,1,Math.E-1],inv:[x=>1/x,1,Math.E,1]}[S.f];const[f,a,b,ex]=T;const n=S.n,dx=(b-a)/n;let sum=0;
  const ymax=Math.max(...Array.from({length:101},(_,i)=>f(a+(b-a)*i/100)))*1.15;const p=P.plot(g,[a-.05*(b-a),b+.05*(b-a)],[0,ymax],{});const x=g.x;
  for(let i=0;i<n;i++){const xl=a+i*dx,xs=S.m==='left'?xl:S.m==='right'?xl+dx:xl+dx/2,y=f(xs);sum+=y*dx;x.fillStyle=hexA(C.accent,.22);x.strokeStyle=hexA(C.accent,.8);x.lineWidth=1;x.fillRect(p.X(xl),p.Y(y),p.X(xl+dx)-p.X(xl),p.Y(0)-p.Y(y));x.strokeRect(p.X(xl)+.5,p.Y(y)+.5,p.X(xl+dx)-p.X(xl),p.Y(0)-p.Y(y))}
  P.curve(p,f,[a,b],C.fg,2,300);S.sum=sum;S.ex=ex},
 readouts(S){return[['Rectangle sum',(S.sum||0).toFixed(5),'a'],['Exact integral',S.ex.toFixed(5),'g'],['Error',Math.abs((S.sum||0)-S.ex).toExponential(2)]]}});
D('taylor',{title:'Taylor polynomials',sub:'Add terms; the polynomial hugs the function near the centre',h:320,
 controls:[{id:'f',type:'select',label:'Function',value:'sin',options:[['sin','sin x'],['exp','eˣ'],['ln','ln(1 + x)'],['cos','cos x']]},R('k','Highest power',1,15,3)],
 draw(g,S){const C=A.COL;const fn={sin:Math.sin,exp:Math.exp,ln:x=>Math.log(1+x),cos:Math.cos}[S.f];const fact=n=>{let r=1;for(let i=2;i<=n;i++)r*=i;return r};
  const co=k=>{const c=[];for(let i=0;i<=k;i++){c.push(S.f==='sin'?(i%2?(i%4===1?1:-1)/fact(i):0):S.f==='cos'?(i%2?0:(i%4===0?1:-1)/fact(i)):S.f==='exp'?1/fact(i):(i===0?0:(i%2?1:-1)/i))}return c};
  const c=co(S.k),T=x=>{let s=0,pw=1;for(let i=0;i<c.length;i++){s+=c[i]*pw;pw*=x}return s};const xr=S.f==='ln'?[-.95,3]:[-4,4],yr=S.f==='exp'?[-1,10]:S.f==='ln'?[-3,2]:[-3,3];
  const p=P.plot(g,xr,yr,{});P.curve(p,fn,xr,C.fg,2.5,400);P.curve(p,T,xr,C.accent,2.5,400);P.legend(g.x,[[C.fg,'true function'],[C.accent,'degree '+S.k+' polynomial']],p.pad.l+8,p.pad.t+12);S.err=Math.abs(T(1)-fn(1))},
 readouts(S){return[['Error at x = 1',S.err.toExponential(2),'a'],['Useful because','e.g. e^x ≈ 1 + x + x²/2']]}});
})();
