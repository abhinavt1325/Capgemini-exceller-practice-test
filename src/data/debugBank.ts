import type { DebugChallenge } from '../types';

export const debugBank: DebugChallenge[] = [
  // 1. Unbounded Knapsack (DP)
  {
    id: 'dbg-adv-unbounded-knapsack',
    title: 'Unbounded Knapsack (DP)',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given capacity `W`, item count `n`, values `val[]`, and positive weights `wt[]`, return the maximum value obtainable when each item can be picked **any number of times**. If inputs are invalid (`val`/`wt` null, `n <= 0`, or `W < 0`), return `-1`. If `W == 0`, return `0`.',
    sampleInput: '8 4\n10 40 50 70\n1 3 4 5',
    sampleOutput: '110',
    testCases: [
      { input: '8 4\n10 40 50 70\n1 3 4 5', expectedOutput: '110' },
      { input: '0 3\n10 20 30\n1 2 3', expectedOutput: '0' },
      { input: '10 3\n10 30 20\n2 5 4', expectedOutput: '60', isHidden: true },
      { input: '-5 2\n10 20\n1 2', expectedOutput: '-1', isHidden: true },
    ],
    readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int unboundedKnapsack(int W, const vector<int>& val, const vector<int>& wt);

int main() {
    int W = 0, n = 0;
    if (!(cin >> W >> n)) return 0;
    vector<int> val(max(0, n)), wt(max(0, n));
    for (int i = 0; i < n; i++) cin >> val[i];
    for (int i = 0; i < n; i++) cin >> wt[i];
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
      { line: 2, type: 'runtime', description: 'Missing guard for negative `W`, empty input, or mismatched array sizes returning `-1`.' },
      { line: 3, type: 'logic', description: '`dp` is initialized to `1` instead of `0`, inflating every state and base case `dp[0]` by 1.' },
      { line: 4, type: 'logic', description: 'Off-by-one loop `w < W` never computes `dp[W]`. Change to `w <= W`.' },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

int unboundedKnapsack(int W, int n, const int val[], const int wt[]);

int main(void) {
    int W = 0, n = 0;
    if (scanf("%d %d", &W, &n) != 2) return 0;
    int *val = n > 0 ? (int *)malloc((size_t)n * sizeof(int)) : NULL;
    int *wt = n > 0 ? (int *)malloc((size_t)n * sizeof(int)) : NULL;
    for (int i = 0; i < n; i++) scanf("%d", &val[i]);
    for (int i = 0; i < n; i++) scanf("%d", &wt[i]);
    printf("%d\\n", unboundedKnapsack(W, n, val, wt));
    free(val);
    free(wt);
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
          { line: 2, type: 'runtime', description: 'Missing `W < 0 || n <= 0 || !val || !wt` guard returning `-1` before allocating `dp`.' },
          { line: 4, type: 'logic', description: '`dp` is filled with `1` instead of `0`. Zero-initialize with `calloc`.' },
          { line: 5, type: 'logic', description: 'Loop condition `w < W` leaves `dp[W]` uncomputed. Use `w <= W`.' },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int unboundedKnapsack(int W, const vector<int>& val, const vector<int>& wt);

int main() {
    int W = 0, n = 0;
    if (!(cin >> W >> n)) return 0;
    vector<int> val(max(0, n)), wt(max(0, n));
    for (int i = 0; i < n; i++) cin >> val[i];
    for (int i = 0; i < n; i++) cin >> wt[i];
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
          { line: 2, type: 'runtime', description: 'Missing guard for negative `W`, empty input, or mismatched array sizes returning `-1`.' },
          { line: 3, type: 'logic', description: '`dp` is initialized to `1` instead of `0`, inflating every state and base case `dp[0]` by 1.' },
          { line: 4, type: 'logic', description: 'Off-by-one loop `w < W` never computes `dp[W]`. Change to `w <= W`.' },
        ],
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int W = sc.nextInt();
        int n = sc.nextInt();
        int[] val = new int[Math.max(0, n)];
        int[] wt = new int[Math.max(0, n)];
        for (int i = 0; i < n; i++) val[i] = sc.nextInt();
        for (int i = 0; i < n; i++) wt[i] = sc.nextInt();
        System.out.println(Solution.unboundedKnapsack(W, val, wt));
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
          { line: 3, type: 'runtime', description: 'Missing null/empty/negative-capacity guard returning `-1`.' },
          { line: 4, type: 'logic', description: 'Filling `dp` with `1` breaks the `dp[0] = 0` base case. Java already zero-initializes `new int[W + 1]`.' },
          { line: 5, type: 'logic', description: 'Off-by-one `w < W` skips computing `dp[W]`. Change to `w <= W`.' },
        ],
      },
    },
    hint: 'Check what `dp[0]` should hold, whether `dp[W]` is ever written inside the outer loop, and what happens for `null`/empty/negative inputs.',
  },

  // 2. 2D Dynamic Programming (LCS)
  {
    id: 'dbg-adv-lcs-2d-dp',
    title: 'Longest Common Subsequence (2D DP)',
    language: 'cpp',
    difficulty: 'Medium',
    problemStatement:
      'Given two strings `a` and `b`, return the length of their **Longest Common Subsequence (LCS)**. A subsequence preserves relative order without requiring characters to be contiguous. Return `0` if either string is empty.',
    sampleInput: 'abcde\nace',
    sampleOutput: '3',
    testCases: [
      { input: 'abcde\nace', expectedOutput: '3' },
      { input: 'abc\nabc', expectedOutput: '3' },
      { input: 'abc\ndef', expectedOutput: '0', isHidden: true },
      { input: 'aggtab\ngxtxayb', expectedOutput: '4', isHidden: true },
    ],
    readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int lcsLength(const string& a, const string& b);

int main() {
    string a, b;
    getline(cin, a);
    getline(cin, b);
    cout << lcsLength(a, b) << endl;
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
      { line: 4, type: 'logic', description: 'Base-case row/column must be `0`, not `1` (LCS with an empty prefix is always 0).' },
      { line: 7, type: 'runtime', description: 'Swapped indices `a[j - 1] == b[i - 1]` compare the wrong characters and read out of bounds when `m != n`. Use `a[i - 1] == b[j - 1]`.' },
      { line: 14, type: 'logic', description: 'Returning `dp[m - 1][n - 1]` ignores the last character of both strings. Return `dp[m][n]`.' },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int lcsLength(const char *a, const char *b);

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len > 0 && (s[len - 1] == '\\n' || s[len - 1] == '\\r')) s[--len] = '\\0';
}

