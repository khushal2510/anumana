/* Step-through visualisers: arrays, pointers, windows, searching, stacks, heaps, sorting, intervals. */
(function(){
const A=window.Anumana,V=A.V,D=A.defStep,esc=A.esc;
const range=(a,b)=>Array.from({length:Math.max(0,b-a)},(_,i)=>a+i);
/* ---- two pointers: sorted two sum ---- */
D('twoptr',{title:'Two pointers on a sorted array',sub:'Move the pointer that cannot be part of the answer',lang:'python',
 inputs:[{id:'a',label:'Sorted array',value:'1 3 4 6 8 11 15 20',type:'ints',width:230},{id:'t',label:'Target',value:'14',type:'int',width:70}],
 presets:[{label:'Pair exists',values:{a:'1 3 4 6 8 11 15 20',t:'14'}},{label:'No pair',values:{a:'1 2 4 9',t:'8'}},{label:'Negative values',values:{a:'-7 -3 0 2 5 9',t:'-1'}}],
 code:['i, j = 0, len(a) - 1','while i < j:','    s = a[i] + a[j]','    if s == target: return i, j','    elif s < target: i += 1','    else: j -= 1','return None'],
 frames({a,t}){a=a.slice().sort((x,y)=>x-y);let i=0,j=a.length-1;const F=[];const f=(line,msg,o)=>F.push({line,msg,vars:{i,j,target:t,sum:o&&o.s!==undefined?o.s:'-'},view:Object.assign({a,i,j},o)});
  f(0,`Start with <code>i</code> at the smallest value and <code>j</code> at the largest. Looking for two numbers that add to <b>${t}</b>.`);
  while(i<j){const s=a[i]+a[j];f(2,`Sum is <code>${a[i]} + ${a[j]} = ${s}</code>.`,{s,cur:true});
    if(s===t){f(3,`<b>${s} equals the target.</b> Found the pair at indices ${i} and ${j}.`,{s,found:true});return F}
    if(s<t){f(4,`${s} is less than ${t}. <code>a[${i}]=${a[i]}</code> paired with anything at most <code>${a[j]}</code> is still too small, so it cannot be in the answer. Move <code>i</code> right.`,{s,cur:true,drop:'i'});i++}
    else{f(5,`${s} is more than ${t}. <code>a[${j}]=${a[j]}</code> paired with anything at least <code>${a[i]}</code> is still too large, so discard it. Move <code>j</code> left.`,{s,cur:true,drop:'j'});j--}}
  f(6,'The pointers met without finding a pair: no two numbers sum to the target.',{none:true});return F},
 render(v){const{a,i,j}=v;const cls={},ptr={};a.forEach((x,k)=>{cls[k]=(k<i||k>j)?'dim':'win'});if(!v.none){cls[i]='on';cls[j]='on'}if(v.found){cls[i]='ok';cls[j]='ok'}ptr[i]=[['i','']];ptr[j]=(ptr[j]||[]).concat([['j','b']]);if(i===j)ptr[i]=[['i=j','']];return V.arr(a,{cls,ptr})}});
/* ---- sliding window ---- */
D('window',{title:'Sliding window: longest substring without repeats',sub:'Expand right, shrink left only when needed',lang:'python',
 inputs:[{id:'s',label:'String',value:'abcabcbb',type:'text',width:180}],presets:[{label:'abcabcbb',values:{s:'abcabcbb'}},{label:'pwwkew',values:{s:'pwwkew'}},{label:'abba (stale index trap)',values:{s:'abba'}},{label:'dvdf',values:{s:'dvdf'}}],
 code:['last = {}; l = best = 0','for r, c in enumerate(s):','    if c in last and last[c] >= l:','        l = last[c] + 1','    last[c] = r','    best = max(best, r - l + 1)'],
 frames({s}){s=String(s).slice(0,22);const F=[];let l=0,best=0,bestL=0;const last={};const f=(line,msg,o)=>F.push({line,msg,vars:{l,r:o.r,best,window:s.slice(l,o.r+1)},view:Object.assign({s,l,best,bestL,last:Object.assign({},last)},o)});
  for(let r=0;r<s.length;r++){const c=s[r];f(1,`Look at <code>s[${r}] = '${c}'</code>.`,{r});
    if(c in last&&last[c]>=l){f(2,`<code>'${c}'</code> already appears in the window at index ${last[c]}.`,{r,dup:last[c]});l=last[c]+1;f(3,`Move the left edge to ${l}, just past the earlier copy.`,{r})}
    else if(c in last){f(2,`<code>'${c}'</code> was seen at index ${last[c]}, but that is left of the window (index &lt; ${l}), so it does not conflict. This is why the check needs <code>last[c] &gt;= l</code>.`,{r,stale:last[c]})}
    last[c]=r;if(r-l+1>best){best=r-l+1;bestL=l}f(5,`Window <code>"${s.slice(l,r+1)}"</code> has length ${r-l+1}. Best so far: ${best}.`,{r})}
  return F},
 render(v){const{s,l,r}=v;const cls={},ptr={};[...s].forEach((c,k)=>{cls[k]=k<l?'dim':k>r?'mut':'win'});cls[r]=v.dup!==undefined?'bad':'on';if(v.dup!==undefined)cls[v.dup]='bad';ptr[l]=[['l','']];ptr[r]=(ptr[r]||[]).concat([['r','b']]);
  return V.arr([...s],{cls,ptr})+`<div class="srow" style="margin-top:6px"><span class="pill">window length <b style="margin-left:6px">${r-l+1}</b></span><span class="pill">best <b style="margin-left:6px">${v.best}</b></span></div>`}});
/* ---- binary search (lower bound) ---- */
D('bsearch',{title:'Binary search (lower bound)',sub:'The invariant: everything left of lo is too small; everything from hi on is large enough',lang:'python',
 inputs:[{id:'a',label:'Sorted array',value:'2 5 8 12 16 23 38 56 72 91',type:'ints',width:260},{id:'t',label:'Target',value:'23',type:'int',width:70}],
 presets:[{label:'Found',values:{a:'2 5 8 12 16 23 38 56 72 91',t:'23'}},{label:'Between values',values:{a:'2 5 8 12 16 23 38 56 72 91',t:'30'}},{label:'Duplicates',values:{a:'1 2 2 2 2 5 9',t:'2'}},{label:'Past the end',values:{a:'1 3 5',t:'9'}}],
 code:['lo, hi = 0, len(a)','while lo < hi:','    mid = (lo + hi) // 2','    if a[mid] < target:','        lo = mid + 1','    else:','        hi = mid','return lo'],
 frames({a,t}){a=a.slice().sort((x,y)=>x-y);let lo=0,hi=a.length;const F=[];const f=(line,msg,mid)=>F.push({line,msg,vars:{lo,hi,mid:mid===undefined?'-':mid},view:{a,lo,hi,mid}});
  f(0,`Search range is the half-open interval <code>[lo, hi) = [0, ${hi})</code>. We want the first index whose value is <b>≥ ${t}</b>.`);
  while(lo<hi){const mid=(lo+hi)>>1;f(2,`Look at the middle: <code>mid = ${mid}</code>, <code>a[mid] = ${a[mid]}</code>.`,mid);
    if(a[mid]<t){f(3,`${a[mid]} &lt; ${t}: the answer is to the right. Everything up to <code>mid</code> is too small, so <code>lo = ${mid+1}</code>.`,mid);lo=mid+1;f(4,`Range is now <code>[${lo}, ${hi})</code>.`)}
    else{f(5,`${a[mid]} ≥ ${t}: <code>mid</code> could be the answer or the answer is left of it. Keep it: <code>hi = ${mid}</code>.`,mid);hi=mid;f(6,`Range is now <code>[${lo}, ${hi})</code>.`)}}
  F.push({line:7,msg:`<code>lo == hi == ${lo}</code>. ${lo<a.length?`The first value ≥ ${t} is <code>a[${lo}] = ${a[lo]}</code>.`:'Every value is smaller than the target, so the insertion point is the end.'}`,vars:{lo,hi,answer:lo},view:{a,lo,hi,done:lo}});return F},
 render(v){const{a,lo,hi,mid,done}=v;const cls={},ptr={};a.forEach((x,k)=>{cls[k]=(k<lo||k>=hi)?'dim':'win'});if(mid!==undefined)cls[mid]='on';ptr[lo]=[['lo','']];if(hi<a.length)ptr[hi]=(ptr[hi]||[]).concat([['hi','b']]);if(mid!==undefined)ptr[mid]=(ptr[mid]||[]).concat([['mid','g']]);if(done!==undefined&&done<a.length)cls[done]='ok';
  let h=V.arr(a,{cls,ptr});if(hi===a.length||done===a.length)h+=`<div class="slabel" style="margin-top:8px">${done===a.length?'insertion point is past the last element':'hi = n (one past the end)'}</div>`;return h}});
/* ---- binary search on the answer ---- */
D('bsans',{title:'Binary search on the answer: integer square root',sub:'Find the last m with m·m ≤ x by testing a monotone predicate',lang:'python',
 inputs:[{id:'x',label:'x (≤ 60)',value:'37',type:'int',width:70}],presets:[{label:'x = 37',values:{x:'37'}},{label:'x = 49',values:{x:'49'}},{label:'x = 2',values:{x:'2'}}],
 code:['lo, hi = 0, x','while lo < hi:','    mid = (lo + hi + 1) // 2','    if mid * mid <= x:','        lo = mid','    else:','        hi = mid - 1','return lo'],
 frames({x}){x=Math.max(0,Math.min(60,x|0));let lo=0,hi=x;const F=[];const f=(line,msg,mid)=>F.push({line,msg,vars:{lo,hi,mid:mid===undefined?'-':mid},view:{x,lo,hi,mid}});
  f(0,`The predicate <code>m*m ≤ ${x}</code> is True for small m and False for large m. We want the boundary: the largest m where it is True.`);
  while(lo<hi){const mid=(lo+hi+1)>>1;f(2,`Test the upper middle <code>mid = ${mid}</code>: ${mid}² = ${mid*mid}. (Rounding up avoids an infinite loop when lo = mid.)`,mid);
    if(mid*mid<=x){f(4,`${mid*mid} ≤ ${x}: True. The answer is at least ${mid}: <code>lo = ${mid}</code>.`,mid);lo=mid}else{f(6,`${mid*mid} &gt; ${x}: False. The answer is below ${mid}: <code>hi = ${mid-1}</code>.`,mid);hi=mid-1}}
  F.push({line:7,msg:`Converged: <code>floor(√${x}) = ${lo}</code>.`,vars:{lo,hi,answer:lo},view:{x,lo,hi,done:lo}});return F},
 render(v){const{x,lo,hi,mid,done}=v;const m=Array.from({length:x+1},(_,k)=>k),cls={},ptr={};m.forEach(k=>{const p=k*k<=x;cls[k]=(k<lo||k>hi)?(p?'ok dim':'bad dim'):(p?'ok':'bad')});if(mid!==undefined)cls[mid]='on';ptr[lo]=[['lo','']];ptr[hi]=(ptr[hi]||[]).concat([['hi','b']]);if(done!==undefined)cls[done]='ok';
  return V.label('green: m² ≤ x is True   red: False')+V.arr(m,{cls,ptr})}});
/* ---- prefix sums + hash map ---- */
D('prefix',{title:'Prefix sums and a hash map',sub:'Count subarrays with sum k in one pass',lang:'python',
 inputs:[{id:'a',label:'Array (negatives allowed)',value:'3 4 7 2 -3 1 4 2',type:'ints',width:230},{id:'k',label:'k',value:'7',type:'int',width:60}],
 presets:[{label:'Example',values:{a:'3 4 7 2 -3 1 4 2',k:'7'}},{label:'1 1 1, k=2',values:{a:'1 1 1',k:'2'}},{label:'Zeros',values:{a:'0 0 0',k:'0'}}],
 code:['cnt = {0: 1}; s = ans = 0','for x in nums:','    s += x','    ans += cnt.get(s - k, 0)','    cnt[s] = cnt.get(s, 0) + 1'],
 frames({a,k}){const F=[];const cnt={0:1};let s=0,ans=0;const f=(line,msg,i,o)=>F.push({line,msg,vars:{s,ans,need:o&&o.need!==undefined?o.need:'-'},view:Object.assign({a,i,s,ans,cnt:Object.assign({},cnt)},o)});
  f(0,`Seed the map with <code>{0: 1}</code>: the empty prefix has sum 0. We need pairs of prefixes whose difference is <b>${k}</b>.`,-1);
  a.forEach((x,i)=>{s+=x;f(2,`Add <code>${x}</code>: the running prefix sum is <b>${s}</b>.`,i);const need=s-k;const c=cnt[need]||0;ans+=c;f(3,c?`We need an earlier prefix equal to <code>${s} − ${k} = ${need}</code>. It occurred <b>${c}</b> time${c>1?'s':''}, so ${c} subarray${c>1?'s':''} ending here sum to ${k}.`:`We need an earlier prefix equal to <code>${need}</code>. None seen, so no subarray ending here works.`,i,{need,hit:c>0});cnt[s]=(cnt[s]||0)+1;f(4,`Record prefix ${s} in the map.`,i)});return F},
 render(v){const{a,i}=v;const cls={};a.forEach((x,k)=>{cls[k]=k<=i?'win':'mut'});if(i>=0)cls[i]=v.hit?'ok':'on';return V.arr(a,{cls})+V.label('prefix counts seen so far')+`<div class="srow">${Object.keys(v.cnt).map(key=>`<span class="pill ${+key===v.need?'new':''}">${key} → ${v.cnt[key]}</span>`).join('')}</div><div class="srow" style="margin-top:8px"><span class="pill">prefix sum <b style="margin-left:6px">${v.s}</b></span><span class="pill">count <b style="margin-left:6px">${v.ans}</b></span></div>`}});
/* ---- monotonic stack ---- */
D('mono',{title:'Monotonic stack: next greater element',sub:'Each element is pushed once and popped once',lang:'python',
 inputs:[{id:'a',label:'Temperatures',value:'73 74 75 71 69 72 76 73',type:'ints',width:240}],presets:[{label:'Example',values:{a:'73 74 75 71 69 72 76 73'}},{label:'Decreasing',values:{a:'9 7 5 3 1'}},{label:'Increasing',values:{a:'1 3 5 7 9'}}],
 code:['out = [0] * len(t); st = []','for i, x in enumerate(t):','    while st and t[st[-1]] < x:','        j = st.pop(); out[j] = i - j','    st.append(i)'],
 frames({a}){const F=[];const out=a.map(()=>0),st=[];const f=(line,msg,i,o)=>F.push({line,msg,vars:{i,stack:st.slice()},view:Object.assign({a,i,st:st.slice(),out:out.slice()},o)});
  a.forEach((x,i)=>{f(1,`Day ${i}, temperature <b>${x}</b>. Does it answer anyone waiting on the stack?`,i);
    while(st.length&&a[st[st.length-1]]<x){const j=st.pop();out[j]=i-j;f(3,`<code>${a[j]}</code> (day ${j}) is colder than ${x}: its wait is <code>${i} − ${j} = ${i-j}</code> days. Pop it.`,i,{popped:j})}
    st.push(i);f(4,`Push day ${i}. The stack always holds days in decreasing temperature, each still waiting for something warmer.`,i)});
  F.push({line:4,msg:'Whatever is left on the stack never found a warmer day, so their answer stays 0.',vars:{stack:st.slice()},view:{a,i:a.length,st:st.slice(),out:out.slice()}});return F},
 render(v){const{a,i,st,out}=v;const cls={},ptr={};a.forEach((x,k)=>{cls[k]=st.includes(k)?'win':k<i?'ok':''});if(i<a.length)cls[i]='on';if(v.popped!==undefined)cls[v.popped]='ok';
  return V.arr(a,{cls})+V.label('answer so far')+V.pills(out,(k,p)=>k<i&&!st.includes(k)||p>0?'':'')+V.label('stack (indices, top last)')+V.pills(st.map(k=>`${k}:${a[k]}`),(k)=>k===st.length-1?'new':'')}});
/* ---- heap ---- */
D('heap',{title:'Binary min-heap',sub:'Insert sifts up, extract-min sifts down; the tree lives in an array',lang:'python',
 inputs:[{id:'ops',label:'Operations (numbers insert, p pops)',value:'5 3 8 1 9 2 p p 4',type:'text',width:260}],presets:[{label:'Build then pop',values:{ops:'5 3 8 1 9 2 p p 4'}},{label:'Sorted input',values:{ops:'1 2 3 4 5 6 7'}},{label:'Heapsort',values:{ops:'7 3 9 1 5 p p p p p'}}],
 code:['# insert: append, then sift up','while i > 0 and h[i] < h[(i-1)//2]:','    swap with parent','# extract: move last to root, sift down','while a child is smaller:','    swap with the smaller child'],
 frames({ops}){const toks=String(ops).trim().split(/\s+/).slice(0,24);const h=[],F=[];const f=(line,msg,o)=>F.push({line,msg,vars:{size:h.length,min:h.length?h[0]:'-'},view:Object.assign({h:h.slice()},o)});f(0,'Empty heap. Parent of index i is (i−1)//2; children are 2i+1 and 2i+2.',{});
  for(const t of toks){if(t==='p'||t==='P'){if(!h.length){f(3,'Pop on an empty heap: nothing to do.',{});continue}const m=h[0];const last=h.pop();if(h.length){h[0]=last;f(3,`Extract-min returns <b>${m}</b>. Move the last element (${last}) to the root, then sift down.`,{hot:[0],out:m});let i=0;for(;;){const l=2*i+1,r=l+1;let s=i;if(l<h.length&&h[l]<h[s])s=l;if(r<h.length&&h[r]<h[s])s=r;if(s===i){f(4,`${h[i]} is no larger than its children. Heap property restored.`,{hot:[i]});break}f(5,`${h[i]} is larger than its child ${h[s]}: swap down.`,{hot:[i,s]});[h[i],h[s]]=[h[s],h[i]];i=s;f(5,'Swapped.',{hot:[i]})}}else f(3,`Extract-min returns <b>${m}</b>; the heap is now empty.`,{out:m})}
    else{const x=+t;if(Number.isNaN(x))continue;h.push(x);let i=h.length-1;f(0,`Insert <b>${x}</b> at the end (index ${i}), then sift up.`,{hot:[i]});while(i>0){const p=(i-1)>>1;if(h[i]<h[p]){f(2,`${h[i]} &lt; parent ${h[p]}: swap up.`,{hot:[i,p]});[h[i],h[p]]=[h[p],h[i]];i=p;f(2,'Swapped.',{hot:[i]})}else{f(1,`${h[i]} ≥ parent ${h[p]}: stop.`,{hot:[i]});break}}}}
  f(0,'Done. The smallest element is always at index 0.',{});return F},
 render(v){const st={n:{}};(v.hot||[]).forEach((i,k)=>st.n[i]=k?'cmp':'on');return (v.h.length?V.tree(v.h,st):'<div class="slabel">empty heap</div>')+V.label('array form')+V.arr(v.h,{cls:Object.fromEntries((v.hot||[]).map(i=>[i,'on']))})+(v.out!==undefined?`<div class="srow" style="margin-top:6px"><span class="pill new">returned ${v.out}</span></div>`:'')}});
/* ---- sorting ---- */
const SORTS={
 bubble(a,f){const n=a.length;for(let i=0;i<n-1;i++){let sw=false;for(let j=0;j<n-1-i;j++){f({cmp:[j,j+1]},`Compare ${a[j]} and ${a[j+1]}.`);if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];sw=true;f({cmp:[j,j+1]},'Out of order: swap.')}}f({done:range(n-i-1,n)},`The largest remaining value has bubbled to position ${n-i-1}.`);if(!sw)break}},
 insertion(a,f){for(let i=1;i<a.length;i++){const x=a[i];let j=i-1;f({cur:i},`Take ${x} and insert it into the sorted prefix.`);while(j>=0&&a[j]>x){a[j+1]=a[j];j--;f({cur:j+1,cmp:[j+1]},`Shift ${a[j+1]} right.`)}a[j+1]=x;f({cur:j+1},`Place ${x}.`)}},
 selection(a,f){for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++){f({cmp:[m,j],cur:i},`Is ${a[j]} smaller than the current minimum ${a[m]}?`);if(a[j]<a[m])m=j}[a[i],a[m]]=[a[m],a[i]];f({done:range(0,i+1)},`Swap the minimum into position ${i}.`)}},
 merge(a,f){const aux=a.slice();(function ms(lo,hi){if(hi-lo<2)return;const mid=(lo+hi)>>1;ms(lo,mid);ms(mid,hi);let i=lo,j=mid,k=lo;while(i<mid||j<hi){if(j>=hi||(i<mid&&aux[i]<=aux[j])){a[k]=aux[i++]}else{a[k]=aux[j++]}k++;f({cur:k-1,range:[lo,hi]},`Merging [${lo}, ${hi}): write the smaller front element.`)}for(let t=lo;t<hi;t++)aux[t]=a[t]})(0,a.length)},
 quick(a,f){(function qs(lo,hi){if(lo>=hi)return;const p=a[hi];f({piv:hi,range:[lo,hi+1]},`Partition [${lo}, ${hi}] around pivot ${p}.`);let i=lo;for(let j=lo;j<hi;j++){f({piv:hi,cmp:[j,i]},`Is ${a[j]} less than the pivot ${p}?`);if(a[j]<p){[a[i],a[j]]=[a[j],a[i]];i++;f({piv:hi,cmp:[j,i-1]},'Yes: move it into the left part.')}}[a[i],a[hi]]=[a[hi],a[i]];f({done:[i]},`Pivot ${p} is now in its final place, index ${i}.`);qs(lo,i-1);qs(i+1,hi)})(0,a.length-1)}};
