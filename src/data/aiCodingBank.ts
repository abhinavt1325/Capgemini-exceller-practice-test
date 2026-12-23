import type { AICodingChallenge, DebugLanguage } from '../types';

export interface AICodingProblemMeta {
  problemKey: string;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
}

const STANDARD_INSTRUCTIONS: readonly string[] = [
  'This is a template-based question; do not write the main function.',
  'Use only the provided struct/class definitions and function signature.',
  'Ensure your code handles all boundary conditions and avoids integer overflow.',
  'Keep your AI Assistant prompts focused — you have a 2,000-token budget and 500 characters per prompt.',
  'Avoid modifying the read-only driver code.',
];

interface ProblemBlueprint {
  problemKey: string;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
  problemStatement: string;
  notes: string[];
  exampleExplanation: string[];
  sampleInput: string;
  sampleOutput: string;
  referenceApproach: string;
  variants: Record<
    DebugLanguage,
    { readOnlyBoilerplate: string; starterCode: string }
  >;
}

const BLUEPRINTS: readonly ProblemBlueprint[] = [
  {
    problemKey: 'lcm-binary-trees',
    title: 'LCM of Two Binary Trees',
    topic: 'Binary Trees / Math',
    difficulty: 'Medium',
    marks: 50,
    problemStatement:
      'Given the roots of two binary trees t1 and t2 storing non-negative integers, merge them into a new binary tree where every overlapping position stores the Least Common Multiple LCM(a, b). If a node exists in only one tree, retain that node and its subtree as-is.',
    notes: [
      'Return null if both input trees are empty.',
      'If either overlapping node value is 0, set the merged node value to 0.',
      'Avoid 32-bit overflow when computing LCM for large coprime values.',
      'Do not mutate the original structure of the non-overlapping subtrees unnecessarily.',
      'Target time complexity is O(N + M) and space complexity is O(H).',
    ],
    exampleExplanation: [
      'Root positions overlap with values 4 and 6 → LCM(4, 6) = 12.',
      'Left child exists only in tree 1 with value 6 → keep 6 as left child.',
      'Right child exists only in tree 2 with value 5 → keep 5 as right child.',
      'Preorder traversal of merged tree yields: 12 6 5.',
    ],
    sampleInput: `Tree 1:
      4
     /
    6

Tree 2:
      6
       \\
        5`,
    sampleOutput: `Merged Tree (Preorder):
12 6 5`,
    referenceApproach:
      'Write a safeLCM(a, b) helper returning 0 if a == 0 or b == 0, otherwise (a / gcd(a, b)) * b using 64-bit integers. Recursively merge t1 and t2: if one is null return the other, else create a node with safeLCM(t1.val, t2.val) and recurse on left and right children.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

typedef struct TreeNode {
    long long val;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode* mergeTreesLCM(TreeNode* t1, TreeNode* t2);

static TreeNode* newNode(long long x) {
    TreeNode* n = (TreeNode*)malloc(sizeof(TreeNode));
    n->val = x;
    n->left = NULL;
    n->right = NULL;
    return n;
}

static void printPreorder(TreeNode* node) {
    if (!node) return;
    printf("%lld ", node->val);
    printPreorder(node->left);
    printPreorder(node->right);
}

int main(void) {
    TreeNode* t1 = newNode(4);
    t1->left = newNode(6);
    TreeNode* t2 = newNode(6);
    t2->right = newNode(5);
    printPreorder(mergeTreesLCM(t1, t2));
    printf("\\n");
    return 0;
}`,
        starterCode: `static long long gcdLL(long long a, long long b) {
    // Implement Euclidean GCD
    return a;
}

static long long safeLCM(long long a, long long b) {
    // Handle zero values and avoid overflow
    return 0;
}

TreeNode* mergeTreesLCM(TreeNode* t1, TreeNode* t2) {
    // Merge overlapping nodes with safeLCM
    return NULL;
}`,
      },
      cpp: {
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
    printPreorder(mergeTreesLCM(t1, t2));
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
      },
      java: {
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
        printPreorder(Solution.mergeTreesLCM(t1, t2));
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
      },
    },
  },

  {
    problemKey: 'merge-k-sorted-lists',
    title: 'Merge K Sorted Linked Lists',
    topic: 'Heap / Divide & Conquer',
    difficulty: 'Hard',
    marks: 50,
    problemStatement:
      'Given an array or list of k singly linked lists, where each individual list is already sorted in ascending order, merge all k lists into a single sorted linked list and return its head node.',
    notes: [
      'Return null if the outer list is empty or every list head is null.',
      'Return the list unchanged when only one non-empty list is present.',
      'Lists may contain duplicate values, negative integers, and widely varying lengths.',
      'Target time complexity is O(N log k) with O(k) auxiliary space.',
      'Avoid subtraction-based comparators that can overflow 32-bit integers.',
    ],
    exampleExplanation: [
      'Initial list heads: 1 (list 1), 1 (list 2), 2 (list 3).',
      'Repeatedly extract the smallest current head and append to result.',
      'Advance the pointer of whichever list contributed that node.',
      'Final merged order: 1 → 1 → 2 → 3 → 4 → 4 → 5 → 6.',
    ],
    sampleInput: `k = 3
List 1: 1 -> 4 -> 5
List 2: 1 -> 3 -> 4
List 3: 2 -> 6`,
    sampleOutput: `1 -> 1 -> 2 -> 3 -> 4 -> 4 -> 5 -> 6`,
    referenceApproach:
      'Use a min-heap (or pairwise divide-and-conquer merging). Seed all non-null list heads into the min-heap, pop the smallest node onto a dummy-headed list, push its next node if non-null, and repeat until empty. Complexity: O(N log k) time, O(k) space.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

typedef struct ListNode {
    int val;
    struct ListNode *next;
} ListNode;

ListNode* mergeKLists(ListNode* lists[], int k);

static ListNode* newNode(int v) {
    ListNode* n = (ListNode*)malloc(sizeof(ListNode));
    n->val = v;
    n->next = NULL;
    return n;
}

int main(void) {
    ListNode* a = newNode(1); a->next = newNode(4); a->next->next = newNode(5);
    ListNode* b = newNode(1); b->next = newNode(3); b->next->next = newNode(4);
    ListNode* c = newNode(2); c->next = newNode(6);
    ListNode* lists[] = {a, b, c};
    for (ListNode* cur = mergeKLists(lists, 3); cur; cur = cur->next) {
        printf("%d ", cur->val);
    }
    printf("\\n");
    return 0;
}`,
        starterCode: `static ListNode* mergeTwo(ListNode* a, ListNode* b) {
    // Merge two sorted lists in ascending order
    return NULL;
}

ListNode* mergeKLists(ListNode* lists[], int k) {
    // Apply divide-and-conquer pairwise merging
    return NULL;
}`,
      },
      cpp: {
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
    cout << endl;
    return 0;
}`,
        starterCode: `ListNode* mergeKLists(vector<ListNode*>& lists) {
    // Merge all k sorted lists efficiently
    return nullptr;
}`,
      },
      java: {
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
        System.out.println();
    }
}`,
        starterCode: `import java.util.*;

public class Solution {
    public static ListNode mergeKLists(ListNode[] lists) {
        // Merge all k sorted lists efficiently
        return null;
    }
}`,
      },
    },
  },

  {
    problemKey: 'course-schedule-cycle',
    title: 'Course Schedule (Cycle Detection)',
    topic: 'Graph / Topological Sort',
    difficulty: 'Medium',
    marks: 50,
    problemStatement:
      'There are numCourses labeled 0 to numCourses - 1 and a list of prerequisite pairs [course, prereq], meaning prereq must be completed before course. Return true if all courses can be completed with no circular dependency, and false otherwise.',
    notes: [
      'Return true when there are no prerequisites.',
      'A self-loop [x, x] is impossible and must return false.',
      'Check all disconnected components of the dependency graph.',
      'Diamond-shaped dependency graphs (shared prerequisites) are valid and return true.',
      'Target time and space complexity: O(V + E).',
    ],
    exampleExplanation: [
      'Case 1: 0 → 1 → 2 has no cycle, so all 3 courses finish → true.',
      'Case 2: 0 → 1 and 1 → 0 form a cycle, so neither can start → false.',
    ],
    sampleInput: `Case 1: numCourses = 3, prerequisites = [[1, 0], [2, 1]]
Case 2: numCourses = 2, prerequisites = [[1, 0], [0, 1]]`,
    sampleOutput: `true
false`,
    referenceApproach:
      'Use Kahn’s BFS topological sort: build edges prereq -> course, track indegree counts, enqueue zero-indegree nodes, peel them off while decrementing neighbor indegrees, and compare completed count against numCourses.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool canFinish(int numCourses, const int prerequisites[][2], int prereqCount);

int main(void) {
    int p1[][2] = {{1, 0}, {2, 1}};
    int p2[][2] = {{1, 0}, {0, 1}};
    printf("%s\\n", canFinish(3, p1, 2) ? "true" : "false");
    printf("%s\\n", canFinish(2, p2, 2) ? "true" : "false");
    return 0;
}`,
        starterCode: `bool canFinish(int numCourses, const int prerequisites[][2], int prereqCount) {
    // Check whether the directed prerequisite graph is acyclic
    return false;
}`,
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

bool canFinish(int numCourses, const vector<vector<int>>& prerequisites);

int main() {
    vector<vector<int>> p1 = {{1, 0}, {2, 1}};
    vector<vector<int>> p2 = {{1, 0}, {0, 1}};
    cout << (canFinish(3, p1) ? "true" : "false") << endl;
    cout << (canFinish(2, p2) ? "true" : "false") << endl;
    return 0;
}`,
        starterCode: `bool canFinish(int numCourses, const vector<vector<int>>& prerequisites) {
    // Check whether all courses can be completed
    return false;
}`,
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.println(Solution.canFinish(3, new int[][]{{1, 0}, {2, 1}}));
        System.out.println(Solution.canFinish(2, new int[][]{{1, 0}, {0, 1}}));
    }
}`,
        starterCode: `import java.util.*;

