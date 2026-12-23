import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bug,
  CheckSquare,
  Clock,
  KeyRound,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { debugBank, mcqBank } from '../data';
import { formatSecondsMMSS } from '../hooks/useTimer';
import type { AppSettings, NavTab, ProgressState } from '../types';
import { getActiveModeLabel } from '../utils/validators';

interface DashboardProps {
  progress: ProgressState;
  settings: AppSettings;
  onSelectTab: (tab: NavTab) => void;
  onOpenSettings: () => void;
}

type HistoryFilter = 'all' | 'mcq' | 'debug' | 'ai-coding';

interface UnifiedAttemptItem {
  id: string;
  kind: 'mcq' | 'debug' | 'ai-coding';
  timestamp: number;
  title: string;
  subtitle: string;
  metric: string;
  metricTone: 'emerald' | 'amber' | 'rose' | 'indigo';
}

function formatDateTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleString();
  }
}

export function Dashboard({ progress, settings, onSelectTab, onOpenSettings }: DashboardProps) {
  const [historyFilter, setHistoryFilter] = useState<HistoryFilter>('all');
  const mode = getActiveModeLabel(settings);

  const stats = useMemo(() => {
    const mcqAttempts = progress.mcqAttempts;
    const debugAttempts = progress.debugAttempts;
    const aiAttempts = progress.aiCodingAttempts;

    const avgMcqPct =
      mcqAttempts.length > 0
        ? Math.round(
            mcqAttempts.reduce((sum, a) => {
              const pct = a.totalQuestions > 0 ? (a.correctCount / a.totalQuestions) * 100 : 0;
              return sum + pct;
            }, 0) / mcqAttempts.length,
          )
        : null;

    const uniqueDebugCompleted = new Set(debugAttempts.map((a) => a.challengeId)).size;

    const avgDimensions =
      aiAttempts.length > 0
        ? {
            aiLiteracy:
              Math.round(
                (aiAttempts.reduce((s, a) => s + a.score.aiLiteracy, 0) / aiAttempts.length) * 10,
              ) / 10,
            promptQuality:
              Math.round(
                (aiAttempts.reduce((s, a) => s + a.score.promptQuality, 0) / aiAttempts.length) *
                  10,
              ) / 10,
            problemSolving:
              Math.round(
                (aiAttempts.reduce((s, a) => s + a.score.problemSolving, 0) / aiAttempts.length) *
                  10,
              ) / 10,
            reviewAndAdapt:
              Math.round(
                (aiAttempts.reduce((s, a) => s + a.score.reviewAndAdapt, 0) / aiAttempts.length) *
                  10,
              ) / 10,
          }
        : null;

    const avgAiOverall = avgDimensions
      ? Math.round(
          ((avgDimensions.aiLiteracy +
            avgDimensions.promptQuality +
            avgDimensions.problemSolving +
            avgDimensions.reviewAndAdapt) /
            4) *
            10,
        ) / 10
      : null;

    const totalSessions = mcqAttempts.length + debugAttempts.length + aiAttempts.length;

    return {
      avgMcqPct,
      mcqCount: mcqAttempts.length,
      uniqueDebugCompleted,
      debugTotal: debugBank.length,
      debugCount: debugAttempts.length,
      avgDimensions,
      avgAiOverall,
      aiCount: aiAttempts.length,
      totalSessions,
    };
  }, [progress]);

  const unifiedHistory = useMemo<UnifiedAttemptItem[]>(() => {
    const items: UnifiedAttemptItem[] = [];

    for (const attempt of progress.mcqAttempts) {
      const pct =
        attempt.totalQuestions > 0
          ? Math.round((attempt.correctCount / attempt.totalQuestions) * 100)
          : 0;
      let breakdownText = `Time taken: ${formatSecondsMMSS(attempt.durationSeconds)}`;
      if (attempt.sectionScores) {
        const ai = attempt.sectionScores.AI_LITERACY;
        const tech = attempt.sectionScores.TECHNICAL_ASSESSMENT;
        breakdownText += ` • AI Literacy ${ai.correct}/${ai.total}, Technical ${tech.correct}/${tech.total}`;
      } else if (attempt.categoryScores) {
        const ai = attempt.categoryScores.AI_LITERACY;
        const cs = attempt.categoryScores.CORE_CS;
        const ps = attempt.categoryScores.PSEUDOCODE;
        if (ai && cs && ps) {
          breakdownText += ` • AI ${ai.correct}/${ai.total}, CS ${cs.correct}/${cs.total}, Pseudo ${ps.correct}/${ps.total}`;
        }
      }
      items.push({
        id: attempt.id,
        kind: 'mcq',
        timestamp: attempt.completedAt,
        title: `MCQ Assessment (${attempt.totalQuestions} Questions)`,
        subtitle: breakdownText,
        metric: `${attempt.correctCount}/${attempt.totalQuestions} (${pct}%)`,
        metricTone: pct >= 80 ? 'emerald' : pct >= 50 ? 'amber' : 'rose',
      });
    }

    for (const attempt of progress.debugAttempts) {
      items.push({
        id: attempt.id,
        kind: 'debug',
        timestamp: attempt.completedAt,
        title: attempt.title,
        subtitle: `${attempt.language === 'c' ? 'C' : attempt.language === 'cpp' ? 'C++' : 'Java'} • ${
          attempt.revealedDiff ? 'Diff viewed' : 'Solved without diff'
        }${attempt.usedHint ? ' • Hint used' : ''}`,
        metric: attempt.revealedDiff ? 'Completed (Diff)' : 'Completed Solo',
        metricTone: attempt.revealedDiff ? 'indigo' : 'emerald',
      });
    }

    for (const attempt of progress.aiCodingAttempts) {
      const avg =
        Math.round(
          ((attempt.score.aiLiteracy +
            attempt.score.promptQuality +
            attempt.score.problemSolving +
            attempt.score.reviewAndAdapt) /
            4) *
            10,
        ) / 10;
      items.push({
        id: attempt.id,
        kind: 'ai-coding',
        timestamp: attempt.completedAt,
        title: attempt.title,
        subtitle: `${attempt.language === 'cpp' ? 'C++' : 'Java'} • ${attempt.tokensUsed.toLocaleString()}/2,000 tokens`,
        metric: `${avg} / 10`,
        metricTone: avg >= 7.5 ? 'emerald' : avg >= 5 ? 'amber' : 'rose',
      });
    }

    return items.sort((a, b) => b.timestamp - a.timestamp);
  }, [progress]);

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'all') {
      return unifiedHistory;
    }
    return unifiedHistory.filter((item) => item.kind === historyFilter);
  }, [unifiedHistory, historyFilter]);

  const metricClasses: Record<UnifiedAttemptItem['metricTone'], string> = {
    emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    rose: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    indigo: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  };

  const kindMeta: Record<UnifiedAttemptItem['kind'], { label: string; badge: string }> = {
    mcq: {
      label: 'MCQ',
      badge: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    },
    debug: {
      label: 'Debugging',
      badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    },
    'ai-coding': {
      label: 'AI Coding',
      badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    },
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                Capgemini Exceller 2027 Readiness
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  mode.isLive
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${mode.isLive ? 'bg-emerald-400' : 'bg-amber-400'}`}
                />
                {mode.label}
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                {settings.preferredLanguage === 'cpp' ? 'C++' : 'Java'} default
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
              Practice Dashboard
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-400 sm:text-base">
              Track your timed MCQ accuracy, debugging completions, and AI-assisted prompt scores.
              All records stay strictly in your browser&apos;s{' '}
              <code className="font-mono text-xs text-slate-300">localStorage</code>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {!mode.isLive && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-sm font-medium text-amber-200 transition-colors hover:bg-amber-500/20"
              >
                <KeyRound className="h-4 w-4" />
                Add BYOK Key
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelectTab('mcq')}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500"
            >
              Start MCQ Practice
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* KPI Stat Cards */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Average MCQ Score</span>
            <CheckSquare className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-3 text-3xl font-bold tabular-nums text-slate-100">
            {stats.avgMcqPct !== null ? `${stats.avgMcqPct}%` : '—'}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {stats.mcqCount > 0
              ? `Across ${stats.mcqCount} attempt${stats.mcqCount === 1 ? '' : 's'} (${mcqBank.length} Qs each)`
              : 'No MCQ attempts yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Debugging Completed</span>
            <Bug className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-3 text-3xl font-bold tabular-nums text-slate-100">
            {stats.uniqueDebugCompleted}
            <span className="text-lg font-medium text-slate-500"> / {stats.debugTotal}</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {stats.debugCount > 0
              ? `${stats.debugCount} total completion${stats.debugCount === 1 ? '' : 's'} logged`
              : 'No challenges completed yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Avg AI Prompt Score</span>
            <Sparkles className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3 text-3xl font-bold tabular-nums text-slate-100">
            {stats.avgAiOverall !== null ? `${stats.avgAiOverall}` : '—'}
            {stats.avgAiOverall !== null && (
              <span className="text-lg font-medium text-slate-500"> / 10</span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {stats.aiCount > 0
              ? `Across ${stats.aiCount} evaluated session${stats.aiCount === 1 ? '' : 's'}`
              : 'No AI sessions evaluated yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Total Practice Sessions</span>
            <Layers className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-3 text-3xl font-bold tabular-nums text-slate-100">
            {stats.totalSessions}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {stats.totalSessions > 0
              ? 'Stored locally in this browser'
              : 'Start any module below'}
          </p>
        </div>
      </section>

      {/* Module Quick Launch Cards */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onSelectTab('mcq')}
          className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/55 p-5 text-left transition-colors hover:border-sky-500/40 hover:bg-slate-900"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-sky-500/25 bg-sky-500/10 text-sky-400">
                <CheckSquare className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" /> 45 min
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-100 group-hover:text-sky-300">
              MCQ Practice
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              40 timed questions across AI Literacy (20) and Technical Assessment (20).
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-sky-400">
            Launch module <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('debug')}
          className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/55 p-5 text-left transition-colors hover:border-amber-500/40 hover:bg-slate-900"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
                <Bug className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" /> 20 min
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-100 group-hover:text-amber-300">
              Debugging Arena
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {debugBank.length} C, C++ &amp; Java bug hunts with side-by-side diff viewer.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-amber-400">
            Launch module <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('ai-coding')}
          className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/55 p-5 text-left transition-colors hover:border-emerald-500/40 hover:bg-slate-900"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" /> 45 min
              </span>
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-100 group-hover:text-emerald-300">
              AI-Assisted Coding
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              7 coding problems with guided assistant &amp; 2,000-token budget.
            </p>
          </div>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
            Launch module <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </section>

      {/* AI Dimensions Breakdown + History */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
        {/* AI Rubric Averages */}
        <section className="h-fit rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-slate-100">AI-Assisted Rubric Averages</h2>
          </div>

          {stats.avgDimensions ? (
            <div className="mt-4 space-y-4">
              {(
                [
                  { label: 'AI Literacy', value: stats.avgDimensions.aiLiteracy },
                  { label: 'Prompt Quality', value: stats.avgDimensions.promptQuality },
                  { label: 'Problem-Solving', value: stats.avgDimensions.problemSolving },
                  { label: 'Review & Adapt', value: stats.avgDimensions.reviewAndAdapt },
                ] as const
              ).map((item) => {
                const pct = Math.max(0, Math.min(100, item.value * 10));
                const barColor =
                  item.value >= 7.5
                    ? 'bg-emerald-500'
                    : item.value >= 5
                      ? 'bg-amber-500'
                      : 'bg-rose-500';
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-300">{item.label}</span>
                      <span className="font-mono font-semibold tabular-nums text-slate-100">
                        {item.value} / 10
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-5 text-center">
              <TrendingUp className="mx-auto h-7 w-7 text-slate-600" />
              <p className="mt-2 text-xs font-medium text-slate-300">No evaluations yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Complete an AI-Assisted Coding session to see your 4-dimension averages.
              </p>
            </div>
          )}
        </section>

        {/* Attempt History */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-100">Saved Attempt History</h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${unifiedHistory.length})` },
                  { id: 'mcq', label: `MCQ (${stats.mcqCount})` },
                  { id: 'debug', label: `Debug (${stats.debugCount})` },
                  { id: 'ai-coding', label: `AI (${stats.aiCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryFilter(tab.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    historyFilter === tab.id
                      ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/40 px-6 py-12 text-center">
              <Layers className="mx-auto h-8 w-8 text-slate-600" />
              <h3 className="mt-3 text-sm font-semibold text-slate-200">
                {unifiedHistory.length === 0
                  ? 'No practice attempts recorded yet'
                  : 'No attempts match this filter'}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                {unifiedHistory.length === 0
                  ? 'Take the 25-minute MCQ Practice, solve a Debugging Arena challenge, or evaluate an AI-Assisted Coding session to populate your history.'
                  : 'Switch filters above to view attempts from other modules.'}
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-800/80 overflow-hidden rounded-xl border border-slate-800 bg-slate-950/40">
              {filteredHistory.map((item) => {
                const meta = kindMeta[item.kind];
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                        <span className="truncate text-sm font-medium text-slate-100">
                          {item.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{item.subtitle}</p>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1">
                      <span
                        className={`rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums ${metricClasses[item.metricTone]}`}
                      >
                        {item.metric}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatDateTime(item.timestamp)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
