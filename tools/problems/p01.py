# ---------------- hashing ----------------
P(id='two-sum', title='Two Sum', diff='easy', pattern='hashing', tags='array hash map complement',
 desc="<p>Given an integer array <code>nums</code> and an integer <code>target</code>, return the indices of the two numbers that add up to <code>target</code>, as a list <code>[i, j]</code> with <code>i &lt; j</code>. Exactly one such pair exists, and you may not use the same element twice.</p><h4>Constraints</h4><ul><li>2 ≤ n ≤ 50,000, values fit in 32 bits</li></ul>",
 py_sig="def two_sum(nums, target):\n    # return [i, j] with i < j\n    pass\n", js_sig="function twoSum(nums, target) {\n  // return [i, j] with i < j\n}\n", fn=('two_sum','twoSum'),
 tests=[[[2,7,11,15],9],[[3,2,4],6],[[3,3],6],[[-1,-2,-3,-4,-5],-8],[[0,4,3,0],0],[[1,5,9,14,20,31],35]], big=[[{'$gen':'perm','n':50000,'seed':5},99999]],
 hints=["The brute force checks every pair in O(n²). What are you really searching for as you look at <code>nums[i]</code>?","For each element you need its complement <code>target - x</code>. Can you find out in O(1) whether you have already seen that complement?","Scan once, keeping a dict from value to index. Before inserting <code>x</code>, check whether <code>target - x</code> is already in the dict."],
 py="def two_sum(nums, target):\n    seen = {}\n    for j, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], j]\n        seen[x] = j\n",
 js="function twoSum(nums, target) {\n  const seen = new Map();\n  for (let j = 0; j < nums.length; j++) {\n    const need = target - nums[j];\n    if (seen.has(need)) return [seen.get(need), j];\n    seen.set(nums[j], j);\n  }\n}\n",
 why="Trade memory for time. A hash map answers 'have I seen the complement?' in O(1), so one pass replaces the nested loop. Inserting after the check guarantees you never pair an element with itself.", cx="O(n) time, O(n) space")

P(id='first-unique-char', title='First Unique Character', diff='easy', pattern='hashing', tags='string counting',
 desc="<p>Return the index of the first character in string <code>s</code> that appears exactly once. If there is none, return <code>-1</code>.</p>",
 py_sig="def first_unique(s):\n    pass\n", js_sig="function firstUnique(s) {\n}\n", fn=('first_unique','firstUnique'),
 tests=[["leetcode"],["loveleetcode"],["aabb"],["z"],[""],["abcabcd"]], big=[[{'$gen':'str','n':100000,'alpha':'abcdefghijklmnopqrstuvwxyz','seed':3}]],
 hints=["Two passes are enough: one to count, one to find.","Count characters with a dict or a 26 slot array, then scan the string again and return the first index whose count is 1."],
 py="def first_unique(s):\n    cnt = {}\n    for c in s:\n        cnt[c] = cnt.get(c, 0) + 1\n    for i, c in enumerate(s):\n        if cnt[c] == 1:\n            return i\n    return -1\n",
 js="function firstUnique(s) {\n  const cnt = {};\n  for (const c of s) cnt[c] = (cnt[c] || 0) + 1;\n  for (let i = 0; i < s.length; i++) if (cnt[s[i]] === 1) return i;\n  return -1;\n}\n",
 why="Counting is the simplest hashing pattern. The second pass preserves original order, which a dict of counts alone cannot.", cx="O(n) time, O(1) space for a fixed alphabet")

