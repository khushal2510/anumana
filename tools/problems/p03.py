# ---------------- stack ----------------
P(id='valid-parentheses', title='Valid Parentheses', diff='easy', pattern='stack', tags='stack matching',
 desc="<p>The string <code>s</code> contains only the characters <code>()[]{}</code>. Return <code>True</code> if every bracket is closed by the same type in the correct order.</p>",
 py_sig="def is_valid(s):\n    pass\n", js_sig="function isValid(s) {\n}\n", fn=('is_valid','isValid'),
 tests=[["()"],["()[]{}"],["(]"],["([)]"],["{[]}"],[""],["(("],["]"]], big=[["("*10000+")"*10000]],
 hints=["The most recently opened bracket must be closed first: last in, first out.","Push openers. On a closer, the stack must be non-empty and its top must be the matching opener. At the end the stack must be empty."],
 py="def is_valid(s):\n    st = []; m = {')': '(', ']': '[', '}': '{'}\n    for c in s:\n        if c in m:\n            if not st or st.pop() != m[c]: return False\n        else: st.append(c)\n    return not st\n",
 js="function isValid(s) {\n  const st = [], m = {')': '(', ']': '[', '}': '{'};\n  for (const c of s) {\n    if (m[c]) { if (!st.length || st.pop() !== m[c]) return false; }\n    else st.push(c);\n  }\n  return st.length === 0;\n}\n",
 why="Nested structure is the signature of a stack. Do not forget the two failure modes: closing on an empty stack, and leftover openers.", cx="O(n)")

P(id='daily-temperatures', title='Daily Temperatures (Next Greater Element)', diff='medium', pattern='stack', tags='monotonic stack',
 desc="<p>For each day, return how many days you must wait until a warmer temperature. If there is none, use 0.</p>",
 py_sig="def daily_temperatures(t):\n    pass\n", js_sig="function dailyTemperatures(t) {\n}\n", fn=('daily_temperatures','dailyTemperatures'),
 tests=[[[73,74,75,71,69,72,76,73]],[[30,40,50,60]],[[30,60,90]],[[90,80,70]],[[50]],[[55,55,55]]], big=[[{'$gen':'ints','n':200000,'lo':30,'hi':100,'seed':3}]],
 hints=["Brute force looks ahead from each day: O(n²).","Keep a stack of days still waiting for a warmer day, with decreasing temperatures. When day i is warmer than the top, the top has found its answer: i - top."],
 py="def daily_temperatures(t):\n    out = [0] * len(t); st = []\n    for i, x in enumerate(t):\n        while st and t[st[-1]] < x:\n            j = st.pop(); out[j] = i - j\n        st.append(i)\n    return out\n",
 js="function dailyTemperatures(t) {\n  const out = new Array(t.length).fill(0), st = [];\n  for (let i = 0; i < t.length; i++) {\n    while (st.length && t[st[st.length - 1]] < t[i]) { const j = st.pop(); out[j] = i - j; }\n    st.push(i);\n  }\n  return out;\n}\n",
 why="A monotonic stack resolves 'next greater element' queries in amortised O(1): every index is pushed once and popped once.", cx="O(n)")

P(id='largest-rectangle', title='Largest Rectangle in a Histogram', diff='hard', pattern='stack', tags='monotonic stack area',
 desc="<p>Given bar heights of a histogram with unit width, return the area of the largest axis-aligned rectangle that fits inside it.</p>",
 py_sig="def largest_rectangle(h):\n    pass\n", js_sig="function largestRectangle(h) {\n}\n", fn=('largest_rectangle','largestRectangle'),
 tests=[[[2,1,5,6,2,3]],[[2,4]],[[1]],[[6,2,5,4,5,1,6]],[[1,1,1,1]],[[5,4,3,2,1]],[[]]], big=[[{'$gen':'ints','n':200000,'lo':0,'hi':10000,'seed':5}]],
 hints=["For each bar, the best rectangle using it as the shortest bar extends left and right until a shorter bar.","Keep a stack of indices with increasing heights. When a bar is shorter than the top, pop: the popped bar's rectangle spans from the new top + 1 to i - 1.","Append a sentinel height 0 at the end to flush the stack."],
 py="def largest_rectangle(h):\n    st = []; best = 0; h = h + [0]\n    for i, x in enumerate(h):\n        while st and h[st[-1]] >= x:\n            height = h[st.pop()]\n            left = st[-1] if st else -1\n            best = max(best, height * (i - left - 1))\n        st.append(i)\n    return best\n",
 js="function largestRectangle(h) {\n  h = [...h, 0]; const st = []; let best = 0;\n  for (let i = 0; i < h.length; i++) {\n    while (st.length && h[st[st.length - 1]] >= h[i]) {\n      const height = h[st.pop()], left = st.length ? st[st.length - 1] : -1;\n      best = Math.max(best, height * (i - left - 1));\n    }\n    st.push(i);\n  }\n  return best;\n}\n",
 why="The stack finds, for every bar, the nearest smaller bar on each side in one pass. Same machinery as 'next smaller element'.", cx="O(n)")

