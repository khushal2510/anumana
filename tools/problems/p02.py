# ---------------- sliding window ----------------
P(id='max-sum-subarray-k', title='Maximum Sum of a Window of Size K', diff='easy', pattern='sliding-window', tags='fixed window',
 desc="<p>Return the maximum sum of any <code>k</code> consecutive elements of <code>nums</code>. If <code>len(nums) &lt; k</code> return 0.</p>",
 py_sig="def max_window_sum(nums, k):\n    pass\n", js_sig="function maxWindowSum(nums, k) {\n}\n", fn=('max_window_sum','maxWindowSum'),
 tests=[[[2,1,5,1,3,2],3],[[1,4,2,10,23,3,1,0,20],4],[[5],1],[[1,2],3],[[-3,-1,-4,-2],2],[[7,7,7,7],4]], big=[[{'$gen':'ints','n':300000,'lo':-100,'hi':100,'seed':3},1000]],
 hints=["Recomputing each window from scratch costs O(nk).","Slide the window by one: add the new element on the right, subtract the one that left on the left."],
 py="def max_window_sum(nums, k):\n    if len(nums) < k: return 0\n    s = sum(nums[:k]); best = s\n    for i in range(k, len(nums)):\n        s += nums[i] - nums[i - k]\n        best = max(best, s)\n    return best\n",
 js="function maxWindowSum(nums, k) {\n  if (nums.length < k) return 0;\n  let s = 0;\n  for (let i = 0; i < k; i++) s += nums[i];\n  let best = s;\n  for (let i = k; i < nums.length; i++) { s += nums[i] - nums[i - k]; best = Math.max(best, s); }\n  return best;\n}\n",
 why="A fixed window is a running aggregate: O(1) update per step instead of O(k) recomputation.", cx="O(n) time, O(1) space")

P(id='longest-substring-no-repeat', title='Longest Substring Without Repeating Characters', diff='medium', pattern='sliding-window', tags='variable window hash',
 desc="<p>Return the length of the longest substring of <code>s</code> in which all characters are distinct.</p>",
 py_sig="def longest_unique(s):\n    pass\n", js_sig="function longestUnique(s) {\n}\n", fn=('longest_unique','longestUnique'),
 tests=[["abcabcbb"],["bbbbb"],["pwwkew"],[""],["dvdf"],["abba"],["tmmzuxt"]], big=[[{'$gen':'str','n':200000,'alpha':'abcdefghijklmnopqrstuvwxyz','seed':5}]],
 hints=["Maintain a window [l, r] that always has distinct characters. When s[r] is already inside, the left edge must move past its previous occurrence.","Store last index of each character in a dict. On a repeat at index r with previous index p inside the window, set l = max(l, p + 1). The max matters ('abba')."],
 py="def longest_unique(s):\n    last = {}; l = best = 0\n    for r, c in enumerate(s):\n        if c in last and last[c] >= l:\n            l = last[c] + 1\n        last[c] = r\n        best = max(best, r - l + 1)\n    return best\n",
 js="function longestUnique(s) {\n  const last = new Map(); let l = 0, best = 0;\n  for (let r = 0; r < s.length; r++) {\n    const c = s[r];\n    if (last.has(c) && last.get(c) >= l) l = last.get(c) + 1;\n    last.set(c, r);\n    best = Math.max(best, r - l + 1);\n  }\n  return best;\n}\n",
 why="Each index enters the window once and leaves once: amortised O(n). The condition <code>last[c] &gt;= l</code> ignores stale occurrences that already left the window.", cx="O(n) time, O(alphabet) space")

