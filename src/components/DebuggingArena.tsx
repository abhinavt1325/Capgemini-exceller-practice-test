import { useCallback, useMemo, useRef, useState } from 'react';
import {
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Code2,
  Eye,
  GitCompareArrows,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
} from 'lucide-react';
import { STORAGE_KEYS } from '../constants/storage';
import { debugBank } from '../data';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTimer } from '../hooks/useTimer';
import type {
  DebugAttemptRecord,
  DebugBugInfo,
  DebugChallenge,
  DebugChallengeSession,
  DebugCodeVariant,
  DebugLanguage,
  DebugSessionState,
  SupportedLanguage,
} from '../types';
import { isValidDebugSession } from '../utils/validators';
import { CodeEditor } from './CodeEditor';
import { ConfirmDialog } from './ConfirmDialog';
import { LineDiffViewer } from './LineDiffViewer';
import { TestResultsDrawer } from './TestResultsDrawer';
import { runCodeWithPiston, verifyCodeWithAI } from '../utils/codeRunner';
import type { RunTestsSummary } from '../utils/codeRunner';
import type { AppSettings } from '../types';

const DEBUG_DURATION_SECONDS = 20 * 60;

const LANG_LABELS: Record<DebugLanguage, string> = {
  c: 'C',
  cpp: 'C++',
  java: 'Java',
};

const WORKFLOW_STEPS = ['1. Review', '2. Identify', '3. Fix', '4. Validate'] as const;

const BUG_TYPE_STYLES: Record<DebugBugInfo['type'], string> = {
  logic: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  runtime: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
  syntax: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
};

function getAvailableLanguages(challenge: DebugChallenge): DebugLanguage[] {
  if (challenge.variants) {
    const order: DebugLanguage[] = ['c', 'cpp', 'java'];
    const available = order.filter((lang) => Boolean(challenge.variants?.[lang]));
    if (available.length > 0) {
      return available;
    }
  }
  return [challenge.language];
}

function getChallengeVariant(
  challenge: DebugChallenge,
  language: DebugLanguage,
): DebugCodeVariant {
  const found = challenge.variants?.[language];
  if (found) {
    return found;
  }
  return {
    readOnlyBoilerplate: challenge.readOnlyBoilerplate ?? '',
    buggyCode: challenge.buggyCode,
    fixedCode: challenge.fixedCode,
    bugs: challenge.bugs,
  };
}

function resolveChallengeLanguage(
  challenge: DebugChallenge,
  preferred: DebugLanguage,
): DebugLanguage {
  const available = getAvailableLanguages(challenge);
  return available.includes(preferred) ? preferred : available[0];
}

function createDefaultChallengeSession(
  challenge: DebugChallenge,
  preferredLanguage: DebugLanguage,
): DebugChallengeSession {
  const language = resolveChallengeLanguage(challenge, preferredLanguage);
  const variant = getChallengeVariant(challenge, language);
  return {
    language,
    code: variant.buggyCode,
    codeByLanguage: { [language]: variant.buggyCode },
    startedAt: null,
    endTimestamp: null,
    usedHint: false,
    revealedDiff: false,
    completed: false,
    timedOut: false,
  };
}

type RightPanelView = 'editor' | 'diff';
type DifficultyFilter = 'all' | 'Easy' | 'Medium' | 'Hard';

interface DebuggingArenaProps {
  preferredLanguage: SupportedLanguage;
  settings: AppSettings;
  onRecordAttempt: (attempt: DebugAttemptRecord) => void;
}

