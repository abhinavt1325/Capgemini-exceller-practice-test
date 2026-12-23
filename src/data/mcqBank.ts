import type { MCQQuestion } from '../types';

export const mcqBank: MCQQuestion[] = [
  // ─── AI LITERACY (10 questions) ─────────────────────────────────────────────
  {
    id: 'ai-1',
    category: 'AI_LITERACY',
    question:
      'What is the primary mechanism a Large Language Model (LLM) uses to generate a response to a prompt?',
    options: [
      'Searching an indexed relational database for the exact matching paragraph',
      'Predicting the most probable next token sequentially based on learned patterns and context',
      'Executing deterministic if-else rules authored by domain experts for every possible query',
      'Compiling the user prompt into machine code and running it in a sandbox',
    ],
    correctIndex: 1,
    explanation:
      'Autoregressive LLMs generate text by computing probability distributions over their vocabulary and predicting one token at a time conditioned on the prompt and previously generated tokens.',
  },
  {
    id: 'ai-2',
    category: 'AI_LITERACY',
    question:
      'Which advantage does Retrieval-Augmented Generation (RAG) primarily provide over using a standalone pretrained LLM?',
    options: [
      'It eliminates the need for any prompt instructions during inference',
      'It guarantees zero latency responses by bypassing the transformer layers entirely',
      'It grounds answers in up-to-date or domain-specific external documents fetched at query time',
      'It permanently modifies the base model weights after every single user message',
    ],
    correctIndex: 2,
    explanation:
      'RAG retrieves relevant passages from an external knowledge base (such as internal docs or current records) and supplies them in the prompt context, improving factual grounding without retraining the model.',
  },
  {
    id: 'ai-3',
    category: 'AI_LITERACY',
    question:
      'In generative AI, what does the term "hallucination" refer to?',
    options: [
      'A GPU memory overflow error that crashes model inference',
      'Plausible-sounding, confidently phrased output that is factually incorrect or unsupported by the source context',
      'An encrypted token sequence produced when API rate limits are hit',
      'Latency spikes caused by sending very short prompts to a large model',
    ],
    correctIndex: 1,
    explanation:
      'Hallucinations occur when a model fabricates facts, APIs, citations, or logic that look fluent and convincing despite lacking factual basis. Grounding (RAG), verification, and tests help mitigate them.',
  },
  {
    id: 'ai-4',
    category: 'AI_LITERACY',
    question:
      'You want an LLM to format unstructured bug reports into a strict custom JSON schema consistently. Which prompting technique is most effective?',
    options: [
      'Few-shot prompting with 2–3 clear input/output examples matching the exact target schema',
      'Repeating the phrase "be accurate" five times with no examples or field names',
      'Increasing the sampling temperature to its maximum value for greater creativity',
      'Sending an empty system prompt so the model invents its own field structure',
    ],
    correctIndex: 0,
    explanation:
      'Few-shot prompting demonstrates the exact structure, types, and edge-case conventions you expect. Combined with low temperature and explicit schema constraints, it yields far more consistent formatting.',
  },
  {
    id: 'ai-5',
    category: 'AI_LITERACY',
    question:
      'What happens if the combined tokens of your system instructions, conversation history, attached code, and requested output exceed a model’s context window?',
    options: [
      'The model automatically downloads extra RAM from the browser to expand its window infinitely',
      'Tokens are silently compressed into lossless integers with zero loss of meaning',
      'The API may reject the request with an error or truncate older/excess context, degrading accuracy',
      'The model converts the extra text into images to bypass token accounting',
    ],
    correctIndex: 2,
    explanation:
      'Every LLM has a finite maximum token limit (context window). Exceeding it causes either an API validation error or truncation of earlier instructions/history, leading to forgotten constraints.',
  },
  {
    id: 'ai-6',
    category: 'AI_LITERACY',
    question:
      'When using an LLM to produce deterministic unit tests or structured JSON classifications, how should you typically set the temperature parameter?',
    options: [
      'Very high (e.g., 1.8) to maximize random token exploration',
      'Low (e.g., 0.0 to 0.2) to favor the highest-probability, most consistent outputs',
      'Negative (-1.0) so the model reverses the input prompt',
      'Temperature only changes network speed and has no effect on token selection',
    ],
    correctIndex: 1,
    explanation:
      'Lower temperature sharpens the token probability distribution so sampling consistently picks high-likelihood tokens, making outputs more repeatable and reliable for coding or structured JSON tasks.',
  },
  {
    id: 'ai-7',
    category: 'AI_LITERACY',
    question:
      'A hiring-assistant AI trained on historical company records disproportionately rejects qualified candidates from underrepresented groups. What is the most responsible engineering response?',
    options: [
      'Hide the model’s evaluation metrics so users stop questioning its scores',
      'Increase the training epochs on the exact same historical data until accuracy reaches 100%',
      'Audit the dataset and outputs for bias, rebalance/mitigate unfair features, and enforce human-in-the-loop review',
      'Remove all logging so individual rejection decisions cannot be traced later',
    ],
    correctIndex: 2,
    explanation:
      'Historical data can encode systemic biases. Responsible AI requires fairness audits, bias mitigation across data and features, transparent documentation, and human oversight for high-stakes decisions.',
  },
  {
    id: 'ai-8',
    category: 'AI_LITERACY',
    question:
      'Which practice is unsafe when integrating a public LLM API into a corporate software workflow?',
    options: [
      'Sanitizing and validating AI-generated code or SQL before executing it in production',
      'Sending raw production API keys, customer passwords, and unmasked PII inside prompts to an external model',
      'Isolating untrusted user text from trusted system instructions to reduce prompt injection risk',
      'Enforcing strict request timeouts, token budgets, and rate-limit fallbacks',
    ],
    correctIndex: 1,
    explanation:
      'Secrets, credentials, and sensitive personal data (PII) should never be sent to external LLM endpoints unless explicitly covered by an approved privacy boundary and redaction policy.',
  },
  {
    id: 'ai-9',
    category: 'AI_LITERACY',
    question:
      'A fraud-detection model runs on transactions where only 0.5% are fraudulent. If a naive model predicts "not fraud" for every transaction, it achieves 99.5% accuracy. Which metric better reveals its failure to catch fraud?',
    options: [
      'Raw accuracy on the same imbalanced dataset',
      'Total number of characters in the model’s output log',
      'Recall (and F1-score / PR-AUC) on the positive fraud class',
      'Training set file size in megabytes',
    ],
    correctIndex: 2,
    explanation:
      'On severely imbalanced datasets, overall accuracy is misleading. Recall on the minority class measures what fraction of actual fraud cases the model detects (0% for the naive model).',
  },
  {
    id: 'ai-10',
    category: 'AI_LITERACY',
    question:
      'A machine learning classifier achieves 99% accuracy on training data but only 62% accuracy on unseen test data. What does this gap most strongly indicate?',
    options: [
      'Overfitting — the model memorized noise and training quirks instead of generalizing',
      'Underfitting — the model is too simple to fit the training patterns',
      'Data leakage from the test set into the validation set',
      'Perfect generalization across real-world inputs',
    ],
    correctIndex: 0,
    explanation:
      'A high training score paired with a much lower unseen test score is the classic signature of overfitting. Regularization, more diverse data, simpler models, or dropout can help improve generalization.',
  },

  // ─── CORE CS (5 questions) ──────────────────────────────────────────────────
  {
    id: 'cs-1',
    category: 'CORE_CS',
    question:
      'In Java or C++ (with a virtual function), calling an overridden method through a base-class reference pointing to a derived-class object demonstrates which OOP concept?',
    options: [
      'Compile-time constructor chaining',
      'Runtime polymorphism (dynamic method dispatch)',
      'Data hiding via private static fields',
      'Multiple inheritance diamond resolution',
    ],
    correctIndex: 1,
    explanation:
      'Dynamic dispatch selects the overridden implementation based on the actual object type at runtime rather than the declared reference/pointer type, which is runtime polymorphism.',
  },
  {
    id: 'cs-2',
    category: 'CORE_CS',
    question:
      'In SQL, which clause is specifically used to filter groups created by GROUP BY using aggregate functions like COUNT(*) or AVG(salary)?',
    options: [
      'WHERE',
      'ORDER BY',
      'HAVING',
      'DISTINCT',
    ],
    correctIndex: 2,
    explanation:
      'WHERE filters individual rows before grouping and cannot directly reference aggregate functions like COUNT(*) or AVG(). HAVING filters the aggregated groups produced by GROUP BY.',
  },
  {
    id: 'cs-3',
    category: 'CORE_CS',
    question:
      'If an operating system enforces a strict global ordering for acquiring locks (all threads must acquire lower-numbered locks before higher-numbered locks), which Coffman deadlock condition is prevented?',
    options: [
      'Mutual exclusion',
      'Circular wait',
      'No preemption',
      'Paging thrashing',
    ],
    correctIndex: 1,
    explanation:
      'Lock ordering prevents any cycle in the wait-for graph because a thread holding lock i can only request locks j > i. Breaking circular wait guarantees deadlock cannot occur.',
  },
  {
    id: 'cs-4',
    category: 'CORE_CS',
    question:
      'Which statement accurately distinguishes TCP from UDP at the transport layer?',
    options: [
      'UDP provides ordered, reliable delivery with congestion control, whereas TCP is best-effort',
      'TCP is connection-oriented and guarantees reliable, in-order byte delivery; UDP is connectionless with lower overhead',
      'TCP only operates on local LANs while UDP is required for all HTTP web traffic',
      'UDP requires a three-way handshake before sending every single datagram',
    ],
    correctIndex: 1,
    explanation:
      'TCP establishes a connection (three-way handshake) and handles acknowledgments, retransmissions, ordering, and congestion control. UDP is lightweight and connectionless, suited for DNS, gaming, or live streaming.',
  },
  {
    id: 'cs-5',
    category: 'CORE_CS',
    question:
      'During a bank transfer, debiting Account A succeeds, but crediting Account B fails because of a constraint violation. Which ACID property ensures Account A’s debit is rolled back so neither half persists?',
    options: [
      'Atomicity',
      'Durability',
      'Redundancy',
      'Normalization',
    ],
    correctIndex: 0,
    explanation:
      'Atomicity guarantees "all-or-nothing" execution for a transaction: if any step fails, all prior changes within that transaction are undone so the database is never left in a half-updated state.',
  },

  // ─── PSEUDOCODE (5 questions) ───────────────────────────────────────────────
  {
    id: 'ps-1',
    category: 'PSEUDOCODE',
    question: 'What value is printed when the following pseudocode finishes executing?',
    codeSnippet: `sum = 0
for i = 1 to 4:
    for j = 1 to i:
        if (i + j) % 2 == 0:
            continue
        sum = sum + j
print(sum)`,
    options: ['5', '7', '9', '11'],
    correctIndex: 1,
    explanation:
      'Trace each (i, j) where (i + j) is odd: i=1 has no odd pairs. i=2 adds j=1 (sum=1). i=3 adds j=2 (sum=3). i=4 adds j=1 and j=3 (sum=3+1+3=7).',
  },
  {
    id: 'ps-2',
    category: 'PSEUDOCODE',
    question: 'What does `fun(4)` return in the recursive pseudocode below?',
    codeSnippet: `function fun(n):
    if n <= 1:
        return n
    return fun(n - 1) + 2 * fun(n - 2)`,
    options: ['5', '7', '11', '13'],
    correctIndex: 0,
    explanation:
      'Base cases: fun(0) = 0, fun(1) = 1. fun(2) = fun(1) + 2*fun(0) = 1 + 0 = 1. fun(3) = fun(2) + 2*fun(1) = 1 + 2 = 3. fun(4) = fun(3) + 2*fun(2) = 3 + 2*1 = 5.',
  },
  {
    id: 'ps-3',
    category: 'PSEUDOCODE',
    question: 'What is the final value of `ans` after executing this bitwise pseudocode?',
    codeSnippet: `arr = [5, 3, 5, 7, 3]
ans = 0
for x in arr:
    ans = ans ^ x
ans = (ans << 1) & 15
print(ans)`,
    options: ['7', '14', '15', '0'],
    correctIndex: 1,
    explanation:
      'XOR cancels duplicate pairs: 5 ^ 5 = 0 and 3 ^ 3 = 0, leaving ans = 7 (binary 0111). Shifting left by 1 gives 14 (binary 1110). Masking with 15 (binary 1111) keeps 14.',
  },
  {
    id: 'ps-4',
    category: 'PSEUDOCODE',
    question: 'Given 0-indexed array `A = [2, 4, 1, 3, 5]`, what is printed at the end?',
    codeSnippet: `A = [2, 4, 1, 3, 5]
for i = 1 to 4:
    if A[i] > A[i - 1]:
        A[i] = A[i] - A[i - 1]
    else:
        A[i] = A[i] + A[i - 1]
print(A[4])`,
    options: ['5', '8', '11', '15'],
    correctIndex: 2,
    explanation:
      'Start: [2, 4, 1, 3, 5]. i=1: A[1]=4 > A[0]=2 => A[1]=2. i=2: A[2]=1 <= A[1]=2 => A[2]=3. i=3: A[3]=3 <= A[2]=3 => A[3]=6. i=4: A[4]=5 <= A[3]=6 => A[4]=11.',
  },
  {
    id: 'ps-5',
    category: 'PSEUDOCODE',
    question: 'What is printed by the following loop using integer division (`//`) and modulo (`%`)?',
    codeSnippet: `n = 246
res = 0
while n > 0:
    d = n % 10
    if d % 2 == 0:
        res = res * 10 + (d // 2)
    n = n // 10
print(res)`,
    options: ['123', '321', '642', '246'],
    correctIndex: 1,
    explanation:
      'Digits are extracted from right to left (6, 4, 2). Each is even, so d // 2 appends 3, then 2, then 1: res becomes 3 -> 32 -> 321.',
  },
];