P(id='eval-rpn', title='Evaluate Reverse Polish Notation', diff='medium', pattern='stack', tags='stack expression',
 desc="<p>Evaluate an expression in reverse Polish notation. <code>tokens</code> is a list of strings: integers or one of <code>+ - * /</code>. Division truncates toward zero. All intermediate values fit in 64 bits.</p>",
 py_sig="def eval_rpn(tokens):\n    pass\n", js_sig="function evalRPN(tokens) {\n}\n", fn=('eval_rpn','evalRPN'),
 tests=[[["2","1","+","3","*"]],[["4","13","5","/","+"]],[["10","6","9","3","+","-11","*","/","*","17","+","5","+"]],[["7"]],[["3","-4","/"]],[["-7","2","/"]]],
 hints=["Operands are pushed; an operator pops two, applies, and pushes the result.","Careful with order: for <code>a b -</code> compute a - b, where b is popped first. Truncation toward zero: use <code>int(a / b)</code> in Python, <code>Math.trunc</code> in JS."],
 py="def eval_rpn(tokens):\n    st = []\n    for t in tokens:\n        if t in '+-*/' and len(t) == 1:\n            b = st.pop(); a = st.pop()\n            st.append(a + b if t == '+' else a - b if t == '-' else a * b if t == '*' else int(a / b))\n        else: st.append(int(t))\n    return st[0]\n",
 js="function evalRPN(tokens) {\n  const st = [];\n  for (const t of tokens) {\n    if (['+', '-', '*', '/'].includes(t)) {\n      const b = st.pop(), a = st.pop();\n      st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));\n    } else st.push(parseInt(t, 10));\n  }\n  return st[0];\n}\n",
 why="Postfix notation needs no parentheses or precedence: the stack holds pending operands. Shunting-yard converts infix to this form.", cx="O(n)")

# ---------------- heap ----------------
P(id='kth-largest', title='Kth Largest Element', diff='medium', pattern='heap', tags='heap selection',
 desc="<p>Return the <code>k</code>-th largest element of <code>nums</code> (the k-th in sorted descending order, counting duplicates). Aim for better than sorting when k is small: O(n log k) with a heap.</p>",
 py_sig="def kth_largest(nums, k):\n    pass\n", js_sig="function kthLargest(nums, k) {\n}\n", fn=('kth_largest','kthLargest'),
 tests=[[[3,2,1,5,6,4],2],[[3,2,3,1,2,4,5,5,6],4],[[1],1],[[7,7,7],2],[[-1,-5,-3],3],[[9,8,7,6,5],5]], big=[[{'$gen':'ints','n':300000,'lo':-1000000,'hi':1000000,'seed':3},10]],
 hints=["Keep the k largest values seen so far in a min-heap. The heap's root is then the k-th largest.","For each x: push; if the heap size exceeds k, pop the smallest. In Python use <code>heapq</code>; in JS you must implement a heap."],
 py="def kth_largest(nums, k):\n    import heapq\n    h = []\n    for x in nums:\n        if len(h) < k: heapq.heappush(h, x)\n        elif x > h[0]: heapq.heapreplace(h, x)\n    return h[0]\n",
 js="function kthLargest(nums, k) {\n  const h = [];\n  const up = i => { while (i > 0) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };\n  const down = i => { for (;;) { let m = i, l = 2 * i + 1, r = l + 1; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } };\n  for (const x of nums) {\n    if (h.length < k) { h.push(x); up(h.length - 1); }\n    else if (x > h[0]) { h[0] = x; down(0); }\n  }\n  return h[0];\n}\n",
 why="A size-k min-heap discards everything that cannot be among the top k. Quickselect achieves O(n) average if you need the best expected time.", cx="O(n log k) time, O(k) space")

