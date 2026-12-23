import type { DebugChallenge } from '../types';

export const debugBank: DebugChallenge[] = [
  {
    id: 'dbg-cpp-1',
    title: 'Sum of Even Elements',
    language: 'cpp',
    difficulty: 'Easy',
    problemStatement:
      'Given an integer vector `nums`, return the sum of all even integers in the vector. If there are no even numbers or the vector is empty, return `0`.',
    sampleInput: 'nums = [3, 4, 7, 10, 2]',
    sampleOutput: '16',
    buggyCode: `#include <vector>
using namespace std;

int sumEvenElements(const vector<int>& nums) {
    int sum;
    int n = static_cast<int>(nums.size());
    for (int i = 0; i <= n; i++) {
        if (nums[i] % 2 == 0) {
            sum += nums[i];
        }
    }
    return sum;
}`,
    fixedCode: `#include <vector>
using namespace std;

int sumEvenElements(const vector<int>& nums) {
    int sum = 0;
    int n = static_cast<int>(nums.size());
    for (int i = 0; i < n; i++) {
        if (nums[i] % 2 == 0) {
            sum += nums[i];
        }
    }
    return sum;
}`,
    bugs: [
      {
        line: 5,
        type: 'runtime',
        description:
          '`sum` is uninitialized, causing undefined behavior when adding elements to it. Initialize it to `0`.',
      },
      {
        line: 7,
        type: 'runtime',
        description:
          'Off-by-one loop condition `i <= n` reads `nums[n]` out of bounds. Change it to `i < n`.',
      },
    ],
    hint: 'Check what `sum` holds before the loop starts and what happens on the very last iteration of the `for` loop.',
  },
  {
    id: 'dbg-cpp-2',
    title: 'Binary Search: First Occurrence',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given a sorted integer vector `nums` (which may contain duplicates) and an integer `target`, return the index of the first (leftmost) occurrence of `target`, or `-1` if it is not present.',
    sampleInput: 'nums = [1, 2, 2, 2, 5, 9], target = 2',
    sampleOutput: '1',
    buggyCode: `#include <vector>
using namespace std;

int firstOccurrence(const vector<int>& nums, int target) {
    int low = 0;
    int high = static_cast<int>(nums.size()) - 1;
    int ans = -1;
    while (low < high) {
        int mid = (low + high) / 2;
        if (nums[mid] == target) {
            return mid;
        } else if (nums[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return ans;
}`,
    fixedCode: `#include <vector>
using namespace std;

int firstOccurrence(const vector<int>& nums, int target) {
    int low = 0;
    int high = static_cast<int>(nums.size()) - 1;
    int ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) {
            ans = mid;
            high = mid - 1;
        } else if (nums[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return ans;
}`,
    bugs: [
      {
        line: 8,
        type: 'logic',
        description:
          '`low < high` skips checking the final single-element range when `low == high`. Use `low <= high`.',
      },
      {
        line: 9,
        type: 'runtime',
        description:
          '`(low + high) / 2` can overflow a signed 32-bit `int` for very large indices. Use `low + (high - low) / 2`.',
      },
      {
        line: 11,
        type: 'logic',
        description:
          'Returning immediately on match may return a middle duplicate instead of the leftmost index. Save `ans = mid;` and move `high = mid - 1;`.',
      },
    ],
    hint: 'Trace a single-element vector `[2]`, check how `mid` is computed for large indices, and ask what happens if duplicates appear to the left of `mid`.',
  },
  {
    id: 'dbg-cpp-3',
    title: 'Maximum Product of Two Elements',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given a vector `nums` with at least 2 integers (which may all be negative, positive, or very large), return the maximum possible product `nums[i] * nums[j]` for distinct indices `i != j` as a `long long`.',
    sampleInput: 'nums = [-10, -20, 1, 5]',
    sampleOutput: '200',
    buggyCode: `#include <algorithm>
#include <limits>
#include <vector>
using namespace std;

long long maxPairProduct(const vector<int>& nums) {
    int max1 = 0, max2 = 0;
    int min1 = numeric_limits<int>::max(), min2 = numeric_limits<int>::max();
    for (int x : nums) {
        if (x > max1) {
            max2 = max1;
            max1 = x;
        } else if (x > max2) {
            max2 = x;
        }
        if (x < min1) {
            min2 = min1;
            min1 = x;
        } else if (x < min2) {
            min2 = x;
        }
    }
    return max(max1 * max2, min1 * min2);
}`,
    fixedCode: `#include <algorithm>
#include <limits>
#include <vector>
using namespace std;

long long maxPairProduct(const vector<int>& nums) {
    int max1 = numeric_limits<int>::min(), max2 = numeric_limits<int>::min();
    int min1 = numeric_limits<int>::max(), min2 = numeric_limits<int>::max();
    for (int x : nums) {
        if (x > max1) {
            max2 = max1;
            max1 = x;
        } else if (x > max2) {
            max2 = x;
        }
        if (x < min1) {
            min2 = min1;
            min1 = x;
        } else if (x < min2) {
            min2 = x;
        }
    }
    long long posProd = static_cast<long long>(max1) * max2;
    long long negProd = static_cast<long long>(min1) * min2;
    return max(posProd, negProd);
}`,
    bugs: [
      {
        line: 7,
        type: 'logic',
        description:
          'Initializing `max1` and `max2` to `0` produces wrong results when all numbers are negative (e.g., `[-5, -2, -1]` returns `0` instead of `2`). Initialize them to `numeric_limits<int>::min()`.',
      },
      {
        line: 23,
        type: 'runtime',
        description:
          '`max1 * max2` and `min1 * min2` perform 32-bit `int` multiplication before converting to `long long`, causing integer overflow for large values. Cast at least one operand to `long long`.',
      },
    ],
    hint: 'Test the input `[-5, -3, -2]` and also test `[100000, 100000]`.',
  },
  {
    id: 'dbg-java-1',
    title: 'Count Target String Occurrences',
    language: 'java',
    difficulty: 'Easy',
    problemStatement:
      'Given an array of strings `words` and a non-null string `target`, return how many elements in `words` have the exact same text content as `target`. Elements in `words` may be newly constructed `String` objects or `null`.',
    sampleInput: 'words = [new String("ai"), "ml", "ai", null], target = "ai"',
    sampleOutput: '2',
    buggyCode: `public class Solution {
    public static int countMatches(String[] words, String target) {
        int count = 0;
        for (int i = 0; i <= words.length; i++) {
            if (words[i] == target) {
                count++;
            }
        }
        return count;
    }
}`,
    fixedCode: `public class Solution {
    public static int countMatches(String[] words, String target) {
        int count = 0;
        for (int i = 0; i < words.length; i++) {
            if (target.equals(words[i])) {
                count++;
            }
        }
        return count;
    }
}`,
    bugs: [
      {
        line: 4,
        type: 'runtime',
        description:
          'Off-by-one condition `i <= words.length` throws `ArrayIndexOutOfBoundsException` on the last step. Use `i < words.length`.',
      },
      {
        line: 5,
        type: 'logic',
        description:
          '`==` compares object references rather than string contents. Use `target.equals(words[i])` (putting `target` first also safely handles `null` entries in `words`).',
      },
    ],
    hint: 'Check both the array upper bound and how Java compares `String` values rather than references.',
  },
  {
    id: 'dbg-java-2',
    title: 'Check Strictly Increasing Array',
    language: 'java',
    difficulty: 'Easy',
    problemStatement:
      'Given an integer array `nums`, return `true` if every element is strictly greater than the previous one (`nums[i] < nums[i + 1]` for all valid pairs), and `false` otherwise. Arrays with 0 or 1 elements are strictly increasing.',
    sampleInput: 'nums = [1, 3, 3, 7]',
    sampleOutput: 'false',
    buggyCode: `public class Solution {
    public static boolean isStrictlyIncreasing(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] > nums[i + 1]) {
                return false;
            }
        }
        return true;
    }
}`,
    fixedCode: `public class Solution {
    public static boolean isStrictlyIncreasing(int[] nums) {
        for (int i = 0; i < nums.length - 1; i++) {
            if (nums[i] >= nums[i + 1]) {
                return false;
            }
        }
        return true;
    }
}`,
    bugs: [
      {
        line: 3,
        type: 'runtime',
        description:
          'Looping while `i < nums.length` accesses `nums[i + 1]` out of bounds on the last index, throwing `ArrayIndexOutOfBoundsException`. Use `i < nums.length - 1`.',
      },
      {
        line: 4,
        type: 'logic',
        description:
          'Using `>` allows equal adjacent elements (like `[1, 3, 3, 7]`) to pass as strictly increasing. Use `>=` to reject duplicates.',
      },
    ],
    hint: 'Look closely at `nums[i + 1]` at the end of the array and what happens when two adjacent elements are equal.',
  },
  {
    id: 'dbg-java-3',
    title: 'Total Order Value Without Overflow',
    language: 'java',
    difficulty: 'Medium',
    problemStatement:
      'Given two equal-length integer arrays `prices` and `quantities`, return the total invoice amount `sum(prices[i] * quantities[i])` as a `long`. Values may be large enough to overflow a 32-bit `int`.',
    sampleInput: 'prices = [100000, 50000], quantities = [30000, 4]',
    sampleOutput: '3000200000',
    buggyCode: `public class Solution {
    public static long totalInvoice(int[] prices, int[] quantities) {
        int total = 0;
        for (int i = 0; i < prices.length - 1; i++) {
            total += prices[i] * quantities[i];
        }
        return total;
    }
}`,
    fixedCode: `public class Solution {
    public static long totalInvoice(int[] prices, int[] quantities) {
        long total = 0L;
        for (int i = 0; i < prices.length; i++) {
            total += (long) prices[i] * quantities[i];
        }
        return total;
    }
}`,
    bugs: [
      {
        line: 3,
        type: 'runtime',
        description:
          'Accumulator `total` is declared as `int` instead of `long`, so sums exceeding `Integer.MAX_VALUE` wrap around and overflow.',
      },
      {
        line: 4,
        type: 'logic',
        description:
          'Loop condition `i < prices.length - 1` skips the final item in the invoice. Use `i < prices.length`.',
      },
      {
        line: 5,
        type: 'runtime',
        description:
          '`prices[i] * quantities[i]` is evaluated as a 32-bit `int` multiplication before being added to `total`. Cast `(long) prices[i]` first.',
      },
    ],
    hint: 'Trace the final element of the array and remember Java evaluates `int * int` in 32 bits even when the method returns `long`.',
  },
];