int main(void) {
    char a[1024] = "", b[1024] = "";
    if (fgets(a, sizeof(a), stdin)) stripNewline(a);
    if (fgets(b, sizeof(b), stdin)) stripNewline(b);
    printf("%d\\n", lcsLength(a, b));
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
          { line: 6, type: 'logic', description: 'Base cases are initialized to `1` instead of `0`. Zero-initialize with `calloc`.' },
          { line: 10, type: 'runtime', description: 'Swapped indices `a[j - 1]` and `b[i - 1]` go out of bounds when `m != n`. Use `a[i - 1] == b[j - 1]`.' },
          { line: 19, type: 'logic', description: 'Returns `dp[(m - 1) * cols + (n - 1)]` instead of `dp[m * cols + n]`.' },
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
    string a, b;
    getline(cin, a);
    getline(cin, b);
    cout << lcsLength(a, b) << endl;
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
          { line: 4, type: 'logic', description: 'Base-case row/column must be `0`, not `1` (LCS with an empty prefix is always 0).' },
          { line: 7, type: 'runtime', description: 'Swapped indices `a[j - 1] == b[i - 1]` compare the wrong characters and read out of bounds when `m != n`. Use `a[i - 1] == b[j - 1]`.' },
          { line: 14, type: 'logic', description: 'Returning `dp[m - 1][n - 1]` ignores the last character of both strings. Return `dp[m][n]`.' },
        ],
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.hasNextLine() ? sc.nextLine() : "";
        String b = sc.hasNextLine() ? sc.nextLine() : "";
        System.out.println(Solution.lcsLength(a, b));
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
          { line: 5, type: 'logic', description: 'Row `0` and column `0` represent empty prefixes, so they must be `0`, not `1`.' },
          { line: 9, type: 'runtime', description: 'Swapped indices `a.charAt(j - 1)` and `b.charAt(i - 1)` throw `StringIndexOutOfBoundsException` when `m != n`.' },
          { line: 16, type: 'logic', description: 'Returns `dp[m - 1][n - 1]` instead of `dp[m][n]`.' },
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
    sampleInput: '7\n3 5 1 6 2 0 8\n5 1',
    sampleOutput: '3',
    testCases: [
      { input: '7\n3 5 1 6 2 0 8\n5 1', expectedOutput: '3' },
      { input: '7\n3 5 1 6 2 0 8\n5 2', expectedOutput: '5' },
      { input: '7\n3 5 1 6 2 0 8\n6 2', expectedOutput: '5', isHidden: true },
      { input: '3\n10 20 30\n20 30', expectedOutput: '10', isHidden: true },
    ],
    readOnlyBoilerplate: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* findLCA(TreeNode* root, int p, int q);

