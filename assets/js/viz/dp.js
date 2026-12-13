/* Step-through visualisers: dynamic programming and recursion. */
(function(){
const A=window.Anumana,V=A.V,D=A.defStep,esc=A.esc;
/* ---- 2D DP: LCS and edit distance ---- */
D('dp2d',{title:'Dynamic programming on two strings',sub:'Fill the table; each cell depends on three neighbours. Then trace back.',lang:'python',
 inputs:[{id:'k',label:'Problem',type:'select',value:'lcs',options:[['lcs','Longest common subsequence'],['edit','Edit distance']]},{id:'a',label:'String a',value:'ABCBDAB',type:'text',width:120},{id:'b',label:'String b',value:'BDCABA',type:'text',width:120}],
 presets:[{label:'ABCBDAB / BDCABA',values:{a:'ABCBDAB',b:'BDCABA'}},{label:'kitten / sitting',values:{a:'kitten',b:'sitting'}},{label:'horse / ros',values:{a:'horse',b:'ros'}}],
 frames({k,a,b}){a=String(a).slice(0,9);b=String(b).slice(0,9);const m=a.length,n=b.length;const T=Array.from({length:m+1},()=>Array(n+1).fill(null));const F=[];const lcs=k==='lcs';
  const code=lcs?['if a[i-1] == b[j-1]:','    dp[i][j] = dp[i-1][j-1] + 1','else:','    dp[i][j] = max(dp[i-1][j], dp[i][j-1])']:['if a[i-1] == b[j-1]:','    dp[i][j] = dp[i-1][j-1]','else:','    dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])'];
  const snap=()=>T.map(r=>r.slice());const f=(msg,o,line)=>F.push({line,msg,vars:{i:o&&o.i!==undefined?o.i:'-',j:o&&o.j!==undefined?o.j:'-'},view:Object.assign({T:snap(),a,b,lcs,code},o)});
  for(let i=0;i<=m;i++)T[i][0]=lcs?0:i;for(let j=0;j<=n;j++)T[0][j]=lcs?0:j;f(lcs?'Base cases: an empty string has nothing in common with anything, so the first row and column are 0.':'Base cases: turning a string into the empty string costs its length (delete everything), and building from empty costs insertions.',{});
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const eq=a[i-1]===b[j-1];let v,msg,deps;
    if(lcs){if(eq){v=T[i-1][j-1]+1;deps=[[i-1,j-1]];msg=`<code>${a[i-1]} = ${b[j-1]}</code>: they match, extend the best of the shorter prefixes: ${T[i-1][j-1]} + 1 = <b>${v}</b>.`}else{v=Math.max(T[i-1][j],T[i][j-1]);deps=[[i-1,j],[i,j-1]];msg=`<code>${a[i-1]} ≠ ${b[j-1]}</code>: drop a character from either string: max(${T[i-1][j]}, ${T[i][j-1]}) = <b>${v}</b>.`}}
    else{if(eq){v=T[i-1][j-1];deps=[[i-1,j-1]];msg=`<code>${a[i-1]} = ${b[j-1]}</code>: free match, copy the diagonal: <b>${v}</b>.`}else{v=1+Math.min(T[i-1][j],T[i][j-1],T[i-1][j-1]);deps=[[i-1,j],[i,j-1],[i-1,j-1]];msg=`<code>${a[i-1]} ≠ ${b[j-1]}</code>: 1 + min(delete ${T[i-1][j]}, insert ${T[i][j-1]}, substitute ${T[i-1][j-1]}) = <b>${v}</b>.`}}
    T[i][j]=v;f(msg,{i,j,deps},eq?0:2)}
  /* traceback */
  let i=m,j=n;const path=[[i,j]];while(i>0||j>0){if(i>0&&j>0&&a[i-1]===b[j-1]&&T[i][j]===(lcs?T[i-1][j-1]+1:T[i-1][j-1])){i--;j--}else if(lcs){if(i>0&&(j===0||T[i-1][j]>=T[i][j-1]))i--;else j--}else{if(i>0&&j>0&&T[i][j]===T[i-1][j-1]+1)(i--,j--);else if(i>0&&T[i][j]===T[i-1][j]+1)i--;else j--}path.push([i,j])}
  F.push({msg:`Answer: <b>${T[m][n]}</b>. The highlighted path is one optimal solution, read from the bottom right back to the corner.`,vars:{answer:T[m][n]},view:{T:snap(),a,b,lcs,code,path}});return F},
 render(v){const{T,a,b,path}=v;const key=new Set((path||[]).map(p=>p.join(',')));const dep=new Set((v.deps||[]).map(p=>p.join(',')));const cls=(i,j)=>(path&&key.has(i+','+j))?'ok':(v.i===i&&v.j===j)?'on':dep.has(i+','+j)?'cmp':T[i][j]===null?'dim':'';return V.grid(T,{colH:['·',...b],rowH:['·',...a],cls})}});
/* ---- 1D DP: coin change ---- */
D('dp1d',{title:'Coin change: fewest coins',sub:'dp[a] = 1 + min(dp[a − c]) over coins c',lang:'python',
 inputs:[{id:'coins',label:'Coins',value:'1 3 4',type:'ints',width:100},{id:'amt',label:'Amount (≤ 24)',value:'6',type:'int',width:70}],presets:[{label:'Greedy fails: 1 3 4, 6',values:{coins:'1 3 4',amt:'6'}},{label:'Impossible: 5 7, 11',values:{coins:'5 7',amt:'11'}},{label:'US-like: 1 5 10 25, 24',values:{coins:'1 5 10 25',amt:'24'}}],
 code:['dp = [0] + [INF] * amount','for a in range(1, amount + 1):','    for c in coins:','        if c <= a and dp[a - c] + 1 < dp[a]:','            dp[a] = dp[a - c] + 1'],
 frames({coins,amt}){amt=Math.max(1,Math.min(24,amt|0));coins=coins.filter(c=>c>0).slice(0,5);const INF=1e9;const dp=Array(amt+1).fill(INF);dp[0]=0;const F=[];const show=d=>d.map(x=>x>=INF?'∞':x);
  const f=(line,msg,o)=>F.push({line,msg,vars:{a:o&&o.a!==undefined?o.a:'-'},view:Object.assign({dp:show(dp),amt},o)});f(0,'<code>dp[0] = 0</code>: zero coins make amount 0. Everything else starts at infinity.',{});
  for(let a=1;a<=amt;a++){for(const c of coins){if(c>a)continue;const cand=dp[a-c]>=INF?INF:dp[a-c]+1;if(cand<dp[a]){f(3,`Amount ${a}: use a coin of ${c} on top of the best way to make ${a-c} (${dp[a-c]>=INF?'∞':dp[a-c]}). That is ${cand} coins: better than ${dp[a]>=INF?'∞':dp[a]}.`,{a,dep:a-c});dp[a]=cand;f(4,`dp[${a}] = ${cand}.`,{a,dep:a-c})}}if(dp[a]>=INF)f(1,`Amount ${a} cannot be made with these coins.`,{a})}
  F.push({msg:dp[amt]>=INF?`Amount ${amt} is impossible: <b>-1</b>.`:`Answer: <b>${dp[amt]}</b> coins for amount ${amt}.`,vars:{answer:dp[amt]>=INF?-1:dp[amt]},view:{dp:show(dp),amt,done:true}});return F},
 render(v){const cls={};v.dp.forEach((x,i)=>{cls[i]=x==='∞'?'mut':''});if(v.a!==undefined)cls[v.a]='on';if(v.dep!==undefined)cls[v.dep]='cmp';if(v.done)cls[v.amt]='ok';return V.arr(v.dp,{cls})}});
/* ---- recursion tree: fibonacci with / without memo ---- */
D('fibtree',{title:'Why DP works: the Fibonacci call tree',sub:'Count the calls with and without a cache',lang:'python',
 inputs:[{id:'n',label:'n (≤ 7)',value:'5',type:'int',width:60},{id:'memo',label:'Cache results',type:'select',value:'no',options:[['no','No (plain recursion)'],['yes','Yes (memoised)']]}],
 code:['def fib(n):','    if n < 2: return n','    return fib(n-1) + fib(n-2)'],
 frames({n,memo}){n=Math.max(1,Math.min(7,n|0));const nodes=[],edges=[];let calls=0;const cache={};const F=[];const stk=[];
  function layout(){/* in-order x by leaf index */}
  const rec=(k,parent)=>{const id=nodes.length;nodes.push({id,k,depth:parent===null?0:nodes[parent].depth+1,state:'on',val:null,hit:false});if(parent!==null)edges.push([parent,id]);calls++;snap(`Call <code>fib(${k})</code>. That is call number ${calls}.`,id);
    if(memo==='yes'&&k in cache){nodes[id].hit=true;nodes[id].val=cache[k];nodes[id].state='ok';snap(`<code>fib(${k})</code> is already cached: return ${cache[k]} immediately, no further calls.`,id);return cache[k]}
    let v;if(k<2){v=k;snap(`Base case: <code>fib(${k}) = ${k}</code>.`,id)}else{const a=rec(k-1,id);const b=rec(k-2,id);v=a+b;snap(`<code>fib(${k}) = ${a} + ${b} = ${v}</code>.`,id)}
    nodes[id].val=v;nodes[id].state='ok';if(memo==='yes')cache[k]=v;return v};
  function snap(msg,cur){F.push({msg,vars:{calls},view:{nodes:nodes.map(x=>Object.assign({},x)),edges:edges.map(e=>e.slice()),cur}})}
  const r=rec(n,null);F.push({msg:`<b>fib(${n}) = ${r}</b> using <b>${calls}</b> calls${memo==='yes'?' (linear in n)':' (grows like 1.6<sup>n</sup>)'}. Try n = 7 with and without the cache.`,vars:{calls},view:{nodes:nodes.map(x=>Object.assign({},x)),edges:edges.map(e=>e.slice()),cur:-1}});return F},
 render(v){const N=v.nodes;if(!N.length)return'';const leaves=N.filter(x=>!v.edges.some(e=>e[0]===x.id));let xi=0;const kids={};v.edges.forEach(([p,c])=>(kids[p]=kids[p]||[]).push(c));const pos={};(function place(id){const ks=kids[id]||[];if(!ks.length){pos[id]=xi++;return}ks.forEach(place);pos[id]=(pos[ks[0]]+pos[ks[ks.length-1]])/2})(0);
  const W=620,maxd=Math.max(...N.map(x=>x.depth)),H=maxd*52+50,cols=Math.max(1,xi);const nodes=N.map(x=>({id:x.id,x:30+(W-60)*(cols>1?pos[x.id]/(cols-1):.5),y:24+x.depth*52,label:x.k}));
  const st={n:{},d:{}};N.forEach(x=>{st.n[x.id]=x.id===v.cur?'on':x.hit?'win':x.state==='ok'?'ok':'';if(x.val!==null)st.d[x.id]=x.val});return V.graph(nodes,v.edges,st,{w:W,h:H,r:15})}});
})();