public class Solution {
    public static boolean canFinish(int numCourses, int[][] prerequisites) {
        // Check whether all courses can be completed
        return false;
    }
}`,
      },
    },
  },

  {
    problemKey: 'matrix-min-path-sum',
    title: 'Minimum Matrix Path Sum (2D DP)',
    topic: '2D Dynamic Programming',
    difficulty: 'Medium',
    marks: 50,
    problemStatement:
      'Given an m x n grid of non-negative integers where -1 represents an impassable obstacle, compute the minimum path sum from top-left (0, 0) to bottom-right (m - 1, n - 1). You may move only right or down. Return -1 if no valid path exists.',
    notes: [
      'Return -1 if the grid is empty or if the start or end cell is blocked (-1).',
      'Any obstacle in the first row or first column blocks all cells beyond it along that border.',
      'Use 64-bit integers to prevent overflow on large grid sums.',
      'Do not traverse diagonal cells or move left/up.',
      'Target time complexity is O(m * n) with O(n) rolling space.',
    ],
    exampleExplanation: [
      'Path (0,0) → (0,1) → (0,2) → (1,2) → (2,2) sums to 1 + 3 + 1 + 1 + 1 = 7.',
      'Center cell (1,1) is -1 (blocked) so paths through the center are disallowed.',
      'Path along bottom edge sums to 1 + 1 + 4 + 2 + 1 = 9, which is higher than 7.',
      'Minimum valid path sum is 7.',
    ],
    sampleInput: `3 x 3 Grid:
 1   3   1
 1  -1   1
 4   2   1`,
    sampleOutput: `7`,
    referenceApproach:
      'Maintain a 1D rolling dp array of length n initialized to INF. Guard blocked start/end. For each cell, set dp[c] = INF if blocked, else min(up, left) + grid[r][c]. Return -1 if dp[n - 1] stays unreachable.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

long long minPathSumWithObstacles(int m, int n, const int *grid);

int main(void) {
    int grid[3][3] = {
        {1, 3, 1},
        {1, -1, 1},
        {4, 2, 1}
    };
    printf("%lld\\n", minPathSumWithObstacles(3, 3, &grid[0][0]));
    return 0;
}`,
        starterCode: `long long minPathSumWithObstacles(int m, int n, const int *grid) {
    // Compute minimum valid path sum moving only right or down
    return -1;
}`,
      },
      cpp: {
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
    cout << minPathSumWithObstacles(grid) << endl;
    return 0;
}`,
        starterCode: `long long minPathSumWithObstacles(const vector<vector<int>>& grid) {
    // Compute minimum valid path sum moving only right or down
    return -1;
}`,
      },
      java: {
        readOnlyBoilerplate: `public class Main {
    public static void main(String[] args) {
        int[][] grid = {
            {1, 3, 1},
            {1, -1, 1},
            {4, 2, 1}
        };
        System.out.println(Solution.minPathSumWithObstacles(grid));
    }
}`,
        starterCode: `public class Solution {
    public static long minPathSumWithObstacles(int[][] grid) {
        // Compute minimum valid path sum moving only right or down
        return -1L;
    }
}`,
      },
    },
  },

  {
    problemKey: 'longest-subarray-sum-k',
    title: 'Longest Subarray with Sum ≤ K',
    topic: 'Array / Sliding Window',
    difficulty: 'Medium',
    marks: 50,
    problemStatement:
      'Given an array nums of non-negative integers and a non-negative integer k, return the length of the longest contiguous subarray whose sum is less than or equal to k. Return 0 if no valid non-empty subarray exists.',
    notes: [
      'Return 0 for an empty array or when every element exceeds k.',
      'Handle zero values properly when k is 0.',
      'Use 64-bit integers for the running sum to prevent overflow.',
      'Target time complexity is O(n) and extra space is O(1).',
    ],
    exampleExplanation: [
      'Subarray [1, 2, 1] has sum 4 <= 5 and length 3.',
      'Subarray [1, 2, 1, 1] has sum 5 <= 5 and length 4.',
      'Adding the next element 2 yields sum 7 > 5, so shrink from left.',
      'Maximum valid length found is 4.',
    ],
    sampleInput: `nums = [3, 1, 2, 1, 1, 2]