P(id='longest-repeating-replacement', title='Longest Repeating Character Replacement', diff='medium', pattern='sliding-window', tags='variable window counts',
 desc="<p>You may replace at most <code>k</code> characters of <code>s</code> with any uppercase letter. Return the length of the longest substring you can make of a single repeated letter.</p>",
 py_sig="def char_replacement(s, k):\n    pass\n", js_sig="function charReplacement(s, k) {\n}\n", fn=('char_replacement','charReplacement'),
 tests=[["ABAB",2],["AABABBA",1],["AAAA",0],["ABCDE",1],["",3],["ABBB",2]], big=[[{'$gen':'str','n':200000,'alpha':'ABCD','seed':4},50]],
 hints=["A window is valid if (window length) - (count of its most frequent letter) ≤ k.","Keep counts in the window. You do not need the exact max frequency to shrink; keeping the best max seen so far is enough, because only a larger max can improve the answer."],
 py="def char_replacement(s, k):\n    cnt = {}; l = mx = best = 0\n    for r, c in enumerate(s):\n        cnt[c] = cnt.get(c, 0) + 1\n        mx = max(mx, cnt[c])\n        if r - l + 1 - mx > k:\n            cnt[s[l]] -= 1; l += 1\n        best = max(best, r - l + 1)\n    return best\n",
 js="function charReplacement(s, k) {\n  const cnt = {}; let l = 0, mx = 0, best = 0;\n  for (let r = 0; r < s.length; r++) {\n    cnt[s[r]] = (cnt[s[r]] || 0) + 1;\n    mx = Math.max(mx, cnt[s[r]]);\n    if (r - l + 1 - mx > k) { cnt[s[l]]--; l++; }\n    best = Math.max(best, r - l + 1);\n  }\n  return best;\n}\n",
 why="The window never shrinks below the best size found, it only slides. A stale <code>mx</code> can only over-estimate validity of windows no larger than the best, which cannot raise the answer.", cx="O(n) time, O(1) space")

P(id='min-window-substring', title='Minimum Window Substring', diff='hard', pattern='sliding-window', tags='variable window counts',
 desc="<p>Return the shortest substring of <code>s</code> that contains every character of <code>t</code> (with multiplicity). If there are several of the same length return the leftmost. Return an empty string if none exists.</p>",
 py_sig="def min_window(s, t):\n    pass\n", js_sig="function minWindow(s, t) {\n}\n", fn=('min_window','minWindow'),
 tests=[["ADOBECODEBANC","ABC"],["a","a"],["a","aa"],["ab","b"],["aaflslflsldkalskaaa","aaa"],["abc","cba"],["",""]], big=[[{'$gen':'str','n':200000,'alpha':'abcdefgh','seed':2},"hhgfedcbaa"]],
 hints=["Expand the right edge until the window covers t, then shrink the left edge as far as possible while still covering.","Track need[c] counts and a single integer 'missing' = number of characters still needed. Update it only when a count crosses zero."],
 py="def min_window(s, t):\n    if not t: return ''\n    need = {}\n    for c in t: need[c] = need.get(c, 0) + 1\n    missing = len(t); l = 0; best = (len(s) + 1, 0)\n    for r, c in enumerate(s):\n        if need.get(c, 0) > 0: missing -= 1\n        need[c] = need.get(c, 0) - 1\n        if missing == 0:\n            while need[s[l]] < 0:\n                need[s[l]] += 1; l += 1\n            if r - l + 1 < best[0]: best = (r - l + 1, l)\n            need[s[l]] += 1; missing += 1; l += 1\n    return '' if best[0] > len(s) else s[best[1]:best[1] + best[0]]\n",
 js="function minWindow(s, t) {\n  if (!t) return '';\n  const need = {};\n  for (const c of t) need[c] = (need[c] || 0) + 1;\n  let missing = t.length, l = 0, bl = 0, bn = s.length + 1;\n  for (let r = 0; r < s.length; r++) {\n    const c = s[r];\n    if ((need[c] || 0) > 0) missing--;\n    need[c] = (need[c] || 0) - 1;\n    if (missing === 0) {\n      while (need[s[l]] < 0) { need[s[l]]++; l++; }\n      if (r - l + 1 < bn) { bn = r - l + 1; bl = l; }\n      need[s[l]]++; missing++; l++;\n    }\n  }\n  return bn > s.length ? '' : s.slice(bl, bl + bn);\n}\n",
 why="Counting 'missing' makes the validity check O(1). Both pointers only move forward, so the total work is O(n) even though there is an inner loop.", cx="O(|s| + |t|) time")

