# ---------------- dynamic programming ----------------
P(id='climb-stairs', title='Climbing Stairs', diff='easy', pattern='dp', tags='1d dp fibonacci',
 desc="<p>You climb a staircase of <code>n</code> steps taking 1 or 2 steps at a time. Return the number of distinct ways to reach the top. Here n is at most 70, so the answer needs more than 32 bits (Python ints are fine; JavaScript Numbers are exact up to 2<sup>53</sup>).</p>",
 py_sig="def climb(n):\n    pass\n", js_sig="function climb(n) {\n}\n", fn=('climb','climb'),
 tests=[[1],[2],[3],[5],[10],[30],[45],[70]],
 hints=["Define ways[i] = number of ways to stand on step i. What are the last moves into i?","ways[i] = ways[i-1] + ways[i-2], the Fibonacci recurrence. You only need the last two values."],
 py="def climb(n):\n    a, b = 1, 1\n    for _ in range(n - 1): a, b = b, a + b\n    return b\n",
 js="function climb(n) {\n  let a = 1, b = 1;\n  for (let i = 1; i < n; i++) [a, b] = [b, a + b];\n  return b;\n}\n",
 why="Every DP has four parts: state (step i), recurrence, base cases, order of evaluation. Rolling variables cut the memory from O(n) to O(1).", cx="O(n) time, O(1) space")

P(id='house-robber', title='House Robber', diff='medium', pattern='dp', tags='1d dp choose skip',
 desc="<p>Houses in a row contain <code>money[i]</code>. You cannot rob two adjacent houses. Return the maximum you can rob.</p>",
 py_sig="def rob(money):\n    pass\n", js_sig="function rob(money) {\n}\n", fn=('rob','rob'),
 tests=[[[1,2,3,1]],[[2,7,9,3,1]],[[]],[[5]],[[2,1,1,2]],[[10,1,1,10]],[[0,0,0]]], big=[[{'$gen':'ints','n':200000,'lo':0,'hi':1000,'seed':3}]],
 hints=["At house i either skip it (best up to i-1) or rob it (best up to i-2 plus money[i]).","best[i] = max(best[i-1], best[i-2] + money[i]); keep two rolling variables."],
 py="def rob(money):\n    a = b = 0\n    for x in money: a, b = b, max(b, a + x)\n    return b\n",
 js="function rob(money) {\n  let a = 0, b = 0;\n  for (const x of money) [a, b] = [b, Math.max(b, a + x)];\n  return b;\n}\n",
 why="Take-or-skip recurrences are the simplest non-trivial DP. The same shape solves 'maximum weight independent set on a path'.", cx="O(n) time, O(1) space")

P(id='coin-change', title='Coin Change (Fewest Coins)', diff='medium', pattern='dp', tags='unbounded knapsack',
 desc="<p>Given coin denominations <code>coins</code> and a target <code>amount</code>, return the fewest coins needed to make exactly that amount, or <code>-1</code> if impossible. Unlimited supply of each coin.</p>",
 py_sig="def coin_change(coins, amount):\n    pass\n", js_sig="function coinChange(coins, amount) {\n}\n", fn=('coin_change','coinChange'),
 tests=[[[1,2,5],11],[[2],3],[[1],0],[[186,419,83,408],6249],[[2,5,10,1],27],[[5,7],13],[[3,7],11]], big=[[[7,13,29,101,331],100000]],
 hints=["Greedy fails (e.g. coins 1, 3, 4 and amount 6). Define fewest[a] for every amount a.","fewest[a] = 1 + min(fewest[a - c]) over coins c ≤ a. fewest[0] = 0. Use infinity for unreachable."],
 py="def coin_change(coins, amount):\n    INF = amount + 1; dp = [0] + [INF] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a and dp[a - c] + 1 < dp[a]: dp[a] = dp[a - c] + 1\n    return dp[amount] if dp[amount] < INF else -1\n",
 js="function coinChange(coins, amount) {\n  const INF = amount + 1, dp = new Array(amount + 1).fill(INF); dp[0] = 0;\n  for (let a = 1; a <= amount; a++)\n    for (const c of coins) if (c <= a && dp[a - c] + 1 < dp[a]) dp[a] = dp[a - c] + 1;\n  return dp[amount] < INF ? dp[amount] : -1;\n}\n",
 why="Overlapping subproblems: fewest[a - c] is reused by many amounts. Table size is the amount, each cell tries every coin: O(amount × coins).", cx="O(amount · k) time, O(amount) space")