D('sort',{title:'Sorting algorithms',sub:'Watch comparisons and writes; compare how many steps each needs',
 inputs:[{id:'alg',label:'Algorithm',type:'select',value:'quick',options:[['bubble','Bubble sort'],['insertion','Insertion sort'],['selection','Selection sort'],['merge','Merge sort'],['quick','Quicksort (Lomuto)']]},{id:'a',label:'Values',value:'38 27 43 3 9 82 10 55 14 6 71 20',type:'ints',width:280}],
 frames({alg,a}){a=a.slice(0,28);const F=[];let comps=0;const arr=a.slice();F.push({msg:'Unsorted input.',vars:{},view:{a:arr.slice()}});SORTS[alg](arr,(o,msg)=>{if(o.cmp)comps++;F.push({msg,vars:{steps:F.length},view:Object.assign({a:arr.slice()},o)})});F.push({msg:`Sorted. ${F.length-1} recorded steps, ${comps} comparisons.`,vars:{steps:F.length-1,comparisons:comps},view:{a:arr.slice(),sorted:true}});return F},
 render(v){const cls=v.a.map((x,i)=>v.sorted?'ok':(v.done&&v.done.includes(i))?'ok':v.piv===i?'piv':v.cmp&&v.cmp.includes(i)?'cmp':v.cur===i?'on':'');return V.bars(v.a,cls)+`<div class="srow" style="margin-top:6px;color:var(--fg-3);font:12px var(--font-mono)">${v.a.join(' ')}</div>`}});
