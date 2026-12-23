import { useCallback, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Code2,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { STORAGE_KEYS, TOKEN_BUDGET_LIMIT } from '../constants/storage';
import { AI_CODING_PROBLEMS, aiCodingBank } from '../data';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTimer } from '../hooks/useTimer';
import { estimateTokens } from '../hooks/useTokenBudget';
import { evaluateCodingSession, sendAssistantMessage } from '../services/aiClient';
import type {
  AICodingAttemptRecord,
  AICodingChallenge,
  AICodingProblemSession,
  AICodingSessionState,
  AppSettings,
  ChatMessage,
  DebugLanguage,
} from '../types';
import { isValidAICodingSession } from '../utils/validators';
import { AIChatPanel } from './AIChatPanel';
import { CodeEditor } from './CodeEditor';
import { ConfirmDialog } from './ConfirmDialog';
import { EvaluationSummaryCard } from './EvaluationSummaryCard';
import { TestResultsDrawer } from './TestResultsDrawer';
import { runCodeWithPiston, verifyCodeWithAI } from '../utils/codeRunner';
import type { RunTestsSummary } from '../utils/codeRunner';

const AI_CODING_DURATION_SECONDS = 45 * 60;

const LANG_LABELS: Record<DebugLanguage, string> = {
  c: 'C',
  cpp: 'C++',
  java: 'Java',
};

type RightPaneTab = 'coding' | 'assistant';

function findChallenge(problemKey: string, language: DebugLanguage): AICodingChallenge {
  const exactId = `${problemKey}-${language}`;
  return (
    aiCodingBank.find((c) => c.id === exactId) ??
    aiCodingBank.find((c) => c.id.startsWith(problemKey)) ??
    aiCodingBank[0]
  );
}

function createDefaultProblemSession(
  problemKey: string,
  preferredLanguage: DebugLanguage,
): AICodingProblemSession {
  const cChallenge = findChallenge(problemKey, 'c');
  const cppChallenge = findChallenge(problemKey, 'cpp');
  const javaChallenge = findChallenge(problemKey, 'java');
  return {
    problemKey,
    attemptId: null,
    startedAt: null,
    endTimestamp: null,
    timedOut: false,
    language: preferredLanguage,
    codeByLanguage: {
      c: cChallenge.starterCode,
      cpp: cppChallenge.starterCode,
      java: javaChallenge.starterCode,
    },
    messages: [],
    usedTokens: 0,
    evaluation: null,
    evaluationSource: null,
    evaluationWarning: null,
  };
}

interface AICodingSandboxProps {
  settings: AppSettings;
  onOpenSettings: () => void;
  onRecordAttempt: (attempt: AICodingAttemptRecord) => void;
}