static TreeNode* buildTree(const vector<int>& vals) {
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

int main() {
    int n = 0, p = 0, q = 0;
    if (!(cin >> n)) return 0;
    vector<int> vals(n);
    for (int i = 0; i < n; i++) cin >> vals[i];
    cin >> p >> q;
    TreeNode* ans = findLCA(buildTree(vals), p, q);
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
      { line: 2, type: 'runtime', description: 'Missing `root == nullptr` base case causes a null-pointer crash when recursing past leaf nodes.' },
      { line: 7, type: 'logic', description: 'When both `left` and `right` subtrees return non-null matches, `root` itself is the LCA — returning `left` loses the split ancestor.' },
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

static TreeNode* buildTree(const int vals[], int n) {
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

int main(void) {
    int n = 0, p = 0, q = 0;
    if (scanf("%d", &n) != 1) return 0;
    int *vals = (int*)malloc((size_t)(n > 0 ? n : 1) * sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &vals[i]);
    scanf("%d %d", &p, &q);
    TreeNode* ans = findLCA(buildTree(vals, n), p, q);
    printf("%d\\n", ans ? ans->val : -1);
    free(vals);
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
          { line: 2, type: 'runtime', description: 'Missing `root == NULL` check causes a segmentation fault on leaf children.' },
          { line: 7, type: 'logic', description: 'When both `left` and `right` are non-NULL, the current `root` is the LCA.' },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

TreeNode* findLCA(TreeNode* root, int p, int q);

static TreeNode* buildTree(const vector<int>& vals) {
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

int main() {
    int n = 0, p = 0, q = 0;
    if (!(cin >> n)) return 0;
    vector<int> vals(n);
    for (int i = 0; i < n; i++) cin >> vals[i];
    cin >> p >> q;
    TreeNode* ans = findLCA(buildTree(vals), p, q);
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
          { line: 2, type: 'runtime', description: 'Missing `root == nullptr` base case causes a null-pointer crash when recursing past leaf nodes.' },
          { line: 7, type: 'logic', description: 'When both `left` and `right` subtrees return non-null matches, `root` itself is the LCA — returning `left` loses the split ancestor.' },
        ],
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

class TreeNode {
    int val;
    TreeNode left, right;
    TreeNode(int x) { val = x; }
}

public class Main {
    private static TreeNode buildTree(int[] vals) {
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

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] vals = new int[n];
        for (int i = 0; i < n; i++) vals[i] = sc.nextInt();
        int p = sc.nextInt();
        int q = sc.nextInt();
        TreeNode ans = Solution.findLCA(buildTree(vals), p, q);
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
          { line: 3, type: 'runtime', description: 'Missing `root == null` base case throws `NullPointerException` on empty branches.' },
          { line: 8, type: 'logic', description: 'Must return `root` when both `left != null && right != null` (targets live on opposite sides).' },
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
    sampleInput: '4 3\n0 1\n1 2\n2 3',
    sampleOutput: 'false',
    testCases: [
      { input: '4 3\n0 1\n1 2\n2 3', expectedOutput: 'false' },
      { input: '3 3\n0 1\n1 2\n2 0', expectedOutput: 'true' },
      { input: '5 4\n0 1\n2 3\n3 4\n4 2', expectedOutput: 'true', isHidden: true },
      { input: '4 0', expectedOutput: 'false', isHidden: true },
    ],
    readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

bool hasCycle(int V, const vector<vector<int>>& adj);

int main() {
    int V = 0, E = 0;
    if (!(cin >> V >> E)) return 0;
    vector<vector<int>> adj(V);
    for (int i = 0; i < E; i++) {
        int u, v; cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    cout << (hasCycle(V, adj) ? "true" : "false") << endl;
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
      { line: 4, type: 'logic', description: '`visited[u] = true` is set inside the loop instead of immediately on entering `dfsCycle`, leaving isolated/leaf nodes unmarked.' },
      { line: 6, type: 'logic', description: 'Every undirected edge points back to `parent`. Without `else if (v != parent)`, any tree edge is falsely reported as a cycle.' },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

bool hasCycle(int V, const int *adjMat);

int main(void) {
    int V = 0, E = 0;
    if (scanf("%d %d", &V, &E) != 2) return 0;
    int *mat = (int *)calloc((size_t)(V * V > 0 ? V * V : 1), sizeof(int));
    for (int i = 0; i < E; i++) {
        int u, v; scanf("%d %d", &u, &v);
        mat[u * V + v] = 1;
        mat[v * V + u] = 1;
    }
    printf("%s\\n", hasCycle(V, mat) ? "true" : "false");
    free(mat);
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
          { line: 5, type: 'logic', description: '`visited[u]` must be marked on entry to `dfsCycle`, not inside the neighbor branch.' },
          { line: 7, type: 'logic', description: 'Must ignore the edge back to `parent` (`else if (v != parent)`), otherwise any edge triggers a false cycle.' },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

bool hasCycle(int V, const vector<vector<int>>& adj);

int main() {
    int V = 0, E = 0;
    if (!(cin >> V >> E)) return 0;
    vector<vector<int>> adj(V);
    for (int i = 0; i < E; i++) {
        int u, v; cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    cout << (hasCycle(V, adj) ? "true" : "false") << endl;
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
          { line: 4, type: 'logic', description: '`visited[u] = true` is set inside the loop instead of immediately on entering `dfsCycle`, leaving isolated/leaf nodes unmarked.' },
          { line: 6, type: 'logic', description: 'Every undirected edge points back to `parent`. Without `else if (v != parent)`, any tree edge is falsely reported as a cycle.' },
        ],
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int V = sc.nextInt();
        int E = sc.nextInt();
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < E; i++) {
            int u = sc.nextInt(), v = sc.nextInt();
            adj.get(u).add(v);
            adj.get(v).add(u);
        }
        System.out.println(Solution.hasCycle(V, adj));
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
          { line: 7, type: 'logic', description: 'Mark `visited[u] = true` right when entering `dfsCycle`, not inside the neighbor loop.' },
          { line: 9, type: 'logic', description: 'Skip the undirected back-edge to `parent` using `else if (v != parent)`.' },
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
    sampleInput: '7 6\n2 3 1 2 4 3',
    sampleOutput: '2',
    testCases: [
      { input: '7 6\n2 3 1 2 4 3', expectedOutput: '2' },
      { input: '4 3\n1 4 4', expectedOutput: '1' },
      { input: '100 4\n1 2 3 4', expectedOutput: '0', isHidden: true },
      { input: '3000000000 3\n1000000000 1000000000 1000000000', expectedOutput: '3', isHidden: true },
    ],
    readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int minSubArrayLen(long long target, const vector<int>& nums);

int main() {
    long long target = 0; int n = 0;
    if (!(cin >> target >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << minSubArrayLen(target, nums) << endl;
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
      { line: 4, type: 'runtime', description: '`int sum` overflows 32-bit signed integers when subarray elements are up to `10^9`. Use `long long sum = 0`.' },
      { line: 5, type: 'logic', description: 'Initializing `minLen = 0` causes `min(0, length)` to always stay `0`. Initialize to `n + 1` and return `0` if unchanged.' },
      { line: 8, type: 'logic', description: '`if` shrinks the window only once per step instead of greedily shrinking with `while` until `sum < target`.' },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

int minSubArrayLen(long long target, const int nums[], int n);

int main(void) {
    long long target = 0; int n = 0;
    if (scanf("%lld %d", &target, &n) != 2) return 0;
    int *nums = n > 0 ? (int *)malloc((size_t)n * sizeof(int)) : NULL;
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    printf("%d\\n", minSubArrayLen(target, nums, n));
    free(nums);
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
          { line: 3, type: 'runtime', description: '32-bit `int sum` overflows for large positive inputs. Change to `long long sum = 0`.' },
          { line: 4, type: 'logic', description: '`minLen = 0` prevents any positive length from beating it. Start at `n + 1` and return `0` if unchanged.' },
          { line: 7, type: 'logic', description: 'Use `while` instead of `if` to shrink the left boundary completely when multiple valid windows end at `right`.' },
        ],
      },
      cpp: {
        readOnlyBoilerplate: `#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

int minSubArrayLen(long long target, const vector<int>& nums);

int main() {
    long long target = 0; int n = 0;
    if (!(cin >> target >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << minSubArrayLen(target, nums) << endl;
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
          { line: 4, type: 'runtime', description: '`int sum` overflows 32-bit signed integers when subarray elements are up to `10^9`. Use `long long sum = 0`.' },
          { line: 5, type: 'logic', description: 'Initializing `minLen = 0` causes `min(0, length)` to always stay `0`. Initialize to `n + 1` and return `0` if unchanged.' },
          { line: 8, type: 'logic', description: '`if` shrinks the window only once per step instead of greedily shrinking with `while` until `sum < target`.' },
        ],
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextLong()) return;
        long target = sc.nextLong();
        int n = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        System.out.println(Solution.minSubArrayLen(target, nums));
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
          { line: 5, type: 'runtime', description: '`int sum` overflows 32 bits for large positive arrays. Use `long sum = 0L`.' },
          { line: 6, type: 'logic', description: '`minLen = 0` keeps `Math.min(minLen, len)` stuck at `0`. Initialize to `n + 1` and convert back to `0` if unchanged.' },
          { line: 9, type: 'logic', description: '`if` shrinks only once per step instead of using `while` to tighten the window as far as possible.' },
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
      'Given a weighted directed graph with `V` vertices (`0..V-1`), non-negative edge weights, adjacency list `adj[u]` of `(v, weight)` pairs, and a source vertex `src`, return the shortest distance from `src` to every vertex (driver prints `-1` for unreachable nodes).',
    sampleInput: '4 5 0\n0 1 4\n0 2 1\n2 1 2\n1 3 1\n2 3 5',
    sampleOutput: '0 3 1 4',
    testCases: [
      { input: '4 5 0\n0 1 4\n0 2 1\n2 1 2\n1 3 1\n2 3 5', expectedOutput: '0 3 1 4' },
      { input: '3 3 0\n0 1 10\n0 2 2\n2 1 3', expectedOutput: '0 5 2' },
      { input: '3 1 0\n0 1 7', expectedOutput: '0 7 -1', isHidden: true },
    ],
    readOnlyBoilerplate: `#include <iostream>
#include <limits>
#include <queue>
#include <utility>
#include <vector>
using namespace std;

vector<long long> dijkstra(int V, int src, const vector<vector<pair<int, int>>>& adj);

int main() {
    int V = 0, E = 0, src = 0;
    if (!(cin >> V >> E >> src)) return 0;
    vector<vector<pair<int, int>>> adj(V);
    for (int i = 0; i < E; i++) {
        int u, v, w; cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }
    auto dist = dijkstra(V, src, adj);
    for (int i = 0; i < V; i++) {
        if (i) cout << " ";
        cout << (dist[i] >= (long long)1e17 ? -1 : dist[i]);
    }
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
      { line: 4, type: 'logic', description: '`priority_queue` in C++ defaults to a **max-heap**. Dijkstra requires a **min-heap** using `greater<pair<long long, int>>`.' },
      { line: 10, type: 'logic', description: 'Missing stale-entry check `if (d > dist[u]) continue;` causes redundant relaxations of outdated distances.' },
      { line: 11, type: 'logic', description: 'Relaxation condition uses `>` instead of `<`, preventing shorter paths from ever updating `dist[v]`.' },
    ],
    variants: {
      c: {
        readOnlyBoilerplate: `#include <stdio.h>
#include <stdlib.h>

void dijkstra(int V, int src, const int *adjMat, long long dist[]);

int main(void) {
    int V = 0, E = 0, src = 0;
    if (scanf("%d %d %d", &V, &E, &src) != 3) return 0;
    int *mat = (int *)calloc((size_t)(V * V > 0 ? V * V : 1), sizeof(int));
    for (int i = 0; i < E; i++) {
        int u, v, w; scanf("%d %d %d", &u, &v, &w);
        if (mat[u * V + v] == 0 || w < mat[u * V + v]) mat[u * V + v] = w;
    }
    long long *dist = (long long *)malloc((size_t)V * sizeof(long long));
    dijkstra(V, src, mat, dist);
    for (int i = 0; i < V; i++) {
        if (i) printf(" ");
        printf("%lld", dist[i] >= (long long)1e17 ? -1LL : dist[i]);
    }
    printf("\\n");
    free(dist);
    free(mat);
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
          { line: 9, type: 'logic', description: 'Selects the unvisited vertex with the **maximum** distance (`>`) instead of the **minimum** (`<`).' },
          { line: 15, type: 'logic', description: 'Relaxation checks `dist[u] + w > dist[v]` instead of `<`, so shorter paths are never accepted.' },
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
    int V = 0, E = 0, src = 0;
    if (!(cin >> V >> E >> src)) return 0;
    vector<vector<pair<int, int>>> adj(V);
    for (int i = 0; i < E; i++) {
        int u, v, w; cin >> u >> v >> w;
        adj[u].push_back({v, w});
    }
    auto dist = dijkstra(V, src, adj);
    for (int i = 0; i < V; i++) {
        if (i) cout << " ";
        cout << (dist[i] >= (long long)1e17 ? -1 : dist[i]);
    }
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
          { line: 4, type: 'logic', description: '`priority_queue` in C++ defaults to a **max-heap**. Dijkstra requires a **min-heap** using `greater<pair<long long, int>>`.' },
          { line: 10, type: 'logic', description: 'Missing stale-entry check `if (d > dist[u]) continue;` causes redundant relaxations of outdated distances.' },
          { line: 11, type: 'logic', description: 'Relaxation condition uses `>` instead of `<`, preventing shorter paths from ever updating `dist[v]`.' },
        ],
      },
      java: {
        readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int V = sc.nextInt(), E = sc.nextInt(), src = sc.nextInt();
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i < V; i++) adj.add(new ArrayList<>());
        for (int i = 0; i < E; i++) {
            int u = sc.nextInt(), v = sc.nextInt(), w = sc.nextInt();
            adj.get(u).add(new int[]{v, w});
        }
        long[] dist = Solution.dijkstra(V, src, adj);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < V; i++) {
            if (i > 0) sb.append(' ');
            sb.append(dist[i] >= (long) 1e17 ? -1 : dist[i]);
        }
        System.out.println(sb.toString());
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
          { line: 8, type: 'logic', description: 'Comparator `(a, b) -> Long.compare(b[0], a[0])` creates a **max-heap**. Dijkstra needs a **min-heap** (`Long.compare(a[0], b[0])`).' },
          { line: 15, type: 'logic', description: 'Missing stale-distance guard `if (d > dist[u]) continue;`.' },
          { line: 17, type: 'logic', description: 'Relaxation uses `>` instead of `<`, so shorter candidate paths are ignored.' },
        ],
      },
    },
    hint: 'Check heap ordering (min-heap vs max-heap), whether popped entries can be outdated, and the comparison direction during edge relaxation.',
  },

  // Classic Foundations
  {
    id: 'dbg-cpp-1',
    title: 'Sum of Even Elements',
    language: 'cpp',
    difficulty: 'Easy',
    problemStatement:
      'Given an integer vector `nums`, return the sum of all even integers in the vector. If there are no even numbers or the vector is empty, return `0`.',
    sampleInput: '5\n3 4 7 10 2',
    sampleOutput: '16',
    testCases: [
      { input: '5\n3 4 7 10 2', expectedOutput: '16' },
      { input: '3\n1 3 5', expectedOutput: '0' },
      { input: '0', expectedOutput: '0', isHidden: true },
      { input: '4\n-4 2 -3 6', expectedOutput: '4', isHidden: true },
    ],
    readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

int sumEvenElements(const vector<int>& nums);

int main() {
    int n = 0;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << sumEvenElements(nums) << endl;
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
      { line: 2, type: 'runtime', description: '`sum` is uninitialized, causing undefined behavior. Initialize it to `0`.' },
      { line: 4, type: 'runtime', description: 'Off-by-one loop condition `i <= n` reads `nums[n]` out of bounds. Change it to `i < n`.' },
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
    sampleInput: '6 2\n1 2 2 2 5 9',
    sampleOutput: '1',
    testCases: [
      { input: '6 2\n1 2 2 2 5 9', expectedOutput: '1' },
      { input: '1 2\n2', expectedOutput: '0' },
      { input: '5 4\n1 2 3 5 6', expectedOutput: '-1', isHidden: true },
      { input: '4 1\n1 1 1 1', expectedOutput: '0', isHidden: true },
    ],
    readOnlyBoilerplate: `#include <iostream>
#include <vector>
using namespace std;

int firstOccurrence(const vector<int>& nums, int target);

int main() {
    int n = 0, target = 0;
    if (!(cin >> n >> target)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << firstOccurrence(nums, target) << endl;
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
      { line: 5, type: 'logic', description: '`low < high` skips checking when `low == high`. Use `low <= high`.' },
      { line: 6, type: 'runtime', description: '`(low + high) / 2` can overflow 32-bit `int`. Use `low + (high - low) / 2`.' },
      { line: 8, type: 'logic', description: 'Returning immediately may return a middle duplicate. Save `ans = mid;` and move `high = mid - 1;`.' },
    ],
    hint: 'Trace `[2]`, check how `mid` handles huge indices, and keep searching left after a match.',
  },
  {
    id: 'dbg-java-1',
    title: 'Count Target String Occurrences',
    language: 'java',
    difficulty: 'Easy',
    problemStatement:
      'Given an array of strings `words` and a non-null string `target`, return how many elements in `words` have the exact same text content as `target`. Elements in `words` may be newly constructed `String` objects or `null` (encoded as `NULL` in stdin).',
    sampleInput: 'ai\n4\nai\nml\nai\nNULL',
    sampleOutput: '2',
    testCases: [
      { input: 'ai\n4\nai\nml\nai\nNULL', expectedOutput: '2' },
      { input: 'java\n3\nc\ncpp\npython', expectedOutput: '0' },
      { input: 'hi\n2\nhi\nhi', expectedOutput: '2', isHidden: true },
    ],
    readOnlyBoilerplate: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) return;
        String target = sc.next();
        int n = sc.nextInt();
        String[] words = new String[n];
        for (int i = 0; i < n; i++) {
            String tok = sc.next();
            words[i] = "NULL".equals(tok) ? null : new String(tok);
        }
        System.out.println(Solution.countMatches(words, target));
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
      { line: 4, type: 'runtime', description: 'Off-by-one `i <= words.length` throws `ArrayIndexOutOfBoundsException`. Use `i < words.length`.' },
      { line: 5, type: 'logic', description: '`==` compares references instead of text. Use `target.equals(words[i])`.' },
    ],
    hint: 'Check both the array upper bound and how Java compares `String` contents.',
  },
];