P(id='lis-length', title='Longest Increasing Subsequence', diff='medium', pattern='dp', tags='binary search patience',
 desc="<p>Return the length of the longest strictly increasing subsequence (not necessarily contiguous). Target O(n log n); the large test needs it.</p>",
 py_sig="def lis(nums):\n    pass\n", js_sig="function lis(nums) {\n}\n", fn=('lis','lis'),
 tests=[[[10,9,2,5,3,7,101,18]],[[0,1,0,3,2,3]],[[7,7,7,7]],[[]],[[1,3,6,7,9,4,10,5,6]],[[5,4,3,2,1]]], big=[[{'$gen':'ints','n':200000,'lo':0,'hi':1000000,'seed':3}]],
 hints=["The O(n²) DP: len[i] = 1 + max(len[j]) over j &lt; i with nums[j] &lt; nums[i].","Patience sorting: keep <code>tails[k]</code> = the smallest tail of any increasing subsequence of length k+1. For each x, find the first tail ≥ x by binary search and replace it (or append)."],
 py="def lis(nums):\n    from bisect import bisect_left\n    t = []\n    for x in nums:\n        i = bisect_left(t, x)\n        if i == len(t): t.append(x)\n        else: t[i] = x\n    return len(t)\n",
 js="function lis(nums) {\n  const t = [];\n  for (const x of nums) {\n    let lo = 0, hi = t.length;\n    while (lo < hi) { const m = (lo + hi) >> 1; if (t[m] < x) lo = m + 1; else hi = m; }\n    if (lo === t.length) t.push(x); else t[lo] = x;\n  }\n  return t.length;\n}\n",
 why="<code>tails</code> is always sorted, so binary search applies. The array is not an actual subsequence, but its length equals the LIS length.", cx="O(n log n)")

P(id='lcs', title='Longest Common Subsequence', diff='medium', pattern='dp', tags='2d dp strings',
 desc="<p>Return the length of the longest common subsequence of strings <code>a</code> and <code>b</code>.</p>",
 py_sig="def lcs(a, b):\n    pass\n", js_sig="function lcs(a, b) {\n}\n", fn=('lcs','lcs'),
 tests=[["abcde","ace"],["abc","abc"],["abc","def"],["","abc"],["AGGTAB","GXTXAYB"],["bl","yby"],["aaaa","aa"]], big=[[{'$gen':'str','n':1500,'alpha':'abcd','seed':1},{'$gen':'str','n':1500,'alpha':'abcd','seed':2}]], limit=8000,
 hints=["State: dp[i][j] = LCS of the first i characters of a and the first j of b.","If a[i-1] == b[j-1] then dp[i][j] = dp[i-1][j-1] + 1, otherwise max(dp[i-1][j], dp[i][j-1])."],
 py="def lcs(a, b):\n    m, n = len(a), len(b); prev = [0] * (n + 1)\n    for i in range(1, m + 1):\n        cur = [0] * (n + 1)\n        for j in range(1, n + 1):\n            cur[j] = prev[j - 1] + 1 if a[i - 1] == b[j - 1] else max(prev[j], cur[j - 1])\n        prev = cur\n    return prev[n]\n",
 js="function lcs(a, b) {\n  const m = a.length, n = b.length; let prev = new Array(n + 1).fill(0);\n  for (let i = 1; i <= m; i++) {\n    const cur = new Array(n + 1).fill(0);\n    for (let j = 1; j <= n; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);\n    prev = cur;\n  }\n  return prev[n];\n}\n",
 why="A 2D table indexed by prefix lengths; each cell depends on three neighbours. Only the previous row is needed, so memory drops from O(mn) to O(n).", cx="O(mn) time, O(n) space")

