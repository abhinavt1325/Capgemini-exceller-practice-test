import {
  AlertTriangle,
  CheckCircle2,
  EyeOff,
  Loader2,
  Sparkles,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import type { RunTestsSummary, TestCaseStatus } from '../utils/codeRunner';

interface TestResultsDrawerProps {
  summary: RunTestsSummary | null;
  isRunning: boolean;
  isVerifyingAI: boolean;
  onVerifyWithAI: () => void;
  onClose: () => void;
}

const STATUS_BADGE: Record<TestCaseStatus, { classes: string; icon: typeof CheckCircle2 }> = {
  PASS: {
    classes: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
    icon: CheckCircle2,
  },
  FAIL: {
    classes: 'border-rose-500/35 bg-rose-500/15 text-rose-300',
    icon: XCircle,
  },
  ERROR: {
    classes: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
    icon: AlertTriangle,
  },
};

export function TestResultsDrawer({
  summary,
  isRunning,
  isVerifyingAI,
  onVerifyWithAI,
  onClose,
}: TestResultsDrawerProps) {
  if (!summary && !isRunning && !isVerifyingAI) {
    return null;
  }

  return (
    <div className="mt-2 overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/95">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <Terminal className="h-3.5 w-3.5 text-indigo-400" />
          <span className="text-xs font-semibold text-slate-200">Test Results</span>

          {isRunning && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-sky-300">
              <Loader2 className="h-3 w-3 animate-spin" />
              Running via Piston…
            </span>
          )}

          {isVerifyingAI && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-indigo-300">
              <Loader2 className="h-3 w-3 animate-spin" />
              Verifying with AI…
            </span>
          )}

          {summary && !isRunning && !isVerifyingAI && (
            <>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  summary.passedCount === summary.totalCount && summary.totalCount > 0
                    ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                    : 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                }`}
              >
                {summary.passedCount} / {summary.totalCount} Passed
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                {summary.engine === 'ai' ? 'AI Verified' : 'Piston Live'}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close test results"
          className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Body */}
      <div className="max-h-72 space-y-2.5 overflow-y-auto p-3.5">
        {summary?.serviceError && (
          <div className="flex flex-col justify-between gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p className="leading-relaxed">{summary.serviceError}</p>
            </div>
            {summary.canVerifyWithAI && (
              <button
                type="button"
                onClick={onVerifyWithAI}
                disabled={isVerifyingAI}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Verify with AI
              </button>
            )}
          </div>
        )}

        {summary?.compileError && (
          <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-3">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-rose-300">
              Compiler Error (stderr)
            </div>
            <pre className="max-h-32 overflow-auto whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-rose-200">
              {summary.compileError}
            </pre>
          </div>
        )}

        {summary?.results.map((tc) => {
          const meta = STATUS_BADGE[tc.status];
          const Icon = meta.icon;
          return (
            <div
              key={`tc-${tc.index}`}
              className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-200">Test Case {tc.index + 1}</span>
                  {tc.isHidden && (
                    <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                      <EyeOff className="h-2.5 w-2.5" />
                      Hidden
                    </span>
                  )}
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${meta.classes}`}
                >
                  <Icon className="h-3 w-3" />
                  {tc.status}
                </span>
              </div>

              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="rounded border border-slate-800 bg-slate-950 p-2">
                  <div className="mb-0.5 text-[10px] font-semibold uppercase text-slate-500">
                    Input
                  </div>
                  <pre className="max-h-16 overflow-auto whitespace-pre-wrap font-mono text-[11px] text-slate-300">
                    {tc.input || '(empty)'}
                  </pre>
                </div>
                <div className="rounded border border-slate-800 bg-slate-950 p-2">
                  <div className="mb-0.5 text-[10px] font-semibold uppercase text-slate-500">
                    Expected Output
                  </div>
                  <pre className="max-h-16 overflow-auto whitespace-pre-wrap font-mono text-[11px] text-emerald-300">
                    {tc.expectedOutput}
                  </pre>
                </div>
                <div className="rounded border border-slate-800 bg-slate-950 p-2">
                  <div className="mb-0.5 text-[10px] font-semibold uppercase text-slate-500">
                    Actual Output
                  </div>
                  <pre
                    className={`max-h-16 overflow-auto whitespace-pre-wrap font-mono text-[11px] ${
                      tc.status === 'PASS' ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {tc.actualOutput || '(no output)'}
                  </pre>
                </div>
              </div>

              {tc.stderr && !summary.compileError && (
                <pre className="mt-2 overflow-auto whitespace-pre-wrap rounded border border-amber-500/25 bg-amber-500/5 px-2.5 py-1.5 font-mono text-[11px] text-amber-200">
                  {tc.stderr}
                </pre>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
