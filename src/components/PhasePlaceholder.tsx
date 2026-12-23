import { Bug, CheckSquare, Clock, KeyRound, LayoutDashboard, Sparkles } from 'lucide-react';
import type { AppSettings, NavTab } from '../types';
import { getActiveModeLabel } from '../utils/validators';

interface PhasePlaceholderProps {
  activeTab: NavTab;
  settings: AppSettings;
  onSelectTab: (tab: NavTab) => void;
  onOpenSettings: () => void;
}

const MODULE_META: Record<
  NavTab,
  {
    badge: string;
    title: string;
    description: string;
    highlights: readonly string[];
  }
> = {
  dashboard: {
    badge: 'Phase 1 Ready • Analytics in Phase 6',
    title: 'Capgemini Exceller 2027 Practice Portal',
    description:
      'Scaffold, strict TypeScript schemas, persistent navigation, custom hooks, and BYOK Settings Modal are ready. Proceed through the build phases to unlock every practice module.',
    highlights: [
      'Zero backend required — all data stays in localStorage with versioned schemas',
      'Strict React hooks ready: useLocalStorage, useTimer (endTimestamp), and useTokenBudget',
      'Direct Gemini API and Groq API support with Mock Assistant Mode fallback',
    ],
  },
  mcq: {
    badge: 'Coming in Phase 3',
    title: 'Timed MCQ Practice',
    description:
      '25-minute technical assessment covering AI Literacy, Core CS, and Pseudocode tracing with a color-coded Question Palette and full review mode.',
    highlights: [
      '10 AI Literacy, 5 Core CS, and 5 Pseudocode questions (seeded in Phase 2)',
      'Absolute endTimestamp countdown timer resilient to refreshes and StrictMode',
      'Category breakdown and explanation review after submission',
    ],
  },
  debug: {
    badge: 'Coming in Phase 4',
    title: 'Debugging Arena',
    description:
      '20-minute hands-on debugging challenges in C++ and Java using Monaco Editor with offline fallback and line-by-line bug fix diff inspection.',
    highlights: [
      '6 realistic C++ and Java challenges (seeded in Phase 2)',
      'Show Hint toggle and guarded Reveal Bug Diff action while timer is running',
      'Exact line-diff view comparing buggyCode against fixedCode',
    ],
  },
  'ai-coding': {
    badge: 'Coming in Phase 5',
    title: 'AI-Assisted Coding Sandbox (BYOK)',
    description:
      '45-minute 3-pane algorithmic workspace with Monaco Editor, a hard 2,000-token budget meter, live Gemini/Groq BYOK integration, and 4-dimension prompt evaluation.',
    highlights: [
      'Color-coded token meter: green (<60%), amber (60–85%), red (>85%)',
      'Failed API calls never drain your token budget',
      'Evaluates AI Literacy, Prompt Quality, Problem-Solving, and Review & Adapt',
    ],
  },
};

export function PhasePlaceholder({
  activeTab,
  settings,
  onSelectTab,
  onOpenSettings,
}: PhasePlaceholderProps) {
  const meta = MODULE_META[activeTab];
  const mode = getActiveModeLabel(settings);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            {meta.badge}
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
          <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300">
            Preferred: {settings.preferredLanguage === 'cpp' ? 'C++' : 'Java'}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl">
          {meta.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400 sm:text-base">
          {meta.description}
        </p>

        <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
          {meta.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900"
          >
            <KeyRound className="h-4 w-4" />
            Configure BYOK Settings
          </button>
          {activeTab !== 'dashboard' && (
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500"
            >
              <LayoutDashboard className="h-4 w-4" />
              Back to Dashboard
            </button>
          )}
        </div>
      </div>

      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onSelectTab('mcq')}
          className="group rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-left transition-colors hover:border-indigo-500/40 hover:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-sky-500/25 bg-sky-500/10 text-sky-400">
              <CheckSquare className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" /> 25 min
            </span>
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-100 group-hover:text-indigo-300">
            MCQ Practice
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            20 timed questions across AI Literacy, Core CS, and Pseudocode.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('debug')}
          className="group rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-left transition-colors hover:border-indigo-500/40 hover:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
              <Bug className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" /> 20 min
            </span>
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-100 group-hover:text-indigo-300">
            Debugging Arena
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            6 C++ &amp; Java bug hunts with line-by-line diff inspection.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('ai-coding')}
          className="group rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-left transition-colors hover:border-indigo-500/40 hover:bg-slate-900"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" /> 45 min
            </span>
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-100 group-hover:text-indigo-300">
            AI-Assisted Coding
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            3 coding problems with a strict 2,000-token assistant budget.
          </p>
        </button>
      </section>
    </main>
  );
}