P(id='merge-k-sorted', title='Merge K Sorted Lists', diff='medium', pattern='heap', tags='heap merge',
 desc="<p>Merge <code>k</code> sorted arrays into one sorted array.</p>",
 py_sig="def merge_k(lists):\n    pass\n", js_sig="function mergeK(lists) {\n}\n", fn=('merge_k','mergeK'),
 tests=[[[[1,4,5],[1,3,4],[2,6]]],[[]],[[[]]],[[[1],[0]]],[[[],[2],[1,3]]],[[[5,6,7],[1,2,3],[4]]]], big=[[[{'$gen':'sorted','n':5000,'lo':0,'hi':1000000,'seed':s} for s in range(1,21)]]],
 hints=["Keep one pointer per list. The next output is the smallest of the k current heads.","A heap of (value, list index, element index) gives the smallest head in O(log k). Pop, output, push the next element of that list."],
 py="def merge_k(lists):\n    import heapq\n    h = [(l[0], i, 0) for i, l in enumerate(lists) if l]\n    heapq.heapify(h); out = []\n    while h:\n        v, i, j = heapq.heappop(h); out.append(v)\n        if j + 1 < len(lists[i]): heapq.heappush(h, (lists[i][j + 1], i, j + 1))\n    return out\n",
 js="function mergeK(lists) {\n  const h = [];\n  const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);\n  const push = e => { h.push(e); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (!less(h[i], h[p])) break; [h[i], h[p]] = [h[p], h[i]]; i = p; } };\n  const pop = () => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { let m = i, l = 2 * i + 1, r = l + 1; if (l < h.length && less(h[l], h[m])) m = l; if (r < h.length && less(h[r], h[m])) m = r; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return top; };\n  lists.forEach((l, i) => { if (l.length) push([l[0], i, 0]); });\n  const out = [];\n  while (h.length) {\n    const [v, i, j] = pop(); out.push(v);\n    if (j + 1 < lists[i].length) push([lists[i][j + 1], i, j + 1]);\n  }\n  return out;\n}\n",
 why="This is the merge step of merge sort generalised to k inputs, and the core of external sorting. The heap holds at most k elements.", cx="O(N log k) for N total elements")

P(id='running-median', title='Running Median of a Stream', diff='hard', pattern='heap', tags='two heaps stream',
 desc="<p>Numbers arrive one at a time. After each arrival return the median of everything seen so far, as a float. Return the list of all medians. Aim for O(log n) per insertion with two heaps.</p>",
 py_sig="def running_median(stream):\n    pass\n", js_sig="function runningMedian(stream) {\n}\n", fn=('running_median','runningMedian'),
 tests=[[[5,15,1,3]],[[1]],[[2,2,2]],[[10,9,8,7,6]],[[-1,-2,-3,4]],[[1,2,3,4,5,6]]], big=[[{'$gen':'ints','n':2000,'lo':0,'hi':1000000,'seed':7}]],
 hints=["Keep the lower half in a max-heap and the upper half in a min-heap so the median sits at the tops.","Insert into the lower half then move its max to the upper half; if the upper half becomes larger, move its min back. Sizes differ by at most 1."],
 py="def running_median(stream):\n    import heapq\n    lo, hi, out = [], [], []\n    for x in stream:\n        heapq.heappush(lo, -x)\n        heapq.heappush(hi, -heapq.heappop(lo))\n        if len(hi) > len(lo): heapq.heappush(lo, -heapq.heappop(hi))\n        out.append(float(-lo[0]) if len(lo) > len(hi) else (-lo[0] + hi[0]) / 2)\n    return out\n",
 js="function runningMedian(stream) {\n  class H { constructor(c) { this.a = []; this.c = c; }\n    get size() { return this.a.length; } top() { return this.a[0]; }\n    push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (!this.c(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } }\n    pop() { const a = this.a, t = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { let m = i, L = 2 * i + 1, R = L + 1; if (L < a.length && this.c(a[L], a[m])) m = L; if (R < a.length && this.c(a[R], a[m])) m = R; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } } return t; } }\n  const lo = new H((a, b) => a > b), hi = new H((a, b) => a < b), out = [];\n  for (const x of stream) {\n    lo.push(x); hi.push(lo.pop());\n    if (hi.size > lo.size) lo.push(hi.pop());\n    out.push(lo.size > hi.size ? lo.top() : (lo.top() + hi.top()) / 2);\n  }\n  return out;\n}\n",
 why="Two heaps split the data at the median. Insertions rebalance with at most two heap operations. A sorted array with binary insertion is O(n) per insert; an order-statistic tree is the other standard answer.", cx="O(log n) per element")