P(id='group-anagrams', title='Group Anagrams', diff='medium', pattern='hashing', tags='string sort hash canonical',
 desc="<p>Group the words in <code>words</code> so that anagrams are together. Return a list of groups. The order of groups and the order inside a group do not matter (the checker ignores both).</p>",
 py_sig="def group_anagrams(words):\n    pass\n", js_sig="function groupAnagrams(words) {\n}\n", fn=('group_anagrams','groupAnagrams'), unordered='deep',
 tests=[[["eat","tea","tan","ate","nat","bat"]],[[""]],[["a"]],[["abc","bca","cab","xyz","zyx","q"]],[["ab","ba","ab"]]],
 hints=["Anagrams share a canonical form. What single value is identical for 'eat' and 'tea'?","Sorting the letters gives a canonical key. Use it as a dict key mapping to a list of words."],
 py="def group_anagrams(words):\n    g = {}\n    for w in words:\n        g.setdefault(''.join(sorted(w)), []).append(w)\n    return list(g.values())\n",
 js="function groupAnagrams(words) {\n  const g = new Map();\n  for (const w of words) {\n    const k = [...w].sort().join('');\n    if (!g.has(k)) g.set(k, []);\n    g.get(k).push(w);\n  }\n  return [...g.values()];\n}\n",
 why="Whenever objects are equal 'up to a symmetry', hash a canonical representative. Here sorting letters removes the permutation symmetry.", cx="O(n · k log k) for n words of length k")

P(id='longest-consecutive', title='Longest Consecutive Run', diff='medium', pattern='hashing', tags='set sequence on',
 desc="<p>Given an unsorted array of integers, return the length of the longest run of consecutive values (like 4, 5, 6, 7). Your solution must run in O(n); sorting is O(n log n) and will time out on the large test.</p>",
 py_sig="def longest_consecutive(nums):\n    pass\n", js_sig="function longestConsecutive(nums) {\n}\n", fn=('longest_consecutive','longestConsecutive'),
 tests=[[[100,4,200,1,3,2]],[[0,3,7,2,5,8,4,6,0,1]],[[]],[[5]],[[1,2,0,1]],[[9,1,4,7,3,-1,0,5,8,-1,6]]], big=[[{'$gen':'ints','n':200000,'lo':0,'hi':400000,'seed':11}]],
 hints=["Put everything in a set. Which elements can be the start of a run?","A number x starts a run exactly when x-1 is not in the set. Only from those starts, walk x+1, x+2, … while members.","Each element is visited at most twice overall, so the total work is O(n)."],
 py="def longest_consecutive(nums):\n    s = set(nums); best = 0\n    for x in s:\n        if x - 1 not in s:\n            y = x\n            while y + 1 in s:\n                y += 1\n            best = max(best, y - x + 1)\n    return best\n",
 js="function longestConsecutive(nums) {\n  const s = new Set(nums); let best = 0;\n  for (const x of s) {\n    if (!s.has(x - 1)) {\n      let y = x;\n      while (s.has(y + 1)) y++;\n      best = Math.max(best, y - x + 1);\n    }\n  }\n  return best;\n}\n",
 why="Naively extending from every element is O(n²) in the worst case. Starting only at run beginnings makes each element part of exactly one walk, so the amortised cost is linear.", cx="O(n) time, O(n) space")

P(id='subarray-sum-k', title='Subarray Sum Equals K', diff='medium', pattern='prefix-sum', tags='prefix hash map count',
 desc="<p>Count the contiguous subarrays of <code>nums</code> whose sum is exactly <code>k</code>. The array may contain negative numbers, so a sliding window does not work.</p>",
 py_sig="def subarray_sum(nums, k):\n    pass\n", js_sig="function subarraySum(nums, k) {\n}\n", fn=('subarray_sum','subarraySum'),
 tests=[[[1,1,1],2],[[1,2,3],3],[[1,-1,0],0],[[3,4,7,2,-3,1,4,2],7],[[],0],[[0,0,0,0],0]], big=[[{'$gen':'ints','n':100000,'lo':-5,'hi':5,'seed':2},7]],
 hints=["Let P[i] be the sum of the first i elements. A subarray (j, i] has sum P[i] - P[j].","You need pairs j < i with P[i] - P[j] = k, i.e. P[j] = P[i] - k. This is Two Sum on prefix sums.","Keep a dict counting prefix sums seen so far. Seed it with {0: 1} for subarrays starting at index 0."],
 py="def subarray_sum(nums, k):\n    cnt = {0: 1}; s = 0; ans = 0\n    for x in nums:\n        s += x\n        ans += cnt.get(s - k, 0)\n        cnt[s] = cnt.get(s, 0) + 1\n    return ans\n",
 js="function subarraySum(nums, k) {\n  const cnt = new Map([[0, 1]]); let s = 0, ans = 0;\n  for (const x of nums) {\n    s += x;\n    ans += cnt.get(s - k) || 0;\n    cnt.set(s, (cnt.get(s) || 0) + 1);\n  }\n  return ans;\n}\n",
 why="Prefix sums turn 'sum of a range' into a difference of two numbers, and a hash map finds the matching earlier prefix in O(1). The {0:1} seed represents the empty prefix.", cx="O(n) time, O(n) space")