export function DebuggingArena({
  preferredLanguage,
  settings,
  onRecordAttempt,
}: DebuggingArenaProps) {
  const initialState: DebugSessionState = useMemo(
    () => ({
      selectedChallengeId: debugBank[0].id,
      challenges: {},
    }),
    [],
  );

  const [session, setSession] = useLocalStorage<DebugSessionState>(
    STORAGE_KEYS.DEBUG_SESSION,
    initialState,
    isValidDebugSession,
  );
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [rightView, setRightView] = useState<RightPanelView>('editor');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showBoilerplate, setShowBoilerplate] = useState<boolean>(true);
  const [isRevealDialogOpen, setIsRevealDialogOpen] = useState(false);
  const [isResetCodeDialogOpen, setIsResetCodeDialogOpen] = useState(false);
  const [isRetakeDialogOpen, setIsRetakeDialogOpen] = useState(false);
  const [testSummary, setTestSummary] = useState<RunTestsSummary | null>(null);
  const [isRunningTests, setIsRunningTests] = useState(false);
  const [isVerifyingAI, setIsVerifyingAI] = useState(false);

  const activeChallenge =
    debugBank.find((c) => c.id === session.selectedChallengeId) ?? debugBank[0];
  const challengeEntry =
    session.challenges[activeChallenge.id] ??
    createDefaultChallengeSession(activeChallenge, preferredLanguage);

  const availableLanguages = getAvailableLanguages(activeChallenge);
  const activeLanguage = resolveChallengeLanguage(activeChallenge, challengeEntry.language);
  const activeVariant = getChallengeVariant(activeChallenge, activeLanguage);
  const currentCode =
    challengeEntry.codeByLanguage?.[activeLanguage] ??
    (challengeEntry.language === activeLanguage ? challengeEntry.code : activeVariant.buggyCode);

  const activeChallengeRef = useRef(activeChallenge);
  activeChallengeRef.current = activeChallenge;
  const challengeEntryRef = useRef(challengeEntry);
  challengeEntryRef.current = challengeEntry;

  const updateChallengeEntry = useCallback(
    (
      challengeId: string,
      updater: (prev: DebugChallengeSession) => DebugChallengeSession,
    ) => {
      const challenge = debugBank.find((c) => c.id === challengeId);
      if (!challenge) {
        return;
      }
      setSession((prev) => {
        const current =
          prev.challenges[challengeId] ??
          createDefaultChallengeSession(challenge, preferredLanguage);
        return {
          ...prev,
          challenges: {
            ...prev.challenges,
            [challengeId]: updater(current),
          },
        };
      });
    },
    [preferredLanguage, setSession],
  );

  const handleTimerExpire = useCallback(() => {
    const ch = activeChallengeRef.current;
    const entry = challengeEntryRef.current;
    if (entry.endTimestamp === null || entry.timedOut || entry.completed) {
      return;
    }
    updateChallengeEntry(ch.id, (prev) => ({
      ...prev,
      timedOut: true,
    }));
  }, [updateChallengeEntry]);

  const timer = useTimer({
    endTimestamp:
      challengeEntry.endTimestamp !== null && !challengeEntry.completed
        ? challengeEntry.endTimestamp
        : null,
    onExpire: handleTimerExpire,
  });

  const handleSelectChallenge = (challengeId: string) => {
    setSession((prev) => ({ ...prev, selectedChallengeId: challengeId }));
    setRightView('editor');
    setShowHint(false);
    setTestSummary(null);
  };

  const handleSelectLanguage = (nextLang: DebugLanguage) => {
    if (!availableLanguages.includes(nextLang)) {
      return;
    }
    const nextVariant = getChallengeVariant(activeChallenge, nextLang);
    updateChallengeEntry(activeChallenge.id, (prev) => {
      const existing = prev.codeByLanguage?.[nextLang] ?? nextVariant.buggyCode;
      return {
        ...prev,
        language: nextLang,
        code: existing,
        codeByLanguage: {
          ...prev.codeByLanguage,
          [nextLang]: existing,
        },
      };
    });
    setRightView('editor');
  };

  const handleStartTimer = () => {
    const now = Date.now();
    updateChallengeEntry(activeChallenge.id, (prev) => ({
      ...prev,
      startedAt: now,
      endTimestamp: now + DEBUG_DURATION_SECONDS * 1000,
      timedOut: false,
    }));
  };

  const performRetake = () => {
    const now = Date.now();
    const freshVariant = getChallengeVariant(activeChallenge, activeLanguage);
    updateChallengeEntry(activeChallenge.id, () => ({
      language: activeLanguage,
      code: freshVariant.buggyCode,
      codeByLanguage: { [activeLanguage]: freshVariant.buggyCode },
      startedAt: now,
      endTimestamp: now + DEBUG_DURATION_SECONDS * 1000,
      usedHint: false,
      revealedDiff: false,
      completed: false,
      timedOut: false,
    }));
    setRightView('editor');
    setShowHint(false);
    setTestSummary(null);
    setIsRetakeDialogOpen(false);
  };

  const handleRunTests = async () => {
    setRightView('editor');
    setIsRunningTests(true);
    setTestSummary(null);
    try {
      const result = await runCodeWithPiston(
        activeLanguage,
        activeVariant.readOnlyBoilerplate,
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
        activeVariant.readOnlyBoilerplate,
        currentCode,
        activeChallenge.testCases,
      );
      setTestSummary(result);
    } finally {
      setIsVerifyingAI(false);
    }
  };

  const handleGiveTestAgainClick = () => {
    if (timer.isRunning && !challengeEntry.completed) {
      setIsRetakeDialogOpen(true);
    } else {
      performRetake();
    }
  };

  const handleCodeChange = (nextCode: string) => {
    updateChallengeEntry(activeChallenge.id, (prev) => ({
      ...prev,
      code: nextCode,
      codeByLanguage: {
        ...prev.codeByLanguage,
        [activeLanguage]: nextCode,
      },
    }));
  };

  const handleToggleHint = () => {
    const nextShow = !showHint;
    setShowHint(nextShow);
    if (nextShow && !challengeEntry.usedHint) {
      updateChallengeEntry(activeChallenge.id, (prev) => ({
        ...prev,
        usedHint: true,
      }));
    }
  };

  const confirmRevealDiff = () => {
    updateChallengeEntry(activeChallenge.id, (prev) => ({
      ...prev,
      revealedDiff: true,
    }));
    setRightView('diff');
    setIsRevealDialogOpen(false);
  };

  const handleRevealDiffClick = () => {
    if (challengeEntry.revealedDiff) {
      setRightView('diff');
      return;
    }
    if (timer.isRunning) {
      setIsRevealDialogOpen(true);
    } else {
      confirmRevealDiff();
    }
  };

  const confirmResetCode = () => {
    updateChallengeEntry(activeChallenge.id, (prev) => ({
      ...prev,
      code: activeVariant.buggyCode,
      codeByLanguage: {
        ...prev.codeByLanguage,
        [activeLanguage]: activeVariant.buggyCode,
      },
    }));
    setRightView('editor');
    setIsResetCodeDialogOpen(false);
  };

  const handleMarkCompleted = () => {
    const now = Date.now();
    updateChallengeEntry(activeChallenge.id, (prev) => ({
      ...prev,
      completed: true,
      revealedDiff: true,
    }));
    onRecordAttempt({
      id: `dbg-${activeChallenge.id}-${now}`,
      challengeId: activeChallenge.id,
      title: activeChallenge.title,
      language: activeLanguage,
      completedAt: now,
      revealedDiff: challengeEntry.revealedDiff,
      usedHint: challengeEntry.usedHint,
    });
  };

  const visibleChallenges = useMemo(() => {
    if (difficultyFilter === 'all') {
      return debugBank;
    }
    return debugBank.filter((c) => c.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const bugTypeCounts = useMemo(() => {
    const counts: Partial<Record<DebugBugInfo['type'], number>> = {};
    for (const bug of activeVariant.bugs) {
      counts[bug.type] = (counts[bug.type] ?? 0) + 1;
    }
    return Object.entries(counts) as [DebugBugInfo['type'], number][];
  }, [activeVariant.bugs]);

  const activeWorkflowStep = challengeEntry.completed
    ? 3
    : challengeEntry.revealedDiff
      ? 3
      : currentCode !== activeVariant.buggyCode
        ? 2
        : challengeEntry.usedHint
          ? 1
          : 0;

  const timerTone = challengeEntry.completed
    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
    : challengeEntry.timedOut
      ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
      : timer.isRunning && timer.remainingSeconds <= 180
        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
        : 'border-slate-700 bg-slate-900 text-slate-100';

  const isTimerStarted = challengeEntry.endTimestamp !== null;

  return (
    <>
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Subtle 4-Step Workflow Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/50 px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
            {WORKFLOW_STEPS.map((label, idx) => {
              const isCurrent = idx === activeWorkflowStep;
              const isDone = idx < activeWorkflowStep;
              return (
                <div key={label} className="flex items-center gap-1.5 sm:gap-2.5">
                  <span
                    className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                      isCurrent
                        ? 'bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-500/40'
                        : isDone
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </span>
                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <ChevronRight className="h-3 w-3 text-slate-700" />
                  )}
                </div>
              );
            })}
          </div>
          <span className="text-[11px] text-slate-500">
            Aon / Capgemini Debugging Format • 20 min per challenge
          </span>
        </div>

        {/* Challenge Selector Bar */}
        <section className="mb-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bug className="h-4 w-4 text-amber-400" />
              <h1 className="text-base font-semibold text-slate-100">Debugging Arena</h1>
              <span className="hidden text-xs text-slate-500 sm:inline">
                • {debugBank.length} challenges (C / C++ / Java)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 p-1">
              {(['all', 'Hard', 'Medium', 'Easy'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setDifficultyFilter(tab)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    difficultyFilter === tab
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab === 'all' ? `All (${debugBank.length})` : tab}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {visibleChallenges.map((challenge) => {
              const isSelected = challenge.id === activeChallenge.id;
              const entry = session.challenges[challenge.id];
              const langs = getAvailableLanguages(challenge);
              return (
                <button
                  key={challenge.id}
                  type="button"
                  onClick={() => handleSelectChallenge(challenge.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-500/15 text-slate-100'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold sm:text-sm">
                      {challenge.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                        {langs.map((l) => LANG_LABELS[l]).join(' / ')}
                      </span>
                      <span
                        className={
                          challenge.difficulty === 'Hard'
                            ? 'text-rose-400'
                            : challenge.difficulty === 'Medium'
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                        }
                      >
                        {challenge.difficulty}
                      </span>
                    </div>
                  </div>
                  {entry?.completed && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Challenge Toolbar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-base font-semibold text-slate-100">{activeChallenge.title}</h2>
            <span
              className={`rounded-md border px-2 py-0.5 text-xs font-medium ${
                activeChallenge.difficulty === 'Hard'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                  : activeChallenge.difficulty === 'Medium'
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                    : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              }`}
            >
              {activeChallenge.difficulty}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isTimerStarted ? (
              <div
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold tabular-nums ${timerTone}`}
              >
                <Clock className="h-4 w-4" />
                <span>
                  {challengeEntry.completed
                    ? 'Completed'
                    : challengeEntry.timedOut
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
                Start 20-Min Timer
              </button>
            )}

            {(challengeEntry.completed || challengeEntry.timedOut || isTimerStarted) && (
              <button
                type="button"
                onClick={handleGiveTestAgainClick}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/25"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Give Test Again
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleRunTests()}
              disabled={isRunningTests || isVerifyingAI}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {isRunningTests ? 'Running…' : 'Run Tests'}
            </button>

            <button
              type="button"
              onClick={handleMarkCompleted}
              disabled={challengeEntry.completed}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-500/20 disabled:text-emerald-300"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {challengeEntry.completed ? 'Marked Completed' : 'Mark Completed'}
            </button>
          </div>
        </div>

        {/* Split-Screen Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)]">
          {/* Left Panel */}
          <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Problem Statement
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">
                  {activeChallenge.problemStatement}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Sample Input
                  </div>
                  <pre className="mt-1.5 overflow-x-auto font-mono text-xs text-slate-200">
                    {activeChallenge.sampleInput}
                  </pre>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Sample Output
                  </div>
                  <pre className="mt-1.5 overflow-x-auto font-mono text-xs text-emerald-300">
                    {activeChallenge.sampleOutput}
                  </pre>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Bug Types Present ({activeVariant.bugs.length} total in{' '}
                  {LANG_LABELS[activeLanguage]})
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {bugTypeCounts.map(([type, count]) => (
                    <span
                      key={type}
                      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium capitalize ${BUG_TYPE_STYLES[type]}`}
                    >
                      {type} bug{count > 1 ? `s (${count})` : ''}
                    </span>
                  ))}
                </div>
              </div>

              {showHint && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-sm text-amber-200">
                  <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                    <Lightbulb className="h-3.5 w-3.5" />
                    Hint
                  </div>
                  <p className="mt-1.5 leading-relaxed">{activeChallenge.hint}</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={handleToggleHint}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/20"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>

              <button
                type="button"
                onClick={handleRevealDiffClick}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-300 transition-colors hover:bg-indigo-500/25"
              >
                <Eye className="h-3.5 w-3.5" />
                {challengeEntry.revealedDiff ? 'View Fix Diff' : 'Reveal Fix Diff'}
              </button>
            </div>
          </section>

          {/* Right Panel: Language Selector, Read-Only Boilerplate, Monaco Editor, Diff */}
          <section className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                  {(['c', 'cpp', 'java'] as const).map((lang) => {
                    const isSupported = availableLanguages.includes(lang);
                    const isActive = activeLanguage === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        disabled={!isSupported}
                        onClick={() => handleSelectLanguage(lang)}
                        aria-pressed={isActive}
                        title={
                          isSupported
                            ? `Switch to ${LANG_LABELS[lang]}`
                            : `${LANG_LABELS[lang]} not available for this classic challenge`
                        }
                        className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                          isActive
                            ? 'bg-indigo-600 text-white'
                            : isSupported
                              ? 'text-slate-400 hover:text-slate-200'
                              : 'cursor-not-allowed text-slate-600 opacity-50'
                        }`}
                      >
                        {LANG_LABELS[lang]}
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1">
                  <button
                    type="button"
                    onClick={() => setRightView('editor')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      rightView === 'editor'
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    Editor
                  </button>
                  <button
                    type="button"
                    onClick={handleRevealDiffClick}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      rightView === 'diff'
                        ? 'bg-slate-700 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <GitCompareArrows className="h-3.5 w-3.5" />
                    Reveal Fix Diff
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (currentCode !== activeVariant.buggyCode) {
                    setIsResetCodeDialogOpen(true);
                  }
                }}
                disabled={currentCode === activeVariant.buggyCode}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Code
              </button>
            </div>

            {rightView === 'editor' ? (
              <div className="space-y-3">
                {/* Collapsible Read-Only Boilerplate */}
                {activeVariant.readOnlyBoilerplate && (
                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/70">
                    <button
                      type="button"
                      onClick={() => setShowBoilerplate((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-900 hover:text-slate-200"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                        <span>Read-only code below... (driver &amp; input boilerplate)</span>
                      </span>
                      {showBoilerplate ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                    {showBoilerplate && (
                      <pre className="max-h-44 overflow-auto border-t border-slate-800 bg-slate-950 px-4 py-3 font-mono text-xs leading-relaxed text-slate-400">
                        <code>{activeVariant.readOnlyBoilerplate}</code>
                      </pre>
                    )}
                  </div>
                )}

                {/* Editable Function Section */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between px-1 text-xs">
                    <span className="font-medium text-emerald-300">
                      Modify or complete the below code as needed...
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {LANG_LABELS[activeLanguage]}
                    </span>
                  </div>
                  <CodeEditor
                    key={`${activeChallenge.id}-${activeLanguage}`}
                    value={currentCode}
                    onChange={handleCodeChange}
                    language={activeLanguage}
                    height="360px"
                  />
                </div>

                <TestResultsDrawer
                  summary={testSummary}
                  isRunning={isRunningTests}
                  isVerifyingAI={isVerifyingAI}
                  onVerifyWithAI={() => void handleVerifyWithAI()}
                  onClose={() => setTestSummary(null)}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <LineDiffViewer
                  original={activeVariant.buggyCode}
                  modified={activeVariant.fixedCode}
                  originalLabel="buggyCode"
                  modifiedLabel="fixedCode"
                  defaultMode="split"
                />

                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Bug Breakdown ({activeVariant.bugs.length})
                  </h3>
                  {activeVariant.bugs.map((bug, idx) => (
                    <div
                      key={`${activeChallenge.id}-${activeLanguage}-bug-${idx}`}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-sm"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold text-slate-200">
                          Line {bug.line}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-medium capitalize ${BUG_TYPE_STYLES[bug.type]}`}
                        >
                          {bug.type}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                        {bug.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <ConfirmDialog
        isOpen={isRevealDialogOpen}
        title="Reveal the exact bug fix diff?"
        description="Your 20-minute timer is still running. Revealing the side-by-side fix diff will show every buggy line and explanation, and record that the diff was viewed on this attempt."
        confirmLabel="Reveal Fix Diff"
        cancelLabel="Keep Debugging"
        variant="warning"
        onConfirm={confirmRevealDiff}
        onCancel={() => setIsRevealDialogOpen(false)}
      />

      <ConfirmDialog
        isOpen={isResetCodeDialogOpen}
        title="Reset code back to buggyCode?"
        description={`Your current ${LANG_LABELS[activeLanguage]} edits for this challenge will be replaced with the original buggy starter code.`}
        confirmLabel="Reset Code"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmResetCode}
        onCancel={() => setIsResetCodeDialogOpen(false)}
      />

      <ConfirmDialog
        isOpen={isRetakeDialogOpen}
        title="Restart this debugging challenge?"
        description="Giving the test again will reset the 20-minute timer and clear your current code edits, hint state, and diff view for this challenge. Completed past attempts stay saved in your Dashboard."
        confirmLabel="Give Test Again"
        cancelLabel="Continue Current Attempt"
        variant="warning"
        onConfirm={performRetake}
        onCancel={() => setIsRetakeDialogOpen(false)}
      />
    </>
  );
}