# ---------------- intervals ----------------
P(id='merge-intervals', title='Merge Intervals', diff='medium', pattern='intervals', tags='sort sweep',
 desc="<p>Merge all overlapping closed intervals <code>[start, end]</code>. Intervals that touch (<code>[1,2]</code> and <code>[2,3]</code>) overlap. Return the merged intervals sorted by start.</p>",
 py_sig="def merge_intervals(iv):\n    pass\n", js_sig="function mergeIntervals(iv) {\n}\n", fn=('merge_intervals','mergeIntervals'),
 tests=[[[[1,3],[2,6],[8,10],[15,18]]],[[[1,4],[4,5]]],[[[1,4],[0,4]]],[[[1,4],[2,3]]],[[]],[[[5,6],[1,2],[3,4]]],[[[1,10],[2,3],[4,5],[6,7],[11,12]]]], big=[[{'$gen':'pairs','n':100000,'lo':0,'hi':1000000,'seed':3}]],
 hints=["Sort by start. Then overlapping intervals are adjacent.","Walk through; if the next start ≤ current end, extend the end with max(end, next end); otherwise emit the current interval and start a new one."],
 py="def merge_intervals(iv):\n    out = []\n    for s, e in sorted(([min(a), max(a)] for a in iv)):\n        if out and s <= out[-1][1]: out[-1][1] = max(out[-1][1], e)\n        else: out.append([s, e])\n    return out\n",
 js="function mergeIntervals(iv) {\n  const a = iv.map(([x, y]) => [Math.min(x, y), Math.max(x, y)]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);\n  const out = [];\n  for (const [s, e] of a) {\n    if (out.length && s <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], e);\n    else out.push([s, e]);\n  }\n  return out;\n}\n",
 why="After sorting by start, a single linear sweep suffices. Most interval problems start with 'sort by start (or end)'.", cx="O(n log n)")

P(id='min-meeting-rooms', title='Minimum Meeting Rooms', diff='medium', pattern='intervals', tags='sweep line events heap',
 desc="<p>Given meeting time intervals <code>[start, end)</code> (half-open: a meeting ending at 5 and another starting at 5 can share a room), return the minimum number of rooms required.</p>",
 py_sig="def min_rooms(meetings):\n    pass\n", js_sig="function minRooms(meetings) {\n}\n", fn=('min_rooms','minRooms'),
 tests=[[[[0,30],[5,10],[15,20]]],[[[7,10],[2,4]]],[[]],[[[1,5],[5,10],[10,15]]],[[[1,10],[2,9],[3,8],[4,7]]],[[[9,10],[4,9],[4,17]]]], big=[[{'$gen':'pairs','n':100000,'lo':0,'hi':100000,'seed':8}]],
 hints=["The answer is the maximum number of meetings overlapping at any instant.","Create events (time, +1) for starts and (time, -1) for ends, sort them with ends before starts at the same time, and sweep keeping a running count."],
 py="def min_rooms(meetings):\n    ev = []\n    for a, b in meetings:\n        s, e = min(a, b), max(a, b)\n        if s == e: continue\n        ev.append((s, 1)); ev.append((e, -1))\n    ev.sort(); cur = best = 0\n    for _, d in ev:\n        cur += d; best = max(best, cur)\n    return best\n",
 js="function minRooms(meetings) {\n  const ev = [];\n  for (const [a, b] of meetings) { const s = Math.min(a, b), e = Math.max(a, b); if (s === e) continue; ev.push([s, 1], [e, -1]); }\n  ev.sort((p, q) => p[0] - q[0] || p[1] - q[1]);\n  let cur = 0, best = 0;\n  for (const [, d] of ev) { cur += d; best = Math.max(best, cur); }\n  return best;\n}\n",
 why="The sweep-line (event) technique: convert intervals to +1/-1 events and scan. Sorting (time, delta) puts -1 before +1 at ties, so back-to-back meetings share a room.", cx="O(n log n)")

