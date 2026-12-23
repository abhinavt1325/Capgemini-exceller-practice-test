import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  MinusCircle,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { formatSecondsMMSS } from '../../hooks/useTimer';
import type { MCQQuestion, MCQSection } from '../../types';
import {
  OPTION_LETTERS,
  SECTION_META,
  SECTION_ORDER,
  TOPICS_BY_SECTION,
  computeMCQScore,
} from './mcqUtils';

type ReviewFilter = 'all' | 'incorrect' | 'correct' | 'unanswered';
type SectionFilter = 'all' | MCQSection;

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
  const [statusFilter, setStatusFilter] = useState<ReviewFilter>('all');
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');

  const summary = useMemo(() => computeMCQScore(questions, answers), [questions, answers]);

  const filteredQuestions = useMemo(() => {
    return questions
      .map((question, index) => ({ question, index }))
      .filter(({ question }) => {
        if (sectionFilter !== 'all' && question.section !== sectionFilter) {
          return false;
        }
        const selected = answers[question.id];
        if (statusFilter === 'correct') return selected === question.correctIndex;
        if (statusFilter === 'incorrect') {
          return selected !== undefined && selected !== question.correctIndex;
        }
        if (statusFilter === 'unanswered') return selected === undefined;
        return true;
      });
  }, [questions, answers, statusFilter, sectionFilter]);

  const scoreAccent =
    summary.percentage >= 80
      ? 'text-emerald-400'
      : summary.percentage >= 50
        ? 'text-amber-400'
        : 'text-rose-400';

  const statusTabs: readonly { id: ReviewFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: summary.totalQuestions },
    { id: 'incorrect', label: 'Incorrect', count: summary.incorrectCount },
    { id: 'correct', label: 'Correct', count: summary.correctCount },
    { id: 'unanswered', label: 'Unanswered', count: summary.unansweredCount },
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Submitted Top Header Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 px-5 py-3">
        <span className="text-sm font-medium text-slate-300">
          MCQ Assessment Complete • {summary.correctCount}/{summary.totalQuestions} (
          {summary.percentage}%)
        </span>
        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/25"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Give Test Again
        </button>
      </div>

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
              Your attempt has been saved locally to your Dashboard history. Inspect your section
              scores, 8-topic breakdown, and detailed explanations below.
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
                {summary.percentage}% Total Accuracy
              </div>
            </div>
            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              <RotateCcw className="h-4 w-4" />
              Give Test Again
            </button>
          </div>
        </div>

        {/* Section 1 & Section 2 Score Cards + 8-Topic Accuracy Breakdown */}
        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {SECTION_ORDER.map((section) => {
            const meta = SECTION_META[section];
            const sec = summary.sectionScores[section];
            const secPct = sec.total > 0 ? Math.round((sec.correct / sec.total) * 100) : 0;
            const secBarColor =
              secPct >= 80 ? 'bg-emerald-500' : secPct >= 50 ? 'bg-amber-500' : 'bg-rose-500';

            return (
              <div
                key={section}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {meta.number}.
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <span className="text-base font-bold tabular-nums text-slate-100">
                    {sec.correct} / {sec.total}{' '}
                    <span className="text-xs font-medium text-slate-400">({secPct}%)</span>
                  </span>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${secBarColor}`}
                    style={{ width: `${secPct}%` }}
                  />
                </div>

                {/* 4 Topic Bars within this Section */}
                <div className="mt-5 space-y-3 border-t border-slate-800/80 pt-4">
                  {TOPICS_BY_SECTION[section].map((topic) => {
                    const t = summary.topicScores[topic];
                    const tPct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
                    const tBarColor =
                      tPct >= 80 ? 'bg-emerald-500' : tPct >= 50 ? 'bg-amber-500' : 'bg-rose-500';
                    return (
                      <div key={topic}>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className="text-slate-300">{topic}</span>
                          <span className="shrink-0 font-mono font-semibold tabular-nums text-slate-200">
                            {t.correct}/{t.total} ({tPct}%)
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${tBarColor}`}
                            style={{ width: `${tPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Review Filter Bar */}
      <section className="mt-8">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <h2 className="text-lg font-semibold text-slate-100">Detailed Review &amp; Explanations</h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-800 bg-slate-900 p-1">
              {(
                [
                  { id: 'all', label: 'All Sections' },
                  { id: 'AI_LITERACY', label: '01. AI Literacy' },
                  { id: 'TECHNICAL_ASSESSMENT', label: '02. Technical' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSectionFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    sectionFilter === tab.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {statusTabs.map((tab) => {
                const isActive = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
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
        </div>

        {/* Review Question Cards */}
        <div className="mt-4 space-y-4">
          {filteredQuestions.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-400">
              No questions match these filters.
            </div>
          ) : (
            filteredQuestions.map(({ question, index }) => {
              const selected = answers[question.id];
              const isCorrect = selected === question.correctIndex;
              const isUnanswered = selected === undefined;
              const secMeta = SECTION_META[question.section];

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
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${secMeta.badgeClass}`}
                      >
                        {secMeta.number}. {secMeta.shortLabel}
                      </span>
                      <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-xs text-slate-300">
                        {question.topic}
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

                  {question.scenario && question.scenarioGroup && (
                    <div className="mt-4 rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-3.5 text-xs leading-relaxed text-slate-300">
                      <div className="mb-1 flex items-center gap-1.5 font-semibold text-indigo-300">
                        <BookOpen className="h-3.5 w-3.5" />
                        Refer to the following scenario and respond to the questions that follow.
                      </div>
                      <p>{question.scenario}</p>
                    </div>
                  )}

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

                      let optionClass = 'border-slate-800 bg-slate-950/40 text-slate-400';
                      if (isCorrectOption) {
                        optionClass = 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200';
                      } else if (isUserSelection) {
                        optionClass = 'border-rose-500/50 bg-rose-500/10 text-rose-200';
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
