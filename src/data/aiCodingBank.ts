import type { AICodingChallenge } from '../types';

export interface AICodingProblemMeta {
  problemKey: string;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export const AI_CODING_PROBLEMS: readonly AICodingProblemMeta[] = [
  {
    problemKey: 'lcm-binary-trees',
    title: 'LCM of Two Binary Trees',
    topic: 'Binary Trees / Math',
    difficulty: 'Medium',
  },
  {
    problemKey: 'merge-k-sorted-lists',
    title: 'Merge K Sorted Linked Lists',
    topic: 'Heap / Divide & Conquer',
    difficulty: 'Hard',
  },
  {
    problemKey: 'course-schedule-cycle',
    title: 'Course Schedule (Cycle Detection)',
    topic: 'Graph / Topological Sort',
    difficulty: 'Medium',
  },
  {
    problemKey: 'matrix-min-path-sum',
    title: 'Minimum Matrix Path Sum (2D DP)',
    topic: '2D Dynamic Programming',
    difficulty: 'Medium',
  },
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
  // ─── 1. LCM of Two Binary Trees ─────────────────────────────────────────────
  {
    id: 'lcm-binary-trees-cpp',
    title: 'LCM of Two Binary Trees',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given the roots of two binary trees `t1` and `t2` containing non-negative integers, merge them into a new binary tree where every overlapping position has value `LCM(t1->val, t2->val)`. If a node exists in only one tree, keep that node/subtree intact. If either value at an overlapping position is `0`, define `LCM(a, b) = 0`. Avoid integer overflow by computing `(a / gcd(a, b)) * b` using `long long`.',
    constraints: [
      '0 <= nodes in each tree <= 10^4',
      '0 <= node->val <= 10^9',
      'Resulting LCM fits in signed 64-bit integer (`long long`)',
      'Target time complexity: O(N + M), space complexity: O(H)',
    ],
    functionSignature: 'TreeNode* mergeTreesLCM(TreeNode* t1, TreeNode* t2)',
    edgeCases: [
      'Both trees empty (`nullptr, nullptr`) returns `nullptr`',
      'One subtree missing (`t1` null or `t2` null) keeps the non-null branch without crashing',
      'Either overlapping value is `0` — guard against division by zero (`gcd(0, 0) = 0`) and output `0`',
      'Large coprime node values (e.g., `10^5` and `10^5 + 3`) — divide BEFORE multiplying: `(a / g) * b`',
      'Skewed deep trees — ensure recursion depth stays clean',
    ],
    readOnlyBoilerplate: `#include <iostream>
#include <numeric>
using namespace std;

struct TreeNode {
    long long val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(long long x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* mergeTreesLCM(TreeNode* t1, TreeNode* t2);

void printPreorder(TreeNode* node) {
    if (!node) return;
    cout << node->val << " ";
    printPreorder(node->left);
    printPreorder(node->right);
}

int main() {
    TreeNode* t1 = new TreeNode(4);
    t1->left = new TreeNode(6);
    TreeNode* t2 = new TreeNode(6);
    t2->right = new TreeNode(5);
    TreeNode* merged = mergeTreesLCM(t1, t2);
    printPreorder(merged); // Expected: 12 6 5
    cout << endl;
    return 0;
}`,
    starterCode: `long long safeLCM(long long a, long long b) {
    // Handle zero values and avoid overflow using (a / gcd) * b
    return 0;
}

TreeNode* mergeTreesLCM(TreeNode* t1, TreeNode* t2) {
    // Merge overlapping nodes with safeLCM and preserve missing subtrees
    return nullptr;
}`,
    referenceApproach:
      'Write a `safeLCM(a, b)` helper that returns `0` if `a == 0 || b == 0`, computes `g = gcd(abs(a), abs(b))`, and returns `(a / g) * b`. In `mergeTreesLCM(t1, t2)`: if `!t1` return `t2` (or deep copy), if `!t2` return `t1`; otherwise allocate `new TreeNode(safeLCM(t1->val, t2->val))`, recursively assign `left` and `right`, and return the node.',
  },
  {
    id: 'lcm-binary-trees-java',
    title: 'LCM of Two Binary Trees',
    language: 'java',
    difficulty: 'Medium',
    problemStatement:
      'Given the roots of two binary trees `t1` and `t2` containing non-negative integers, merge them into a new binary tree where every overlapping position has value `LCM(t1.val, t2.val)`. If a node exists in only one tree, keep that node/subtree intact. If either value at an overlapping position is `0`, define `LCM(a, b) = 0`. Avoid integer overflow by computing `(a / gcd(a, b)) * b` using `long`.',
    constraints: [
      '0 <= nodes in each tree <= 10^4',
      '0 <= node.val <= 10^9',
      'Resulting LCM fits in signed 64-bit integer (`long`)',
      'Target time complexity: O(N + M), space complexity: O(H)',
    ],
    functionSignature: 'public static TreeNode mergeTreesLCM(TreeNode t1, TreeNode t2)',
    edgeCases: [
      'Both trees empty (`null, null`) returns `null`',
      'One subtree missing (`t1 == null` or `t2 == null`) keeps the non-null branch',
      'Either overlapping value is `0` — guard against division by zero and return `0L`',
      'Large coprime values — divide BEFORE multiplying: `(a / g) * b`',
      'Recursive deep copy vs reuse considerations',
    ],
    readOnlyBoilerplate: `class TreeNode {
    long val;
    TreeNode left;
    TreeNode right;
    TreeNode(long x) { val = x; }
}

public class Main {
    static void printPreorder(TreeNode node) {
        if (node == null) return;
        System.out.print(node.val + " ");
        printPreorder(node.left);
        printPreorder(node.right);
    }

    public static void main(String[] args) {
        TreeNode t1 = new TreeNode(4);
        t1.left = new TreeNode(6);
        TreeNode t2 = new TreeNode(6);
        t2.right = new TreeNode(5);
        printPreorder(Solution.mergeTreesLCM(t1, t2)); // Expected: 12 6 5
        System.out.println();
    }
}`,
    starterCode: `public class Solution {
    private static long gcd(long a, long b) {
        // Euclidean algorithm
        return a;
    }

    private static long safeLCM(long a, long b) {
        // Handle zeros and prevent overflow
        return 0L;
    }

    public static TreeNode mergeTreesLCM(TreeNode t1, TreeNode t2) {
        // Merge overlapping nodes with safeLCM and preserve missing subtrees
        return null;
    }
}`,
    referenceApproach:
      'Implement iterative Euclidean `gcd(long a, long b)` and `safeLCM(a, b)` returning `0L` if either operand is `0` else `(a / gcd(a, b)) * b`. Recursively merge `t1` and `t2`: if one is `null`, return the other; otherwise create `new TreeNode(safeLCM(t1.val, t2.val))` and recursively attach `left` and `right`.',
  },

  // ─── 2. Merge K Sorted Linked Lists (Hard) ──────────────────────────────────
  {
    id: 'merge-k-sorted-lists-cpp',
    title: 'Merge K Sorted Linked Lists',
    language: 'cpp',
    difficulty: 'Hard',
    problemStatement:
      'Given an array of `k` singly linked lists, where each linked list is already sorted in ascending order, merge all the linked lists into **one sorted linked list** and return its head pointer.',
    constraints: [
      '0 <= k <= 10^4',
      '0 <= length of each list <= 500',
      'Total nodes across all lists <= 10^5',
      'Target time complexity: O(N log k), space complexity: O(k)',
    ],
    functionSignature: 'ListNode* mergeKLists(std::vector<ListNode*>& lists)',
    edgeCases: [
      'Empty outer vector (`lists = []`) returns `nullptr`',
      'Outer vector containing only `nullptr` entries (`[nullptr, nullptr]`) returns `nullptr`',
      'Single non-empty list (`k = 1`) returns that list intact',
      'Duplicate values and negative integers across multiple lists',
      'Ensure the min-heap comparator is reversed properly (`a->val > b->val`)',
    ],
    readOnlyBoilerplate: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* mergeKLists(vector<ListNode*>& lists);

int main() {
    ListNode* a = new ListNode(1); a->next = new ListNode(4); a->next->next = new ListNode(5);
    ListNode* b = new ListNode(1); b->next = new ListNode(3); b->next->next = new ListNode(4);
    ListNode* c = new ListNode(2); c->next = new ListNode(6);
    vector<ListNode*> lists = {a, b, c};
    for (ListNode* cur = mergeKLists(lists); cur; cur = cur->next) cout << cur->val << " ";
    cout << endl; // Expected: 1 1 2 3 4 4 5 6
    return 0;
}`,
    starterCode: `ListNode* mergeKLists(vector<ListNode*>& lists) {
    // Use a min-heap (priority_queue) or divide-and-conquer merging.
    // Remember to skip null heads!
    return nullptr;
}`,
    referenceApproach:
      'Use a min-heap `priority_queue<ListNode*, vector<ListNode*>, Compare>` where `Compare::operator()(a, b)` returns `a->val > b->val`. Push every non-null list head. Use a dummy head node and tail pointer; repeatedly pop the smallest node, link it to `tail->next`, advance `tail`, and if `node->next` is non-null push it into the heap. Runs in O(N log k) time and O(k) space.',
  },
  {
    id: 'merge-k-sorted-lists-java',
    title: 'Merge K Sorted Linked Lists',
    language: 'java',
    difficulty: 'Hard',
    problemStatement:
      'Given an array of `k` singly linked lists, where each linked list is already sorted in ascending order, merge all the linked lists into **one sorted linked list** and return its head node.',
    constraints: [
      '0 <= k <= 10^4',
      '0 <= length of each list <= 500',
      'Total nodes across all lists <= 10^5',
      'Target time complexity: O(N log k), space complexity: O(k)',
    ],
    functionSignature: 'public static ListNode mergeKLists(ListNode[] lists)',
    edgeCases: [
      'Null or empty array returns `null`',
      'Array containing only `null` list heads returns `null`',
      'Single non-empty list (`k = 1`) returns that list intact',
      'Duplicate values and negative integers across multiple lists',
      'Avoid `a.val - b.val` overflow in comparator — use `Integer.compare(a.val, b.val)`',
    ],
    readOnlyBoilerplate: `import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

public class Main {
    public static void main(String[] args) {
        ListNode a = new ListNode(1); a.next = new ListNode(4); a.next.next = new ListNode(5);
        ListNode b = new ListNode(1); b.next = new ListNode(3); b.next.next = new ListNode(4);
        ListNode c = new ListNode(2); c.next = new ListNode(6);
        ListNode cur = Solution.mergeKLists(new ListNode[]{a, b, c});
        while (cur != null) { System.out.print(cur.val + " "); cur = cur.next; }
        System.out.println(); // Expected: 1 1 2 3 4 4 5 6
    }
}`,
    starterCode: `import java.util.*;

public class Solution {
    public static ListNode mergeKLists(ListNode[] lists) {
        // Use a PriorityQueue with Integer.compare(a.val, b.val).
        // Skip null entries and maintain a dummy head.
        return null;
    }
}`,
    referenceApproach:
      'Create a min-heap `PriorityQueue<ListNode>((a, b) -> Integer.compare(a.val, b.val))`. Insert all non-null list heads. Pop the minimum node repeatedly, append to a dummy-headed result list, and push `node.next` if non-null. Return `dummy.next`. O(N log k) time and O(k) space.',
  },

  // ─── 3. Course Schedule / Dependency Cycle Detection ────────────────────────
  {
    id: 'course-schedule-cycle-cpp',
    title: 'Course Schedule (Cycle Detection)',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'There are `numCourses` courses labeled `0` to `numCourses - 1` and a list of prerequisite pairs `[course, prereq]` meaning you must finish `prereq` before taking `course`. Return `true` if it is possible to finish all courses (i.e., the dependency graph has **no directed cycle**), and `false` otherwise.',
    constraints: [
      '1 <= numCourses <= 10^5',
      '0 <= prerequisites.size() <= 10^5',
      'Target time complexity: O(V + E), space complexity: O(V + E)',
    ],
    functionSignature:
      'bool canFinish(int numCourses, const std::vector<std::vector<int>>& prerequisites)',
    edgeCases: [
      'No prerequisites (`prerequisites = []`) returns `true`',
      'Self-loop dependency (`[0, 0]`) returns `false`',
      'Disconnected components where only one small component has a cycle',
      'Duplicate prerequisite edges — Kahn’s indegree handles them correctly if both edges are counted',
      'Diamond DAG (`0 -> 1, 0 -> 2, 1 -> 3, 2 -> 3`) is NOT a cycle — must return `true`',
    ],
    readOnlyBoilerplate: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

bool canFinish(int numCourses, const vector<vector<int>>& prerequisites);

int main() {
    vector<vector<int>> p1 = {{1, 0}, {2, 1}};
    vector<vector<int>> p2 = {{1, 0}, {0, 1}};
    cout << (canFinish(3, p1) ? "true" : "false") << " ";
    cout << (canFinish(2, p2) ? "true" : "false") << endl; // Expected: true false
    return 0;
}`,
    starterCode: `bool canFinish(int numCourses, const vector<vector<int>>& prerequisites) {
    // Build adjacency list prereq -> course and apply Kahn's BFS topological sort
    // (or 3-color DFS cycle detection).
    return false;
}`,
    referenceApproach:
      'Use Kahn’s algorithm: build directed edges `prereq -> course` and increment `indegree[course]`. Enqueue every node with `indegree == 0`. Pop nodes, increment `completed`, decrement neighbor indegrees, and push neighbors that hit `0`. Return `completed == numCourses`. Runs in O(V + E) time and space.',
  },
  {
    id: 'course-schedule-cycle-java',
    title: 'Course Schedule (Cycle Detection)',
    language: 'java',
    difficulty: 'Medium',
    problemStatement:
      'There are `numCourses` courses labeled `0` to `numCourses - 1` and a list of prerequisite pairs `[course, prereq]` meaning you must finish `prereq` before taking `course`. Return `true` if it is possible to finish all courses (i.e., the dependency graph has **no directed cycle**), and `false` otherwise.',
    constraints: [
      '1 <= numCourses <= 10^5',
      '0 <= prerequisites.length <= 10^5',
      'Target time complexity: O(V + E), space complexity: O(V + E)',
    ],
    functionSignature: 'public static boolean canFinish(int numCourses, int[][] prerequisites)',
    edgeCases: [
      'No prerequisites (`prerequisites = {}`) returns `true`',
      'Self-loop dependency (`{0, 0}`) returns `false`',
      'Disconnected components where only one small component has a cycle',
      'Duplicate prerequisite edges — Kahn’s indegree counts every edge properly',
      'Diamond DAG is acyclic and must return `true`',
    ],
    readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.print(Solution.canFinish(3, new int[][]{{1, 0}, {2, 1}}) + " ");
        System.out.println(Solution.canFinish(2, new int[][]{{1, 0}, {0, 1}})); // Expected: true false
    }
}`,
    starterCode: `import java.util.*;

public class Solution {
    public static boolean canFinish(int numCourses, int[][] prerequisites) {
        // Build adjacency list prereq -> course and apply Kahn's BFS topological sort.
        return false;
    }
}`,
    referenceApproach:
      'Construct `List<List<Integer>> adj` for edges `prereq -> course` and an `int[] indegree` array. Seed an `ArrayDeque<Integer>` with all courses having `indegree == 0`. Repeatedly dequeue, increment `visitedCount`, decrement indegrees of outgoing neighbors, and enqueue neighbors reaching `0`. Return `visitedCount == numCourses`.',
  },

  // ─── 4. Minimum Matrix Path Sum (2D DP) ─────────────────────────────────────
  {
    id: 'matrix-min-path-sum-cpp',
    title: 'Minimum Matrix Path Sum (2D DP)',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given an `m x n` grid of non-negative integers where `-1` marks an **impassable obstacle**, find the minimum sum path from top-left `(0, 0)` to bottom-right `(m - 1, n - 1)` moving only **right** or **down**. Return `-1` if no valid path exists (or if start/end is blocked).',
    constraints: [
      '1 <= m, n <= 500',
      '-1 <= grid[r][c] <= 10^6',
      'Target time complexity: O(m * n), space complexity: O(n) rolling DP array',
    ],
    functionSignature: 'long long minPathSumWithObstacles(const std::vector<std::vector<int>>& grid)',
    edgeCases: [
      'Empty grid returns `-1`',
      'Start cell `(0, 0)` or destination `(m - 1, n - 1)` is `-1` returns `-1`',
      'First row or first column blocked mid-way — cells after the obstacle remain unreachable (`INF`)',
      'Path sums exceeding 32-bit `int` — use `long long` and `INF = 1e18`',
      'All paths blocked around destination returns `-1`',
    ],
    readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

long long minPathSumWithObstacles(const vector<vector<int>>& grid);

int main() {
    vector<vector<int>> grid = {
        {1, 3, 1},
        {1, -1, 1},
        {4, 2, 1}
    };
    cout << minPathSumWithObstacles(grid) << endl; // Expected: 7
    return 0;
}`,
    starterCode: `long long minPathSumWithObstacles(const vector<vector<int>>& grid) {
    // Use a 1D rolling DP array of size n initialized to INF.
    // Guard against blocked start/end and unreachable cells (-1).
    return -1;
}`,
    referenceApproach:
      'Maintain a 1D `vector<long long> dp(n, INF)`. Set `dp[0] = grid[0][0]` after verifying `grid[0][0] != -1`. For each cell `(r, c)`: if `grid[r][c] == -1`, set `dp[c] = INF`; else compute `bestPrev = min(r > 0 ? dp[c] : INF, c > 0 ? dp[c - 1] : INF)` (keeping `0` at `(0,0)`), and set `dp[c] = bestPrev >= INF ? INF : bestPrev + grid[r][c]`. Return `dp[n - 1] >= INF ? -1 : dp[n - 1]`.',
  },
  {
    id: 'matrix-min-path-sum-java',
    title: 'Minimum Matrix Path Sum (2D DP)',
    language: 'java',
    difficulty: 'Medium',
    problemStatement:
      'Given an `m x n` grid of non-negative integers where `-1` marks an **impassable obstacle**, find the minimum sum path from top-left `(0, 0)` to bottom-right `(m - 1, n - 1)` moving only **right** or **down**. Return `-1` if no valid path exists (or if start/end is blocked).',
    constraints: [
      '1 <= m, n <= 500',
      '-1 <= grid[r][c] <= 10^6',
      'Target time complexity: O(m * n), space complexity: O(n) rolling DP array',
    ],
    functionSignature: 'public static long minPathSumWithObstacles(int[][] grid)',
    edgeCases: [
      'Null or empty grid returns `-1L`',
      'Start cell `(0, 0)` or destination `(m - 1, n - 1)` is `-1` returns `-1L`',
      'First row or first column blocked mid-way — trailing cells stay `INF`',
      'Path sums exceeding 32-bit `int` — use `long` and `INF = (long) 1e15`',
      'No valid route returns `-1L`',
    ],
    readOnlyBoilerplate: `public class Main {
    public static void main(String[] args) {
        int[][] grid = {
            {1, 3, 1},
            {1, -1, 1},
            {4, 2, 1}
        };
        System.out.println(Solution.minPathSumWithObstacles(grid)); // Expected: 7
    }
}`,
    starterCode: `public class Solution {
    public static long minPathSumWithObstacles(int[][] grid) {
        // Use a rolling 1D long[] dp array and guard against obstacles (-1).
        return -1L;
    }
}`,
    referenceApproach:
      'Use `long[] dp = new long[n]` filled with `INF = (long) 1e15`. Guard null/empty and `grid[0][0] == -1 || grid[m - 1][n - 1] == -1`. Iterate row-by-row setting blocked cells to `INF` and reachable cells to `min(up, left) + grid[r][c]`. Return `dp[n - 1] >= INF ? -1L : dp[n - 1]`.',
  },

  // ─── Existing Classic Problems ──────────────────────────────────────────────
  {
    id: 'longest-subarray-sum-k-cpp',
    title: 'Longest Subarray with Sum ≤ K',
    language: 'cpp',
    difficulty: 'Medium',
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
      'All elements larger than `k` should return `0`',
      'Array containing zeros when `k = 0`',
      'Sum exceeding 32-bit `int` — use `long long`',
      'Entire array sum <= `k` returns `nums.size()`',
    ],
    starterCode: `#include <algorithm>
#include <vector>
using namespace std;

int longestSubarrayAtMostK(const vector<int>& nums, long long k) {
    // Write your sliding window solution here.
    return 0;
}`,
    referenceApproach:
      'Variable-size sliding window with `long long windowSum`. Expand `right`; while `windowSum > k && left <= right`, subtract `nums[left++]`; track `max(best, right - left + 1)`. O(n) time, O(1) space.',
  },
  {
    id: 'longest-subarray-sum-k-java',
    title: 'Longest Subarray with Sum ≤ K',
    language: 'java',
    difficulty: 'Medium',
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
      'All elements larger than `k` should return `0`',
      'Array containing zeros when `k = 0`',
      'Sum exceeding 32-bit `int` — use `long`',
      'Entire array sum <= `k` returns `nums.length`',
    ],
    starterCode: `public class Solution {
    public int longestSubarrayAtMostK(int[] nums, long k) {
        // Write your sliding window solution here.
        return 0;
    }
}`,
    referenceApproach:
      'Variable-size sliding window with `long windowSum = 0L`. Expand `right`; while `windowSum > k && left <= right`, subtract `nums[left++]`; update `best`. O(n) time, O(1) space.',
  },
  {
    id: 'run-length-compression-cpp',
    title: 'Run-Length String Compression',
    language: 'cpp',
    difficulty: 'Easy',
    problemStatement:
      'Compress a string `s` by replacing each contiguous run of the same character with the character followed by its count. If the compressed string is not strictly shorter than `s`, return `s`. Case-sensitive.',
    constraints: [
      '0 <= s.size() <= 10^5',
      'Printable ASCII characters',
      'Target time complexity: O(n), space complexity: O(n)',
    ],
    functionSignature: 'std::string compressString(const std::string& s)',
    edgeCases: [
      'Empty string returns `""`',
      'Single char (`"a"`) returns `"a"`',
      'Equal length (`"aabb"`) returns original `"aabb"`',
      'Run length >= 10 (multi-digit count)',
      'Mixed case (`"aA"` are separate runs)',
    ],
    starterCode: `#include <string>
using namespace std;

string compressString(const string& s) {
    // Write your string compression solution here.
    return s;
}`,
    referenceApproach:
      'Scan contiguous runs and append char + `to_string(count)`. Return `result.size() < s.size() ? result : s`.',
  },
  {
    id: 'run-length-compression-java',
    title: 'Run-Length String Compression',
    language: 'java',
    difficulty: 'Easy',
    problemStatement:
      'Compress a string `s` by replacing each contiguous run of the same character with the character followed by its count. If the compressed string is not strictly shorter than `s`, return `s`. Case-sensitive.',
    constraints: [
      '0 <= s.length() <= 10^5',
      'Printable ASCII characters',
      'Target time complexity: O(n), space complexity: O(n)',
    ],
    functionSignature: 'public String compressString(String s)',
    edgeCases: [
      'Empty string returns `""`',
      'Single char (`"a"`) returns `"a"`',
      'Equal length (`"aabb"`) returns original `"aabb"`',
      'Run length >= 10 (multi-digit count)',
      'Mixed case (`"aA"` are separate runs)',
    ],
    starterCode: `public class Solution {
    public String compressString(String s) {
        // Use StringBuilder to avoid O(n^2) concatenation.
        return s;
    }
}`,
    referenceApproach:
      'Use `StringBuilder` to count runs in one pass and return `sb.length() < s.length() ? sb.toString() : s`.',
  },
  {
    id: 'count-unique-two-sum-pairs-cpp',
    title: 'Count Unique Two-Sum Pairs',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given an integer array `nums` (may contain duplicates and negatives) and `target`, return the number of distinct unordered value pairs `(a, b)` with `a <= b` and `a + b == target` from distinct indices.',
    constraints: [
      '0 <= nums.size() <= 10^5',
      '-10^9 <= nums[i] <= 10^9',
      '-2 * 10^9 <= target <= 2 * 10^9',
      'Target time complexity: O(n)',
    ],
    functionSignature: 'int countUniquePairs(const std::vector<int>& nums, long long target)',
    edgeCases: [
      'Empty or 1-element array returns `0`',
      'Single half-target element must NOT pair with itself',
      'Multiple half-target elements count as exactly `1` unique pair',
      'Negative values and single zero',
      'Use `long long complement = target - x` to prevent overflow',
    ],
    starterCode: `#include <unordered_map>
#include <vector>
using namespace std;

int countUniquePairs(const vector<int>& nums, long long target) {
    // Frequency hash map approach (O(n)) or sort + two pointers (O(n log n)).
    return 0;
}`,
    referenceApproach:
      'Count frequencies in `unordered_map<long long, int>`. For each unique `x`, let `comp = target - x`. Count when `comp > x && freq.count(comp)` or `comp == x && freq[x] >= 2`.',
  },
  {
    id: 'count-unique-two-sum-pairs-java',
    title: 'Count Unique Two-Sum Pairs',
    language: 'java',
    difficulty: 'Medium',
    problemStatement:
      'Given an integer array `nums` (may contain duplicates and negatives) and `target`, return the number of distinct unordered value pairs `(a, b)` with `a <= b` and `a + b == target` from distinct indices.',
    constraints: [
      '0 <= nums.length <= 10^5',
      '-10^9 <= nums[i] <= 10^9',
      '-2 * 10^9 <= target <= 2 * 10^9',
      'Target time complexity: O(n)',
    ],
    functionSignature: 'public int countUniquePairs(int[] nums, long target)',
    edgeCases: [
      'Empty or 1-element array returns `0`',
      'Single half-target element must NOT pair with itself',
      'Multiple half-target elements count as exactly `1` unique pair',
      'Negative values and single zero',
      'Use `long complement = target - x` to prevent overflow',
    ],
    starterCode: `import java.util.HashMap;
import java.util.Map;

public class Solution {
    public int countUniquePairs(int[] nums, long target) {
        // Frequency HashMap approach (O(n)) or sort + two pointers (O(n log n)).
        return 0;
    }
}`,
    referenceApproach:
      'Count occurrences in `Map<Long, Integer>`. For each entry `(x, freqX)`, compute `comp = target - x`. Increment when `(comp > x && map.containsKey(comp))` or `(comp == x && freqX >= 2)`.',
  },
];