export function AICodingSandbox({
  settings,
  onOpenSettings,
  onRecordAttempt,
}: AICodingSandboxProps) {
  const initialState: AICodingSessionState = useMemo(
    () => ({
      selectedProblemKey: AI_CODING_PROBLEMS[0].problemKey,
      problems: {},
    }),
    [],
  );

  const [session, setSession] = useLocalStorage<AICodingSessionState>(
    STORAGE_KEYS.AI_CODING_SESSION,
    initialState,
    isValidAICodingSession,
  );
  const [rightTab, setRightTab] = useState<RightPaneTab>('coding');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<{ label: string; message: string } | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isEvalDialogOpen, setIsEvalDialogOpen] = useState(false);
  const [isResetCodeDialogOpen, setIsResetCodeDialogOpen] = useState(false);
  const [isRetakeDialogOpen, setIsRetakeDialogOpen] = useState(false);
  const [showReferenceApproach, setShowReferenceApproach] = useState(false);
  const [showBoilerplate, setShowBoilerplate] = useState(true);
  const [insertToast, setInsertToast] = useState<string | null>(null);
  const [testSummary, setTestSummary] = useState<RunTestsSummary | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [isVerifyingAI, setIsVerifyingAI] = useState(false);

  const activeProblemMeta =
    AI_CODING_PROBLEMS.find((p) => p.problemKey === session.selectedProblemKey) ??
    AI_CODING_PROBLEMS[0];

  const problemSession =
    session.problems[activeProblemMeta.problemKey] ??
    createDefaultProblemSession(activeProblemMeta.problemKey, settings.preferredLanguage);

  const activeLanguage: DebugLanguage = problemSession.language;
  const activeChallenge = findChallenge(activeProblemMeta.problemKey, activeLanguage);
  const currentCode =
    problemSession.codeByLanguage?.[activeLanguage] ?? activeChallenge.starterCode;

  const activeMetaRef = useRef(activeProblemMeta);
  activeMetaRef.current = activeProblemMeta;
  const problemSessionRef = useRef(problemSession);
  problemSessionRef.current = problemSession;
  const recordedIdsRef = useRef<Set<string>>(new Set());

  const updateProblemSession = useCallback(
    (
      problemKey: string,
      updater: (prev: AICodingProblemSession) => AICodingProblemSession,
    ) => {
      setSession((prev) => {
        const current =
          prev.problems[problemKey] ??
          createDefaultProblemSession(problemKey, settings.preferredLanguage);
        return {
          ...prev,
          problems: {
            ...prev.problems,
            [problemKey]: updater(current),
          },
        };
      });
    },
    [setSession, settings.preferredLanguage],
  );

  const handleTimerExpire = useCallback(() => {
    const meta = activeMetaRef.current;
    const entry = problemSessionRef.current;
    if (entry.endTimestamp === null || entry.timedOut || entry.evaluation !== null) {
      return;
    }
    updateProblemSession(meta.problemKey, (prev) => ({
      ...prev,
      timedOut: true,
    }));
  }, [updateProblemSession]);

  const timer = useTimer({
    endTimestamp:
      problemSession.endTimestamp !== null && problemSession.evaluation === null
        ? problemSession.endTimestamp
        : null,
    onExpire: handleTimerExpire,
  });

  const handleSelectProblem = (problemKey: string) => {
    setSession((prev) => ({ ...prev, selectedProblemKey: problemKey }));
    setChatError(null);
    setShowReferenceApproach(false);
    setInsertToast(null);
    setTestSummary(null);
  };

  const handleStartTimer = () => {
    const now = Date.now();
    updateProblemSession(activeProblemMeta.problemKey, (prev) => ({
      ...prev,
      attemptId: prev.attemptId ?? `aic-${activeProblemMeta.problemKey}-${now}`,
      startedAt: now,
      endTimestamp: now + AI_CODING_DURATION_SECONDS * 1000,
      timedOut: false,
    }));
  };

  const handleLanguageSwitch = (language: DebugLanguage) => {
    const fallbackStarter = findChallenge(activeProblemMeta.problemKey, language).starterCode;
    updateProblemSession(activeProblemMeta.problemKey, (prev) => ({
      ...prev,
      language,
      codeByLanguage: {
        ...prev.codeByLanguage,
        [language]: prev.codeByLanguage?.[language] ?? fallbackStarter,
      },
    }));
  };

  const handleCodeChange = (nextCode: string) => {
    const lang = activeLanguage;
    updateProblemSession(activeProblemMeta.problemKey, (prev) => ({
      ...prev,
      codeByLanguage: {
        ...prev.codeByLanguage,
        [lang]: nextCode,
      },
    }));
  };

  const handleInsertAssistantCode = (snippet: string) => {
    handleCodeChange(snippet);
    setRightTab('coding');
    setInsertToast(`Inserted AI code into ${LANG_LABELS[activeLanguage]} Coding Panel.`);
    window.setTimeout(() => {
      setInsertToast(null);
    }, 2600);
  };

  const confirmResetStarterCode = () => {
    const lang = activeLanguage;
    const starter = activeChallenge.starterCode;
    updateProblemSession(activeProblemMeta.problemKey, (prev) => ({
      ...prev,
      codeByLanguage: {
        ...prev.codeByLanguage,
        [lang]: starter,
      },
    }));
    setIsResetCodeDialogOpen(false);
  };

  const handleSendMessage = async (prompt: string): Promise<boolean> => {
    const targetProblemKey = activeProblemMeta.problemKey;
    const snapshot = problemSessionRef.current;
    const challengeSnapshot = findChallenge(targetProblemKey, snapshot.language);
    const codeSnapshot =
      snapshot.codeByLanguage?.[snapshot.language] ?? challengeSnapshot.starterCode;

    const promptTokens = estimateTokens(prompt);
    const remainingTokens = Math.max(0, TOKEN_BUDGET_LIMIT - snapshot.usedTokens);

    if (
      snapshot.usedTokens >= TOKEN_BUDGET_LIMIT ||
      promptTokens <= 0 ||
      promptTokens > remainingTokens
    ) {
      setChatError({
        label: 'Budget Exceeded',
        message: 'This prompt exceeds your remaining 2,000-token budget.',
      });
      return false;
    }

    setChatError(null);
    setIsSending(true);

    try {
      const maxResponseTokens = Math.max(64, Math.min(450, remainingTokens - promptTokens));
      const result = await sendAssistantMessage({
        settings,
        challenge: challengeSnapshot,
        code: codeSnapshot,
        history: snapshot.messages,
        prompt,
        maxResponseTokens,
      });

      if (!result.ok || !result.content) {
        setChatError({
          label: result.errorLabel ?? 'API Error',
          message:
            result.errorMessage ??
            'Failed to reach AI provider. Your token budget was not affected.',
        });
        return false;
      }

      const replyTokens = estimateTokens(result.content);
      const now = Date.now();
      const userMsg: ChatMessage = {
        id: `msg-u-${now}`,
        role: 'user',
        content: prompt,
        tokens: promptTokens,
        timestamp: now,
      };
      const assistantMsg: ChatMessage = {
        id: `msg-a-${now + 1}`,
        role: 'assistant',
        content: result.content,
        tokens: replyTokens,
        timestamp: now + 1,
      };

      updateProblemSession(targetProblemKey, (prev) => ({
        ...prev,
        attemptId: prev.attemptId ?? `aic-${targetProblemKey}-${now}`,
        messages: [...prev.messages, userMsg, assistantMsg],
        usedTokens: prev.usedTokens + promptTokens + replyTokens,
      }));

      return true;
    } finally {
      setIsSending(false);
    }
  };

  const runEvaluation = async () => {
    setIsEvalDialogOpen(false);
    setIsEvaluating(true);
    setChatError(null);

    const targetProblemKey = activeProblemMeta.problemKey;
    const snapshot = problemSessionRef.current;
    const challengeSnapshot = findChallenge(targetProblemKey, snapshot.language);
    const codeSnapshot =
      snapshot.codeByLanguage?.[snapshot.language] ?? challengeSnapshot.starterCode;

    try {
      const result = await evaluateCodingSession({
        settings,
        challenge: challengeSnapshot,
        code: codeSnapshot,
        history: snapshot.messages,
        tokensUsed: snapshot.usedTokens,
      });

      const now = Date.now();
      const attemptId = snapshot.attemptId ?? `aic-${targetProblemKey}-${now}`;

      updateProblemSession(targetProblemKey, (prev) => ({
        ...prev,
        attemptId,
        evaluation: result.score,
        evaluationSource: result.source,
        evaluationWarning: result.warning ?? null,
      }));

      if (!recordedIdsRef.current.has(attemptId)) {
        recordedIdsRef.current.add(attemptId);
        onRecordAttempt({
          id: attemptId,
          challengeId: challengeSnapshot.id,
          title: challengeSnapshot.title,
          language: challengeSnapshot.language,
          completedAt: now,
          tokensUsed: snapshot.usedTokens,
          score: result.score,
        });
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const performGiveTestAgain = () => {
    const now = Date.now();
    const fresh = createDefaultProblemSession(activeProblemMeta.problemKey, activeLanguage);
    updateProblemSession(activeProblemMeta.problemKey, () => ({
      ...fresh,
      attemptId: `aic-${activeProblemMeta.problemKey}-${now}`,
      startedAt: now,
      endTimestamp: now + AI_CODING_DURATION_SECONDS * 1000,
    }));
    setChatError(null);
    setShowReferenceApproach(false);
    setInsertToast(null);
    setTestSummary(null);
    setRightTab('coding');
    setIsRetakeDialogOpen(false);
  };

  const handleRunTests = async () => {
    setRightTab('coding');
    setIsRunningTests(true);
    setTestSummary(null);
    try {
      const result = await runCodeWithPiston(
        activeLanguage,
        activeChallenge.readOnlyBoilerplate,
        currentCode,
        activeChallenge.testCases,
        settings.compilerApiKey,
        { settings, problemTitle: activeChallenge.title },
      );
      setTestSummary(result);
    } finally {
      setIsRunningTests(false);
    }
  };

  const handleVerifyWithAI = async () => {
    setIsVerifyingAI(true);
    try {
      const result = await verifyCodeWithAI(
        settings,
        activeChallenge.title,
        activeLanguage,
        activeChallenge.readOnlyBoilerplate,
        currentCode,
        activeChallenge.testCases,
      );
      setTestSummary(result);
    } finally {
      setIsVerifyingAI(false);
    }
  };

  const handleGiveTestAgainClick = () => {
    const hasProgress =
      timer.isRunning ||
      problemSession.messages.length > 0 ||
      currentCode !== activeChallenge.starterCode;
    if (!isEvaluated && hasProgress) {
      setIsRetakeDialogOpen(true);
    } else {
      performGiveTestAgain();
    }
  };

  const isEvaluated = problemSession.evaluation !== null;
  const isTimerStarted = problemSession.endTimestamp !== null;

  const timerTone = isEvaluated
    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
    : problemSession.timedOut
      ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
      : timer.isRunning && timer.remainingSeconds <= 300
        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
        : 'border-slate-700 bg-slate-900 text-slate-100';

  return (
    <>
      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6">
        {/* Top Bar: Problem Selector, Timer, Retake, Evaluate */}
        <section className="mb-5 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <h1 className="text-base font-semibold text-slate-100">
                AI-Assisted Coding Sandbox
              </h1>
              <span className="hidden text-xs text-slate-500 sm:inline">
                • 45 min • 2,000-token budget
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {isTimerStarted ? (
                <div
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums ${timerTone}`}
                >
                  <Clock className="h-4 w-4" />
                  <span>
                    {isEvaluated
                      ? 'Evaluated'
                      : problemSession.timedOut
                        ? '00:00 (Time Up)'
                        : timer.formattedTime}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleStartTimer}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start 45-Min Timer
                </button>
              )}

              {(isEvaluated || isTimerStarted || problemSession.messages.length > 0) && (
                <button
                  type="button"
                  onClick={handleGiveTestAgainClick}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/25"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Give Test Again
                </button>
              )}

              {!isEvaluated && (
                <button
                  type="button"
                  onClick={() => setIsEvalDialogOpen(true)}
                  disabled={isEvaluating}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isEvaluating ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ClipboardCheck className="h-3.5 w-3.5" />
                  )}
                  {isEvaluating ? 'Evaluating…' : 'End & Evaluate Session'}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {AI_CODING_PROBLEMS.map((problem) => {
              const isSelected = problem.problemKey === activeProblemMeta.problemKey;
              const entry = session.problems[problem.problemKey];
              return (
                <button
                  key={problem.problemKey}
                  type="button"
                  onClick={() => handleSelectProblem(problem.problemKey)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/15 text-indigo-200'
                      : 'border-slate-700/80 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  <span>{problem.title}</span>
                  <span
                    className={`rounded px-1 py-0.5 text-[10px] ${
                      problem.difficulty === 'Hard'
                        ? 'bg-rose-500/15 text-rose-300'
                        : problem.difficulty === 'Medium'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {problem.difficulty}
                  </span>
                  {entry?.evaluation && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" title="Evaluated" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Evaluation Results Banner */}
        {problemSession.evaluation && (
          <EvaluationSummaryCard
            score={problemSession.evaluation}
            source={problemSession.evaluationSource ?? 'mock'}
            warning={problemSession.evaluationWarning}
            tokensUsed={problemSession.usedTokens}
            problemTitle={activeProblemMeta.title}
            onStartNewSession={performGiveTestAgain}
          />
        )}

        {/* Confirmation Toast on Insert to Editor */}
        {insertToast && (
          <div
            role="status"
            className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{insertToast}</span>
          </div>
        )}

        {/* 2-Column Split Screen: Left (~45%) Problem | Right (~55%) Tabbed Panel */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.45fr)_minmax(0,0.55fr)]">
          {/* Left Pane (~45%): Problem Statement, Note, Explanation, Sample I/O, Instructions */}
          <section className="flex max-h-[680px] flex-col gap-5 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/75 p-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                  {activeProblemMeta.topic}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                    activeProblemMeta.difficulty === 'Hard'
                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                      : activeProblemMeta.difficulty === 'Medium'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  }`}
                >
                  {activeProblemMeta.difficulty}
                </span>
                {activeChallenge.marks !== undefined && (
                  <span className="rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                    {activeChallenge.marks} Marks
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-xl font-bold text-slate-100">{activeChallenge.title}</h2>
            </div>

            {/* Problem Statement + Starter Signature Code Block */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Problem Statement
              </h3>
              <p className="text-sm leading-relaxed text-slate-200">
                {activeChallenge.problemStatement}
              </p>
              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-sky-300">
                <code>{activeChallenge.starterCode}</code>
              </pre>
            </div>

            {/* Note */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Note:
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
                {activeChallenge.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>

            {/* Explanation */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Explanation:
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
                {activeChallenge.exampleExplanation.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>

            {/* Sample Input & Sample Output */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Sample Input
                </h3>
                <pre className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
                  <code>{activeChallenge.sampleInput}</code>
                </pre>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Sample Output
                </h3>
                <pre className="mt-2 overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300">
                  <code>{activeChallenge.sampleOutput}</code>
                </pre>
              </div>
            </div>

            {/* Instructions */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Instructions:
              </h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {activeChallenge.instructions.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>

            {/* Collapsible Reference Approach */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/50">
              <button
                type="button"
                onClick={() => setShowReferenceApproach((prev) => !prev)}
                className="flex w-full items-center justify-between px-4 py-3 text-xs font-semibold text-slate-300 hover:text-slate-100"
              >
                <span>Reference Approach</span>
                {showReferenceApproach ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>
              {showReferenceApproach && (
                <div className="border-t border-slate-800 px-4 py-3 text-xs leading-relaxed text-slate-300">
                  {activeChallenge.referenceApproach}
                </div>
              )}
            </div>
          </section>

          {/* Right Pane (~55%): 2-Tab Layout (Coding Panel | AI Assistant) */}
          <section className="flex h-[680px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75">
            {/* Top Tab Bar */}
            <div
              role="tablist"
              aria-label="Workspace panels"
              className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-3 pt-2"
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'coding'}
                  onClick={() => setRightTab('coding')}
                  className={`inline-flex items-center gap-2 rounded-t-lg border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                    rightTab === 'coding'
                      ? 'border-indigo-500 bg-slate-900 text-indigo-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Code2 className="h-4 w-4" />
                  <span>Coding Panel</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={rightTab === 'assistant'}
                  onClick={() => setRightTab('assistant')}
                  className={`inline-flex items-center gap-2 rounded-t-lg border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                    rightTab === 'assistant'
                      ? 'border-indigo-500 bg-slate-900 text-indigo-300'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>AI Assistant</span>
                  {problemSession.messages.length > 0 && (
                    <span className="rounded-full bg-indigo-500/20 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                      {problemSession.messages.length}
                    </span>
                  )}
                </button>
              </div>

              <span className="hidden pr-2 font-mono text-[11px] text-slate-500 sm:inline">
                {problemSession.usedTokens.toLocaleString()} / {TOKEN_BUDGET_LIMIT.toLocaleString()}{' '}
                tok
              </span>
            </div>

            {/* Tab 1: Coding Panel (kept mounted/state-backed via localStorage) */}
            {rightTab === 'coding' ? (
              <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                    {(['c', 'cpp', 'java'] as const).map((lang) => {
                      const isActive = activeLanguage === lang;
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => handleLanguageSwitch(lang)}
                          aria-pressed={isActive}
                          className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                            isActive
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {LANG_LABELS[lang]}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (currentCode !== activeChallenge.starterCode) {
                        setIsResetCodeDialogOpen(true);
                      }
                    }}
                    disabled={currentCode === activeChallenge.starterCode}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>

                {/* Collapsible Read-Only Boilerplate */}
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70">
                  <button
                    type="button"
                    onClick={() => setShowBoilerplate((prev) => !prev)}
                    className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-slate-200"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-slate-500" />
                      <span>Read-only code below... (struct &amp; driver boilerplate)</span>
                    </span>
                    {showBoilerplate ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  {showBoilerplate && (
                    <pre className="max-h-40 overflow-auto border-t border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-slate-400">
                      <code>{activeChallenge.readOnlyBoilerplate}</code>
                    </pre>
                  )}
                </div>

                <div className="flex items-center justify-between px-1 text-[11px]">
                  <span className="font-medium text-emerald-300">
                    Modify or complete the below code as needed...
                  </span>
                  <span className="font-mono text-slate-500">{LANG_LABELS[activeLanguage]}</span>
                </div>

                <div className="min-h-0 flex-1">
                  <CodeEditor
                    key={`${activeProblemMeta.problemKey}-${activeLanguage}`}
                    value={currentCode}
                    onChange={handleCodeChange}
                    language={activeLanguage}
                    height="100%"
                  />
                </div>

                <TestResultsDrawer
                  summary={testSummary}
                  isRunning={isRunningTests}
                  isVerifyingAI={isVerifyingAI}
                  onVerifyWithAI={() => void handleVerifyWithAI()}
                  onClose={() => setTestSummary(null)}
                />

                {/* Editor Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => setRightTab('assistant')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 transition-colors hover:bg-indigo-500/20"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Ask AI Assistant
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="hidden text-[11px] text-slate-500 sm:inline">
                      Auto-saved to browser
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleRunTests()}
                      disabled={isRunningTests || isVerifyingAI}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {isRunningTests ? 'Running…' : 'Run Tests'}
                    </button>
                    {!isEvaluated && (
                      <button
                        type="button"
                        onClick={() => setIsEvalDialogOpen(true)}
                        disabled={isEvaluating}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
                      >
                        <ClipboardCheck className="h-3.5 w-3.5" />
                        End &amp; Evaluate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Tab 2: AI Assistant */
              <AIChatPanel
                settings={settings}
                messages={problemSession.messages}
                usedTokens={problemSession.usedTokens}
                isSending={isSending}
                error={chatError}
                disabled={isEvaluated}
                onSend={handleSendMessage}
                onInsertCode={handleInsertAssistantCode}
                onDismissError={() => setChatError(null)}
                onOpenSettings={onOpenSettings}
              />
            )}
          </section>
        </div>
      </main>

      <ConfirmDialog
        isOpen={isEvalDialogOpen}
        title="End & evaluate this session?"
        description="Your prompt history, token discipline, and current code snapshot will be scored across the 4 Capgemini dimensions (AI Literacy, Prompt Quality, Problem-Solving, Review & Adapt) and saved to your Dashboard."
        confirmLabel="Evaluate Session"
        cancelLabel="Keep Coding"
        variant="warning"
        onConfirm={() => void runEvaluation()}
        onCancel={() => setIsEvalDialogOpen(false)}
      />

      <ConfirmDialog
        isOpen={isResetCodeDialogOpen}
        title="Reset starter code?"
        description={`Your current ${LANG_LABELS[activeLanguage]} editable code for this problem will be replaced with the original starter template.`}
        confirmLabel="Reset Code"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmResetStarterCode}
        onCancel={() => setIsResetCodeDialogOpen(false)}
      />

      <ConfirmDialog
        isOpen={isRetakeDialogOpen}
        title="Give test again from scratch?"
        description="This will start a fresh 45-minute timer and clear your current code edits, chat history, and token counter for this problem. Past evaluated attempts remain saved in your Dashboard."
        confirmLabel="Give Test Again"
        cancelLabel="Continue Current Attempt"
        variant="warning"
        onConfirm={performGiveTestAgain}
        onCancel={() => setIsRetakeDialogOpen(false)}
      />
    </>
  );
}