P(id='edit-distance', title='Edit Distance', diff='hard', pattern='dp', tags='2d dp strings levenshtein',
 desc="<p>Return the minimum number of single-character insertions, deletions and substitutions to turn <code>a</code> into <code>b</code> (Levenshtein distance).</p>",
 py_sig="def edit_distance(a, b):\n    pass\n", js_sig="function editDistance(a, b) {\n}\n", fn=('edit_distance','editDistance'),
 tests=[["horse","ros"],["intention","execution"],["",""],["abc",""],["","abc"],["kitten","sitting"],["flaw","lawn"]], big=[[{'$gen':'str','n':1200,'alpha':'abcdef','seed':1},{'$gen':'str','n':1200,'alpha':'abcdef','seed':2}]], limit=8000,
 hints=["dp[i][j] = distance between the first i chars of a and the first j chars of b. Base: dp[i][0] = i, dp[0][j] = j.","If the characters match: dp[i-1][j-1]. Otherwise 1 + min(dp[i-1][j] (delete), dp[i][j-1] (insert), dp[i-1][j-1] (substitute))."],
 py="def edit_distance(a, b):\n    m, n = len(a), len(b); prev = list(range(n + 1))\n    for i in range(1, m + 1):\n        cur = [i] + [0] * n\n        for j in range(1, n + 1):\n            cur[j] = prev[j - 1] if a[i - 1] == b[j - 1] else 1 + min(prev[j], cur[j - 1], prev[j - 1])\n        prev = cur\n    return prev[n]\n",
 js="function editDistance(a, b) {\n  const m = a.length, n = b.length; let prev = Array.from({length: n + 1}, (_, j) => j);\n  for (let i = 1; i <= m; i++) {\n    const cur = [i];\n    for (let j = 1; j <= n; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]);\n    prev = cur;\n  }\n  return prev[n];\n}\n",
 why="Same table as LCS with three edit moves. Each move corresponds to a step in the grid: down, right, diagonal.", cx="O(mn) time")

P(id='knapsack-01', title='0/1 Knapsack', diff='medium', pattern='dp', tags='knapsack 2d dp',
 desc="<p>Items have weights <code>w[i]</code> and values <code>v[i]</code>. Choose a subset with total weight at most <code>cap</code> maximising total value; each item may be used at most once.</p>",
 py_sig="def knapsack(w, v, cap):\n    pass\n", js_sig="function knapsack(w, v, cap) {\n}\n", fn=('knapsack','knapsack'),
 tests=[[[1,3,4,5],[1,4,5,7],7],[[10,20,30],[60,100,120],50],[[5],[10],4],[[],[],10],[[2,2,2],[3,3,3],4],[[1,2,3],[6,10,12],5]], big=[[{'$gen':'ints','n':200,'lo':1,'hi':100,'seed':1},{'$gen':'ints','n':200,'lo':1,'hi':1000,'seed':2},5000]],
 hints=["State: best[c] = max value using the items processed so far with capacity c.","For each item, update capacities from high to low: best[c] = max(best[c], best[c - w] + v). The downward order prevents using the item twice."],
 py="def knapsack(w, v, cap):\n    best = [0] * (cap + 1)\n    for wi, vi in zip(w, v):\n        for c in range(cap, wi - 1, -1):\n            best[c] = max(best[c], best[c - wi] + vi)\n    return best[cap]\n",
 js="function knapsack(w, v, cap) {\n  const best = new Array(cap + 1).fill(0);\n  for (let i = 0; i < w.length; i++)\n    for (let c = cap; c >= w[i]; c--) best[c] = Math.max(best[c], best[c - w[i]] + v[i]);\n  return best[cap];\n}\n",
 why="Iterating capacity downwards makes the 1D table behave like the 2D table's previous row. Iterating upwards would give the unbounded variant (coin change).", cx="O(n · cap) time, O(cap) space")

