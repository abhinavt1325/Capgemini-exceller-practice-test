export type MCQCategory = 'AI_LITERACY' | 'CORE_CS' | 'PSEUDOCODE';

export interface MCQQuestion {
  id: string;
  category: MCQCategory;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export type SupportedLanguage = 'cpp' | 'java';

export interface DebugBugInfo {
  line: number;
  type: 'logic' | 'syntax' | 'runtime';
  description: string;
}

export interface DebugChallenge {
  id: string;
  title: string;
  language: SupportedLanguage;
  difficulty: 'Easy' | 'Medium';
  problemStatement: string;
  sampleInput: string;
  sampleOutput: string;
  buggyCode: string;
  fixedCode: string;
  bugs: DebugBugInfo[];
  hint: string;
}

export interface AICodingChallenge {
  id: string;
  title: string;
  language: SupportedLanguage;
  problemStatement: string;
  constraints: string[];
  functionSignature: string;
  edgeCases: string[];
  starterCode: string;
  referenceApproach: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tokens: number;
  timestamp: number;
}

export interface EvaluationScore {
  aiLiteracy: number;
  promptQuality: number;
  problemSolving: number;
  reviewAndAdapt: number;
  feedback: string;
}

export type AIProvider = 'gemini' | 'groq' | 'mock';

export interface AppSettings {
  provider: AIProvider;
  geminiApiKey: string;
  groqApiKey: string;
  preferredLanguage: SupportedLanguage;
}

export type NavTab = 'dashboard' | 'mcq' | 'debug' | 'ai-coding';

export interface MCQAttemptRecord {
  id: string;
  completedAt: number;
  totalQuestions: number;
  correctCount: number;
  categoryScores: Record<MCQCategory, { correct: number; total: number }>;
  durationSeconds: number;
}

export interface DebugAttemptRecord {
  id: string;
  challengeId: string;
  title: string;
  language: SupportedLanguage;
  completedAt: number;
  revealedDiff: boolean;
  usedHint: boolean;
}

export interface AICodingAttemptRecord {
  id: string;
  challengeId: string;
  title: string;
  language: SupportedLanguage;
  completedAt: number;
  tokensUsed: number;
  score: EvaluationScore;
}

export interface ProgressState {
  version: number;
  mcqAttempts: MCQAttemptRecord[];
  debugAttempts: DebugAttemptRecord[];
  aiCodingAttempts: AICodingAttemptRecord[];
}

export type MCQSessionStatus = 'idle' | 'in_progress' | 'submitted';

export interface MCQSessionState {
  status: MCQSessionStatus;
  attemptId: string | null;
  startedAt: number | null;
  endTimestamp: number | null;
  submittedAt: number | null;
  timedOut: boolean;
  currentIndex: number;
  answers: Record<string, number>;
  markedIds: string[];
  visitedIds: string[];
}

export interface DebugChallengeSession {
  code: string;
  startedAt: number | null;
  endTimestamp: number | null;
  usedHint: boolean;
  revealedDiff: boolean;
  completed: boolean;
  timedOut: boolean;
}

export interface DebugSessionState {
  selectedChallengeId: string;
  challenges: Record<string, DebugChallengeSession>;
}

export interface AICodingProblemSession {
  problemKey: string;
  attemptId: string | null;
  startedAt: number | null;
  endTimestamp: number | null;
  timedOut: boolean;
  language: SupportedLanguage;
  codeByLanguage: Record<SupportedLanguage, string>;
  checkedEdgeCases: number[];
  messages: ChatMessage[];
  usedTokens: number;
  evaluation: EvaluationScore | null;
  evaluationSource: 'live' | 'mock' | null;
  evaluationWarning: string | null;
}

export interface AICodingSessionState {
  selectedProblemKey: string;
  problems: Record<string, AICodingProblemSession>;
}

export interface ConnectionTestResult {
  ok: boolean;
  statusCode?: number;
  label: string;
  message: string;
  latencyMs?: number;
}
