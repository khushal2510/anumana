/* Linear algebra and regression figures. */
(function(){
const A=window.Anumana,D=A.defFig,P=A.plot,{hexA}=A;
const R=(id,label,min,max,value,o)=>Object.assign({id,type:'range',label,min,max,step:1,value},o||{});
D('vecproj',{title:'Dot product and projection',sub:'Drag the tip of either vector',h:320,drag:true,
 init(S){S.a=[2.5,1];S.b=[1,2.2]},
 draw(g,S){const C=A.COL,x=g.x;const p=P.plot(g,[-1,4],[-1,3.5],{pad:{l:30,r:14,t:10,b:24}});S.p=p;const[a,b]=[S.a,S.b];const dot=a[0]*b[0]+a[1]*b[1],nb2=b[0]*b[0]+b[1]*b[1],k=dot/nb2,pr=[k*b[0],k*b[1]];
  x.setLineDash([4,4]);x.strokeStyle=C.fg3;x.beginPath();x.moveTo(p.X(a[0]),p.Y(a[1]));x.lineTo(p.X(pr[0]),p.Y(pr[1]));x.stroke();x.setLineDash([]);
  P.arrow(x,p.X(0),p.Y(0),p.X(pr[0]),p.Y(pr[1]),C.warn,4);P.arrow(x,p.X(0),p.Y(0),p.X(b[0]),p.Y(b[1]),C.gain,2);P.arrow(x,p.X(0),p.Y(0),p.X(a[0]),p.Y(a[1]),C.accent,2);
  P.text(x,'a',p.X(a[0])+8,p.Y(a[1])-6,C.accent,13);P.text(x,'b',p.X(b[0])+8,p.Y(b[1])-6,C.gain,13);P.text(x,'projection of a on b',p.X(pr[0])+6,p.Y(pr[1])+16,C.warn,11.5);S.dot=dot;S.ang=Math.acos(Math.max(-1,Math.min(1,dot/Math.hypot(...a)/Math.hypot(...b))))*180/Math.PI;S.k=k},
 readouts(S){return[['a · b',S.dot.toFixed(2),'a'],['Angle',S.ang.toFixed(1)+'°'],['cos θ',Math.cos(S.ang*Math.PI/180).toFixed(3)],['Projection length',(S.k*Math.hypot(...S.b)).toFixed(2)],['Orthogonal?',Math.abs(S.dot)<.15?'yes':'no',Math.abs(S.dot)<.15?'g':'']]},
 pointer:{down(q,S){const p=S.p,d=v=>Math.hypot(p.X(v[0])-q.x,p.Y(v[1])-q.y);S.sel=d(S.a)<d(S.b)?'a':'b';S[S.sel]=[p.iX(q.x),p.iY(q.y)]},move(q,S,api,dn){if(dn&&S.sel)S[S.sel]=[Math.max(-.9,Math.min(3.9,S.p.iX(q.x))),Math.max(-.9,Math.min(3.4,S.p.iY(q.y)))]}}});
D('mattrans',{title:'A matrix is a transformation',sub:'See where the unit square goes, and which directions only stretch',h:340,
 controls:[R('a','a',-20,20,12,{map:v=>v/10,fmt:v=>v.toFixed(1)}),R('b','b',-20,20,6,{map:v=>v/10,fmt:v=>v.toFixed(1)}),R('c','c',-20,20,6,{map:v=>v/10,fmt:v=>v.toFixed(1)}),R('d','d',-20,20,12,{map:v=>v/10,fmt:v=>v.toFixed(1)}),{id:'pre',type:'select',label:'Presets (set sliders above)',value:'',options:[['','Choose…'],['rot','Rotation 45°'],['sh','Shear'],['sym','Symmetric stretch'],['sing','Singular (rank 1)']]}],
 onChange(id,S,api){if(id==='pre'&&S.pre){const m={rot:[.7,-.7,.7,.7],sh:[1,1,0,1],sym:[1.2,.6,.6,1.2],sing:[1,1,1,1]}[S.pre];['a','b','c','d'].forEach((k,i)=>api.set(k,m[i]));}},
 draw(g,S){const C=A.COL,x=g.x;const p=P.plot(g,[-3.2,3.2],[-3.2,3.2],{nogrid:true,pad:{l:10,r:10,t:10,b:10}});const T=(u,v)=>[S.a*u+S.b*v,S.c*u+S.d*v];
  x.strokeStyle=hexA(C.line,1);x.lineWidth=1;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(p.X(i),p.Y(-3));x.lineTo(p.X(i),p.Y(3));x.moveTo(p.X(-3),p.Y(i));x.lineTo(p.X(3),p.Y(i));x.stroke()}
  x.strokeStyle=hexA(C.accent,.35);for(let i=-3;i<=3;i++){x.beginPath();let a=T(i,-3);x.moveTo(p.X(a[0]),p.Y(a[1]));a=T(i,3);x.lineTo(p.X(a[0]),p.Y(a[1]));a=T(-3,i);x.moveTo(p.X(a[0]),p.Y(a[1]));a=T(3,i);x.lineTo(p.X(a[0]),p.Y(a[1]));x.stroke()}
  const q=[[0,0],[1,0],[1,1],[0,1]].map(v=>T(...v));x.beginPath();q.forEach((v,i)=>i?x.lineTo(p.X(v[0]),p.Y(v[1])):x.moveTo(p.X(v[0]),p.Y(v[1])));x.closePath();x.fillStyle=hexA(C.accent,.25);x.fill();x.strokeStyle=C.accent;x.lineWidth=2;x.stroke();
  P.arrow(x,p.X(0),p.Y(0),p.X(q[1][0]),p.Y(q[1][1]),C.gain,2.5);P.arrow(x,p.X(0),p.Y(0),p.X(q[3][0]),p.Y(q[3][1]),C.warn,2.5);
  const tr=S.a+S.d,det=S.a*S.d-S.b*S.c,disc=tr*tr/4-det;S.det=det;S.tr=tr;S.eig=null;
  if(disc>=0){const l1=tr/2+Math.sqrt(disc),l2=tr/2-Math.sqrt(disc);S.eig=[l1,l2];[l1,l2].forEach((l,k)=>{let v=Math.abs(S.b)>1e-9?[S.b,l-S.a]:Math.abs(S.c)>1e-9?[l-S.d,S.c]:k?[0,1]:[1,0];const n=Math.hypot(...v)||1;v=[v[0]/n,v[1]/n];x.save();x.setLineDash([6,5]);x.strokeStyle=C.loss;x.lineWidth=1.5;x.beginPath();x.moveTo(p.X(-3*v[0]),p.Y(-3*v[1]));x.lineTo(p.X(3*v[0]),p.Y(3*v[1]));x.stroke();x.restore()})}},
 readouts(S){return[['Determinant (area scale)',S.det.toFixed(2),Math.abs(S.det)<.05?'r':'a'],['Trace',S.tr.toFixed(2)],['Eigenvalues',S.eig?S.eig.map(v=>v.toFixed(2)).join(', '):'complex (rotation)'],['Invertible?',Math.abs(S.det)<.05?'no, collapses a dimension':'yes',Math.abs(S.det)<.05?'r':'g']]}});
D('regress',{title:'Least squares by hand',sub:'Drag points; the line minimises the squared vertical distances',h:320,drag:true,
 controls:[{id:'sq',type:'toggle',label:'Show squared errors',value:true},{id:'outl',type:'button',label:'Add an outlier',action:'out'}],
 init(S){S.pts=[[1,1.4],[2,2.1],[3,2.6],[4,4.2],[5,4.4],[6,5.7],[7,6.2],[8,7.5]]},
 actions:{out(S){S.pts.push([2,9])}},
 draw(g,S){const C=A.COL,x=g.x;const p=P.plot(g,[0,10],[0,10],{});S.p=p;const n=S.pts.length,mx=S.pts.reduce((a,v)=>a+v[0],0)/n,my=S.pts.reduce((a,v)=>a+v[1],0)/n;let sxy=0,sxx=0,syy=0;S.pts.forEach(v=>{sxy+=(v[0]-mx)*(v[1]-my);sxx+=(v[0]-mx)**2;syy+=(v[1]-my)**2});const b=sxx?sxy/sxx:0,a=my-b*mx;S.b=b;S.a=a;S.r=sxx&&syy?sxy/Math.sqrt(sxx*syy):0;let sse=0;
  S.pts.forEach(v=>{const e=v[1]-(a+b*v[0]);sse+=e*e;if(S.sq){const s=Math.abs(e)*(p.Y(0)-p.Y(1));x.fillStyle=hexA(C.warn,.18);x.fillRect(p.X(v[0]),p.Y(Math.max(v[1],a+b*v[0])),s,s)}x.strokeStyle=C.warn;x.lineWidth=1;x.beginPath();x.moveTo(p.X(v[0]),p.Y(v[1]));x.lineTo(p.X(v[0]),p.Y(a+b*v[0]));x.stroke()});
  P.curve(p,t=>a+b*t,[0,10],C.accent,2.5,2);S.pts.forEach(v=>P.dot(x,p.X(v[0]),p.Y(v[1]),5.5,C.fg,C.bg));S.sse=sse;S.r2=syy?1-sse/syy:0},
 readouts(S){return[['Slope β̂',S.b.toFixed(3),'a'],['Intercept α̂',S.a.toFixed(3)],['R²',S.r2.toFixed(3),'g'],['Σ squared errors',S.sse.toFixed(2)],['Points',S.pts.length]]},
 pointer:{down(q,S){const p=S.p;let bi=-1,bd=18;S.pts.forEach((v,i)=>{const d=Math.hypot(p.X(v[0])-q.x,p.Y(v[1])-q.y);if(d<bd){bd=d;bi=i}});S.drag=bi},move(q,S,api,dn){if(dn&&S.drag>=0)S.pts[S.drag]=[Math.max(0,Math.min(10,S.p.iX(q.x))),Math.max(0,Math.min(10,S.p.iY(q.y)))]},up(q,S){S.drag=-1}}});
D('corr',{title:'Correlation is not the whole story',sub:'Same r, very different data',h:300,
 controls:[R('r','Correlation ρ',-99,99,70,{map:v=>v/100,fmt:v=>v.toFixed(2)}),{id:'shape',type:'select',label:'Shape',value:'gauss',options:[['gauss','Bivariate normal'],['quad','Quadratic: y depends on x² (ρ ≈ 0)'],['out','Normal plus one outlier'],['clus','Two clusters']]},{id:'n',type:'range',label:'Points',min:20,max:400,step:10,value:150}],
 init(S){S.z=Array.from({length:400},()=>[A.rnd.n(),A.rnd.n()])},
 actions:{},
 draw(g,S){const C=A.COL,x=g.x;const p=P.plot(g,[-4,4],[-4,4],{});const r=S.r;let pts=S.z.slice(0,S.n).map(([a,b])=>S.shape==='quad'?[a,.9*(a*a-1)+.3*b]:S.shape==='clus'?[(b>0?2:-2)+a*.5,(b>0?2:-2)*Math.sign(r||1)+.6*A.rnd.n()*0+(b)*.5]:[a,r*a+Math.sqrt(1-r*r)*b]);if(S.shape==='out')pts[0]=[3.5,-3.5*Math.sign(r||1)];
  const n=pts.length,mx=pts.reduce((a,v)=>a+v[0],0)/n,my=pts.reduce((a,v)=>a+v[1],0)/n;let sxy=0,sxx=0,syy=0;pts.forEach(v=>{sxy+=(v[0]-mx)*(v[1]-my);sxx+=(v[0]-mx)**2;syy+=(v[1]-my)**2});S.rr=sxy/Math.sqrt(sxx*syy);
  pts.forEach(v=>P.dot(x,p.X(v[0]),p.Y(v[1]),3.2,hexA(C.accent,.75)));const b=sxy/sxx;P.curve(p,t=>my+b*(t-mx),[-4,4],C.warn,1.8,2)},
 readouts(S){return[['Sample correlation',S.rr.toFixed(3),'a'],['R² of the line',(S.rr*S.rr).toFixed(3)],['Read it as','Correlation measures linear association only; always plot the data.']]}});
})();
