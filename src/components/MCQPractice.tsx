import { useCallback, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { STORAGE_KEYS } from '../constants/storage';
import { mcqBank } from '../data';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTimer } from '../hooks/useTimer';
import type { MCQAttemptRecord, MCQSection, MCQSessionState } from '../types';
import { isValidMCQSession } from '../utils/validators';
import { ConfirmDialog } from './ConfirmDialog';
import { MCQResultsReview } from './mcq/MCQResultsReview';
import {
  MCQ_DURATION_SECONDS,
  OPTION_LETTERS,
  SECTION_META,
  SECTION_ORDER,
  TOPICS_BY_SECTION,
  computeMCQScore,
} from './mcq/mcqUtils';

const INITIAL_SESSION: MCQSessionState = {
  status: 'idle',
  attemptId: null,
  startedAt: null,
  endTimestamp: null,
  submittedAt: null,
  timedOut: false,
  currentIndex: 0,
  answers: {},
  markedIds: [],
  visitedIds: [],
};

interface MCQPracticeProps {
  onRecordAttempt: (attempt: MCQAttemptRecord) => void;
}

export function MCQPractice({ onRecordAttempt }: MCQPracticeProps) {
  const [session, setSession] = useLocalStorage<MCQSessionState>(
    STORAGE_KEYS.MCQ_SESSION,
    INITIAL_SESSION,
    isValidMCQSession,
  );
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false);
  const [isRetakeDialogOpen, setIsRetakeDialogOpen] = useState(false);

  const sessionRef = useRef(session);
  sessionRef.current = session;
  const recordedAttemptIdsRef = useRef<Set<string>>(new Set());

  const finalizeSubmission = useCallback(
    (timedOut: boolean) => {
      const current = sessionRef.current;
      if (current.status !== 'in_progress') {
        return;
      }

      const submittedAt = Date.now();
      const attemptId = current.attemptId ?? `mcq-${submittedAt}`;
      const durationSeconds = current.startedAt
        ? Math.min(
            MCQ_DURATION_SECONDS,
            Math.max(1, Math.round((submittedAt - current.startedAt) / 1000)),
          )
        : MCQ_DURATION_SECONDS;

      const summary = computeMCQScore(mcqBank, current.answers);

      const nextSession: MCQSessionState = {
        ...current,
        status: 'submitted',
        attemptId,
        submittedAt,
        timedOut,
      };
      sessionRef.current = nextSession;
      setSession(nextSession);
      setIsSubmitDialogOpen(false);

      if (!recordedAttemptIdsRef.current.has(attemptId)) {
        recordedAttemptIdsRef.current.add(attemptId);
        onRecordAttempt({
          id: attemptId,
          completedAt: submittedAt,
          totalQuestions: summary.totalQuestions,
          correctCount: summary.correctCount,
          sectionScores: summary.sectionScores,
          topicScores: summary.topicScores,
          durationSeconds,
        });
      }
    },
    [onRecordAttempt, setSession],
  );

  const handleTimerExpire = useCallback(() => {
    finalizeSubmission(true);
  }, [finalizeSubmission]);

  const timer = useTimer({
    endTimestamp: session.status === 'in_progress' ? session.endTimestamp : null,
    onExpire: handleTimerExpire,
  });

  const handleStartAssessment = () => {
    const now = Date.now();
    const firstQuestionId = mcqBank[0]?.id;
    setIsRetakeDialogOpen(false);
    setSession({
      status: 'in_progress',
      attemptId: `mcq-${now}`,
      startedAt: now,
      endTimestamp: now + MCQ_DURATION_SECONDS * 1000,
      submittedAt: null,
      timedOut: false,
      currentIndex: 0,
      answers: {},
      markedIds: [],
      visitedIds: firstQuestionId ? [firstQuestionId] : [],
    });
  };

  const navigateToQuestion = (nextIndex: number) => {
    const bounded = Math.max(0, Math.min(mcqBank.length - 1, nextIndex));
    const questionId = mcqBank[bounded]?.id;
    setSession((prev) => {
      const nextVisited =
        questionId && !prev.visitedIds.includes(questionId)
          ? [...prev.visitedIds, questionId]
          : prev.visitedIds;
      return {
        ...prev,
        currentIndex: bounded,
        visitedIds: nextVisited,
      };
    });
  };

  const handleSwitchSection = (targetSection: MCQSection) => {
    const currentQ = mcqBank[Math.max(0, Math.min(mcqBank.length - 1, session.currentIndex))];
    if (currentQ?.section === targetSection) {
      return;
    }
    const firstIndexInSection = mcqBank.findIndex((q) => q.section === targetSection);
    if (firstIndexInSection !== -1) {
      navigateToQuestion(firstIndexInSection);
    }
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (session.status !== 'in_progress') {
      return;
    }
    setSession((prev) => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: optionIndex },
      visitedIds: prev.visitedIds.includes(questionId)
        ? prev.visitedIds
        : [...prev.visitedIds, questionId],
    }));
  };

  const handleResetChoice = (questionId: string) => {
    if (session.status !== 'in_progress') {
      return;
    }
    setSession((prev) => {
      if (prev.answers[questionId] === undefined) {
        return prev;
      }
      const nextAnswers = { ...prev.answers };
      delete nextAnswers[questionId];
      return { ...prev, answers: nextAnswers };
    });
  };

  const handleToggleMarkForReview = (questionId: string) => {
    if (session.status !== 'in_progress') {
      return;
    }
    setSession((prev) => {
      const isMarked = prev.markedIds.includes(questionId);
      return {
        ...prev,
        markedIds: isMarked
          ? prev.markedIds.filter((id) => id !== questionId)
          : [...prev.markedIds, questionId],
      };
    });
  };

  const stats = useMemo(() => {
    const markedSet = new Set(session.markedIds);
    const visitedSet = new Set(session.visitedIds);

    const bySection: Record<MCQSection, { attempted: number; total: number }> = {
      AI_LITERACY: { attempted: 0, total: 0 },
      TECHNICAL_ASSESSMENT: { attempted: 0, total: 0 },
    };

    let answered = 0;
    let marked = 0;
    let unvisited = 0;

    for (const q of mcqBank) {
      bySection[q.section].total += 1;
      const isAns = session.answers[q.id] !== undefined;
      if (isAns) {
        answered += 1;
        bySection[q.section].attempted += 1;
      }
      if (markedSet.has(q.id)) {
        marked += 1;
      }
      if (!visitedSet.has(q.id) && !isAns) {
        unvisited += 1;
      }
    }

    return {
      answered,
      unanswered: mcqBank.length - answered,
      marked,
      unvisited,
      markedSet,
      visitedSet,
      bySection,
    };
  }, [session.answers, session.markedIds, session.visitedIds]);

  // ─── Intro View ────────────────────────────────────────────────────────────
  if (session.status === 'idle') {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <Clock className="h-3.5 w-3.5" />
            Capgemini Exceller Technical Module • 45-Minute Assessment
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
            MCQ Practice Test
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            40 scenario-based enterprise questions split across two sections with a 45:00 countdown
            timer. Your progress and timer persist automatically in{' '}
            <code className="font-mono text-xs text-slate-300">localStorage</code> across refreshes
            and tab switches.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {SECTION_ORDER.map((section) => {
              const meta = SECTION_META[section];
              const count = mcqBank.filter((q) => q.section === section).length;
              return (
                <div
                  key={section}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                    >
                      {meta.number}. {meta.label}
                    </span>
                    <span className="font-mono text-sm font-bold text-slate-100">
                      {count} Questions
                    </span>
                  </div>
                  <ul className="mt-3.5 space-y-1.5 text-xs text-slate-400">
                    {TOPICS_BY_SECTION[section].map((topic) => (
                      <li key={topic} className="flex items-center justify-between gap-2">
                        <span>{topic}</span>
                        <span className="font-mono text-[11px] text-slate-500">5 Qs</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <ul className="mt-6 space-y-2 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                Switch freely between <strong>01. AI Literacy</strong> and{' '}
                <strong>02. Technical Assessment</strong> using the left section sidebar.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>45:00 countdown timer, 40 total questions, no negative marking.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                On submit or timeout, answers lock and show total score (/40), section scores
                (/20), and 8-topic accuracy breakdown with explanations.
              </span>
            </li>
          </ul>

          <div className="mt-8">
            <button
              type="button"
              onClick={handleStartAssessment}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              <Play className="h-4 w-4" />
              Start 45-Min Assessment
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ─── Submitted / Review View ───────────────────────────────────────────────
  if (session.status === 'submitted') {
    const durationSeconds =
      session.startedAt && session.submittedAt
        ? Math.min(
            MCQ_DURATION_SECONDS,
            Math.max(1, Math.round((session.submittedAt - session.startedAt) / 1000)),
          )
        : MCQ_DURATION_SECONDS;

    return (
      <MCQResultsReview
        questions={mcqBank}
        answers={session.answers}
        durationSeconds={durationSeconds}
        timedOut={session.timedOut}
        onRetake={handleStartAssessment}
      />
    );
  }

  // ─── Active Quiz View ──────────────────────────────────────────────────────
  const safeIndex = Math.max(0, Math.min(mcqBank.length - 1, session.currentIndex));
  const currentQuestion = mcqBank[safeIndex];
  const activeSection = currentQuestion.section;
  const activeSectionMeta = SECTION_META[activeSection];
  const selectedOption = session.answers[currentQuestion.id];
  const isMarkedForReview = stats.markedSet.has(currentQuestion.id);

  const activeSectionQuestions = mcqBank
    .map((q, globalIndex) => ({ question: q, globalIndex }))
    .filter(({ question }) => question.section === activeSection);
  const localIndex = activeSectionQuestions.findIndex(
    ({ globalIndex }) => globalIndex === safeIndex,
  );

  const scenarioGroupItems = currentQuestion.scenarioGroup
    ? mcqBank.filter((q) => q.scenarioGroup === currentQuestion.scenarioGroup)
    : [];
  const scenarioGroupPosition = currentQuestion.scenarioGroup
    ? scenarioGroupItems.findIndex((q) => q.id === currentQuestion.id) + 1
    : 0;

  const timerTone =
    timer.remainingSeconds <= 60
      ? 'border-rose-500/40 bg-rose-500/15 text-rose-300 animate-pulse'
      : timer.remainingSeconds <= 300
        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
        : 'border-slate-700 bg-slate-900 text-slate-100';

  return (
    <>
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Assessment Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-base font-semibold text-slate-100 sm:text-lg">MCQ Practice</h1>
            <span className="text-sm text-slate-400">
              {activeSectionMeta.number}. {activeSectionMeta.label} • Question{' '}
              <strong className="text-slate-200">{localIndex + 1}</strong> of{' '}
              {activeSectionQuestions.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 font-mono text-sm font-semibold tabular-nums ${timerTone}`}
              aria-live="off"
              title="Time remaining"
            >
              <Clock className="h-4 w-4" />
              <span>{timer.formattedTime}</span>
            </div>

            <button
              type="button"
              onClick={() => setIsRetakeDialogOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Give Test Again
            </button>

            <button
              type="button"
              onClick={() => setIsSubmitDialogOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              <Send className="h-4 w-4" />
              Submit Test
            </button>
          </div>
        </div>

        {/* 3-Column Layout: Left Section Sidebar | Question Card | Right Palette */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr_290px]">
          {/* Left Section Sidebar */}
          <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900/75 p-4 lg:sticky lg:top-24">
            <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Sections
            </h2>
            <div className="mt-3 space-y-2.5">
              {SECTION_ORDER.map((section) => {
                const meta = SECTION_META[section];
                const secStat = stats.bySection[section];
                const isActive = section === activeSection;
                const pct =
                  secStat.total > 0 ? Math.round((secStat.attempted / secStat.total) * 100) : 0;

                return (
                  <button
                    key={section}
                    type="button"
                    onClick={() => handleSwitchSection(section)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-full rounded-xl border p-3.5 text-left transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isActive
                        ? 'border-indigo-500 bg-indigo-500/15 text-slate-100 shadow-sm'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="text-xs font-semibold leading-snug">
                      {meta.number}. {meta.label}
                    </div>
                    <div className="mt-1.5 font-mono text-[11px] text-slate-400">
                      {secStat.attempted} / {secStat.total} attempted
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isActive ? 'bg-indigo-400' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border-t border-slate-800 pt-3.5 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <span>Total Attempted</span>
                <span className="font-mono font-semibold text-slate-200">
                  {stats.answered} / {mcqBank.length}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span>Marked for Review</span>
                <span className="font-mono font-semibold text-amber-300">{stats.marked}</span>
              </div>
            </div>
          </aside>

          {/* Center: Question Card */}
          <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${activeSectionMeta.badgeClass}`}
                  >
                    {activeSectionMeta.number}. {activeSectionMeta.label}
                  </span>
                  <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-300">
                    {currentQuestion.topic}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleMarkForReview(currentQuestion.id)}
                  aria-pressed={isMarkedForReview}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    isMarkedForReview
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {isMarkedForReview ? 'Marked for Review' : 'Mark for Review'}
                </button>
              </div>

              {/* Linked Scenario Banner */}
              {currentQuestion.scenario && currentQuestion.scenarioGroup && (
                <div className="mt-5 rounded-xl border border-indigo-500/35 bg-indigo-500/10 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300 sm:text-sm">
                      <BookOpen className="h-4 w-4 shrink-0" />
                      <span>
                        Refer to the following scenario and respond to the questions that follow.
                      </span>
                    </div>
                    {scenarioGroupItems.length > 1 && (
                      <span className="rounded-full border border-indigo-500/30 bg-indigo-950/60 px-2.5 py-0.5 font-mono text-[11px] font-medium text-indigo-200">
                        Scenario Q{scenarioGroupPosition} of {scenarioGroupItems.length}
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                    {currentQuestion.scenario}
                  </p>
                </div>
              )}

              <h2 className="mt-5 text-lg font-medium leading-relaxed text-slate-100 sm:text-xl">
                <span className="mr-2 font-mono text-sm font-semibold text-indigo-400">
                  Q{localIndex + 1}.
                </span>
                {currentQuestion.question}
              </h2>

              {currentQuestion.codeSnippet && (
                <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200 sm:text-sm">
                  <code>{currentQuestion.codeSnippet}</code>
                </pre>
              )}

              {/* Radio Options */}
              <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
                {currentQuestion.options.map((option, optIdx) => {
                  const isSelected = selectedOption === optIdx;
                  return (
                    <button
                      key={`${currentQuestion.id}-opt-${optIdx}`}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                      className={`flex w-full items-start gap-3.5 rounded-xl border p-4 text-left transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-500/15 text-slate-100 shadow-sm'
                          : 'border-slate-700/80 bg-slate-950/50 text-slate-300 hover:border-slate-600 hover:bg-slate-800/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold ${
                          isSelected
                            ? 'border-indigo-400 bg-indigo-500 text-white'
                            : 'border-slate-600 bg-slate-900 text-slate-400'
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="text-sm leading-relaxed sm:text-[15px]">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Reset Link / Button Beneath Radio Options */}
              <div className="mt-4 flex items-center">
                <button
                  type="button"
                  onClick={() => handleResetChoice(currentQuestion.id)}
                  disabled={selectedOption === undefined}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 underline-offset-4 transition-colors hover:text-indigo-300 hover:underline disabled:cursor-not-allowed disabled:text-slate-600 disabled:no-underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Bottom Navigation */}
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-800 pt-5">
              <button
                type="button"
                onClick={() => navigateToQuestion(safeIndex - 1)}
                disabled={safeIndex === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => navigateToQuestion(safeIndex + 1)}
                disabled={safeIndex === mcqBank.length - 1}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </section>

          {/* Right: Question Palette (scoped to active section) */}
          <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-100">
                {activeSectionMeta.shortLabel} Palette
              </h2>
              <span className="font-mono text-xs text-slate-400">
                {stats.bySection[activeSection].attempted}/{activeSectionQuestions.length}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {activeSectionQuestions.map(({ question: q, globalIndex }, idx) => {
                const isCurrent = globalIndex === safeIndex;
                const isAnswered = session.answers[q.id] !== undefined;
                const isMarked = stats.markedSet.has(q.id);
                const isVisited = stats.visitedSet.has(q.id);

                let tileStyle =
                  'border-slate-800 bg-slate-950 text-slate-500 hover:border-slate-600';
                if (isMarked) {
                  tileStyle =
                    'border-amber-500/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30';
                } else if (isAnswered) {
                  tileStyle =
                    'border-emerald-500/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30';
                } else if (isVisited) {
                  tileStyle =
                    'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-slate-500';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => navigateToQuestion(globalIndex)}
                    aria-label={`${activeSectionMeta.label} question ${idx + 1}${isCurrent ? ' (current)' : ''}${isMarked ? ' (marked for review)' : ''}${isAnswered ? ' (answered)' : ''}`}
                    className={`relative flex h-10 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 ${tileStyle} ${
                      isCurrent ? 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-900' : ''
                    }`}
                  >
                    {idx + 1}
                    {isMarked && isAnswered && (
                      <span
                        className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-emerald-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Color Legend */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-slate-800 pt-4 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <span className="h-3.5 w-3.5 rounded border border-emerald-500/60 bg-emerald-500/20" />
                <span>Answered ({stats.answered})</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="h-3.5 w-3.5 rounded border border-amber-500/60 bg-amber-500/20" />
                <span>Marked ({stats.marked})</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <span className="h-3.5 w-3.5 rounded border border-slate-800 bg-slate-950" />
                <span>Unvisited ({stats.unvisited})</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="h-3.5 w-3.5 rounded border border-indigo-400 bg-slate-900 ring-1 ring-indigo-400" />
                <span>Current (Q{localIndex + 1})</span>
              </div>
            </div>

            {stats.unanswered > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>
                  {stats.unanswered} of {mcqBank.length} question
                  {stats.unanswered === 1 ? '' : 's'} still unanswered overall.
                </span>
              </div>
            )}
          </aside>
        </div>
      </main>

      <ConfirmDialog
        isOpen={isSubmitDialogOpen}
        title={
          stats.unanswered > 0
            ? `Submit with ${stats.unanswered} unanswered question${stats.unanswered === 1 ? '' : 's'}?`
            : 'Submit MCQ Assessment?'
        }
        description={
          stats.unanswered > 0
            ? `You have answered ${stats.answered} of ${mcqBank.length} questions (01. AI Literacy: ${stats.bySection.AI_LITERACY.attempted}/20, 02. Technical Assessment: ${stats.bySection.TECHNICAL_ASSESSMENT.attempted}/20)${stats.marked > 0 ? ` with ${stats.marked} marked for review` : ''}. Once submitted, your answers are locked and scored immediately.`
            : `All ${mcqBank.length} questions are answered${stats.marked > 0 ? ` (${stats.marked} marked for review)` : ''}. Once submitted, your answers will be locked and scored.`
        }
        confirmLabel="Submit Test"
        cancelLabel="Continue Quiz"
        variant="warning"
        onConfirm={() => finalizeSubmission(false)}
        onCancel={() => setIsSubmitDialogOpen(false)}
      />
      <ConfirmDialog
        isOpen={isRetakeDialogOpen}
        title="Restart the MCQ assessment?"
        description="You currently have an assessment in progress. Giving the test again will reset the 45-minute timer and clear all selected answers and review flags. Completed past attempts remain saved in your Dashboard."
        confirmLabel="Give Test Again"
        cancelLabel="Continue Current Attempt"
        variant="warning"
        onConfirm={handleStartAssessment}
        onCancel={() => setIsRetakeDialogOpen(false)}
      />
    </>
  );
}