P(id='partition-equal-subset', title='Partition Equal Subset Sum', diff='medium', pattern='dp', tags='subset sum bitset',
 desc="<p>Can <code>nums</code> be split into two subsets with equal sums? Return a boolean.</p>",
 py_sig="def can_partition(nums):\n    pass\n", js_sig="function canPartition(nums) {\n}\n", fn=('can_partition','canPartition'),
 tests=[[[1,5,11,5]],[[1,2,3,5]],[[2,2,3,5]],[[1,1]],[[100]],[[3,3,3,4,5]],[[]]], big=[[{'$gen':'ints','n':200,'lo':1,'hi':100,'seed':4}]],
 hints=["The total must be even; the task becomes: is there a subset summing to total/2?","Subset sum DP with a boolean table over sums; or use a Python big integer as a bitset: <code>bits |= bits &lt;&lt; x</code>."],
 py="def can_partition(nums):\n    s = sum(nums)\n    if s % 2: return False\n    bits = 1\n    for x in nums: bits |= bits << x\n    return bool((bits >> (s // 2)) & 1)\n",
 js="function canPartition(nums) {\n  const s = nums.reduce((a, b) => a + b, 0);\n  if (s % 2) return false;\n  const t = s / 2, dp = new Array(t + 1).fill(false); dp[0] = true;\n  for (const x of nums) for (let c = t; c >= x; c--) if (dp[c - x]) dp[c] = true;\n  return dp[t];\n}\n",
 why="Subset sum is 0/1 knapsack with boolean values. Bitset shifts make the Python version very short and fast.", cx="O(n · S) time")

P(id='unique-paths-obstacles', title='Unique Paths with Obstacles', diff='medium', pattern='dp', tags='grid dp',
 desc="<p>A robot moves from the top-left to the bottom-right of a grid, only right or down. Cells with <code>1</code> are obstacles. Return the number of distinct paths (0 if blocked).</p>",
 py_sig="def paths(grid):\n    pass\n", js_sig="function paths(grid) {\n}\n", fn=('paths','paths'),
 tests=[[[[0,0,0],[0,1,0],[0,0,0]]],[[[0,1],[0,0]]],[[[1]]],[[[0]]],[[[0,0],[1,1],[0,0]]],[[[0,0,0,0],[0,0,0,0],[0,0,0,0]]]],
 hints=["paths[r][c] = paths[r-1][c] + paths[r][c-1], and 0 on an obstacle.","Handle the start cell carefully: it is 1 unless it is an obstacle."],
 py="def paths(grid):\n    if not grid or grid[0][0] or grid[-1][-1]: return 0\n    n = len(grid[0]); dp = [0] * n; dp[0] = 1\n    for row in grid:\n        for c in range(n):\n            if row[c]: dp[c] = 0\n            elif c: dp[c] += dp[c - 1]\n    return dp[-1]\n",
 js="function paths(grid) {\n  if (!grid.length || grid[0][0] || grid[grid.length - 1][grid[0].length - 1]) return 0;\n  const n = grid[0].length, dp = new Array(n).fill(0); dp[0] = 1;\n  for (const row of grid) for (let c = 0; c < n; c++) { if (row[c]) dp[c] = 0; else if (c) dp[c] += dp[c - 1]; }\n  return dp[n - 1];\n}\n",
 why="Grid DP: each cell is a sum of two earlier cells. A single row reused in place works because the left neighbour is already updated for this row.", cx="O(mn) time, O(n) space")

P(id='word-break', title='Word Break', diff='medium', pattern='dp', tags='dp strings dictionary',
 desc="<p>Can the string <code>s</code> be segmented into a sequence of words from <code>words</code>? Words may be reused.</p>",
 py_sig="def word_break(s, words):\n    pass\n", js_sig="function wordBreak(s, words) {\n}\n", fn=('word_break','wordBreak'),
 tests=[["leetcode",["leet","code"]],["applepenapple",["apple","pen"]],["catsandog",["cats","dog","sand","and","cat"]],["",["a"]],["aaaaaaa",["aaaa","aaa"]],["abcd",["a","abc","b","cd"]]], big=[["a"*3000+"b",["a","aa","aaa"]]],
 hints=["can[i] = True if the first i characters can be segmented.","can[i] is true if for some j &lt; i, can[j] is true and s[j:i] is a word."],
 py="def word_break(s, words):\n    ws = set(words); L = {len(w) for w in ws}\n    can = [True] + [False] * len(s)\n    for i in range(1, len(s) + 1):\n        for l in L:\n            if l <= i and can[i - l] and s[i - l:i] in ws:\n                can[i] = True; break\n    return can[len(s)]\n",
 js="function wordBreak(s, words) {\n  const ws = new Set(words), L = [...new Set(words.map(w => w.length))];\n  const can = new Array(s.length + 1).fill(false); can[0] = true;\n  for (let i = 1; i <= s.length; i++)\n    for (const l of L) if (l <= i && can[i - l] && ws.has(s.slice(i - l, i))) { can[i] = true; break; }\n  return can[s.length];\n}\n",
 why="Iterating over distinct word lengths (not all earlier positions) keeps the cost at O(n · #lengths) substring checks.", cx="O(n · distinct word lengths)")