P(id='interval-intersections', title='Interval List Intersections', diff='medium', pattern='intervals', tags='two pointers sorted',
 desc="<p><code>a</code> and <code>b</code> are each lists of disjoint closed intervals sorted by start. Return their intersections as a sorted list of intervals.</p>",
 py_sig="def intersections(a, b):\n    pass\n", js_sig="function intersections(a, b) {\n}\n", fn=('intersections','intersections'),
 tests=[[[[0,2],[5,10],[13,23],[24,25]],[[1,5],[8,12],[15,24],[25,26]]],[[],[[1,3]]],[[[1,3],[5,9]],[]],[[[1,7]],[[3,10]]],[[[1,2]],[[3,4]]],[[[1,3]],[[3,5]]]],
 hints=["Two pointers, one per list. The overlap of the current pair is [max(starts), min(ends)] if non-empty.","Advance the pointer whose interval ends first: it cannot intersect anything further in the other list."],
 py="def intersections(a, b):\n    i = j = 0; out = []\n    while i < len(a) and j < len(b):\n        lo = max(a[i][0], b[j][0]); hi = min(a[i][1], b[j][1])\n        if lo <= hi: out.append([lo, hi])\n        if a[i][1] < b[j][1]: i += 1\n        else: j += 1\n    return out\n",
 js="function intersections(a, b) {\n  let i = 0, j = 0; const out = [];\n  while (i < a.length && j < b.length) {\n    const lo = Math.max(a[i][0], b[j][0]), hi = Math.min(a[i][1], b[j][1]);\n    if (lo <= hi) out.push([lo, hi]);\n    if (a[i][1] < b[j][1]) i++; else j++;\n  }\n  return out;\n}\n",
 why="A merge-like two-pointer walk over two sorted sequences. Same pattern as merging sorted arrays.", cx="O(m + n)")

# ---------------- backtracking ----------------
P(id='subsets', title='All Subsets', diff='medium', pattern='backtracking', tags='recursion power set',
 desc="<p>Return all subsets of a list of distinct integers (the power set). Order of subsets and of elements within each subset does not matter.</p>",
 py_sig="def subsets(nums):\n    pass\n", js_sig="function subsets(nums) {\n}\n", fn=('subsets','subsets'), unordered='deep',
 tests=[[[1,2,3]],[[0]],[[]],[[5,1]],[[1,2,3,4]]], big=[[list(range(13))]],
 hints=["For each element you decide: include it or not. That is a binary decision tree with 2^n leaves.","Recursive function <code>go(i, cur)</code>: if i == n record a copy of cur; otherwise go(i+1, cur) and go(i+1, cur + [nums[i]]). Alternatively iterate: start with [[]] and for each x append x to a copy of every existing subset."],
 py="def subsets(nums):\n    out = [[]]\n    for x in nums:\n        out += [s + [x] for s in out]\n    return out\n",
 js="function subsets(nums) {\n  let out = [[]];\n  for (const x of nums) out = out.concat(out.map(s => [...s, x]));\n  return out;\n}\n",
 why="Counting argument: n elements, 2 choices each, so 2^n outputs; the work is proportional to the output size. The iterative doubling form avoids recursion entirely.", cx="O(n · 2^n)")

P(id='permutations', title='All Permutations', diff='medium', pattern='backtracking', tags='recursion permutations',
 desc="<p>Return all permutations of a list of distinct integers, in any order.</p>",
 py_sig="def permutations(nums):\n    pass\n", js_sig="function permutations(nums) {\n}\n", fn=('permutations','permutations'), unordered='outer',
 tests=[[[1,2,3]],[[0,1]],[[1]],[[]],[[1,2,3,4]]], big=[[[1,2,3,4,5,6,7,8]]],
 hints=["Choose the first element from the unused ones, then recurse on the rest.","Keep a <code>used</code> boolean array and a current path; when the path has length n, record it. Undo the choice after the recursive call (backtrack)."],
 py="def permutations(nums):\n    out = []; n = len(nums); used = [False] * n; cur = []\n    def go():\n        if len(cur) == n:\n            out.append(cur[:]); return\n        for i in range(n):\n            if not used[i]:\n                used[i] = True; cur.append(nums[i]); go(); cur.pop(); used[i] = False\n    go()\n    return out\n",
 js="function permutations(nums) {\n  const out = [], n = nums.length, used = new Array(n).fill(false), cur = [];\n  (function go() {\n    if (cur.length === n) { out.push([...cur]); return; }\n    for (let i = 0; i < n; i++) {\n      if (used[i]) continue;\n      used[i] = true; cur.push(nums[i]); go(); cur.pop(); used[i] = false;\n    }\n  })();\n  return out;\n}\n",
 why="Backtracking template: choose, explore, un-choose. The state (path, used) is shared and mutated in place, so the undo step is what makes it correct.", cx="O(n · n!)")