P(id='sliding-window-max', title='Sliding Window Maximum', diff='hard', pattern='sliding-window', tags='deque monotonic',
 desc="<p>Return the maximum of every window of size <code>k</code> as it slides across <code>nums</code>. The output has <code>len(nums) - k + 1</code> values.</p>",
 py_sig="def window_max(nums, k):\n    pass\n", js_sig="function windowMax(nums, k) {\n}\n", fn=('window_max','windowMax'),
 tests=[[[1,3,-1,-3,5,3,6,7],3],[[1],1],[[9,11],2],[[4,3,2,1],2],[[1,2,3,4,5],3],[[5,5,5,5],2]], big=[[{'$gen':'ints','n':200000,'lo':-1000,'hi':1000,'seed':14},500]],
 hints=["A heap works in O(n log n) with lazy deletion. Aim for O(n).","Keep a deque of indices whose values are decreasing. The front is always the max of the current window."],
 py="def window_max(nums, k):\n    from collections import deque\n    dq = deque(); out = []\n    for i, x in enumerate(nums):\n        while dq and nums[dq[-1]] <= x: dq.pop()\n        dq.append(i)\n        if dq[0] <= i - k: dq.popleft()\n        if i >= k - 1: out.append(nums[dq[0]])\n    return out\n",
 js="function windowMax(nums, k) {\n  const dq = []; let head = 0; const out = [];\n  for (let i = 0; i < nums.length; i++) {\n    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();\n    dq.push(i);\n    if (dq[head] <= i - k) head++;\n    if (i >= k - 1) out.push(nums[dq[head]]);\n  }\n  return out;\n}\n",
 why="An element that is smaller than a later element can never be the maximum again, so it is evicted from the back. Each index is pushed and popped once: amortised O(1) per step.", cx="O(n) time, O(k) space")

# ---------------- prefix / scans ----------------
P(id='max-subarray', title='Maximum Subarray (Kadane)', diff='medium', pattern='prefix-sum', tags='dp scan kadane',
 desc="<p>Return the largest sum of a non-empty contiguous subarray.</p>",
 py_sig="def max_subarray(nums):\n    pass\n", js_sig="function maxSubarray(nums) {\n}\n", fn=('max_subarray','maxSubarray'),
 tests=[[[-2,1,-3,4,-1,2,1,-5,4]],[[1]],[[5,4,-1,7,8]],[[-3,-2,-5]],[[-1,2,-1,2,-1]],[[0,0,0]]], big=[[{'$gen':'ints','n':300000,'lo':-50,'hi':49,'seed':6}]],
 hints=["Let best_end[i] be the best sum of a subarray ending exactly at i. How does it relate to best_end[i-1]?","best_end[i] = max(nums[i], best_end[i-1] + nums[i]). The answer is the maximum over i."],
 py="def max_subarray(nums):\n    cur = best = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best\n",
 js="function maxSubarray(nums) {\n  let cur = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    best = Math.max(best, cur);\n  }\n  return best;\n}\n",
 why="Either extend the previous best subarray or restart here. Equivalent view: best prefix sum minus the smallest earlier prefix sum.", cx="O(n) time, O(1) space")

P(id='product-except-self', title='Product of Array Except Self', diff='medium', pattern='prefix-sum', tags='prefix suffix',
 desc="<p>Return an array <code>out</code> where <code>out[i]</code> is the product of every element of <code>nums</code> except <code>nums[i]</code>. Do not use division.</p>",
 py_sig="def product_except_self(nums):\n    pass\n", js_sig="function productExceptSelf(nums) {\n}\n", fn=('product_except_self','productExceptSelf'),
 tests=[[[1,2,3,4]],[[-1,1,0,-3,3]],[[2,3]],[[0,0]],[[5,1,1,1]],[[1,-1,1,-1]]],
 hints=["out[i] = (product of everything left of i) × (product of everything right of i).","One pass left to right fills a prefix product; a second pass right to left multiplies in the suffix product using a single running variable."],
 py="def product_except_self(nums):\n    n = len(nums); out = [1] * n; p = 1\n    for i in range(n):\n        out[i] = p; p *= nums[i]\n    p = 1\n    for i in range(n - 1, -1, -1):\n        out[i] *= p; p *= nums[i]\n    return out\n",
 js="function productExceptSelf(nums) {\n  const n = nums.length, out = new Array(n).fill(1);\n  let p = 1;\n  for (let i = 0; i < n; i++) { out[i] = p; p *= nums[i]; }\n  p = 1;\n  for (let i = n - 1; i >= 0; i--) { out[i] *= p; p *= nums[i]; }\n  return out;\n}\n",
 why="Prefix times suffix. Division fails on zeros; the two-pass scan handles them naturally.", cx="O(n) time, O(1) extra space")