/* ---- intervals ---- */
D('intervals',{title:'Merging intervals',sub:'Sort by start, then sweep once',lang:'python',
 inputs:[{id:'t',label:'Intervals (start-end, separated by commas)',value:'1-3, 8-10, 2-6, 15-18, 17-20',type:'text',width:300}],presets:[{label:'Example',values:{t:'1-3, 8-10, 2-6, 15-18, 17-20'}},{label:'Nested',values:{t:'1-10, 2-3, 4-5, 11-12'}},{label:'Touching',values:{t:'1-2, 2-3, 3-4'}}],
 code:['out = []','for s, e in sorted(intervals):','    if out and s <= out[-1][1]:','        out[-1][1] = max(out[-1][1], e)','    else:','        out.append([s, e])'],
 frames({t}){const iv=String(t).split(',').map(x=>x.trim().split('-').map(Number)).filter(x=>x.length===2&&x.every(Number.isFinite)).map(([a,b])=>[Math.min(a,b),Math.max(a,b)]).slice(0,10);const sorted=iv.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const out=[],F=[];const max=Math.max(1,...sorted.map(x=>x[1]));const f=(line,msg,k)=>F.push({line,msg,vars:{merged:out.map(x=>x.join('-')).join(' ')},view:{sorted,k,out:out.map(x=>x.slice()),max}});
  f(1,'First sort by start so overlapping intervals become neighbours.',-1);
  sorted.forEach(([s,e],k)=>{if(out.length&&s<=out[out.length-1][1]){const o=out[out.length-1];f(2,`<code>${s} ≤ ${o[1]}</code>: [${s}, ${e}] overlaps the current merged interval [${o[0]}, ${o[1]}].`,k);o[1]=Math.max(o[1],e);f(3,`Extend it to [${o[0]}, ${o[1]}].`,k)}else{f(2,out.length?`<code>${s} &gt; ${out[out.length-1][1]}</code>: a gap, so [${s}, ${e}] starts a new interval.`:`First interval: start a merged interval.`,k);out.push([s,e]);f(5,`Append [${s}, ${e}].`,k)}});return F},
 render(v){const cls=v.sorted.map((x,i)=>i===v.k?'on':i<v.k?'ok':'');return V.label('sorted input')+V.timeline(v.sorted,cls,v.max)+V.label('merged so far')+(v.out.length?V.timeline(v.out,v.out.map(()=>'ok'),v.max):'<div class="srow"><span class="pill out">none yet</span></div>')}});
})();