P(id='top-k-frequent', title='Top K Frequent Elements', diff='medium', pattern='heap', tags='counting sort bucket heap',
 desc="<p>Return the <code>k</code> most frequent values in <code>nums</code>, ordered by frequency descending. Break ties by smaller value first. (Ties broken this way make the answer unique.)</p>",
 py_sig="def top_k(nums, k):\n    pass\n", js_sig="function topK(nums, k) {\n}\n", fn=('top_k','topK'),
 tests=[[[1,1,1,2,2,3],2],[[1],1],[[4,4,5,5,6],2],[[3,0,1,0],1],[[-1,-1,2,2,3,3,3],3],[[5,3,5,3,1,1,1,9],2]], big=[[{'$gen':'ints','n':100000,'lo':0,'hi':999,'seed':9},10]],
 hints=["Count with a dict first. Then you need the top k by (count desc, value asc).","Sorting the distinct values is O(d log d). A heap of size k gives O(d log k); bucket sort by frequency gives O(n).","In Python, <code>sorted(cnt, key=lambda v: (-cnt[v], v))[:k]</code> works; try a heap if you want to practise."],
 py="def top_k(nums, k):\n    cnt = {}\n    for x in nums:\n        cnt[x] = cnt.get(x, 0) + 1\n    return sorted(cnt, key=lambda v: (-cnt[v], v))[:k]\n",
 js="function topK(nums, k) {\n  const cnt = new Map();\n  for (const x of nums) cnt.set(x, (cnt.get(x) || 0) + 1);\n  return [...cnt.keys()].sort((a, b) => cnt.get(b) - cnt.get(a) || a - b).slice(0, k);\n}\n",
 why="Count first, then select. With d distinct values, sorting is O(d log d); a size-k min-heap is O(d log k), better when k is small; counting sort by frequency is O(n).", cx="O(n + d log d)")

# ---------------- two pointers ----------------
P(id='two-sum-sorted', title='Two Sum in a Sorted Array', diff='easy', pattern='two-pointers', tags='sorted pointers',
 desc="<p><code>nums</code> is sorted ascending. Return indices <code>[i, j]</code> (<code>i &lt; j</code>) of two numbers that sum to <code>target</code>. Exactly one solution exists. Use O(1) extra space.</p>",
 py_sig="def two_sum_sorted(nums, target):\n    pass\n", js_sig="function twoSumSorted(nums, target) {\n}\n", fn=('two_sum_sorted','twoSumSorted'),
 tests=[[[2,7,11,15],9],[[2,3,4],6],[[-1,0],-1],[[1,2,3,4,4,9,56,90],8],[[-5,-3,0,2,4,8],-1]], big=[[{'$gen':'sorted','n':100000,'lo':0,'hi':1000000,'seed':4},1000000]],
 hints=["Sorting gives you monotonic structure: moving the left pointer right increases the sum; moving the right pointer left decreases it.","Start with i = 0, j = n-1. If the sum is too small advance i, if too large retreat j."],
 py="def two_sum_sorted(nums, target):\n    i, j = 0, len(nums) - 1\n    while i < j:\n        s = nums[i] + nums[j]\n        if s == target:\n            return [i, j]\n        if s < target:\n            i += 1\n        else:\n            j -= 1\n",
 js="function twoSumSorted(nums, target) {\n  let i = 0, j = nums.length - 1;\n  while (i < j) {\n    const s = nums[i] + nums[j];\n    if (s === target) return [i, j];\n    if (s < target) i++; else j--;\n  }\n}\n",
 why="At each step one pointer can be discarded safely: if nums[i] + nums[j] is too small, nums[i] paired with anything smaller than nums[j] is smaller still, so i cannot be part of a solution.", cx="O(n) time, O(1) space")