P(id='range-sum-queries', title='Range Sum Queries', diff='easy', pattern='prefix-sum', tags='prefix',
 desc="<p>Given <code>nums</code> and a list of queries <code>[l, r]</code> (inclusive indices), return the sum of <code>nums[l..r]</code> for each query. There are many queries, so each must be answered in O(1) after preprocessing.</p>",
 py_sig="def range_sums(nums, queries):\n    pass\n", js_sig="function rangeSums(nums, queries) {\n}\n", fn=('range_sums','rangeSums'),
 tests=[[[1,2,3,4,5],[[0,2],[1,3],[0,4],[2,2]]],[[-2,0,3,-5,2,-1],[[0,2],[2,5],[0,5]]],[[7],[[0,0]]],[[1,1,1],[]]], big=[[{'$gen':'ints','n':100000,'lo':-9,'hi':9,'seed':2},{'$gen':'pairs','n':100000,'lo':0,'hi':0,'seed':1}]],
 hints=["Precompute P where P[i] is the sum of the first i elements (P[0] = 0).","The sum of nums[l..r] is P[r+1] - P[l]."],
 py="def range_sums(nums, queries):\n    P = [0]\n    for x in nums: P.append(P[-1] + x)\n    return [P[r + 1] - P[l] for l, r in queries]\n",
 js="function rangeSums(nums, queries) {\n  const P = [0];\n  for (const x of nums) P.push(P[P.length - 1] + x);\n  return queries.map(([l, r]) => P[r + 1] - P[l]);\n}\n",
 why="Pay O(n) once so each query is O(1). The padding element P[0] = 0 removes the l = 0 special case.", cx="O(n + q)")

# ---------------- binary search ----------------
P(id='lower-bound', title='Lower Bound (Insert Position)', diff='easy', pattern='binary-search', tags='sorted bisect',
 desc="<p><code>nums</code> is sorted ascending (may contain duplicates). Return the smallest index <code>i</code> such that <code>nums[i] &gt;= target</code>, or <code>len(nums)</code> if there is none. This is C++ <code>std::lower_bound</code> and Python <code>bisect_left</code>.</p>",
 py_sig="def lower_bound(nums, target):\n    pass\n", js_sig="function lowerBound(nums, target) {\n}\n", fn=('lower_bound','lowerBound'),
 tests=[[[1,3,5,6],5],[[1,3,5,6],2],[[1,3,5,6],7],[[1,3,5,6],0],[[],4],[[2,2,2,2],2],[[1,2,2,2,3],3]], big=[[{'$gen':'sorted','n':500000,'lo':0,'hi':10000000,'seed':3},5000000]],
 hints=["Keep the invariant: everything before lo is &lt; target and everything from hi on is ≥ target. Use a half-open range [lo, hi).","mid = (lo + hi) // 2. If nums[mid] &lt; target, lo = mid + 1, else hi = mid. Stop when lo == hi."],
 py="def lower_bound(nums, target):\n    lo, hi = 0, len(nums)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if nums[mid] < target: lo = mid + 1\n        else: hi = mid\n    return lo\n",
 js="function lowerBound(nums, target) {\n  let lo = 0, hi = nums.length;\n  while (lo < hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] < target) lo = mid + 1; else hi = mid;\n  }\n  return lo;\n}\n",
 why="Binary search is about an invariant, not about 'finding the value'. Half-open intervals with a monotone predicate avoid off-by-one errors: the answer is the first index where the predicate becomes true.", cx="O(log n)")