k = 5`,
    sampleOutput: `4`,
    referenceApproach:
      'Use a variable sliding window with a 64-bit running sum. Expand right each step, shrink left while sum > k, and track max window length.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>

int longestSubarrayAtMostK(const int nums[], int n, long long k);

int main(void) {
    int nums[] = {3, 1, 2, 1, 1, 2};
    printf("%d\\n", longestSubarrayAtMostK(nums, 6, 5));
    return 0;
}`,
        starterCode: `int longestSubarrayAtMostK(const int nums[], int n, long long k) {
    // Return longest contiguous subarray length with sum <= k
    return 0;
}`,
      },
      cpp: {
        readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int longestSubarrayAtMostK(const vector<int>& nums, long long k);

int main() {
    cout << longestSubarrayAtMostK({3, 1, 2, 1, 1, 2}, 5) << endl;
    return 0;
}`,
        starterCode: `int longestSubarrayAtMostK(const vector<int>& nums, long long k) {
    // Return longest contiguous subarray length with sum <= k
    return 0;
}`,
      },
      java: {
        readOnlyBoilerplate: `public class Main {
    public static void main(String[] args) {
        int[] nums = {3, 1, 2, 1, 1, 2};
        System.out.println(Solution.longestSubarrayAtMostK(nums, 5L));
    }
}`,
        starterCode: `public class Solution {
    public static int longestSubarrayAtMostK(int[] nums, long k) {
        // Return longest contiguous subarray length with sum <= k
        return 0;
    }
}`,
      },
    },
  },

  {
    problemKey: 'run-length-compression',
    title: 'Run-Length String Compression',
    topic: 'String Manipulation',
    difficulty: 'Easy',
    marks: 40,
    problemStatement:
      'Compress string s by replacing each consecutive run of identical characters with the character followed by its count. If the compressed string is not strictly shorter than s, return the original string s.',
    notes: [
      'Comparison is case-sensitive (a and A are distinct characters).',
      'Return the original string when lengths are equal.',
      'Handle empty strings, single characters, and multi-digit run counts (>= 10).',
      'Target linear O(n) time without quadratic string concatenation.',
    ],
    exampleExplanation: [
      'Run "aaa" → a3, run "bb" → b2, run "ccc" → c3, run "c" → c1 (total "a3b2c4").',
      'Original length of "aaabbcccc" is 9; compressed "a3b2c4" has length 6.',
      'Since 6 < 9, return "a3b2c4".',
    ],
    sampleInput: `aaabbcccc`,
    sampleOutput: `a3b2c4`,
    referenceApproach:
      'Scan consecutive identical character runs once using a mutable string buffer (StringBuilder / std::string). Append char + decimal count, then return compressed only if strictly shorter than s.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char* compressString(const char *s);

int main(void) {
    char *res = compressString("aaabbcccc");
    printf("%s\\n", res ? res : "");
    free(res);
    return 0;
}`,
        starterCode: `char* compressString(const char *s) {
    // Return newly allocated compressed string or duplicate of s
    return NULL;
}`,
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
#include <string>
using namespace std;

string compressString(const string& s);

int main() {
    cout << compressString("aaabbcccc") << endl;
    return 0;
}`,
        starterCode: `string compressString(const string& s) {
    // Return compressed string if strictly shorter than s
    return s;
}`,
      },
      java: {
        readOnlyBoilerplate: `public class Main {
    public static void main(String[] args) {
        System.out.println(Solution.compressString("aaabbcccc"));
    }
}`,
        starterCode: `public class Solution {
    public static String compressString(String s) {
        // Return compressed string if strictly shorter than s
        return s;
    }
}`,
      },
    },
  },

  {
    problemKey: 'count-unique-two-sum-pairs',
    title: 'Count Unique Two-Sum Pairs',
    topic: 'Hashing / Two-Pointer',
    difficulty: 'Medium',
    marks: 50,
    problemStatement:
      'Given an array nums of integers (which may include duplicates and negative values) and a target sum, count how many distinct unordered value pairs (a, b) with a <= b sum to target using elements at two distinct indices.',
    notes: [
      'Return 0 for empty or single-element arrays.',
      'A single element equal to target / 2 cannot pair with itself.',
      'Multiple occurrences of target / 2 count as at most one unique pair.',
      'Avoid 32-bit overflow when computing target - x.',
      'Target time complexity is O(n) average time.',
    ],
    exampleExplanation: [
      'Valid unordered pairs summing to 10: (1, 9) and (5, 5).',
      'Even though 1 appears twice and 9 appears once, (1, 9) counts once.',
      'Value 5 appears twice at distinct indices, so (5, 5) counts once.',
      'Total unique pairs = 2.',
    ],
    sampleInput: `nums = [1, 5, 7, 1, 5, 9]
target = 10`,
    sampleOutput: `2`,
    referenceApproach:
      'Build a frequency map with 64-bit keys. For each unique value x, compute complement = target - x. Count when (complement > x and complement exists) or (complement == x and freq[x] >= 2).',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

int countUniquePairs(const int nums[], int n, long long target);

int main(void) {
    int nums[] = {1, 5, 7, 1, 5, 9};
    printf("%d\\n", countUniquePairs(nums, 6, 10));
    return 0;
}`,
        starterCode: `int countUniquePairs(const int nums[], int n, long long target) {
    // Count distinct unordered pairs summing to target
    return 0;
}`,
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
#include <unordered_map>
#include <vector>
using namespace std;

int countUniquePairs(const vector<int>& nums, long long target);

int main() {
    cout << countUniquePairs({1, 5, 7, 1, 5, 9}, 10) << endl;
    return 0;
}`,
        starterCode: `int countUniquePairs(const vector<int>& nums, long long target) {
    // Count distinct unordered pairs summing to target
    return 0;
}`,
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] nums = {1, 5, 7, 1, 5, 9};
        System.out.println(Solution.countUniquePairs(nums, 10L));
    }
}`,
        starterCode: `import java.util.*;

public class Solution {
    public static int countUniquePairs(int[] nums, long target) {
        // Count distinct unordered pairs summing to target
        return 0;
    }
}`,
      },
    },
  },
];

export const AI_CODING_PROBLEMS: readonly AICodingProblemMeta[] = BLUEPRINTS.map((bp) => ({
  problemKey: bp.problemKey,
  title: bp.title,
  topic: bp.topic,
  difficulty: bp.difficulty,
  marks: bp.marks,
}));

export const aiCodingBank: AICodingChallenge[] = BLUEPRINTS.flatMap((bp) =>
  (['c', 'cpp', 'java'] as const).map((language) => ({
    id: `${bp.problemKey}-${language}`,
    title: bp.title,
    marks: bp.marks,
    language,
    problemStatement: bp.problemStatement,
    notes: bp.notes,
    exampleExplanation: bp.exampleExplanation,
    sampleInput: bp.sampleInput,
    sampleOutput: bp.sampleOutput,
    instructions: [...STANDARD_INSTRUCTIONS],
    readOnlyBoilerplate: bp.variants[language].readOnlyBoilerplate,
    starterCode: bp.variants[language].starterCode,
    referenceApproach: bp.referenceApproach,
  })),
);