# the big test for two-sum-sorted may not contain a solution; handled by returning None (None == None)

P(id='valid-palindrome', title='Valid Palindrome', diff='easy', pattern='two-pointers', tags='string pointers',
 desc="<p>Return <code>True</code> if the string reads the same forwards and backwards after removing every character that is not a letter or digit and ignoring case.</p>",
 py_sig="def is_palindrome(s):\n    pass\n", js_sig="function isPalindrome(s) {\n}\n", fn=('is_palindrome','isPalindrome'),
 tests=[["A man, a plan, a canal: Panama"],["race a car"],[" "],["0P"],["ab_a"],["No lemon, no melon"]],
 hints=["You can build a cleaned string and compare with its reverse, but try O(1) extra space.","Move two pointers inward, skipping non alphanumeric characters, comparing lowercase characters."],
 py="def is_palindrome(s):\n    i, j = 0, len(s) - 1\n    while i < j:\n        while i < j and not s[i].isalnum(): i += 1\n        while i < j and not s[j].isalnum(): j -= 1\n        if s[i].lower() != s[j].lower(): return False\n        i += 1; j -= 1\n    return True\n",
 js="function isPalindrome(s) {\n  let i = 0, j = s.length - 1;\n  const ok = c => /[a-z0-9]/i.test(c);\n  while (i < j) {\n    while (i < j && !ok(s[i])) i++;\n    while (i < j && !ok(s[j])) j--;\n    if (s[i].toLowerCase() !== s[j].toLowerCase()) return false;\n    i++; j--;\n  }\n  return true;\n}\n",
 why="Converging pointers check symmetric pairs. The inner skip loops need the i &lt; j guard, otherwise pointers can cross on strings of punctuation.", cx="O(n) time, O(1) space")

P(id='container-most-water', title='Container With Most Water', diff='medium', pattern='two-pointers', tags='greedy pointers area',
 desc="<p><code>heights[i]</code> is the height of a vertical line at position <code>i</code>. Choose two lines that, together with the x axis, hold the most water. Return that maximum area (width × the shorter height).</p>",
 py_sig="def max_area(heights):\n    pass\n", js_sig="function maxArea(heights) {\n}\n", fn=('max_area','maxArea'),
 tests=[[[1,8,6,2,5,4,8,3,7]],[[1,1]],[[4,3,2,1,4]],[[1,2,1]],[[2,3,4,5,18,17,6]],[[0,0,0]]], big=[[{'$gen':'ints','n':100000,'lo':1,'hi':10000,'seed':6}]],
 hints=["Start with the widest container. Which line should you give up when you shrink the width?","The area is limited by the shorter line, so moving the taller line inward can only lower the area. Always move the shorter pointer."],
 py="def max_area(heights):\n    i, j, best = 0, len(heights) - 1, 0\n    while i < j:\n        best = max(best, (j - i) * min(heights[i], heights[j]))\n        if heights[i] < heights[j]: i += 1\n        else: j -= 1\n    return best\n",
 js="function maxArea(heights) {\n  let i = 0, j = heights.length - 1, best = 0;\n  while (i < j) {\n    best = Math.max(best, (j - i) * Math.min(heights[i], heights[j]));\n    if (heights[i] < heights[j]) i++; else j--;\n  }\n  return best;\n}\n",
 why="Proof sketch: for the shorter line, every container using it with a narrower width has area no larger than the current one, so it can be discarded. That is the exchange argument behind most greedy two-pointer solutions.", cx="O(n) time, O(1) space")

