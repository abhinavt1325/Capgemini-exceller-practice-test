import {
  Bug,
  CheckSquare,
  LayoutDashboard,
  Settings,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { AppSettings, NavTab } from '../types';
import { getActiveModeLabel } from '../utils/validators';

interface NavItem {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: ComponentType<{ className?: string }>;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'mcq', label: 'MCQ Practice', shortLabel: 'MCQ', icon: CheckSquare },
  { id: 'debug', label: 'Debugging Arena', shortLabel: 'Debug', icon: Bug },
  { id: 'ai-coding', label: 'AI-Assisted Coding', shortLabel: 'AI Code', icon: Sparkles },
];

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  settings: AppSettings;
  onOpenSettings: () => void;
}

export function Navbar({ activeTab, onSelectTab, settings, onOpenSettings }: NavbarProps) {
  const status = getActiveModeLabel(settings);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-2.5 rounded-lg text-left focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
                <Terminal className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="block text-base font-bold tracking-tight text-slate-100">
                  ExcellerPrep
                </span>
                <span className="hidden text-[11px] font-medium text-slate-400 sm:block">
                  Capgemini Exceller 2027
                </span>
              </div>
            </button>
          </div>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    isActive
                      ? 'border border-indigo-500/40 bg-indigo-500/15 text-indigo-300'
                      : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenSettings}
              title="Configure AI provider and API key"
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                status.isLive
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  status.isLive ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]' : 'bg-amber-400'
                }`}
              />
              <span>{status.label}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Open settings"
            >
              <Settings className="h-4 w-4 text-slate-400" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>

        <nav
          className="flex items-center gap-1 overflow-x-auto pb-2.5 lg:hidden"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isActive
                    ? 'border border-indigo-500/40 bg-indigo-500/15 text-indigo-300'
                    : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