P(id='search-rotated', title='Search in a Rotated Sorted Array', diff='medium', pattern='binary-search', tags='sorted rotation',
 desc="<p>A sorted array of distinct integers was rotated at an unknown pivot (for example <code>[4,5,6,7,0,1,2]</code>). Return the index of <code>target</code>, or <code>-1</code>. Required: O(log n).</p>",
 py_sig="def search_rotated(nums, target):\n    pass\n", js_sig="function searchRotated(nums, target) {\n}\n", fn=('search_rotated','searchRotated'),
 tests=[[[4,5,6,7,0,1,2],0],[[4,5,6,7,0,1,2],3],[[1],0],[[1],1],[[3,1],1],[[5,1,3],5],[[6,7,0,1,2,4,5],6],[[1,2,3,4,5],4]], big=[[{'$gen':'perm','n':300000,'seed':3},77]],
 hints=["At any mid, at least one of the two halves is sorted. Which one? Compare nums[lo] with nums[mid].","If the sorted half contains target, search it; otherwise search the other half."],
 py="def search_rotated(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target: return mid\n        if nums[lo] <= nums[mid]:\n            if nums[lo] <= target < nums[mid]: hi = mid - 1\n            else: lo = mid + 1\n        else:\n            if nums[mid] < target <= nums[hi]: lo = mid + 1\n            else: hi = mid - 1\n    return -1\n",
 js="function searchRotated(nums, target) {\n  let lo = 0, hi = nums.length - 1;\n  while (lo <= hi) {\n    const mid = (lo + hi) >> 1;\n    if (nums[mid] === target) return mid;\n    if (nums[lo] <= nums[mid]) {\n      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1; else lo = mid + 1;\n    } else {\n      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1; else hi = mid - 1;\n    }\n  }\n  return -1;\n}\n",
 why="Rotation breaks global order but keeps one sorted half at every step; deciding which half is sorted is O(1), so the range still halves.", cx="O(log n)")

P(id='isqrt', title='Integer Square Root', diff='easy', pattern='binary-search', tags='search on answer',
 desc="<p>Return <code>floor(sqrt(x))</code> for a non-negative integer <code>x</code> up to 10<sup>18</sup> without using floating point square root (floats lose precision at that size).</p>",
 py_sig="def isqrt(x):\n    pass\n", js_sig="function isqrt(x) {\n  // x may be given as a Number up to 2**53; use BigInt internally if you wish\n}\n", fn=('isqrt','isqrt'),
 tests=[[0],[1],[4],[8],[15],[16],[99999999],[2147395600],[9007199254740991]],
 hints=["The predicate 'm*m &lt;= x' is true for small m and false for large m. Binary search for the last true m.","Search m in [0, x]. For large x the product m*m can overflow in C++; in Python and JS numbers it is fine for this test range."],
 py="def isqrt(x):\n    lo, hi = 0, x\n    while lo < hi:\n        mid = (lo + hi + 1) // 2\n        if mid * mid <= x: lo = mid\n        else: hi = mid - 1\n    return lo\n",
 js="function isqrt(x) {\n  let lo = 0n, hi = BigInt(x);\n  const X = BigInt(x);\n  while (lo < hi) {\n    const mid = (lo + hi + 1n) / 2n;\n    if (mid * mid <= X) lo = mid; else hi = mid - 1n;\n  }\n  return Number(lo);\n}\n",
 why="Search on the answer: when you can test 'is m feasible?' and feasibility is monotone in m, binary search finds the boundary. Note the upper-mid (+1) when searching for the last true value, to avoid an infinite loop.", cx="O(log x)")

