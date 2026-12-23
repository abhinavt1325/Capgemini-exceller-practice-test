import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  Play,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { STORAGE_KEYS } from '../constants/storage';
import { mcqBank } from '../data';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTimer } from '../hooks/useTimer';
import type { MCQAttemptRecord, MCQSessionState } from '../types';
import { isValidMCQSession } from '../utils/validators';
import { ConfirmDialog } from './ConfirmDialog';
import { MCQResultsReview } from './mcq/MCQResultsReview';
import {
  CATEGORY_BADGE_CLASSES,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  MCQ_DURATION_SECONDS,
  OPTION_LETTERS,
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
          categoryScores: summary.categoryScores,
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

  const handleClearChoice = (questionId: string) => {
    if (session.status !== 'in_progress') {
      return;
    }
    setSession((prev) => {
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

  const paletteStats = useMemo(() => {
    const markedSet = new Set(session.markedIds);
    const visitedSet = new Set(session.visitedIds);
    let answered = 0;
    let marked = 0;
    let unvisited = 0;

    for (const q of mcqBank) {
      if (session.answers[q.id] !== undefined) {
        answered += 1;
      }
      if (markedSet.has(q.id)) {
        marked += 1;
      }
      if (!visitedSet.has(q.id) && session.answers[q.id] === undefined) {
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
    };
  }, [session.answers, session.markedIds, session.visitedIds]);

  // ─── Intro View ────────────────────────────────────────────────────────────
  if (session.status === 'idle') {
    return (
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <Clock className="h-3.5 w-3.5" />
            Module 1 • 25-Minute Timed Assessment
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
            MCQ Practice Test
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            Simulate the Capgemini Exceller 2027 technical MCQ section. Your timer and selections
            persist automatically in <code className="font-mono text-xs text-slate-300">localStorage</code>{' '}
            if you switch tabs or refresh the page.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {CATEGORY_ORDER.map((category) => {
              const count = mcqBank.filter((q) => q.category === category).length;
              return (
                <div
                  key={category}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE_CLASSES[category]}`}
                  >
                    {CATEGORY_LABELS[category]}
                  </span>
                  <div className="mt-3 text-2xl font-bold tabular-nums text-slate-100">
                    {count}
                  </div>
                  <div className="text-xs text-slate-400">Questions</div>
                </div>
              );
            })}
          </div>

          <ul className="mt-6 space-y-2 text-sm text-slate-300">
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>20 total questions, 25:00 countdown timer, no negative marking.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                Use the Question Palette to jump between questions or flag items for review.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>
                Upon submission or timeout, answers lock and full explanations are revealed.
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
              Start 25-Min Assessment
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
  const selectedOption = session.answers[currentQuestion.id];
  const isMarkedForReview = paletteStats.markedSet.has(currentQuestion.id);

  const timerTone =
    timer.remainingSeconds <= 60
      ? 'border-rose-500/40 bg-rose-500/15 text-rose-300 animate-pulse'
      : timer.remainingSeconds <= 300
        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
        : 'border-slate-700 bg-slate-900 text-slate-100';

  const handleRequestSubmit = () => {
    setIsSubmitDialogOpen(true);
  };

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Assessment Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-base font-semibold text-slate-100 sm:text-lg">MCQ Practice</h1>
            <span className="text-sm text-slate-400">
              Question <strong className="text-slate-200">{safeIndex + 1}</strong> of{' '}
              {mcqBank.length}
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
              onClick={handleRequestSubmit}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              <Send className="h-4 w-4" />
              Submit Test
            </button>
          </div>
        </div>

        {/* Split Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          {/* Left: Question Card & Controls */}
          <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 sm:p-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${CATEGORY_BADGE_CLASSES[currentQuestion.category]}`}
                >
                  {CATEGORY_LABELS[currentQuestion.category]}
                </span>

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

              <h2 className="mt-5 text-lg font-medium leading-relaxed text-slate-100 sm:text-xl">
                <span className="mr-2 font-mono text-sm font-semibold text-indigo-400">
                  Q{safeIndex + 1}.
                </span>
                {currentQuestion.question}
              </h2>

              {currentQuestion.codeSnippet && (
                <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200 sm:text-sm">
                  <code>{currentQuestion.codeSnippet}</code>
                </pre>
              )}

              {/* Options */}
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
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold ${
                          isSelected
                            ? 'border-indigo-400 bg-indigo-500 text-white'
                            : 'border-slate-700 bg-slate-900 text-slate-400'
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="text-sm leading-relaxed sm:text-[15px]">{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Navigation */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5">
              <button
                type="button"
                onClick={() => handleClearChoice(currentQuestion.id)}
                disabled={selectedOption === undefined}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear Choice
              </button>

              <div className="flex items-center gap-2.5">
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
            </div>
          </section>

          {/* Right: Question Palette */}
          <aside className="h-fit rounded-2xl border border-slate-800 bg-slate-900/75 p-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">Question Palette</h2>
              <span className="font-mono text-xs text-slate-400">
                {paletteStats.answered}/{mcqBank.length}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {mcqBank.map((q, idx) => {
                const isCurrent = idx === safeIndex;
                const isAnswered = session.answers[q.id] !== undefined;
                const isMarked = paletteStats.markedSet.has(q.id);
                const isVisited = paletteStats.visitedSet.has(q.id);

                let tileStyle = 'border-slate-800 bg-slate-950 text-slate-500 hover:border-slate-600';
                if (isMarked) {
                  tileStyle = 'border-amber-500/60 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30';
                } else if (isAnswered) {
                  tileStyle =
                    'border-emerald-500/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30';
                } else if (isVisited) {
                  tileStyle = 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-slate-500';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => navigateToQuestion(idx)}
                    aria-label={`Question ${idx + 1}${isCurrent ? ' (current)' : ''}${isMarked ? ' (marked for review)' : ''}${isAnswered ? ' (answered)' : ''}`}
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
                <span>Answered ({paletteStats.answered})</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="h-3.5 w-3.5 rounded border border-amber-500/60 bg-amber-500/20" />
                <span>Marked ({paletteStats.marked})</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <span className="h-3.5 w-3.5 rounded border border-slate-800 bg-slate-950" />
                <span>Unvisited ({paletteStats.unvisited})</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="h-3.5 w-3.5 rounded border border-indigo-400 bg-slate-900 ring-1 ring-indigo-400" />
                <span>Current (Q{safeIndex + 1})</span>
              </div>
            </div>

            {paletteStats.unanswered > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>
                  {paletteStats.unanswered} question{paletteStats.unanswered === 1 ? '' : 's'} still
                  unanswered.
                </span>
              </div>
            )}
          </aside>
        </div>
      </main>

      <ConfirmDialog
        isOpen={isSubmitDialogOpen}
        title={
          paletteStats.unanswered > 0
            ? `Submit with ${paletteStats.unanswered} unanswered question${paletteStats.unanswered === 1 ? '' : 's'}?`
            : 'Submit MCQ Assessment?'
        }
        description={
          paletteStats.unanswered > 0
            ? `You have answered ${paletteStats.answered} of ${mcqBank.length} questions${paletteStats.marked > 0 ? ` (${paletteStats.marked} marked for review)` : ''}. Once submitted, your answers are locked and scored immediately.`
            : `All ${mcqBank.length} questions are answered${paletteStats.marked > 0 ? ` (${paletteStats.marked} marked for review)` : ''}. Once submitted, your answers will be locked and scored.`
        }
        confirmLabel="Submit Test"
        cancelLabel="Continue Quiz"
        variant="warning"
        onConfirm={() => finalizeSubmission(false)}
        onCancel={() => setIsSubmitDialogOpen(false)}
      />
    </>
  );
}
