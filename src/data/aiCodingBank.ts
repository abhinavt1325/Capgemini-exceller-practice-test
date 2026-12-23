import type { AICodingChallenge, DebugLanguage, TestCase } from '../types';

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
  testCases: TestCase[];
  referenceApproach: string;
  variants: Record<DebugLanguage, { readOnlyBoilerplate: string; starterCode: string }>;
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
    sampleInput: `2
4 6
3
6 -1 5`,
    sampleOutput: `12 6 5`,
    testCases: [
      { input: '2\n4 6\n3\n6 -1 5', expectedOutput: '12 6 5' },
      { input: '1\n0\n1\n7', expectedOutput: '0' },
      { input: '0\n2\n3 9', expectedOutput: '3 9', isHidden: true },
      { input: '0\n0', expectedOutput: 'EMPTY', isHidden: true },
    ],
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
    n->val = x; n->left = NULL; n->right = NULL;
    return n;
}

static TreeNode* buildTree(const long long vals[], int n) {
    if (n <= 0 || vals[0] == -1) return NULL;
    TreeNode** q = (TreeNode**)malloc((size_t)n * sizeof(TreeNode*));
    int head = 0, tail = 0, i = 1;
    TreeNode* root = newNode(vals[0]);
    q[tail++] = root;
    while (head < tail && i < n) {
        TreeNode* cur = q[head++];
        if (i < n && vals[i] != -1) { cur->left = newNode(vals[i]); q[tail++] = cur->left; }
        i++;
        if (i < n && vals[i] != -1) { cur->right = newNode(vals[i]); q[tail++] = cur->right; }
        i++;
    }
    free(q);
    return root;
}

static int firstPrinted = 1;
static void printPreorder(TreeNode* node) {
    if (!node) return;
    if (!firstPrinted) printf(" ");
    printf("%lld", node->val);
    firstPrinted = 0;
    printPreorder(node->left);
    printPreorder(node->right);
}

