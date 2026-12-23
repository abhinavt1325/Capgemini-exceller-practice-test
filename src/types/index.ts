export type MCQSection = 'AI_LITERACY' | 'TECHNICAL_ASSESSMENT';

export type MCQTopic =
  | 'AI Foundations & Generative AI'
  | 'Prompt Engineering & AI Productivity'
  | 'Advanced AI Systems'
  | 'Responsible AI & AI Evaluation'
  | 'Programming Logic & Problem Solving'
  | 'Data Structures & Algorithms'
  | 'Software Engineering Fundamentals'
  | 'Modern Engineering Awareness';

export interface MCQQuestion {
  id: string;
  section: MCQSection;
  topic: MCQTopic;
  scenario?: string;
  scenarioGroup?: string;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export type SupportedLanguage = 'cpp' | 'java';

export type DebugLanguage = 'c' | 'cpp' | 'java';

export interface DebugBugInfo {
  line: number;
  type: 'logic' | 'syntax' | 'runtime';
  description: string;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface DebugCodeVariant {
  readOnlyBoilerplate: string;
  buggyCode: string;
  fixedCode: string;
  bugs: DebugBugInfo[];
}

export interface DebugChallenge {
  id: string;
  title: string;
  language: SupportedLanguage;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  problemStatement: string;
  sampleInput: string;
  sampleOutput: string;
  readOnlyBoilerplate?: string;
  buggyCode: string;
  fixedCode: string;
  bugs: DebugBugInfo[];
  variants?: Partial<Record<DebugLanguage, DebugCodeVariant>>;
  testCases: TestCase[];
  hint: string;
}

export interface AICodingChallenge {
  id: string;
  title: string;
  marks?: number;
  language: 'c' | 'cpp' | 'java';
  problemStatement: string;
  notes: string[];
  exampleExplanation: string[];
  sampleInput: string;
  sampleOutput: string;
  instructions: string[];
  readOnlyBoilerplate: string;
  starterCode: string;
  testCases: TestCase[];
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
  compilerApiKey: string;
  preferredLanguage: SupportedLanguage;
}

export type NavTab = 'dashboard' | 'mcq' | 'debug' | 'ai-coding';

export interface MCQAttemptRecord {
  id: string;
  completedAt: number;
  totalQuestions: number;
  correctCount: number;
  sectionScores?: Record<MCQSection, { correct: number; total: number }>;
  topicScores?: Record<MCQTopic, { correct: number; total: number }>;
  categoryScores?: Record<string, { correct: number; total: number }>;
  durationSeconds: number;
}

export interface DebugAttemptRecord {
  id: string;
  challengeId: string;
  title: string;
  language: DebugLanguage;
  completedAt: number;
  revealedDiff: boolean;
  usedHint: boolean;
}

export interface AICodingAttemptRecord {
  id: string;
  challengeId: string;
  title: string;
  language: DebugLanguage;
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
  language: DebugLanguage;
  code: string;
  codeByLanguage?: Partial<Record<DebugLanguage, string>>;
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
  language: DebugLanguage;
  codeByLanguage: Partial<Record<DebugLanguage, string>>;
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