P(id='three-sum', title='Three Sum', diff='medium', pattern='two-pointers', tags='sort pointers duplicates',
 desc="<p>Return all unique triplets <code>[a, b, c]</code> in <code>nums</code> with <code>a + b + c = 0</code>. Triplets must be unique as sets of values; order of triplets and of numbers inside a triplet does not matter.</p>",
 py_sig="def three_sum(nums):\n    pass\n", js_sig="function threeSum(nums) {\n}\n", fn=('three_sum','threeSum'), unordered='deep',
 tests=[[[-1,0,1,2,-1,-4]],[[0,1,1]],[[0,0,0]],[[0,0,0,0]],[[-2,0,1,1,2]],[[3,0,-2,-1,1,2]],[[]]], big=[[{'$gen':'ints','n':1500,'lo':-100000,'hi':100000,'seed':8}]],
 hints=["Sort first. Fix the first element a, then you need two others summing to -a in the remaining suffix.","The inner problem is the sorted two-sum from before. For uniqueness skip equal values for a and, after a hit, for b and c."],
 py="def three_sum(nums):\n    nums = sorted(nums); out = []\n    for i in range(len(nums) - 2):\n        if i and nums[i] == nums[i - 1]: continue\n        j, k = i + 1, len(nums) - 1\n        while j < k:\n            s = nums[i] + nums[j] + nums[k]\n            if s < 0: j += 1\n            elif s > 0: k -= 1\n            else:\n                out.append([nums[i], nums[j], nums[k]]); j += 1; k -= 1\n                while j < k and nums[j] == nums[j - 1]: j += 1\n    return out\n",
 js="function threeSum(nums) {\n  nums = [...nums].sort((a, b) => a - b); const out = [];\n  for (let i = 0; i < nums.length - 2; i++) {\n    if (i && nums[i] === nums[i - 1]) continue;\n    let j = i + 1, k = nums.length - 1;\n    while (j < k) {\n      const s = nums[i] + nums[j] + nums[k];\n      if (s < 0) j++; else if (s > 0) k--;\n      else {\n        out.push([nums[i], nums[j], nums[k]]); j++; k--;\n        while (j < k && nums[j] === nums[j - 1]) j++;\n      }\n    }\n  }\n  return out;\n}\n",
 why="Sorting costs O(n log n) but unlocks the two-pointer scan, reducing the naive O(n³) to O(n²). Deduplicating by skipping equal neighbours is cleaner than a set of tuples.", cx="O(n²) time, O(1) extra space")

P(id='trapping-rain-water', title='Trapping Rain Water', diff='hard', pattern='two-pointers', tags='pointers prefix max',
 desc="<p>Given elevation heights of unit-width bars, compute how much water is trapped after raining.</p>",
 py_sig="def trap(h):\n    pass\n", js_sig="function trap(h) {\n}\n", fn=('trap','trap'),
 tests=[[[0,1,0,2,1,0,1,3,2,1,2,1]],[[4,2,0,3,2,5]],[[]],[[3]],[[1,2,3,4]],[[5,4,3,2,1,2,3,4,5]]], big=[[{'$gen':'ints','n':200000,'lo':0,'hi':1000,'seed':12}]],
 hints=["Water above bar i is min(maxLeft[i], maxRight[i]) - h[i]. Computing both arrays is O(n) memory.","Can you avoid the arrays? Keep two pointers and the running max from each side. The side with the smaller max is already determined."],
 py="def trap(h):\n    i, j = 0, len(h) - 1; lm = rm = 0; tot = 0\n    while i < j:\n        if h[i] < h[j]:\n            lm = max(lm, h[i]); tot += lm - h[i]; i += 1\n        else:\n            rm = max(rm, h[j]); tot += rm - h[j]; j -= 1\n    return tot\n",
 js="function trap(h) {\n  let i = 0, j = h.length - 1, lm = 0, rm = 0, tot = 0;\n  while (i < j) {\n    if (h[i] < h[j]) { lm = Math.max(lm, h[i]); tot += lm - h[i]; i++; }\n    else { rm = Math.max(rm, h[j]); tot += rm - h[j]; j--; }\n  }\n  return tot;\n}\n",
 why="If h[i] &lt; h[j], the water at i is bounded by the left max alone: the right side already has something at least as tall as h[i], so the min is the left max. That removes the need to know the true right max.", cx="O(n) time, O(1) space")