P(id='stock-k-transactions', title='Best Time to Trade Stock, at Most K Times', diff='hard', pattern='dp', tags='dp stocks trading',
 desc="<p><code>prices[i]</code> is a stock price on day i. You may complete at most <code>k</code> transactions (a buy followed by a later sell) and hold at most one share at a time. Return the maximum profit.</p>",
 py_sig="def max_profit(k, prices):\n    pass\n", js_sig="function maxProfit(k, prices) {\n}\n", fn=('max_profit','maxProfit'),
 tests=[[2,[2,4,1]],[2,[3,2,6,5,0,3]],[1,[7,1,5,3,6,4]],[3,[1,2,3,4,5]],[2,[]],[100,[1,5,2,8,3,9]],[0,[1,2,3]],[2,[7,6,4,3,1]]], big=[[20,{'$gen':'walk','n':100000,'lo':-3,'hi':3,'start':1000,'seed':2}]],
 hints=["State: buy[j] = best cash after the j-th buy, sell[j] = best cash after the j-th sell.","For each price p and each j from 1..k: buy[j] = max(buy[j], sell[j-1] - p); sell[j] = max(sell[j], buy[j] + p).","If k ≥ n/2 the limit never binds: sum every positive day-to-day rise."],
 py="def max_profit(k, prices):\n    n = len(prices)\n    if n < 2 or k == 0: return 0\n    if k >= n // 2:\n        return sum(max(0, prices[i] - prices[i - 1]) for i in range(1, n))\n    buy = [float('-inf')] * (k + 1); sell = [0] * (k + 1)\n    for p in prices:\n        for j in range(1, k + 1):\n            buy[j] = max(buy[j], sell[j - 1] - p)\n            sell[j] = max(sell[j], buy[j] + p)\n    return sell[k]\n",
 js="function maxProfit(k, prices) {\n  const n = prices.length;\n  if (n < 2 || k === 0) return 0;\n  if (k >= n >> 1) { let s = 0; for (let i = 1; i < n; i++) s += Math.max(0, prices[i] - prices[i - 1]); return s; }\n  const buy = new Array(k + 1).fill(-Infinity), sell = new Array(k + 1).fill(0);\n  for (const p of prices) for (let j = 1; j <= k; j++) { buy[j] = Math.max(buy[j], sell[j - 1] - p); sell[j] = Math.max(sell[j], buy[j] + p); }\n  return sell[k];\n}\n",
 why="A state machine DP: each (transaction count, holding or not) pair is a state. Quant interviewers like this one because the variants (cooldown, fees, k = 1, 2, unlimited) all come from the same two-array recurrence.", cx="O(nk) time, O(k) space")

# ---------------- greedy ----------------
P(id='jump-game', title='Jump Game', diff='medium', pattern='greedy', tags='greedy reach',
 desc="<p><code>nums[i]</code> is the maximum jump length from index i. Starting at index 0, can you reach the last index?</p>",
 py_sig="def can_jump(nums):\n    pass\n", js_sig="function canJump(nums) {\n}\n", fn=('can_jump','canJump'),
 tests=[[[2,3,1,1,4]],[[3,2,1,0,4]],[[0]],[[0,1]],[[1,0,1]],[[2,0,0]],[[5,0,0,0,0,0]]], big=[[{'$gen':'ints','n':300000,'lo':0,'hi':3,'seed':9}]],
 hints=["Track the farthest index reachable so far.","Scan left to right; if the current index exceeds the farthest reach, you are stuck. Otherwise update farthest = max(farthest, i + nums[i])."],
 py="def can_jump(nums):\n    far = 0\n    for i, x in enumerate(nums):\n        if i > far: return False\n        far = max(far, i + x)\n    return True\n",
 js="function canJump(nums) {\n  let far = 0;\n  for (let i = 0; i < nums.length; i++) { if (i > far) return false; far = Math.max(far, i + nums[i]); }\n  return true;\n}\n",
 why="Greedy works because reachable indices form a prefix: if you can reach i you can reach everything before it. One scalar summarises all the state.", cx="O(n)")