int main(void) {
    int n1 = 0, n2 = 0;
    if (scanf("%d", &n1) != 1) return 0;
    long long *a1 = n1 > 0 ? (long long*)malloc((size_t)n1 * sizeof(long long)) : NULL;
    for (int i = 0; i < n1; i++) scanf("%lld", &a1[i]);
    if (scanf("%d", &n2) != 1) n2 = 0;
    long long *a2 = n2 > 0 ? (long long*)malloc((size_t)n2 * sizeof(long long)) : NULL;
    for (int i = 0; i < n2; i++) scanf("%lld", &a2[i]);
    TreeNode* merged = mergeTreesLCM(buildTree(a1, n1), buildTree(a2, n2));
    if (!merged) printf("EMPTY"); else printPreorder(merged);
    printf("\\n");
    free(a1); free(a2);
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
#include <queue>
#include <vector>
using namespace std;

struct TreeNode {
    long long val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(long long x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* mergeTreesLCM(TreeNode* t1, TreeNode* t2);

static TreeNode* buildTree(const vector<long long>& vals) {
    if (vals.empty() || vals[0] == -1) return nullptr;
    TreeNode* root = new TreeNode(vals[0]);
    queue<TreeNode*> q;
    q.push(root);
    size_t i = 1;
    while (!q.empty() && i < vals.size()) {
        TreeNode* cur = q.front(); q.pop();
        if (i < vals.size() && vals[i] != -1) { cur->left = new TreeNode(vals[i]); q.push(cur->left); }
        i++;
        if (i < vals.size() && vals[i] != -1) { cur->right = new TreeNode(vals[i]); q.push(cur->right); }
        i++;
    }
    return root;
}

static void printPreorder(TreeNode* node, bool& first) {
    if (!node) return;
    if (!first) cout << " ";
    cout << node->val;
    first = false;
    printPreorder(node->left, first);
    printPreorder(node->right, first);
}

int main() {
    int n1 = 0, n2 = 0;
    if (!(cin >> n1)) return 0;
    vector<long long> a1(max(0, n1));
    for (int i = 0; i < n1; i++) cin >> a1[i];
    if (!(cin >> n2)) n2 = 0;
    vector<long long> a2(max(0, n2));
    for (int i = 0; i < n2; i++) cin >> a2[i];
    TreeNode* merged = mergeTreesLCM(buildTree(a1), buildTree(a2));
    if (!merged) cout << "EMPTY";
    else { bool first = true; printPreorder(merged, first); }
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
        readOnlyBoilerplate: `import java.util.*;

class TreeNode {
    long val;
    TreeNode left;
    TreeNode right;
    TreeNode(long x) { val = x; }
}

public class Main {
    private static TreeNode buildTree(long[] vals) {
        if (vals.length == 0 || vals[0] == -1) return null;
        TreeNode root = new TreeNode(vals[0]);
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        int i = 1;
        while (!q.isEmpty() && i < vals.length) {
            TreeNode cur = q.poll();
            if (i < vals.length && vals[i] != -1) { cur.left = new TreeNode(vals[i]); q.offer(cur.left); }
            i++;
            if (i < vals.length && vals[i] != -1) { cur.right = new TreeNode(vals[i]); q.offer(cur.right); }
            i++;
        }
        return root;
    }

    private static void printPreorder(TreeNode node, StringBuilder sb) {
        if (node == null) return;
        if (sb.length() > 0) sb.append(' ');
        sb.append(node.val);
        printPreorder(node.left, sb);
        printPreorder(node.right, sb);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n1 = sc.nextInt();
        long[] a1 = new long[Math.max(0, n1)];
        for (int i = 0; i < n1; i++) a1[i] = sc.nextLong();
        int n2 = sc.hasNextInt() ? sc.nextInt() : 0;
        long[] a2 = new long[Math.max(0, n2)];
        for (int i = 0; i < n2; i++) a2[i] = sc.nextLong();
        TreeNode merged = Solution.mergeTreesLCM(buildTree(a1), buildTree(a2));
        if (merged == null) { System.out.println("EMPTY"); return; }
        StringBuilder sb = new StringBuilder();
        printPreorder(merged, sb);
        System.out.println(sb.toString());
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
    sampleInput: `3
3 1 4 5
3 1 3 4
2 2 6`,
    sampleOutput: `1 1 2 3 4 4 5 6`,
    testCases: [
      { input: '3\n3 1 4 5\n3 1 3 4\n2 2 6', expectedOutput: '1 1 2 3 4 4 5 6' },
      { input: '2\n2 -5 2\n2 -1 0', expectedOutput: '-5 -1 0 2' },
      { input: '0', expectedOutput: 'EMPTY', isHidden: true },
      { input: '2\n0\n0', expectedOutput: 'EMPTY', isHidden: true },
    ],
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
    n->val = v; n->next = NULL;
    return n;
}

int main(void) {
    int k = 0;
    if (scanf("%d", &k) != 1) return 0;
    ListNode** lists = k > 0 ? (ListNode**)calloc((size_t)k, sizeof(ListNode*)) : NULL;
    for (int i = 0; i < k; i++) {
        int len = 0; scanf("%d", &len);
        ListNode dummy = {0, NULL}, *tail = &dummy;
        for (int j = 0; j < len; j++) {
            int x; scanf("%d", &x);
            tail->next = newNode(x); tail = tail->next;
        }
        lists[i] = dummy.next;
    }
    ListNode* cur = mergeKLists(lists, k);
    if (!cur) printf("EMPTY");
    int first = 1;
    while (cur) {
        if (!first) printf(" ");
        printf("%d", cur->val);
        first = 0;
        cur = cur->next;
    }
    printf("\\n");
    free(lists);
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
    int k = 0;
    if (!(cin >> k)) return 0;
    vector<ListNode*> lists(max(0, k), nullptr);
    for (int i = 0; i < k; i++) {
        int len = 0; cin >> len;
        ListNode dummy(0), *tail = &dummy;
        for (int j = 0; j < len; j++) {
            int x; cin >> x;
            tail->next = new ListNode(x); tail = tail->next;
        }
        lists[i] = dummy.next;
    }
    ListNode* cur = mergeKLists(lists);
    if (!cur) cout << "EMPTY";
    bool first = true;
    while (cur) {
        if (!first) cout << " ";
        cout << cur->val;
        first = false;
        cur = cur->next;
    }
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
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int k = sc.nextInt();
        ListNode[] lists = new ListNode[Math.max(0, k)];
        for (int i = 0; i < k; i++) {
            int len = sc.nextInt();
            ListNode dummy = new ListNode(0), tail = dummy;
            for (int j = 0; j < len; j++) {
                tail.next = new ListNode(sc.nextInt());
                tail = tail.next;
            }
            lists[i] = dummy.next;
        }
        ListNode cur = Solution.mergeKLists(lists);
        if (cur == null) { System.out.println("EMPTY"); return; }
        StringBuilder sb = new StringBuilder();
        while (cur != null) {
            if (sb.length() > 0) sb.append(' ');
            sb.append(cur.val);
            cur = cur.next;
        }
        System.out.println(sb.toString());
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
      '0 → 1 → 2 has no cycle, so all 3 courses finish → true.',
      'If 0 → 1 and 1 → 0 both exist, neither can start → false.',
    ],
    sampleInput: `3 2
1 0
2 1`,
    sampleOutput: `true`,
    testCases: [
      { input: '3 2\n1 0\n2 1', expectedOutput: 'true' },
      { input: '2 2\n1 0\n0 1', expectedOutput: 'false' },
      { input: '4 4\n1 0\n2 0\n3 1\n3 2', expectedOutput: 'true', isHidden: true },
      { input: '2 1\n0 0', expectedOutput: 'false', isHidden: true },
    ],
    referenceApproach:
      'Use Kahn’s BFS topological sort: build edges prereq -> course, track indegree counts, enqueue zero-indegree nodes, peel them off while decrementing neighbor indegrees, and compare completed count against numCourses.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool canFinish(int numCourses, const int prerequisites[][2], int prereqCount);

int main(void) {
    int n = 0, e = 0;
    if (scanf("%d %d", &n, &e) != 2) return 0;
    int (*prereq)[2] = e > 0 ? malloc((size_t)e * sizeof(*prereq)) : NULL;
    for (int i = 0; i < e; i++) scanf("%d %d", &prereq[i][0], &prereq[i][1]);
    printf("%s\\n", canFinish(n, prereq, e) ? "true" : "false");
    free(prereq);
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
    int n = 0, e = 0;
    if (!(cin >> n >> e)) return 0;
    vector<vector<int>> prereq(e, vector<int>(2));
    for (int i = 0; i < e; i++) cin >> prereq[i][0] >> prereq[i][1];
    cout << (canFinish(n, prereq) ? "true" : "false") << endl;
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
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt(), e = sc.nextInt();
        int[][] prereq = new int[e][2];
        for (int i = 0; i < e; i++) {
            prereq[i][0] = sc.nextInt();
            prereq[i][1] = sc.nextInt();
        }
        System.out.println(Solution.canFinish(n, prereq));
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
    sampleInput: `3 3
1 3 1
1 -1 1
4 2 1`,
    sampleOutput: `7`,
    testCases: [
      { input: '3 3\n1 3 1\n1 -1 1\n4 2 1', expectedOutput: '7' },
      { input: '2 2\n-1 2\n3 4', expectedOutput: '-1' },
      { input: '2 2\n1 -1\n-1 4', expectedOutput: '-1', isHidden: true },
      { input: '1 3\n2 3 4', expectedOutput: '9', isHidden: true },
    ],
    referenceApproach:
      'Maintain a 1D rolling dp array of length n initialized to INF. Guard blocked start/end. For each cell, set dp[c] = INF if blocked, else min(up, left) + grid[r][c]. Return -1 if dp[n - 1] stays unreachable.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

long long minPathSumWithObstacles(int m, int n, const int *grid);

int main(void) {
    int m = 0, n = 0;
    if (scanf("%d %d", &m, &n) != 2) return 0;
    int *grid = (int*)malloc((size_t)(m * n > 0 ? m * n : 1) * sizeof(int));
    for (int i = 0; i < m * n; i++) scanf("%d", &grid[i]);
    printf("%lld\\n", minPathSumWithObstacles(m, n, grid));
    free(grid);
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
    int m = 0, n = 0;
    if (!(cin >> m >> n)) return 0;
    vector<vector<int>> grid(m, vector<int>(n));
    for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) cin >> grid[r][c];
    cout << minPathSumWithObstacles(grid) << endl;
    return 0;
}`,
        starterCode: `long long minPathSumWithObstacles(const vector<vector<int>>& grid) {
    // Compute minimum valid path sum moving only right or down
    return -1;
}`,
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int m = sc.nextInt(), n = sc.nextInt();
        int[][] grid = new int[m][n];
        for (int r = 0; r < m; r++) for (int c = 0; c < n; c++) grid[r][c] = sc.nextInt();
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
    sampleInput: `6 5
3 1 2 1 1 2`,
    sampleOutput: `4`,
    testCases: [
      { input: '6 5\n3 1 2 1 1 2', expectedOutput: '4' },
      { input: '3 0\n0 0 5', expectedOutput: '2' },
      { input: '2 4\n10 20', expectedOutput: '0', isHidden: true },
      { input: '0 10', expectedOutput: '0', isHidden: true },
    ],
    referenceApproach:
      'Use a variable sliding window with a 64-bit running sum. Expand right each step, shrink left while sum > k, and track max window length.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

int longestSubarrayAtMostK(const int nums[], int n, long long k);

int main(void) {
    int n = 0; long long k = 0;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    int *nums = n > 0 ? (int*)malloc((size_t)n * sizeof(int)) : NULL;
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    printf("%d\\n", longestSubarrayAtMostK(nums, n, k));
    free(nums);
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
    int n = 0; long long k = 0;
    if (!(cin >> n >> k)) return 0;
    vector<int> nums(max(0, n));
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << longestSubarrayAtMostK(nums, k) << endl;
    return 0;
}`,
        starterCode: `int longestSubarrayAtMostK(const vector<int>& nums, long long k) {
    // Return longest contiguous subarray length with sum <= k
    return 0;
}`,
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long k = sc.nextLong();
        int[] nums = new int[Math.max(0, n)];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        System.out.println(Solution.longestSubarrayAtMostK(nums, k));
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
      'Run "aaa" → a3, run "bb" → b2, run "cccc" → c4 (total "a3b2c4").',
      'Original length of "aaabbcccc" is 9; compressed "a3b2c4" has length 6.',
      'Since 6 < 9, return "a3b2c4".',
    ],
    sampleInput: `aaabbcccc`,
    sampleOutput: `a3b2c4`,
    testCases: [
      { input: 'aaabbcccc', expectedOutput: 'a3b2c4' },
      { input: 'aabb', expectedOutput: 'aabb' },
      { input: 'aaaaaaaaaa', expectedOutput: 'a10', isHidden: true },
      { input: 'aaAAaa', expectedOutput: 'aaAAaa', isHidden: true },
    ],
    referenceApproach:
      'Scan consecutive identical character runs once using a mutable string buffer (StringBuilder / std::string). Append char + decimal count, then return compressed only if strictly shorter than s.',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char* compressString(const char *s);

int main(void) {
    char s[4096] = "";
    if (fgets(s, sizeof(s), stdin)) {
        size_t len = strlen(s);
        while (len > 0 && (s[len - 1] == '\\n' || s[len - 1] == '\\r')) s[--len] = '\\0';
    }
    char *res = compressString(s);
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
    string s;
    getline(cin, s);
    cout << compressString(s) << endl;
    return 0;
}`,
        starterCode: `string compressString(const string& s) {
    // Return compressed string if strictly shorter than s
    return s;
}`,
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        System.out.println(Solution.compressString(s));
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
    sampleInput: `6 10
1 5 7 1 5 9`,
    sampleOutput: `2`,
    testCases: [
      { input: '6 10\n1 5 7 1 5 9', expectedOutput: '2' },
      { input: '3 10\n3 5 7', expectedOutput: '1' },
      { input: '4 10\n5 5 5 5', expectedOutput: '1', isHidden: true },
      { input: '5 0\n-2 0 2 -2 2', expectedOutput: '1', isHidden: true },
    ],
    referenceApproach:
      'Build a frequency map with 64-bit keys. For each unique value x, compute complement = target - x. Count when (complement > x and complement exists) or (complement == x and freq[x] >= 2).',
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

int countUniquePairs(const int nums[], int n, long long target);

int main(void) {
    int n = 0; long long target = 0;
    if (scanf("%d %lld", &n, &target) != 2) return 0;
    int *nums = n > 0 ? (int*)malloc((size_t)n * sizeof(int)) : NULL;
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    printf("%d\\n", countUniquePairs(nums, n, target));
    free(nums);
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
    int n = 0; long long target = 0;
    if (!(cin >> n >> target)) return 0;
    vector<int> nums(max(0, n));
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << countUniquePairs(nums, target) << endl;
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
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long target = sc.nextLong();
        int[] nums = new int[Math.max(0, n)];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        System.out.println(Solution.countUniquePairs(nums, target));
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
    testCases: bp.testCases,
    referenceApproach: bp.referenceApproach,
  })),
);
