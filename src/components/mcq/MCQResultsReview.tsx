import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  MinusCircle,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { formatSecondsMMSS } from '../../hooks/useTimer';
import type { MCQQuestion } from '../../types';
import {
  CATEGORY_BADGE_CLASSES,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  OPTION_LETTERS,
  computeMCQScore,
} from './mcqUtils';

type ReviewFilter = 'all' | 'incorrect' | 'correct' | 'unanswered';

interface MCQResultsReviewProps {
  questions: readonly MCQQuestion[];
  answers: Record<string, number>;
  durationSeconds: number;
  timedOut: boolean;
  onRetake: () => void;
}

export function MCQResultsReview({
  questions,
  answers,
  durationSeconds,
  timedOut,
  onRetake,
}: MCQResultsReviewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const summary = useMemo(() => computeMCQScore(questions, answers), [questions, answers]);

  const filteredQuestions = useMemo(() => {
    return questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => {
        const selected = answers[question.id];
        if (filter === 'correct') return selected === question.correctIndex;
        if (filter === 'incorrect') return selected !== undefined && selected !== question.correctIndex;
        if (filter === 'unanswered') return selected === undefined;
        return true;
      });
  }, [questions, answers, filter]);

  const scoreAccent =
    summary.percentage >= 80
      ? 'text-emerald-400'
      : summary.percentage >= 50
        ? 'text-amber-400'
        : 'text-rose-400';

  const filterTabs: readonly { id: ReviewFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: summary.totalQuestions },
    { id: 'incorrect', label: 'Incorrect', count: summary.incorrectCount },
    { id: 'correct', label: 'Correct', count: summary.correctCount },
    { id: 'unanswered', label: 'Unanswered', count: summary.unansweredCount },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Score Summary Banner */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <Trophy className="h-3.5 w-3.5" />
                Assessment Submitted (Locked)
              </span>
              {timedOut && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Auto-submitted on timeout
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                Time taken: {formatSecondsMMSS(durationSeconds)}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              MCQ Practice Results
            </h1>
            <p className="text-sm text-slate-400">
              Your attempt has been saved locally to your Dashboard history. Review every question
              and explanation below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="text-left sm:text-right">
              <div className={`text-4xl font-bold tabular-nums ${scoreAccent}`}>
                {summary.correctCount}
                <span className="text-xl font-medium text-slate-500">
                  {' '}
                  / {summary.totalQuestions}
                </span>
              </div>
              <div className="mt-1 text-sm font-medium text-slate-300">
                {summary.percentage}% Accuracy
              </div>
            </div>
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              <RotateCcw className="h-4 w-4" />
              Retake Assessment
            </button>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {CATEGORY_ORDER.map((category) => {
            const cat = summary.categoryScores[category];
            const pct = cat.total > 0 ? Math.round((cat.correct / cat.total) * 100) : 0;
            const barColor =
              pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500';
            return (
              <div
                key={category}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE_CLASSES[category]}`}
                  >
                    {CATEGORY_LABELS[category]}
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-slate-200">
                    {cat.correct}/{cat.total} ({pct}%)
                  </span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Review Filter Bar */}
      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-100">Detailed Review &amp; Explanations</h2>
          <div className="flex flex-wrap gap-2">
            {filterTabs.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                      : 'border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Review Question Cards */}
        <div className="mt-4 space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
              No questions match this filter.
            </div>
          ) : (
            filteredQuestions.map(({ question, index }) => {
              const selected = answers[question.id];
              const isCorrect = selected === question.correctIndex;
              const isUnanswered = selected === undefined;

              return (
                <article
                  key={question.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-400">
                        Q{index + 1}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${CATEGORY_BADGE_CLASSES[question.category]}`}
                      >
                        {CATEGORY_LABELS[question.category]}
                      </span>
                    </div>

                    {isUnanswered ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                        <MinusCircle className="h-3.5 w-3.5 text-slate-400" />
                        Unanswered
                      </span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Correct
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-medium text-rose-300">
                        <XCircle className="h-3.5 w-3.5" />
                        Incorrect
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-base font-medium leading-relaxed text-slate-100">
                    {question.question}
                  </p>

                  {question.codeSnippet && (
                    <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200 sm:text-sm">
                      <code>{question.codeSnippet}</code>
                    </pre>
                  )}

                  <div className="mt-4 space-y-2">
                    {question.options.map((option, optIdx) => {
                      const isCorrectOption = optIdx === question.correctIndex;
                      const isUserSelection = optIdx === selected;

                      let optionClass =
                        'border-slate-800 bg-slate-950/40 text-slate-400';
                      if (isCorrectOption) {
                        optionClass =
                          'border-emerald-500/50 bg-emerald-500/10 text-emerald-200';
                      } else if (isUserSelection) {
                        optionClass =
                          'border-rose-500/50 bg-rose-500/10 text-rose-200';
                      }

                      return (
                        <div
                          key={`${question.id}-opt-${optIdx}`}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-sm ${optionClass}`}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="font-mono text-xs font-semibold opacity-80">
                              {OPTION_LETTERS[optIdx]}.
                            </span>
                            <span>{option}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] font-semibold">
                            {isCorrectOption && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-300">
                                Correct Answer
                              </span>
                            )}
                            {isUserSelection && !isCorrectOption && (
                              <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-rose-300">
                                Your Answer
                              </span>
                            )}
                            {isUserSelection && isCorrectOption && (
                              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-300">
                                Your Answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 rounded-lg border border-indigo-500/20 bg-indigo-500/5 p-3.5 text-sm text-slate-300">
                    <span className="font-semibold text-indigo-300">Explanation: </span>
                    {question.explanation}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}