P(id='gas-station', title='Gas Station', diff='medium', pattern='greedy', tags='greedy circular',
 desc="<p>Gas stations on a circular route: <code>gas[i]</code> fuel is available at station i and <code>cost[i]</code> is needed to reach station i+1. Return the starting index that lets you complete the circuit once, or -1. If a solution exists it is unique.</p>",
 py_sig="def can_complete(gas, cost):\n    pass\n", js_sig="function canComplete(gas, cost) {\n}\n", fn=('can_complete','canComplete'),
 tests=[[[1,2,3,4,5],[3,4,5,1,2]],[[2,3,4],[3,4,3]],[[5],[4]],[[5,1,2,3,4],[4,4,1,5,1]],[[3,1,1],[1,2,2]],[[2],[2]]], big=[[{'$gen':'ints','n':300000,'lo':0,'hi':10,'seed':2},{'$gen':'ints','n':300000,'lo':0,'hi':10,'seed':3}]],
 hints=["If total gas &lt; total cost it is impossible.","Run through the stations keeping a tank. When the tank goes negative at i, no station from the current start to i can be the answer: restart at i + 1."],
 py="def can_complete(gas, cost):\n    if sum(gas) < sum(cost): return -1\n    tank = start = 0\n    for i in range(len(gas)):\n        tank += gas[i] - cost[i]\n        if tank < 0: tank = 0; start = i + 1\n    return start\n",
 js="function canComplete(gas, cost) {\n  const sum = a => a.reduce((x, y) => x + y, 0);\n  if (sum(gas) < sum(cost)) return -1;\n  let tank = 0, start = 0;\n  for (let i = 0; i < gas.length; i++) { tank += gas[i] - cost[i]; if (tank < 0) { tank = 0; start = i + 1; } }\n  return start;\n}\n",
 why="Exchange argument: if you run out between start and i, any start between them would have had even less fuel on arrival, so skip them all. The total-sum check guarantees the surviving candidate works.", cx="O(n)")

P(id='max-non-overlapping', title='Maximum Non-Overlapping Intervals', diff='medium', pattern='greedy', tags='interval scheduling sort by end',
 desc="<p>Given closed intervals, return the maximum number you can choose such that no two overlap (touching endpoints count as overlapping).</p>",
 py_sig="def max_non_overlapping(iv):\n    pass\n", js_sig="function maxNonOverlapping(iv) {\n}\n", fn=('max_non_overlapping','maxNonOverlapping'),
 tests=[[[[1,2],[2,3],[3,4],[1,3]]],[[[1,2],[1,2],[1,2]]],[[[1,2],[2,3]]],[[]],[[[0,5],[1,2],[3,4],[6,7]]],[[[1,10]]]], big=[[{'$gen':'pairs','n':100000,'lo':0,'hi':1000000,'seed':3}]],
 hints=["Which interval should you always keep first? The one that finishes earliest leaves the most room.","Sort by end. Take an interval if its start is strictly greater than the end of the last taken one."],
 py="def max_non_overlapping(iv):\n    cnt = 0; last = float('-inf')\n    for s, e in sorted(((min(a), max(a)) for a in iv), key=lambda x: x[1]):\n        if s > last: cnt += 1; last = e\n    return cnt\n",
 js="function maxNonOverlapping(iv) {\n  const a = iv.map(([x, y]) => [Math.min(x, y), Math.max(x, y)]).sort((p, q) => p[1] - q[1]);\n  let cnt = 0, last = -Infinity;\n  for (const [s, e] of a) if (s > last) { cnt++; last = e; }\n  return cnt;\n}\n",
 why="Classic activity selection: earliest finish time first is optimal (proof by exchange: swapping any optimal solution's first interval for the earliest-finishing one never hurts).", cx="O(n log n)")

