import type { DebugChallenge } from '../types';

export const debugBank: DebugChallenge[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // ADVANCED DSA CHALLENGES (6 Medium / Hard — full C, C++, and Java variants)
  // ═══════════════════════════════════════════════════════════════════════════

  // 1. Unbounded Knapsack (DP)
  {
    id: 'dbg-adv-unbounded-knapsack',
    title: 'Unbounded Knapsack (DP)',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given capacity `W`, item count `n`, values `val[]`, and positive weights `wt[]`, return the maximum value obtainable when each item can be picked **any number of times**. If inputs are invalid (`val`/`wt` null, `n <= 0`, or `W < 0`), return `-1`. If `W == 0`, return `0`.',
    sampleInput: 'W = 8, n = 4, val = [10, 40, 50, 70], wt = [1, 3, 4, 5]',
    sampleOutput: '110',
    readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

int unboundedKnapsack(int W, const vector<int>& val, const vector<int>& wt);

int main() {
    int W = 8;
    vector<int> val = {10, 40, 50, 70};
    vector<int> wt = {1, 3, 4, 5};
    cout << unboundedKnapsack(W, val, wt) << endl;
    return 0;
}`,
    buggyCode: `int unboundedKnapsack(int W, const vector<int>& val, const vector<int>& wt) {
    int n = static_cast<int>(val.size());
    vector<int> dp(W + 1, 1);
    for (int w = 1; w < W; w++) {
        for (int i = 0; i < n; i++) {
            if (wt[i] <= w) {
                dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
            }
        }
    }
    return dp[W];
}`,
    fixedCode: `int unboundedKnapsack(int W, const vector<int>& val, const vector<int>& wt) {
    if (W < 0 || val.empty() || val.size() != wt.size()) {
        return -1;
    }
    int n = static_cast<int>(val.size());
    vector<int> dp(W + 1, 0);
    for (int w = 1; w <= W; w++) {
        for (int i = 0; i < n; i++) {
            if (wt[i] > 0 && wt[i] <= w) {
                dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
            }
        }
    }
    return dp[W];
}`,
    bugs: [
      {
        line: 2,
        type: 'runtime',
        description: 'Missing guard for negative `W`, empty input, or mismatched array sizes returning `-1`.',
      },
      {
        line: 3,
        type: 'logic',
        description: '`dp` is initialized to `1` instead of `0`, inflating every state and base case `dp[0]` by 1.',
      },
      {
        line: 4,
        type: 'logic',
        description: 'Off-by-one loop `w < W` never computes `dp[W]`. Change to `w <= W`.',
      },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

int unboundedKnapsack(int W, int n, const int val[], const int wt[]);

int main(void) {
    int val[] = {10, 40, 50, 70};
    int wt[] = {1, 3, 4, 5};
    printf("%d\\n", unboundedKnapsack(8, 4, val, wt));
    return 0;
}`,
        buggyCode: `int unboundedKnapsack(int W, int n, const int val[], const int wt[]) {
    int *dp = (int *)malloc((size_t)(W + 1) * sizeof(int));
    if (!dp) return -1;
    for (int i = 0; i <= W; i++) dp[i] = 1;
    for (int w = 1; w < W; w++) {
        for (int i = 0; i < n; i++) {
            if (wt[i] <= w && dp[w - wt[i]] + val[i] > dp[w]) {
                dp[w] = dp[w - wt[i]] + val[i];
            }
        }
    }
    int ans = dp[W];
    free(dp);
    return ans;
}`,
        fixedCode: `int unboundedKnapsack(int W, int n, const int val[], const int wt[]) {
    if (W < 0 || n <= 0 || !val || !wt) return -1;
    int *dp = (int *)calloc((size_t)(W + 1), sizeof(int));
    if (!dp) return -1;
    for (int w = 1; w <= W; w++) {
        for (int i = 0; i < n; i++) {
            if (wt[i] > 0 && wt[i] <= w && dp[w - wt[i]] + val[i] > dp[w]) {
                dp[w] = dp[w - wt[i]] + val[i];
            }
        }
    }
    int ans = dp[W];
    free(dp);
    return ans;
}`,
        bugs: [
          {
            line: 2,
            type: 'runtime',
            description: 'Missing `W < 0 || n <= 0 || !val || !wt` guard returning `-1` before allocating `dp`.',
          },
          {
            line: 4,
            type: 'logic',
            description: '`dp` is filled with `1` instead of `0`. Zero-initialize with `calloc`.',
          },
          {
            line: 5,
            type: 'logic',
            description: 'Loop condition `w < W` leaves `dp[W]` uncomputed. Use `w <= W`.',
          },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

int unboundedKnapsack(int W, const vector<int>& val, const vector<int>& wt);

int main() {
    int W = 8;
    vector<int> val = {10, 40, 50, 70};
    vector<int> wt = {1, 3, 4, 5};
    cout << unboundedKnapsack(W, val, wt) << endl;
    return 0;
}`,
        buggyCode: `int unboundedKnapsack(int W, const vector<int>& val, const vector<int>& wt) {
    int n = static_cast<int>(val.size());
    vector<int> dp(W + 1, 1);
    for (int w = 1; w < W; w++) {
        for (int i = 0; i < n; i++) {
            if (wt[i] <= w) {
                dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
            }
        }
    }
    return dp[W];
}`,
        fixedCode: `int unboundedKnapsack(int W, const vector<int>& val, const vector<int>& wt) {
    if (W < 0 || val.empty() || val.size() != wt.size()) {
        return -1;
    }
    int n = static_cast<int>(val.size());
    vector<int> dp(W + 1, 0);
    for (int w = 1; w <= W; w++) {
        for (int i = 0; i < n; i++) {
            if (wt[i] > 0 && wt[i] <= w) {
                dp[w] = max(dp[w], dp[w - wt[i]] + val[i]);
            }
        }
    }
    return dp[W];
}`,
        bugs: [
          {
            line: 2,
            type: 'runtime',
            description: 'Missing guard for negative `W`, empty input, or mismatched array sizes returning `-1`.',
          },
          {
            line: 3,
            type: 'logic',
            description: '`dp` is initialized to `1` instead of `0`, inflating every state and base case `dp[0]` by 1.',
          },
          {
            line: 4,
            type: 'logic',
            description: 'Off-by-one loop `w < W` never computes `dp[W]`. Change to `w <= W`.',
          },
        ],
      },
      java: {
        readOnlyBoilerplate: `public class Main {
    public static void main(String[] args) {
        int[] val = {10, 40, 50, 70};
        int[] wt = {1, 3, 4, 5};
        System.out.println(Solution.unboundedKnapsack(8, val, wt));
    }
}`,
        buggyCode: `public class Solution {
    public static int unboundedKnapsack(int W, int[] val, int[] wt) {
        int[] dp = new int[W + 1];
        for (int i = 0; i <= W; i++) dp[i] = 1;
        for (int w = 1; w < W; w++) {
            for (int i = 0; i < val.length; i++) {
                if (wt[i] <= w) {
                    dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
                }
            }
        }
        return dp[W];
    }
}`,
        fixedCode: `public class Solution {
    public static int unboundedKnapsack(int W, int[] val, int[] wt) {
        if (W < 0 || val == null || wt == null || val.length == 0 || val.length != wt.length) {
            return -1;
        }
        int[] dp = new int[W + 1];
        for (int w = 1; w <= W; w++) {
            for (int i = 0; i < val.length; i++) {
                if (wt[i] > 0 && wt[i] <= w) {
                    dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
                }
            }
        }
        return dp[W];
    }
}`,
        bugs: [
          {
            line: 3,
            type: 'runtime',
            description: 'Missing null/empty/negative-capacity guard returning `-1`.',
          },
          {
            line: 4,
            type: 'logic',
            description: 'Filling `dp` with `1` breaks the `dp[0] = 0` base case. Java already zero-initializes `new int[W + 1]`.',
          },
          {
            line: 5,
            type: 'logic',
            description: 'Off-by-one `w < W` skips computing `dp[W]`. Change to `w <= W`.',
          },
        ],
      },
    },
    hint: 'Check what `dp[0]` should hold, whether `dp[W]` is ever written inside the outer loop, and what happens for `null`/empty inputs.',
  },

  // 2. 2D Dynamic Programming (LCS)
  {
    id: 'dbg-adv-lcs-2d-dp',
    title: 'Longest Common Subsequence (2D DP)',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given two strings `a` and `b`, return the length of their **Longest Common Subsequence (LCS)**. A subsequence preserves relative order without requiring characters to be contiguous. Return `0` if either string is empty.',
    sampleInput: 'a = "abcde", b = "ace"',
    sampleOutput: '3',
    readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int lcsLength(const string& a, const string& b);

int main() {
    cout << lcsLength("abcde", "ace") << endl;
    return 0;
}`,
    buggyCode: `int lcsLength(const string& a, const string& b) {
    int m = static_cast<int>(a.size());
    int n = static_cast<int>(b.size());
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 1));
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[j - 1] == b[i - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m - 1][n - 1];
}`,
    fixedCode: `int lcsLength(const string& a, const string& b) {
    int m = static_cast<int>(a.size());
    int n = static_cast<int>(b.size());
    if (m == 0 || n == 0) return 0;
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
}`,
    bugs: [
      {
        line: 4,
        type: 'logic',
        description: 'Base-case row/column must be `0`, not `1` (LCS with an empty prefix is always 0).',
      },
      {
        line: 7,
        type: 'runtime',
        description: 'Swapped indices `a[j - 1] == b[i - 1]` compare the wrong characters and read out of bounds when `m != n`. Use `a[i - 1] == b[j - 1]`.',
      },
      {
        line: 14,
        type: 'logic',
        description: 'Returning `dp[m - 1][n - 1]` ignores the last character of both strings. Return `dp[m][n]`.',
      },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int lcsLength(const char *a, const char *b);

int main(void) {
    printf("%d\\n", lcsLength("abcde", "ace"));
    return 0;
}`,
        buggyCode: `int lcsLength(const char *a, const char *b) {
    if (!a || !b) return 0;
    int m = (int)strlen(a), n = (int)strlen(b);
    int *dp = (int *)malloc((size_t)(m + 1) * (size_t)(n + 1) * sizeof(int));
    if (!dp) return 0;
    for (int k = 0; k < (m + 1) * (n + 1); k++) dp[k] = 1;
    int cols = n + 1;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[j - 1] == b[i - 1]) {
                dp[i * cols + j] = dp[(i - 1) * cols + (j - 1)] + 1;
            } else {
                int up = dp[(i - 1) * cols + j];
                int left = dp[i * cols + (j - 1)];
                dp[i * cols + j] = up > left ? up : left;
            }
        }
    }
    int ans = dp[(m - 1) * cols + (n - 1)];
    free(dp);
    return ans;
}`,
        fixedCode: `int lcsLength(const char *a, const char *b) {
    if (!a || !b) return 0;
    int m = (int)strlen(a), n = (int)strlen(b);
    if (m == 0 || n == 0) return 0;
    int *dp = (int *)calloc((size_t)(m + 1) * (size_t)(n + 1), sizeof(int));
    if (!dp) return 0;
    int cols = n + 1;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                dp[i * cols + j] = dp[(i - 1) * cols + (j - 1)] + 1;
            } else {
                int up = dp[(i - 1) * cols + j];
                int left = dp[i * cols + (j - 1)];
                dp[i * cols + j] = up > left ? up : left;
            }
        }
    }
    int ans = dp[m * cols + n];
    free(dp);
    return ans;
}`,
        bugs: [
          {
            line: 6,
            type: 'logic',
            description: 'Base cases are initialized to `1` instead of `0`. Zero-initialize with `calloc`.',
          },
          {
            line: 10,
            type: 'runtime',
            description: 'Swapped indices `a[j - 1]` and `b[i - 1]` go out of bounds when `m != n`. Use `a[i - 1] == b[j - 1]`.',
          },
          {
            line: 19,
            type: 'logic',
            description: 'Returns `dp[(m - 1) * cols + (n - 1)]` instead of `dp[m * cols + n]`.',
          },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int lcsLength(const string& a, const string& b);

int main() {
    cout << lcsLength("abcde", "ace") << endl;
    return 0;
}`,
        buggyCode: `int lcsLength(const string& a, const string& b) {
    int m = static_cast<int>(a.size());
    int n = static_cast<int>(b.size());
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 1));
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[j - 1] == b[i - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m - 1][n - 1];
}`,
        fixedCode: `int lcsLength(const string& a, const string& b) {
    int m = static_cast<int>(a.size());
    int n = static_cast<int>(b.size());
    if (m == 0 || n == 0) return 0;
    vector<vector<int>> dp(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }
    return dp[m][n];
}`,
        bugs: [
          {
            line: 4,
            type: 'logic',
            description: 'Base-case row/column must be `0`, not `1` (LCS with an empty prefix is always 0).',
          },
          {
            line: 7,
            type: 'runtime',
            description: 'Swapped indices `a[j - 1] == b[i - 1]` compare the wrong characters and read out of bounds when `m != n`. Use `a[i - 1] == b[j - 1]`.',
          },
          {
            line: 14,
            type: 'logic',
            description: 'Returning `dp[m - 1][n - 1]` ignores the last character of both strings. Return `dp[m][n]`.',
          },
        ],
      },
      java: {
        readOnlyBoilerplate: `public class Main {
    public static void main(String[] args) {
        System.out.println(Solution.lcsLength("abcde", "ace"));
    }
}`,
        buggyCode: `public class Solution {
    public static int lcsLength(String a, String b) {
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = 1;
        for (int j = 0; j <= n; j++) dp[0][j] = 1;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(j - 1) == b.charAt(i - 1)) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }
        return dp[m - 1][n - 1];
    }
}`,
        fixedCode: `public class Solution {
    public static int lcsLength(String a, String b) {
        if (a == null || b == null || a.isEmpty() || b.isEmpty()) {
            return 0;
        }
        int m = a.length(), n = b.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (a.charAt(i - 1) == b.charAt(j - 1)) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }
        return dp[m][n];
    }
}`,
        bugs: [
          {
            line: 5,
            type: 'logic',
            description: 'Row `0` and column `0` represent empty prefixes, so they must be `0`, not `1`.',
          },
          {
            line: 9,
            type: 'runtime',
            description: 'Swapped indices `a.charAt(j - 1)` and `b.charAt(i - 1)` throw `StringIndexOutOfBoundsException` when `m != n`.',
          },
          {
            line: 16,
            type: 'logic',
            description: 'Returns `dp[m - 1][n - 1]` instead of `dp[m][n]`.',
          },
        ],
      },
    },
    hint: 'Compare which index iterates over `a` vs `b`, check the value of row `0` / column `0`, and verify the returned DP cell.',
  },

  // 3. Binary Tree LCA
  {
    id: 'dbg-adv-binary-tree-lca',
    title: 'Lowest Common Ancestor (Binary Tree)',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given the `root` of a binary tree with unique node values and two target values `p` and `q`, return the **Lowest Common Ancestor (LCA)** node pointer/reference (or `null`/`nullptr` if tree is empty). Assume both targets exist in the tree when non-empty.',
    sampleInput: 'root = [3,5,1,6,2,0,8], p = 5, q = 1 (and p = 5, q = 2)',
    sampleOutput: '3 (and 5)',
    readOnlyBoilerplate: `#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* findLCA(TreeNode* root, int p, int q);

int main() {
    TreeNode* root = new TreeNode(3);
    root->left = new TreeNode(5);
    root->right = new TreeNode(1);
    root->left->left = new TreeNode(6);
    root->left->right = new TreeNode(2);
    TreeNode* ans = findLCA(root, 5, 1);
    cout << (ans ? ans->val : -1) << endl;
    return 0;
}`,
    buggyCode: `TreeNode* findLCA(TreeNode* root, int p, int q) {
    if (root->val == p || root->val == q) {
        return root;
    }
    TreeNode* left = findLCA(root->left, p, q);
    TreeNode* right = findLCA(root->right, p, q);
    if (left != nullptr) {
        return left;
    }
    return right;
}`,
    fixedCode: `TreeNode* findLCA(TreeNode* root, int p, int q) {
    if (root == nullptr || root->val == p || root->val == q) {
        return root;
    }
    TreeNode* left = findLCA(root->left, p, q);
    TreeNode* right = findLCA(root->right, p, q);
    if (left != nullptr && right != nullptr) {
        return root;
    }
    return left != nullptr ? left : right;
}`,
    bugs: [
      {
        line: 2,
        type: 'runtime',
        description: 'Missing `root == nullptr` base case causes a null-pointer crash when recursing past leaf nodes.',
      },
      {
        line: 7,
        type: 'logic',
        description: 'When both `left` and `right` subtrees return non-null matches, `root` itself is the LCA — returning `left` loses the split ancestor.',
      },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

typedef struct TreeNode {
    int val;
    struct TreeNode *left;
    struct TreeNode *right;
} TreeNode;

TreeNode* findLCA(TreeNode* root, int p, int q);

static TreeNode* newNode(int v) {
    TreeNode* n = (TreeNode*)malloc(sizeof(TreeNode));
    n->val = v; n->left = NULL; n->right = NULL;
    return n;
}

int main(void) {
    TreeNode* root = newNode(3);
    root->left = newNode(5);
    root->right = newNode(1);
    TreeNode* ans = findLCA(root, 5, 1);
    printf("%d\\n", ans ? ans->val : -1);
    return 0;
}`,
        buggyCode: `TreeNode* findLCA(TreeNode* root, int p, int q) {
    if (root->val == p || root->val == q) {
        return root;
    }
    TreeNode* left = findLCA(root->left, p, q);
    TreeNode* right = findLCA(root->right, p, q);
    if (left != NULL) {
        return left;
    }
    return right;
}`,
        fixedCode: `TreeNode* findLCA(TreeNode* root, int p, int q) {
    if (root == NULL || root->val == p || root->val == q) {
        return root;
    }
    TreeNode* left = findLCA(root->left, p, q);
    TreeNode* right = findLCA(root->right, p, q);
    if (left != NULL && right != NULL) {
        return root;
    }
    return left != NULL ? left : right;
}`,
        bugs: [
          {
            line: 2,
            type: 'runtime',
            description: 'Missing `root == NULL` check causes a segmentation fault on leaf children.',
          },
          {
            line: 7,
            type: 'logic',
            description: 'When both `left` and `right` are non-NULL, the current `root` is the LCA.',
          },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* findLCA(TreeNode* root, int p, int q);

int main() {
    TreeNode* root = new TreeNode(3);
    root->left = new TreeNode(5);
    root->right = new TreeNode(1);
    root->left->left = new TreeNode(6);
    root->left->right = new TreeNode(2);
    TreeNode* ans = findLCA(root, 5, 1);
    cout << (ans ? ans->val : -1) << endl;
    return 0;
}`,
        buggyCode: `TreeNode* findLCA(TreeNode* root, int p, int q) {
    if (root->val == p || root->val == q) {
        return root;
    }
    TreeNode* left = findLCA(root->left, p, q);
    TreeNode* right = findLCA(root->right, p, q);
    if (left != nullptr) {
        return left;
    }
    return right;
}`,
        fixedCode: `TreeNode* findLCA(TreeNode* root, int p, int q) {
    if (root == nullptr || root->val == p || root->val == q) {
        return root;
    }
    TreeNode* left = findLCA(root->left, p, q);
    TreeNode* right = findLCA(root->right, p, q);
    if (left != nullptr && right != nullptr) {
        return root;
    }
    return left != nullptr ? left : right;
}`,
        bugs: [
          {
            line: 2,
            type: 'runtime',
            description: 'Missing `root == nullptr` base case causes a null-pointer crash when recursing past leaf nodes.',
          },
          {
            line: 7,
            type: 'logic',
            description: 'When both `left` and `right` subtrees return non-null matches, `root` itself is the LCA — returning `left` loses the split ancestor.',
          },
        ],
      },
      java: {
        readOnlyBoilerplate: `class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
}

public class Main {
    public static void main(String[] args) {
        TreeNode root = new TreeNode(3);
        root.left = new TreeNode(5);
        root.right = new TreeNode(1);
        root.left.left = new TreeNode(6);
        root.left.right = new TreeNode(2);
        TreeNode ans = Solution.findLCA(root, 5, 1);
        System.out.println(ans != null ? ans.val : -1);
    }
}`,
        buggyCode: `public class Solution {
    public static TreeNode findLCA(TreeNode root, int p, int q) {
        if (root.val == p || root.val == q) {
            return root;
        }
        TreeNode left = findLCA(root.left, p, q);
        TreeNode right = findLCA(root.right, p, q);
        if (left != null) {
            return left;
        }
        return right;
    }
}`,
        fixedCode: `public class Solution {
    public static TreeNode findLCA(TreeNode root, int p, int q) {
        if (root == null || root.val == p || root.val == q) {
            return root;
        }
        TreeNode left = findLCA(root.left, p, q);
        TreeNode right = findLCA(root.right, p, q);
        if (left != null && right != null) {
            return root;
        }
        return left != null ? left : right;
    }
}`,
        bugs: [
          {
            line: 3,
            type: 'runtime',
            description: 'Missing `root == null` base case throws `NullPointerException` on empty branches.',
          },
          {
            line: 8,
            type: 'logic',
            description: 'Must return `root` when both `left != null && right != null` (targets live on opposite sides).',
          },
        ],
      },
    },
    hint: 'Trace what happens at a leaf child (`null`) and at the exact node where `p` is found in the left subtree and `q` is found in the right subtree.',
  },

  // 4. Undirected Graph Cycle Detection (DFS)
  {
    id: 'dbg-adv-graph-cycle-undirected',
    title: 'Cycle Detection in Undirected Graph',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given an undirected graph with `V` vertices (`0..V-1`) and adjacency list `adj`, return `true` if the graph contains **any cycle** (including disconnected components), and `false` otherwise.',
    sampleInput: 'V = 4, edges = [[0,1], [1,2], [2,3]] (acyclic)',
    sampleOutput: 'false',
    readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

bool hasCycle(int V, const vector<vector<int>>& adj);

int main() {
    vector<vector<int>> adj = {{1}, {0, 2}, {1, 3}, {2}};
    cout << (hasCycle(4, adj) ? "true" : "false") << endl;
    return 0;
}`,
    buggyCode: `bool dfsCycle(int u, int parent, const vector<vector<int>>& adj, vector<bool>& visited) {
    for (int v : adj[u]) {
        if (!visited[v]) {
            visited[u] = true;
            if (dfsCycle(v, u, adj, visited)) return true;
        } else {
            return true;
        }
    }
    return false;
}

bool hasCycle(int V, const vector<vector<int>>& adj) {
    vector<bool> visited(V, false);
    for (int i = 0; i < V; i++) {
        if (!visited[i] && dfsCycle(i, -1, adj, visited)) return true;
    }
    return false;
}`,
    fixedCode: `bool dfsCycle(int u, int parent, const vector<vector<int>>& adj, vector<bool>& visited) {
    visited[u] = true;
    for (int v : adj[u]) {
        if (!visited[v]) {
            if (dfsCycle(v, u, adj, visited)) return true;
        } else if (v != parent) {
            return true;
        }
    }
    return false;
}

bool hasCycle(int V, const vector<vector<int>>& adj) {
    vector<bool> visited(V, false);
    for (int i = 0; i < V; i++) {
        if (!visited[i] && dfsCycle(i, -1, adj, visited)) return true;
    }
    return false;
}`,
    bugs: [
      {
        line: 4,
        type: 'logic',
        description: '`visited[u] = true` is set inside the loop instead of immediately on entering `dfsCycle`, leaving isolated/leaf nodes unmarked.',
      },
      {
        line: 6,
        type: 'logic',
        description: 'Every undirected edge points back to `parent`. Without `else if (v != parent)`, any tree edge is falsely reported as a cycle.',
      },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool hasCycle(int V, const int *adjMat);

int main(void) {
    int mat[4][4] = {
        {0, 1, 0, 0},
        {1, 0, 1, 0},
        {0, 1, 0, 1},
        {0, 0, 1, 0}
    };
    printf("%s\\n", hasCycle(4, &mat[0][0]) ? "true" : "false");
    return 0;
}`,
        buggyCode: `static bool dfsCycle(int u, int parent, int V, const int *adjMat, bool *visited) {
    for (int v = 0; v < V; v++) {
        if (!adjMat[u * V + v]) continue;
        if (!visited[v]) {
            visited[u] = true;
            if (dfsCycle(v, u, V, adjMat, visited)) return true;
        } else {
            return true;
        }
    }
    return false;
}

bool hasCycle(int V, const int *adjMat) {
    bool *visited = (bool *)calloc((size_t)V, sizeof(bool));
    if (!visited) return false;
    bool found = false;
    for (int i = 0; i < V; i++) {
        if (!visited[i] && dfsCycle(i, -1, V, adjMat, visited)) {
            found = true;
            break;
        }
    }
    free(visited);
    return found;
}`,
        fixedCode: `static bool dfsCycle(int u, int parent, int V, const int *adjMat, bool *visited) {
    visited[u] = true;
    for (int v = 0; v < V; v++) {
        if (!adjMat[u * V + v]) continue;
        if (!visited[v]) {
            if (dfsCycle(v, u, V, adjMat, visited)) return true;
        } else if (v != parent) {
            return true;
        }
    }
    return false;
}

bool hasCycle(int V, const int *adjMat) {
    if (V <= 0 || !adjMat) return false;
    bool *visited = (bool *)calloc((size_t)V, sizeof(bool));
    if (!visited) return false;
    bool found = false;
    for (int i = 0; i < V; i++) {
        if (!visited[i] && dfsCycle(i, -1, V, adjMat, visited)) {
            found = true;
            break;
        }
    }
    free(visited);
    return found;
}`,
        bugs: [
          {
            line: 5,
            type: 'logic',
            description: '`visited[u]` must be marked on entry to `dfsCycle`, not inside the neighbor branch.',
          },
          {
            line: 7,
            type: 'logic',
            description: 'Must ignore the edge back to `parent` (`else if (v != parent)`), otherwise any edge triggers a false cycle.',
          },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

bool hasCycle(int V, const vector<vector<int>>& adj);

int main() {
    vector<vector<int>> adj = {{1}, {0, 2}, {1, 3}, {2}};
    cout << (hasCycle(4, adj) ? "true" : "false") << endl;
    return 0;
}`,
        buggyCode: `bool dfsCycle(int u, int parent, const vector<vector<int>>& adj, vector<bool>& visited) {
    for (int v : adj[u]) {
        if (!visited[v]) {
            visited[u] = true;
            if (dfsCycle(v, u, adj, visited)) return true;
        } else {
            return true;
        }
    }
    return false;
}

bool hasCycle(int V, const vector<vector<int>>& adj) {
    vector<bool> visited(V, false);
    for (int i = 0; i < V; i++) {
        if (!visited[i] && dfsCycle(i, -1, adj, visited)) return true;
    }
    return false;
}`,
        fixedCode: `bool dfsCycle(int u, int parent, const vector<vector<int>>& adj, vector<bool>& visited) {
    visited[u] = true;
    for (int v : adj[u]) {
        if (!visited[v]) {
            if (dfsCycle(v, u, adj, visited)) return true;
        } else if (v != parent) {
            return true;
        }
    }
    return false;
}

bool hasCycle(int V, const vector<vector<int>>& adj) {
    vector<bool> visited(V, false);
    for (int i = 0; i < V; i++) {
        if (!visited[i] && dfsCycle(i, -1, adj, visited)) return true;
    }
    return false;
}`,
        bugs: [
          {
            line: 4,
            type: 'logic',
            description: '`visited[u] = true` is set inside the loop instead of immediately on entering `dfsCycle`, leaving isolated/leaf nodes unmarked.',
          },
          {
            line: 6,
            type: 'logic',
            description: 'Every undirected edge points back to `parent`. Without `else if (v != parent)`, any tree edge is falsely reported as a cycle.',
          },
        ],
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<List<Integer>> adj = Arrays.asList(
            Arrays.asList(1),
            Arrays.asList(0, 2),
            Arrays.asList(1, 3),
            Arrays.asList(2)
        );
        System.out.println(Solution.hasCycle(4, adj));
    }
}`,
        buggyCode: `import java.util.*;

public class Solution {
    private static boolean dfsCycle(int u, int parent, List<List<Integer>> adj, boolean[] visited) {
        for (int v : adj.get(u)) {
            if (!visited[v]) {
                visited[u] = true;
                if (dfsCycle(v, u, adj, visited)) return true;
            } else {
                return true;
            }
        }
        return false;
    }

    public static boolean hasCycle(int V, List<List<Integer>> adj) {
        boolean[] visited = new boolean[V];
        for (int i = 0; i < V; i++) {
            if (!visited[i] && dfsCycle(i, -1, adj, visited)) return true;
        }
        return false;
    }
}`,
        fixedCode: `import java.util.*;

public class Solution {
    private static boolean dfsCycle(int u, int parent, List<List<Integer>> adj, boolean[] visited) {
        visited[u] = true;
        for (int v : adj.get(u)) {
            if (!visited[v]) {
                if (dfsCycle(v, u, adj, visited)) return true;
            } else if (v != parent) {
                return true;
            }
        }
        return false;
    }

    public static boolean hasCycle(int V, List<List<Integer>> adj) {
        boolean[] visited = new boolean[V];
        for (int i = 0; i < V; i++) {
            if (!visited[i] && dfsCycle(i, -1, adj, visited)) return true;
        }
        return false;
    }
}`,
        bugs: [
          {
            line: 7,
            type: 'logic',
            description: 'Mark `visited[u] = true` right when entering `dfsCycle`, not inside the neighbor loop.',
          },
          {
            line: 9,
            type: 'logic',
            description: 'Skip the undirected back-edge to `parent` using `else if (v != parent)`.',
          },
        ],
      },
    },
    hint: 'Trace a simple 2-node graph `0 -- 1`. Why does DFS falsely declare a cycle when looking from `1` back to `0`?',
  },

  // 5. Sliding Window (Hard)
  {
    id: 'dbg-adv-sliding-window-hard',
    title: 'Min-Length Subarray With Sum ≥ Target',
    language: 'cpp',
    difficulty: 'Hard',
    problemStatement:
      'Given positive integers `nums` (values up to `10^9`) and a positive `long long`/`long` `target`, return the **minimum length** of a contiguous subarray whose sum is `>= target`. If no such subarray exists, return `0`.',
    sampleInput: 'target = 7, nums = [2, 3, 1, 2, 4, 3]',
    sampleOutput: '2',
    readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int minSubArrayLen(long long target, const vector<int>& nums);

int main() {
    vector<int> nums = {2, 3, 1, 2, 4, 3};
    cout << minSubArrayLen(7, nums) << endl;
    return 0;
}`,
    buggyCode: `int minSubArrayLen(long long target, const vector<int>& nums) {
    int n = static_cast<int>(nums.size());
    int left = 0;
    int sum = 0;
    int minLen = 0;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        if (sum >= target) {
            minLen = min(minLen, right - left + 1);
            sum -= nums[left++];
        }
    }
    return minLen;
}`,
    fixedCode: `int minSubArrayLen(long long target, const vector<int>& nums) {
    int n = static_cast<int>(nums.size());
    int left = 0;
    long long sum = 0;
    int minLen = n + 1;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        while (sum >= target && left <= right) {
            minLen = min(minLen, right - left + 1);
            sum -= nums[left++];
        }
    }
    return minLen == n + 1 ? 0 : minLen;
}`,
    bugs: [
      {
        line: 4,
        type: 'runtime',
        description: '`int sum` overflows 32-bit signed integers when subarray elements are up to `10^9`. Use `long long sum = 0`.',
      },
      {
        line: 5,
        type: 'logic',
        description: 'Initializing `minLen = 0` causes `min(0, length)` to always stay `0`. Initialize to `n + 1` and return `0` if unchanged.',
      },
      {
        line: 8,
        type: 'logic',
        description: '`if` shrinks the window only once per step instead of greedily shrinking with `while` until `sum < target`.',
      },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>

int minSubArrayLen(long long target, const int nums[], int n);

int main(void) {
    int nums[] = {2, 3, 1, 2, 4, 3};
    printf("%d\\n", minSubArrayLen(7, nums, 6));
    return 0;
}`,
        buggyCode: `int minSubArrayLen(long long target, const int nums[], int n) {
    int left = 0;
    int sum = 0;
    int minLen = 0;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        if (sum >= target) {
            int len = right - left + 1;
            if (len < minLen) minLen = len;
            sum -= nums[left++];
        }
    }
    return minLen;
}`,
        fixedCode: `int minSubArrayLen(long long target, const int nums[], int n) {
    if (!nums || n <= 0) return 0;
    int left = 0;
    long long sum = 0;
    int minLen = n + 1;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        while (sum >= target && left <= right) {
            int len = right - left + 1;
            if (len < minLen) minLen = len;
            sum -= nums[left++];
        }
    }
    return minLen == n + 1 ? 0 : minLen;
}`,
        bugs: [
          {
            line: 3,
            type: 'runtime',
            description: '32-bit `int sum` overflows for large positive inputs. Change to `long long sum = 0`.',
          },
          {
            line: 4,
            type: 'logic',
            description: '`minLen = 0` prevents any positive length from beating it. Start at `n + 1` and return `0` if unchanged.',
          },
          {
            line: 7,
            type: 'logic',
            description: 'Use `while` instead of `if` to shrink the left boundary completely when multiple valid windows end at `right`.',
          },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int minSubArrayLen(long long target, const vector<int>& nums);

int main() {
    vector<int> nums = {2, 3, 1, 2, 4, 3};
    cout << minSubArrayLen(7, nums) << endl;
    return 0;
}`,
        buggyCode: `int minSubArrayLen(long long target, const vector<int>& nums) {
    int n = static_cast<int>(nums.size());
    int left = 0;
    int sum = 0;
    int minLen = 0;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        if (sum >= target) {
            minLen = min(minLen, right - left + 1);
            sum -= nums[left++];
        }
    }
    return minLen;
}`,
        fixedCode: `int minSubArrayLen(long long target, const vector<int>& nums) {
    int n = static_cast<int>(nums.size());
    int left = 0;
    long long sum = 0;
    int minLen = n + 1;
    for (int right = 0; right < n; right++) {
        sum += nums[right];
        while (sum >= target && left <= right) {
            minLen = min(minLen, right - left + 1);
            sum -= nums[left++];
        }
    }
    return minLen == n + 1 ? 0 : minLen;
}`,
        bugs: [
          {
            line: 4,
            type: 'runtime',
            description: '`int sum` overflows 32-bit signed integers when subarray elements are up to `10^9`. Use `long long sum = 0`.',
          },
          {
            line: 5,
            type: 'logic',
            description: 'Initializing `minLen = 0` causes `min(0, length)` to always stay `0`. Initialize to `n + 1` and return `0` if unchanged.',
          },
          {
            line: 8,
            type: 'logic',
            description: '`if` shrinks the window only once per step instead of greedily shrinking with `while` until `sum < target`.',
          },
        ],
      },
      java: {
        readOnlyBoilerplate: `public class Main {
    public static void main(String[] args) {
        int[] nums = {2, 3, 1, 2, 4, 3};
        System.out.println(Solution.minSubArrayLen(7L, nums));
    }
}`,
        buggyCode: `public class Solution {
    public static int minSubArrayLen(long target, int[] nums) {
        int n = nums.length;
        int left = 0;
        int sum = 0;
        int minLen = 0;
        for (int right = 0; right < n; right++) {
            sum += nums[right];
            if (sum >= target) {
                minLen = Math.min(minLen, right - left + 1);
                sum -= nums[left++];
            }
        }
        return minLen;
    }
}`,
        fixedCode: `public class Solution {
    public static int minSubArrayLen(long target, int[] nums) {
        int n = nums.length;
        int left = 0;
        long sum = 0L;
        int minLen = n + 1;
        for (int right = 0; right < n; right++) {
            sum += nums[right];
            while (sum >= target && left <= right) {
                minLen = Math.min(minLen, right - left + 1);
                sum -= nums[left++];
            }
        }
        return minLen == n + 1 ? 0 : minLen;
    }
}`,
        bugs: [
          {
            line: 5,
            type: 'runtime',
            description: '`int sum` overflows 32 bits for large positive arrays. Use `long sum = 0L`.',
          },
          {
            line: 6,
            type: 'logic',
            description: '`minLen = 0` keeps `Math.min(minLen, len)` stuck at `0`. Initialize to `n + 1` and convert back to `0` if unchanged.',
          },
          {
            line: 9,
            type: 'logic',
            description: '`if` shrinks only once per step instead of using `while` to tighten the window as far as possible.',
          },
        ],
      },
    },
    hint: 'Trace `[2, 3, 1, 2, 4, 3]` with `target = 7`: check what `min(0, len)` evaluates to, what happens when a single step allows shrinking twice, and whether `sum` fits in 32 bits.',
  },

  // 6. Dijkstra Shortest Path (Priority Queue)
  {
    id: 'dbg-adv-dijkstra-pq',
    title: 'Dijkstra Shortest Path (Priority Queue)',
    language: 'cpp',
    difficulty: 'Hard',
    problemStatement:
      'Given a weighted directed graph with `V` vertices (`0..V-1`), non-negative edge weights, adjacency list `adj[u]` of `(v, weight)` pairs, and a source vertex `src`, return the shortest distance from `src` to every vertex (`-1` or `INF` if unreachable).',
    sampleInput: 'V = 4, src = 0, edges = [[0,1,4],[0,2,1],[2,1,2],[1,3,1],[2,3,5]]',
    sampleOutput: '[0, 3, 1, 4]',
    readOnlyBoilerplate: `#include <iostream>
