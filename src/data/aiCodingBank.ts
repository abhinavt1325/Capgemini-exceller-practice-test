import type { AICodingChallenge } from '../types';

export interface AICodingProblemMeta {
  problemKey: string;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium';
}

export const AI_CODING_PROBLEMS: readonly AICodingProblemMeta[] = [
  {
    problemKey: 'longest-subarray-sum-k',
    title: 'Longest Subarray with Sum ≤ K',
    topic: 'Array / Sliding Window',
    difficulty: 'Medium',
  },
  {
    problemKey: 'run-length-compression',
    title: 'Run-Length String Compression',
    topic: 'String Manipulation',
    difficulty: 'Easy',
  },
  {
    problemKey: 'count-unique-two-sum-pairs',
    title: 'Count Unique Two-Sum Pairs',
    topic: 'Hashing / Two-Pointer',
    difficulty: 'Medium',
  },
];

export const aiCodingBank: AICodingChallenge[] = [
  // ─── Problem 1: Longest Subarray with Sum <= K ──────────────────────────────
  {
    id: 'longest-subarray-sum-k-cpp',
    title: 'Longest Subarray with Sum ≤ K',
    language: 'cpp',
    problemStatement:
      'Given an array `nums` of non-negative integers and a non-negative integer `k`, return the length of the longest contiguous subarray whose sum of elements is less than or equal to `k`. If no valid non-empty subarray exists, return `0`.',
    constraints: [
      '0 <= nums.size() <= 10^5',
      '0 <= nums[i] <= 10^9',
      '0 <= k <= 10^14',
      'Target time complexity: O(n), space complexity: O(1)',
    ],
    functionSignature: 'int longestSubarrayAtMostK(const std::vector<int>& nums, long long k)',
    edgeCases: [
      'Empty array (`nums = []`) should return `0`',
      'All elements larger than `k` (e.g., `nums = [10, 20], k = 5`) should return `0`',
      'Array containing zeros when `k = 0` (e.g., `[0, 0, 5, 0], k = 0` returns `2`)',
      'Sum exceeding 32-bit `int` — use `long long` for the running window sum',
      'Entire array sum <= `k` should return `nums.size()`',
    ],
    starterCode: `#include <algorithm>
#include <vector>

using namespace std;

int longestSubarrayAtMostK(const vector<int>& nums, long long k) {
    // Write your sliding window solution here.
    // Remember to handle empty arrays, zeros, and 64-bit sums.
    return 0;
}`,
    referenceApproach:
      'Use a variable-size sliding window with pointers `left = 0` and `right` scanning `0..n-1`. Maintain a `long long windowSum`. Expand by adding `nums[right]`; while `windowSum > k` and `left <= right`, subtract `nums[left++]`. Update `best = max(best, right - left + 1)`. Because all elements are non-negative, shrinking strictly reduces the sum, giving O(n) time and O(1) space.',
  },
  {
    id: 'longest-subarray-sum-k-java',
    title: 'Longest Subarray with Sum ≤ K',
    language: 'java',
    problemStatement:
      'Given an array `nums` of non-negative integers and a non-negative integer `k`, return the length of the longest contiguous subarray whose sum of elements is less than or equal to `k`. If no valid non-empty subarray exists, return `0`.',
    constraints: [
      '0 <= nums.length <= 10^5',
      '0 <= nums[i] <= 10^9',
      '0 <= k <= 10^14',
      'Target time complexity: O(n), space complexity: O(1)',
    ],
    functionSignature: 'public int longestSubarrayAtMostK(int[] nums, long k)',
    edgeCases: [
      'Empty array (`nums = []`) should return `0`',
      'All elements larger than `k` (e.g., `nums = [10, 20], k = 5`) should return `0`',
      'Array containing zeros when `k = 0` (e.g., `[0, 0, 5, 0], k = 0` returns `2`)',
      'Sum exceeding 32-bit `int` — use `long` for the running window sum',
      'Entire array sum <= `k` should return `nums.length`',
    ],
    starterCode: `public class Solution {
    public int longestSubarrayAtMostK(int[] nums, long k) {
        // Write your sliding window solution here.
        // Remember to handle empty arrays, zeros, and 64-bit sums.
        return 0;
    }
}`,
    referenceApproach:
      'Maintain a variable-size sliding window with `left = 0`, `right` from `0` to `nums.length - 1`, and `long windowSum = 0L`. Add `nums[right]` to `windowSum`; while `windowSum > k && left <= right`, subtract `nums[left++]`. Update `best = Math.max(best, right - left + 1)`. Non-negative elements guarantee monotonicity in O(n) time and O(1) space.',
  },

  // ─── Problem 2: Run-Length String Compression ───────────────────────────────
  {
    id: 'run-length-compression-cpp',
    title: 'Run-Length String Compression',
    language: 'cpp',
    problemStatement:
      'Compress a string `s` by replacing each contiguous run of the same character with the character followed by its count (e.g., `"aaabbc"` -> `"a3b2c1"`). If the compressed string is not strictly shorter than the original string `s`, return the original string `s`. Character comparison is case-sensitive.',
    constraints: [
      '0 <= s.size() <= 10^5',
      's contains printable ASCII characters (letters, digits, symbols)',
      'Case-sensitive: `"aA"` is two separate runs, not one',
      'Target time complexity: O(n), space complexity: O(n)',
    ],
    functionSignature: 'std::string compressString(const std::string& s)',
    edgeCases: [
      'Empty string (`""`) returns `""`',
      'Single character (`"a"`) compresses to `"a1"` (longer), so return `"a"`',
      'Equal-length result (`"aabb"` -> `"a2b2"`, same length) must return original `"aabb"`',
      'Run length >= 10 (e.g., 12 `"a"`s -> `"a12"`, multi-digit count)',
      'Mixed case (`"aaAAaa"`) compresses to `"a2A2a2"` (same length), so return `"aaAAaa"`',
    ],
    starterCode: `#include <string>

using namespace std;

string compressString(const string& s) {
    // Write your string compression solution here.
    // Remember to flush the final run and compare lengths strictly (<).
    return s;
}`,
    referenceApproach:
      'Scan `s` from index `0` using two indices or tracking `currentChar` and `count`. Whenever the character changes (or at the end of the string), append `s[i - 1]` and `to_string(count)` to a pre-reserved `result`. You can even return `s` early if `result.size() >= s.size()` before finishing. At the end, return `result.size() < s.size() ? result : s`.',
  },
  {
    id: 'run-length-compression-java',
    title: 'Run-Length String Compression',
    language: 'java',
    problemStatement:
      'Compress a string `s` by replacing each contiguous run of the same character with the character followed by its count (e.g., `"aaabbc"` -> `"a3b2c1"`). If the compressed string is not strictly shorter than the original string `s`, return the original string `s`. Character comparison is case-sensitive.',
    constraints: [
      '0 <= s.length() <= 10^5',
      's contains printable ASCII characters (letters, digits, symbols)',
      'Case-sensitive: `"aA"` is two separate runs, not one',
      'Target time complexity: O(n), space complexity: O(n)',
    ],
    functionSignature: 'public String compressString(String s)',
    edgeCases: [
      'Empty string (`""`) returns `""`',
      'Single character (`"a"`) compresses to `"a1"` (longer), so return `"a"`',
      'Equal-length result (`"aabb"` -> `"a2b2"`, same length) must return original `"aabb"`',
      'Run length >= 10 (e.g., 12 `"a"`s -> `"a12"`, multi-digit count)',
      'Mixed case (`"aaAAaa"`) compresses to `"a2A2a2"` (same length), so return `"aaAAaa"`',
    ],
    starterCode: `public class Solution {
    public String compressString(String s) {
        // Use StringBuilder to avoid O(n^2) string concatenation.
        // Remember to flush the final run and compare lengths strictly (<).
        return s;
    }
}`,
    referenceApproach:
      'Guard against `s == null || s.isEmpty()`. Use a `StringBuilder` to avoid quadratic string concatenation. Walk `i` from `0` to `s.length() - 1`, counting consecutive identical characters in a nested `while` loop, and append `ch` and `count`. Return `sb.length() < s.length() ? sb.toString() : s`.',
  },

  // ─── Problem 3: Count Unique Two-Sum Pairs ──────────────────────────────────
  {
    id: 'count-unique-two-sum-pairs-cpp',
    title: 'Count Unique Two-Sum Pairs',
    language: 'cpp',
    problemStatement:
      'Given an integer array `nums` (which may contain duplicates and negative values) and a target integer `target`, return the number of distinct unordered value pairs `(a, b)` with `a <= b` such that `a + b == target` and both values come from distinct indices in `nums`.',
    constraints: [
      '0 <= nums.size() <= 10^5',
      '-10^9 <= nums[i] <= 10^9',
      '-2 * 10^9 <= target <= 2 * 10^9',
      'Target time complexity: O(n) with hashing or O(n log n) with sorting + two pointers',
    ],
    functionSignature: 'int countUniquePairs(const std::vector<int>& nums, long long target)',
    edgeCases: [
      'Empty or 1-element array returns `0`',
      'Half-target element appearing only once (e.g., `[5], target = 10` or `[3, 5, 7], target = 10`) must NOT pair `5` with itself',
      'Half-target element appearing 3+ times (e.g., `[5, 5, 5, 5], target = 10`) counts as exactly `1` unique pair `(5, 5)`',
      'Negative values and zero (e.g., `[-2, 0, 2, -2, 2], target = 0` -> only 1 zero so `(0, 0)` is invalid, returns `1` for `(-2, 2)`)',
      'Large `target - x` calculation overflowing 32-bit `int` — compute `long long complement = target - x`',
    ],
    starterCode: `#include <unordered_map>
#include <vector>

using namespace std;

int countUniquePairs(const vector<int>& nums, long long target) {
    // Choose either a hash map frequency approach (O(n))
    // or sort + two pointers (O(n log n)). Watch out for duplicates and overflow.
    return 0;
}`,
    referenceApproach:
      'Build an `unordered_map<long long, int>` of value frequencies. Iterate over each unique key `x` in the map, compute `long long comp = target - x`. To count each unordered pair exactly once: if `comp > x` and `freq.count(comp)`, increment `count`; if `comp == x` and `freq[x] >= 2`, increment `count`. Runs in O(n) average time and O(n) space.',
  },
  {
    id: 'count-unique-two-sum-pairs-java',
    title: 'Count Unique Two-Sum Pairs',
    language: 'java',
    problemStatement:
      'Given an integer array `nums` (which may contain duplicates and negative values) and a target integer `target`, return the number of distinct unordered value pairs `(a, b)` with `a <= b` such that `a + b == target` and both values come from distinct indices in `nums`.',
    constraints: [
      '0 <= nums.length <= 10^5',
      '-10^9 <= nums[i] <= 10^9',
      '-2 * 10^9 <= target <= 2 * 10^9',
      'Target time complexity: O(n) with hashing or O(n log n) with sorting + two pointers',
    ],
    functionSignature: 'public int countUniquePairs(int[] nums, long target)',
    edgeCases: [
      'Empty or 1-element array returns `0`',
      'Half-target element appearing only once (e.g., `[3, 5, 7], target = 10`) must NOT pair `5` with itself',
      'Half-target element appearing 3+ times (e.g., `[5, 5, 5, 5], target = 10`) counts as exactly `1` unique pair `(5, 5)`',
      'Negative values and zero (e.g., `[-2, 0, 2, -2, 2], target = 0` -> only 1 zero so `(0, 0)` invalid, returns `1`)',
      'Large `target - x` calculation overflowing 32-bit `int` — use `long complement = target - x`',
    ],
    starterCode: `import java.util.HashMap;
import java.util.Map;

public class Solution {
    public int countUniquePairs(int[] nums, long target) {
        // Choose either a HashMap frequency approach (O(n))
        // or sort + two pointers (O(n log n)). Watch out for duplicates and overflow.
        return 0;
    }
}`,
    referenceApproach:
      'Count occurrences of each number in a `Map<Long, Integer>`. Iterate over map entries `(x, freqX)`, compute `long comp = target - x`. If `comp > x` and `map.containsKey(comp)`, increment `count`; if `comp == x` and `freqX >= 2`, increment `count`. This guarantees each unique unordered pair `(a, b)` with `a <= b` is counted once in O(n) time and O(n) space.',
  },
];