# ---------------- bits ----------------
P(id='single-number', title='Single Number', diff='easy', pattern='bits', tags='xor',
 desc="<p>Every element of <code>nums</code> appears twice except one, which appears once. Return it using O(1) extra space.</p>",
 py_sig="def single_number(nums):\n    pass\n", js_sig="function singleNumber(nums) {\n}\n", fn=('single_number','singleNumber'),
 tests=[[[2,2,1]],[[4,1,2,1,2]],[[1]],[[-1,-1,-2]],[[5,3,5,3,9]],[[0,7,0]]],
 hints=["XOR has two properties: x ^ x = 0 and x ^ 0 = x. It is also commutative and associative."],
 py="def single_number(nums):\n    r = 0\n    for x in nums: r ^= x\n    return r\n",
 js="function singleNumber(nums) {\n  let r = 0;\n  for (const x of nums) r ^= x;\n  return r;\n}\n",
 why="Pairs cancel under XOR regardless of order, leaving the unpaired element.", cx="O(n) time, O(1) space")

P(id='count-bits', title='Count Set Bits for 0..n', diff='easy', pattern='bits', tags='popcount dp',
 desc="<p>Return a list <code>out</code> where <code>out[i]</code> is the number of 1 bits in the binary representation of <code>i</code>, for <code>0 ≤ i ≤ n</code>, in O(n) total time.</p>",
 py_sig="def count_bits(n):\n    pass\n", js_sig="function countBits(n) {\n}\n", fn=('count_bits','countBits'),
 tests=[[0],[2],[5],[8],[16],[31]], big=[[300000]],
 hints=["Relate i to a smaller number you already computed: i >> 1 drops the lowest bit.","out[i] = out[i >> 1] + (i &amp; 1)."],
 py="def count_bits(n):\n    out = [0] * (n + 1)\n    for i in range(1, n + 1): out[i] = out[i >> 1] + (i & 1)\n    return out\n",
 js="function countBits(n) {\n  const out = new Array(n + 1).fill(0);\n  for (let i = 1; i <= n; i++) out[i] = out[i >> 1] + (i & 1);\n  return out;\n}\n",
 why="Bit DP: the answer for i is the answer for i/2 plus the dropped bit. The same trick appears in subset DP over bitmasks.", cx="O(n)")

P(id='two-singles', title='Two Single Numbers', diff='medium', pattern='bits', tags='xor partition',
 desc="<p>Every element appears twice except two distinct values that appear once. Return those two values in ascending order, using O(1) extra space and one pass worth of XOR work.</p>",
 py_sig="def two_singles(nums):\n    pass\n", js_sig="function twoSingles(nums) {\n}\n", fn=('two_singles','twoSingles'),
 tests=[[[1,2,1,3,2,5]],[[-1,0]],[[4,4,6,9]],[[7,8,7,8,1,2]],[[10,3,10,12]]],
 hints=["XOR of everything gives a ^ b, which is non-zero because a ≠ b.","Any set bit of a ^ b is a bit where a and b differ. Use it to split the numbers into two groups; each group contains exactly one single, and XORing each group isolates it. The lowest set bit is x &amp; -x."],
 py="def two_singles(nums):\n    x = 0\n    for v in nums: x ^= v\n    low = x & -x; a = b = 0\n    for v in nums:\n        if v & low: a ^= v\n        else: b ^= v\n    return sorted([a, b])\n",
 js="function twoSingles(nums) {\n  let x = 0;\n  for (const v of nums) x ^= v;\n  const low = x & -x; let a = 0, b = 0;\n  for (const v of nums) { if (v & low) a ^= v; else b ^= v; }\n  return [a, b].sort((p, q) => p - q);\n}\n",
 why="Reduce a hard instance to two easy ones by partitioning on a distinguishing bit.", cx="O(n) time, O(1) space")
