import { AlertTriangle, Award, RotateCcw, Sparkles } from 'lucide-react';
import type { EvaluationScore } from '../types';

interface EvaluationSummaryCardProps {
  score: EvaluationScore;
  source: 'live' | 'mock';
  warning: string | null;
  tokensUsed: number;
  problemTitle: string;
  onStartNewSession: () => void;
}

const DIMENSIONS: readonly {
  key: 'aiLiteracy' | 'promptQuality' | 'problemSolving' | 'reviewAndAdapt';
  label: string;
  description: string;
}[] = [
  {
    key: 'aiLiteracy',
    label: 'AI Literacy',
    description: 'Token discipline & knowing when/how to use AI',
  },
  {
    key: 'promptQuality',
    label: 'Prompt Quality',
    description: 'Clarity, specificity, and constraints provided',
  },
  {
    key: 'problemSolving',
    label: 'Problem-Solving',
    description: 'Decomposition, complexity, and edge-case thinking',
  },
  {
    key: 'reviewAndAdapt',
    label: 'Review & Adapt',
    description: 'Verifying suggestions and iterating on code',
  },
];

export function EvaluationSummaryCard({
  score,
  source,
  warning,
  tokensUsed,
  problemTitle,
  onStartNewSession,
}: EvaluationSummaryCardProps) {
  const avgScore =
    Math.round(
      ((score.aiLiteracy + score.promptQuality + score.problemSolving + score.reviewAndAdapt) / 4) *
        10,
    ) / 10;

  return (
    <section className="mb-6 rounded-2xl border border-indigo-500/35 bg-slate-900/90 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/35 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-300">
              <Award className="h-3.5 w-3.5" />
              Session Evaluation Complete
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                source === 'live'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {source === 'live' ? 'Live AI Grade' : 'Local Heuristic Fallback'}
            </span>
            <span className="font-mono text-xs text-slate-400">
              {tokensUsed.toLocaleString()} / 2,000 tokens
            </span>
          </div>
          <h2 className="mt-2.5 text-xl font-bold text-slate-100">{problemTitle}</h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-3xl font-bold tabular-nums text-indigo-300">
              {avgScore}
              <span className="text-base font-medium text-slate-500"> / 10</span>
            </div>
            <div className="text-xs text-slate-400">Overall Average</div>
          </div>
          <button
            type="button"
            onClick={onStartNewSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Attempt
          </button>
        </div>
      </div>

      {warning && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>{warning}</span>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DIMENSIONS.map((dim) => {
          const val = score[dim.key];
          const pct = Math.max(0, Math.min(100, val * 10));
          const barColor =
            val >= 8 ? 'bg-emerald-500' : val >= 5 ? 'bg-amber-500' : 'bg-rose-500';
          return (
            <div key={dim.key} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">{dim.label}</span>
                <span className="font-mono text-sm font-bold tabular-nums text-slate-100">
                  {val}/10
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">{dim.description}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-300">
        <span className="font-semibold text-indigo-300">Feedback: </span>
        {score.feedback}
      </div>
    </section>
  );
}