P(id='n-queens', title='N Queens: Count Solutions', diff='hard', pattern='backtracking', tags='pruning bitmask',
 desc="<p>Return the number of ways to place <code>n</code> queens on an n×n board so that no two attack each other (same row, column or diagonal).</p>",
 py_sig="def n_queens(n):\n    pass\n", js_sig="function nQueens(n) {\n}\n", fn=('n_queens','nQueens'),
 tests=[[1],[2],[3],[4],[5],[6],[8]], big=[[10]], limit=5000,
 hints=["Place one queen per row. For each row choose a column that is not attacked.","Track attacked columns and the two diagonal families: <code>col</code>, <code>row - col</code>, <code>row + col</code>. Sets or bitmasks both work; bitmasks are fastest."],
 py="def n_queens(n):\n    cols = set(); d1 = set(); d2 = set(); cnt = 0\n    def go(r):\n        nonlocal cnt\n        if r == n: cnt += 1; return\n        for c in range(n):\n            if c in cols or r - c in d1 or r + c in d2: continue\n            cols.add(c); d1.add(r - c); d2.add(r + c)\n            go(r + 1)\n            cols.remove(c); d1.remove(r - c); d2.remove(r + c)\n    go(0)\n    return cnt\n",
 js="function nQueens(n) {\n  let cnt = 0;\n  const cols = new Set(), d1 = new Set(), d2 = new Set();\n  (function go(r) {\n    if (r === n) { cnt++; return; }\n    for (let c = 0; c < n; c++) {\n      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;\n      cols.add(c); d1.add(r - c); d2.add(r + c);\n      go(r + 1);\n      cols.delete(c); d1.delete(r - c); d2.delete(r + c);\n    }\n  })(0);\n  return cnt;\n}\n",
 why="Pruning is the point: you abandon a branch as soon as a placement is illegal, so the search visits far fewer than n^n states. Counts for n = 1..10 are 1, 0, 0, 2, 10, 4, 40, 92, 352, 724.", cx="Exponential, heavily pruned")

P(id='combination-sum', title='Combination Sum', diff='medium', pattern='backtracking', tags='recursion unbounded',
 desc="<p>Given distinct positive integers <code>cands</code> and a <code>target</code>, return all unique combinations whose elements sum to target. Each number may be used any number of times. Order does not matter.</p>",
 py_sig="def combination_sum(cands, target):\n    pass\n", js_sig="function combinationSum(cands, target) {\n}\n", fn=('combination_sum','combinationSum'), unordered='deep',
 tests=[[[2,3,6,7],7],[[2,3,5],8],[[2],1],[[1],3],[[7,3,2],18],[[4,5],3]],
 hints=["Process candidates in order and either take the current one again or move to the next. Never move backwards, otherwise you count the same multiset in different orders.","Recursive <code>go(i, remaining, path)</code>: stop when remaining == 0 (record) or &lt; 0 or i == n."],
 py="def combination_sum(cands, target):\n    out = []; cands = sorted(cands)\n    def go(i, rem, path):\n        if rem == 0: out.append(path[:]); return\n        for j in range(i, len(cands)):\n            if cands[j] > rem: break\n            path.append(cands[j]); go(j, rem - cands[j], path); path.pop()\n    go(0, target, [])\n    return out\n",
 js="function combinationSum(cands, target) {\n  const out = []; cands = [...cands].sort((a, b) => a - b);\n  (function go(i, rem, path) {\n    if (rem === 0) { out.push([...path]); return; }\n    for (let j = i; j < cands.length; j++) {\n      if (cands[j] > rem) break;\n      path.push(cands[j]); go(j, rem - cands[j], path); path.pop();\n    }\n  })(0, target, []);\n  return out;\n}\n",
 why="Iterating from index i (not 0) enforces a canonical order so each multiset appears once. Sorting lets you break early.", cx="Exponential; pruned by sorting")