P(id='ship-capacity', title='Minimum Shipping Capacity', diff='medium', pattern='binary-search', tags='search on answer greedy',
 desc="<p>Packages with weights <code>w</code> must be shipped in the given order within <code>days</code> days. Each day the ship carries consecutive packages with total weight at most its capacity. Return the minimum capacity that works.</p>",
 py_sig="def ship_capacity(w, days):\n    pass\n", js_sig="function shipCapacity(w, days) {\n}\n", fn=('ship_capacity','shipCapacity'),
 tests=[[[1,2,3,4,5,6,7,8,9,10],5],[[3,2,2,4,1,4],3],[[1,2,3,1,1],4],[[10],1],[[5,5,5,5],4],[[5,5,5,5],1],[[7,2,5,10,8],2]], big=[[{'$gen':'ints','n':100000,'lo':1,'hi':500,'seed':3},500]],
 hints=["Feasibility is monotone: if capacity C works, any larger capacity works too.","Binary search C between max(w) and sum(w). To test a C, greedily fill each day and count the days used."],
 py="def ship_capacity(w, days):\n    def need(c):\n        d, cur = 1, 0\n        for x in w:\n            if cur + x > c: d += 1; cur = 0\n            cur += x\n        return d\n    lo, hi = max(w), sum(w)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        if need(mid) <= days: hi = mid\n        else: lo = mid + 1\n    return lo\n",
 js="function shipCapacity(w, days) {\n  const need = c => { let d = 1, cur = 0; for (const x of w) { if (cur + x > c) { d++; cur = 0; } cur += x; } return d; };\n  let lo = w.reduce((a, b) => Math.max(a, b), 0), hi = w.reduce((a, b) => a + b, 0);\n  while (lo < hi) {\n    const mid = (lo + hi) >> 1;\n    if (need(mid) <= days) hi = mid; else lo = mid + 1;\n  }\n  return lo;\n}\n",
 why="'Minimise the maximum' almost always means binary search on the answer with a greedy feasibility check. Total cost O(n log(sum)).", cx="O(n log S)")

P(id='median-two-sorted', title='Median of Two Sorted Arrays', diff='hard', pattern='binary-search', tags='partition',
 desc="<p>Given two sorted arrays <code>a</code> and <code>b</code> (not both empty), return the median of all their elements combined as a float. Required: O(log min(m, n)).</p>",
 py_sig="def median_sorted(a, b):\n    pass\n", js_sig="function medianSorted(a, b) {\n}\n", fn=('median_sorted','medianSorted'),
 tests=[[[1,3],[2]],[[1,2],[3,4]],[[],[1]],[[0,0],[0,0]],[[2],[]],[[1,3,8,9,15],[7,11,18,19,21,25]],[[-5,3,6,12,15],[-12,-10,-6,-3,4,10]]], big=[[{'$gen':'sorted','n':200000,'lo':0,'hi':1000000,'seed':2},{'$gen':'sorted','n':300000,'lo':0,'hi':1000000,'seed':3}]],
 hints=["Think of a partition: take i elements from the smaller array a and j = (m+n+1)//2 - i from b so that the left half has the right size.","The partition is correct when a[i-1] ≤ b[j] and b[j-1] ≤ a[i]. Binary search i over [0, len(a)]; use ±infinity for out-of-range neighbours."],
 py="def median_sorted(a, b):\n    if len(a) > len(b): a, b = b, a\n    m, n = len(a), len(b); half = (m + n + 1) // 2\n    lo, hi = 0, m; INF = float('inf')\n    while lo <= hi:\n        i = (lo + hi) // 2; j = half - i\n        al = a[i - 1] if i > 0 else -INF; ar = a[i] if i < m else INF\n        bl = b[j - 1] if j > 0 else -INF; br = b[j] if j < n else INF\n        if al <= br and bl <= ar:\n            if (m + n) % 2: return float(max(al, bl))\n            return (max(al, bl) + min(ar, br)) / 2\n        if al > br: hi = i - 1\n        else: lo = i + 1\n",
 js="function medianSorted(a, b) {\n  if (a.length > b.length) [a, b] = [b, a];\n  const m = a.length, n = b.length, half = (m + n + 1) >> 1;\n  let lo = 0, hi = m;\n  while (lo <= hi) {\n    const i = (lo + hi) >> 1, j = half - i;\n    const al = i > 0 ? a[i - 1] : -Infinity, ar = i < m ? a[i] : Infinity;\n    const bl = j > 0 ? b[j - 1] : -Infinity, br = j < n ? b[j] : Infinity;\n    if (al <= br && bl <= ar) {\n      if ((m + n) % 2) return Math.max(al, bl);\n      return (Math.max(al, bl) + Math.min(ar, br)) / 2;\n    }\n    if (al > br) hi = i - 1; else lo = i + 1;\n  }\n}\n",
 why="Instead of merging, search for the cut that splits the combined order in half. Binary searching the cut in the shorter array gives O(log min(m, n)).", cx="O(log min(m, n))")