#include <limits>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<long long> dijkstra(int V, int src, const vector<vector<pair<int, int>>>& adj);

int main() {
    vector<vector<pair<int, int>>> adj = {
        {{1, 4}, {2, 1}},
        {{3, 1}},
        {{1, 2}, {3, 5}},
        {}
    };
    auto dist = dijkstra(4, 0, adj);
    for (long long d : dist) cout << d << " ";
    cout << endl;
    return 0;
}`,
    buggyCode: `vector<long long> dijkstra(int V, int src, const vector<vector<pair<int, int>>>& adj) {
    const long long INF = 1e18;
    vector<long long> dist(V, INF);
    priority_queue<pair<long long, int>> pq;
    dist[src] = 0;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w > dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
    fixedCode: `vector<long long> dijkstra(int V, int src, const vector<vector<pair<int, int>>>& adj) {
    const long long INF = 1e18;
    vector<long long> dist(V, INF);
    using State = pair<long long, int>;
    priority_queue<State, vector<State>, greater<State>> pq;
    dist[src] = 0;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
    bugs: [
      {
        line: 4,
        type: 'logic',
        description: '`priority_queue` in C++ defaults to a **max-heap**. Dijkstra requires a **min-heap** using `greater<pair<long long, int>>`.',
      },
      {
        line: 10,
        type: 'logic',
        description: 'Missing stale-entry check `if (d > dist[u]) continue;` causes redundant relaxations of outdated distances.',
      },
      {
        line: 11,
        type: 'logic',
        description: 'Relaxation condition uses `>` instead of `<`, preventing shorter paths from ever updating `dist[v]`.',
      },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

void dijkstra(int V, int src, const int *adjMat, long long dist[]);

int main(void) {
    int mat[4][4] = {
        {0, 4, 1, 0},
        {0, 0, 0, 1},
        {0, 2, 0, 5},
        {0, 0, 0, 0}
    };
    long long dist[4];
    dijkstra(4, 0, &mat[0][0], dist);
    for (int i = 0; i < 4; i++) printf("%lld ", dist[i]);
    printf("\\n");
    return 0;
}`,
        buggyCode: `void dijkstra(int V, int src, const int *adjMat, long long dist[]) {
    const long long INF = (long long)1e18;
    int *used = (int *)calloc((size_t)V, sizeof(int));
    for (int i = 0; i < V; i++) dist[i] = INF;
    dist[src] = 0;
    for (int iter = 0; iter < V; iter++) {
        int u = -1;
        for (int i = 0; i < V; i++) {
            if (!used[i] && (u == -1 || dist[i] > dist[u])) u = i;
        }
        if (u == -1 || dist[u] == INF) break;
        used[u] = 1;
        for (int v = 0; v < V; v++) {
            int w = adjMat[u * V + v];
            if (w > 0 && dist[u] + w > dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
    free(used);
}`,
        fixedCode: `void dijkstra(int V, int src, const int *adjMat, long long dist[]) {
    const long long INF = (long long)1e18;
    int *used = (int *)calloc((size_t)V, sizeof(int));
    if (!used) return;
    for (int i = 0; i < V; i++) dist[i] = INF;
    dist[src] = 0;
    for (int iter = 0; iter < V; iter++) {
        int u = -1;
        for (int i = 0; i < V; i++) {
            if (!used[i] && (u == -1 || dist[i] < dist[u])) u = i;
        }
        if (u == -1 || dist[u] == INF) break;
        used[u] = 1;
        for (int v = 0; v < V; v++) {
            int w = adjMat[u * V + v];
            if (w > 0 && dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
            }
        }
    }
    free(used);
}`,
        bugs: [
          {
            line: 9,
            type: 'logic',
            description: 'Selects the unvisited vertex with the **maximum** distance (`>`) instead of the **minimum** (`<`).',
          },
          {
            line: 15,
            type: 'logic',
            description: 'Relaxation checks `dist[u] + w > dist[v]` instead of `<`, so shorter paths are never accepted.',
          },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
#include <limits>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<long long> dijkstra(int V, int src, const vector<vector<pair<int, int>>>& adj);

int main() {
    vector<vector<pair<int, int>>> adj = {
        {{1, 4}, {2, 1}},
        {{3, 1}},
        {{1, 2}, {3, 5}},
        {}
    };
    auto dist = dijkstra(4, 0, adj);
    for (long long d : dist) cout << d << " ";
    cout << endl;
    return 0;
}`,
        buggyCode: `vector<long long> dijkstra(int V, int src, const vector<vector<pair<int, int>>>& adj) {
    const long long INF = 1e18;
    vector<long long> dist(V, INF);
    priority_queue<pair<long long, int>> pq;
    dist[src] = 0;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w > dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
        fixedCode: `vector<long long> dijkstra(int V, int src, const vector<vector<pair<int, int>>>& adj) {
    const long long INF = 1e18;
    vector<long long> dist(V, INF);
    using State = pair<long long, int>;
    priority_queue<State, vector<State>, greater<State>> pq;
    dist[src] = 0;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }
    return dist;
}`,
        bugs: [
          {
            line: 4,
            type: 'logic',
            description: '`priority_queue` in C++ defaults to a **max-heap**. Dijkstra requires a **min-heap** using `greater<pair<long long, int>>`.',
          },
          {
            line: 10,
            type: 'logic',
            description: 'Missing stale-entry check `if (d > dist[u]) continue;` causes redundant relaxations of outdated distances.',
          },
          {
            line: 11,
            type: 'logic',
            description: 'Relaxation condition uses `>` instead of `<`, preventing shorter paths from ever updating `dist[v]`.',
          },
        ],
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i < 4; i++) adj.add(new ArrayList<>());
        adj.get(0).add(new int[]{1, 4});
        adj.get(0).add(new int[]{2, 1});
        adj.get(1).add(new int[]{3, 1});
        adj.get(2).add(new int[]{1, 2});
        adj.get(2).add(new int[]{3, 5});
        System.out.println(Arrays.toString(Solution.dijkstra(4, 0, adj)));
    }
}`,
        buggyCode: `import java.util.*;

