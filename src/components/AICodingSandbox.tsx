import { useCallback, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Loader2,
  Lock,
  MessageSquare,
  Play,
  RotateCcw,
  Sparkles,
  Square,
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
  SupportedLanguage,
} from '../types';
import { isValidAICodingSession } from '../utils/validators';
import { AIChatPanel } from './AIChatPanel';
import { CodeEditor } from './CodeEditor';
import { ConfirmDialog } from './ConfirmDialog';
import { EvaluationSummaryCard } from './EvaluationSummaryCard';

const AI_CODING_DURATION_SECONDS = 45 * 60;

function findChallenge(problemKey: string, language: SupportedLanguage): AICodingChallenge {
  const exactId = `${problemKey}-${language}`;
  return (
    aiCodingBank.find((c) => c.id === exactId) ??
    aiCodingBank.find((c) => c.id.startsWith(problemKey)) ??
    aiCodingBank[0]
  );
}

function createDefaultProblemSession(
  problemKey: string,
  preferredLanguage: SupportedLanguage,
): AICodingProblemSession {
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
      cpp: cppChallenge.starterCode,
      java: javaChallenge.starterCode,
    },
    checkedEdgeCases: [],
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
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<{ label: string; message: string } | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isEvalDialogOpen, setIsEvalDialogOpen] = useState(false);
  const [isResetCodeDialogOpen, setIsResetCodeDialogOpen] = useState(false);
  const [isRetakeDialogOpen, setIsRetakeDialogOpen] = useState(false);
  const [showReferenceApproach, setShowReferenceApproach] = useState(false);
  const [showBoilerplate, setShowBoilerplate] = useState(true);
  const [isAssistantOpen, setIsAssistantOpen] = useState(true);

  const activeProblemMeta =
    AI_CODING_PROBLEMS.find((p) => p.problemKey === session.selectedProblemKey) ??
    AI_CODING_PROBLEMS[0];

  const problemSession =
    session.problems[activeProblemMeta.problemKey] ??
    createDefaultProblemSession(activeProblemMeta.problemKey, settings.preferredLanguage);

  const activeChallenge = findChallenge(activeProblemMeta.problemKey, problemSession.language);
  const currentCode =
    problemSession.codeByLanguage[problemSession.language] ?? activeChallenge.starterCode;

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

  const handleLanguageSwitch = (language: SupportedLanguage) => {
    updateProblemSession(activeProblemMeta.problemKey, (prev) => ({
      ...prev,
      language,
    }));
  };

  const handleCodeChange = (nextCode: string) => {
    const lang = problemSession.language;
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
  };

  const handleToggleEdgeCase = (index: number) => {
    updateProblemSession(activeProblemMeta.problemKey, (prev) => {
      const exists = prev.checkedEdgeCases.includes(index);
      return {
        ...prev,
        checkedEdgeCases: exists
          ? prev.checkedEdgeCases.filter((i) => i !== index)
          : [...prev.checkedEdgeCases, index],
      };
    });
  };

  const confirmResetStarterCode = () => {
    const lang = problemSession.language;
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
      snapshot.codeByLanguage[snapshot.language] ?? challengeSnapshot.starterCode;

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
      snapshot.codeByLanguage[snapshot.language] ?? challengeSnapshot.starterCode;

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
    const fresh = createDefaultProblemSession(
      activeProblemMeta.problemKey,
      problemSession.language,
    );
    updateProblemSession(activeProblemMeta.problemKey, () => ({
      ...fresh,
      attemptId: `aic-${activeProblemMeta.problemKey}-${now}`,
      startedAt: now,
      endTimestamp: now + AI_CODING_DURATION_SECONDS * 1000,
    }));
    setChatError(null);
    setShowReferenceApproach(false);
    setIsAssistantOpen(true);
    setIsRetakeDialogOpen(false);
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

  const gridColumnsClass = isAssistantOpen
    ? 'xl:grid-cols-[minmax(280px,0.85fr)_minmax(380px,1.25fr)_minmax(330px,1fr)]'
    : 'xl:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.6fr)]';

  return (
    <>
      <main className="mx-auto max-w-[1640px] px-4 py-6 sm:px-6">
        {/* Top Bar: Problem Selector, Timer, Retake, Evaluate */}
        <section className="mb-5 flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <h1 className="text-base font-semibold text-slate-100">
                AI-Assisted Coding (Vibe Coding)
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

        {/* 3-Pane Responsive Workspace */}
        <div className={`grid grid-cols-1 gap-4 ${gridColumnsClass}`}>
          {/* Left Pane: Problem Details & Edge Cases Checklist */}
          <section className="flex max-h-[640px] flex-col gap-5 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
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
              </div>
              <h2 className="mt-3 text-lg font-bold text-slate-100">{activeChallenge.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                {activeChallenge.problemStatement}
              </p>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Function Signature
              </h3>
              <pre className="mt-1.5 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-indigo-200">
                <code>{activeChallenge.functionSignature}</code>
              </pre>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Constraints
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                {activeChallenge.constraints.map((constraint) => (
                  <li key={constraint} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" />
                    <span className="font-mono text-[11px] leading-relaxed">{constraint}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Edge Cases Checklist
                </h3>
                <span className="font-mono text-[11px] text-slate-500">
                  {problemSession.checkedEdgeCases.length}/{activeChallenge.edgeCases.length}
                </span>
              </div>
              <div className="mt-2 space-y-2">
                {activeChallenge.edgeCases.map((edgeCase, idx) => {
                  const checked = problemSession.checkedEdgeCases.includes(idx);
                  return (
                    <button
                      key={`${activeChallenge.id}-edge-${idx}`}
                      type="button"
                      onClick={() => handleToggleEdgeCase(idx)}
                      aria-pressed={checked}
                      className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left text-xs transition-colors ${
                        checked
                          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                          : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : (
                        <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                      )}
                      <span className={checked ? 'line-through opacity-80' : ''}>{edgeCase}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/50">
              <button
                type="button"
                onClick={() => setShowReferenceApproach((prev) => !prev)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:text-slate-100"
              >
                <span>Reference Approach</span>
                {showReferenceApproach ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>
              {showReferenceApproach && (
                <div className="border-t border-slate-800 px-3.5 py-3 text-xs leading-relaxed text-slate-400">
                  {activeChallenge.referenceApproach}
                </div>
              )}
            </div>
          </section>

          {/* Center Pane: Read-Only Boilerplate + Editable Monaco Editor */}
          <section className="flex h-[580px] flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 xl:h-[640px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                {(['cpp', 'java'] as const).map((lang) => {
                  const isActive = problemSession.language === lang;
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
                      {lang === 'cpp' ? 'C++' : 'Java'}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                {!isAssistantOpen && (
                  <button
                    type="button"
                    onClick={() => setIsAssistantOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/25"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Show Coding Assistant
                  </button>
                )}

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
                  Reset Starter Code
                </button>
              </div>
            </div>

            {/* Collapsible Read-Only Struct / Driver Boilerplate */}
            {activeChallenge.readOnlyBoilerplate && (
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70">
                <button
                  type="button"
                  onClick={() => setShowBoilerplate((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-2 px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-slate-200"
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
                  <pre className="max-h-36 overflow-auto border-t border-slate-800 bg-slate-950 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-slate-400">
                    <code>{activeChallenge.readOnlyBoilerplate}</code>
                  </pre>
                )}
              </div>
            )}

            <div className="flex items-center justify-between px-1 text-[11px]">
              <span className="font-medium text-emerald-300">
                Modify or complete the below code as needed...
              </span>
              <span className="font-mono text-slate-500">
                {problemSession.language === 'cpp' ? 'C++' : 'Java'}
              </span>
            </div>

            <div className="min-h-0 flex-1">
              <CodeEditor
                key={`${activeProblemMeta.problemKey}-${problemSession.language}`}
                value={currentCode}
                onChange={handleCodeChange}
                language={problemSession.language}
                height="100%"
              />
            </div>
          </section>

          {/* Right Pane: Your Coding Assistant */}
          {isAssistantOpen && (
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
              onHideAssistant={() => setIsAssistantOpen(false)}
            />
          )}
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
        description={`Your current ${problemSession.language === 'cpp' ? 'C++' : 'Java'} editable code for this problem will be replaced with the original starter template.`}
        confirmLabel="Reset Code"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmResetStarterCode}
        onCancel={() => setIsResetCodeDialogOpen(false)}
      />

      <ConfirmDialog
        isOpen={isRetakeDialogOpen}
        title="Give test again from scratch?"
        description="This will start a fresh 45-minute timer and clear your current code edits, edge-case checks, chat history, and token counter for this problem. Past evaluated attempts remain saved in your Dashboard."
        confirmLabel="Give Test Again"
        cancelLabel="Continue Current Attempt"
        variant="warning"
        onConfirm={performGiveTestAgain}
        onCancel={() => setIsRetakeDialogOpen(false)}
      />
    </>
  );
}