public class Solution {
    public static long[] dijkstra(int V, int src, List<List<int[]>> adj) {
        final long INF = (long) 1e18;
        long[] dist = new long[V];
        Arrays.fill(dist, INF);
        PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(b[0], a[0]));
        dist[src] = 0L;
        pq.offer(new long[]{0L, src});
        while (!pq.isEmpty()) {
            long[] cur = pq.poll();
            long d = cur[0];
            int u = (int) cur[1];
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w > dist[v]) {
                    dist[v] = dist[u] + w;
                    pq.offer(new long[]{dist[v], v});
                }
            }
        }
        return dist;
    }
}`,
        fixedCode: `import java.util.*;

public class Solution {
    public static long[] dijkstra(int V, int src, List<List<int[]>> adj) {
        final long INF = (long) 1e18;
        long[] dist = new long[V];
        Arrays.fill(dist, INF);
        PriorityQueue<long[]> pq = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        dist[src] = 0L;
        pq.offer(new long[]{0L, src});
        while (!pq.isEmpty()) {
            long[] cur = pq.poll();
            long d = cur[0];
            int u = (int) cur[1];
            if (d > dist[u]) continue;
            for (int[] edge : adj.get(u)) {
                int v = edge[0], w = edge[1];
                if (dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                    pq.offer(new long[]{dist[v], v});
                }
            }
        }
        return dist;
    }
}`,
        bugs: [
          {
            line: 8,
            type: 'logic',
            description: 'Comparator `(a, b) -> Long.compare(b[0], a[0])` creates a **max-heap**. Dijkstra needs a **min-heap** (`Long.compare(a[0], b[0])`).',
          },
          {
            line: 15,
            type: 'logic',
            description: 'Missing stale-distance guard `if (d > dist[u]) continue;`.',
          },
          {
            line: 17,
            type: 'logic',
            description: 'Relaxation uses `>` instead of `<`, so shorter candidate paths are ignored.',
          },
        ],
      },
    },
    hint: 'Check heap ordering (min-heap vs max-heap), whether popped entries can be outdated, and the comparison direction during edge relaxation.',
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // CLASSIC FOUNDATIONS (6 Easy / Medium challenges)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'dbg-cpp-1',
    title: 'Sum of Even Elements',
    language: 'cpp',
    difficulty: 'Easy',
    problemStatement:
      'Given an integer vector `nums`, return the sum of all even integers in the vector. If there are no even numbers or the vector is empty, return `0`.',
    sampleInput: 'nums = [3, 4, 7, 10, 2]',
    sampleOutput: '16',
    readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

int sumEvenElements(const vector<int>& nums);

int main() {
    cout << sumEvenElements({3, 4, 7, 10, 2}) << endl;
    return 0;
}`,
    buggyCode: `int sumEvenElements(const vector<int>& nums) {
    int sum;
    int n = static_cast<int>(nums.size());
    for (int i = 0; i <= n; i++) {
        if (nums[i] % 2 == 0) {
            sum += nums[i];
        }
    }
    return sum;
}`,
    fixedCode: `int sumEvenElements(const vector<int>& nums) {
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
        line: 2,
        type: 'runtime',
        description: '`sum` is uninitialized, causing undefined behavior. Initialize it to `0`.',
      },
      {
        line: 4,
        type: 'runtime',
        description: 'Off-by-one loop condition `i <= n` reads `nums[n]` out of bounds. Change it to `i < n`.',
      },
    ],
    hint: 'Check what `sum` holds before the loop starts and what happens on the very last iteration.',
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
    readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

int firstOccurrence(const vector<int>& nums, int target);

int main() {
    cout << firstOccurrence({1, 2, 2, 2, 5, 9}, 2) << endl;
    return 0;
}`,
    buggyCode: `int firstOccurrence(const vector<int>& nums, int target) {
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
    fixedCode: `int firstOccurrence(const vector<int>& nums, int target) {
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
        line: 5,
        type: 'logic',
        description: '`low < high` skips checking when `low == high`. Use `low <= high`.',
      },
      {
        line: 6,
        type: 'runtime',
        description: '`(low + high) / 2` can overflow 32-bit `int`. Use `low + (high - low) / 2`.',
      },
      {
        line: 8,
        type: 'logic',
        description: 'Returning immediately may return a middle duplicate. Save `ans = mid;` and move `high = mid - 1;`.',
      },
    ],
    hint: 'Trace `[2]`, check how `mid` handles huge indices, and keep searching left after a match.',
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
    readOnlyBoilerplate: `public class Main {
    public static void main(String[] args) {
        String[] words = {new String("ai"), "ml", "ai", null};
        System.out.println(Solution.countMatches(words, "ai"));
    }
}`,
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
        description: 'Off-by-one `i <= words.length` throws `ArrayIndexOutOfBoundsException`. Use `i < words.length`.',
      },
      {
        line: 5,
        type: 'logic',
        description: '`==` compares references instead of text. Use `target.equals(words[i])`.',
      },
    ],
    hint: 'Check both the array upper bound and how Java compares `String` contents.',
  },
];
