import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { EXTERNAL_LINKS } from '../constants/storage';
import { GEMINI_MODEL, GROQ_MODEL, testProviderConnection } from '../services/aiClient';
import type { AIProvider, AppSettings, ConnectionTestResult, SupportedLanguage } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface SettingsModalProps {
  isOpen: boolean;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

const PROVIDER_OPTIONS: readonly {
  id: AIProvider;
  label: string;
  subtitle: string;
}[] = [
  { id: 'gemini', label: 'Gemini API', subtitle: GEMINI_MODEL },
  { id: 'groq', label: 'Groq API', subtitle: GROQ_MODEL },
  { id: 'mock', label: 'Mock Mode', subtitle: 'Offline fallback' },
];

export function SettingsModal({
  isOpen,
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showGroqKey, setShowGroqKey] = useState(false);
  const [showCompilerKey, setShowCompilerKey] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);
  const [clearNotice, setClearNotice] = useState<string | null>(null);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [progressResetMessage, setProgressResetMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isResetDialogOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isResetDialogOpen, onClose]);

  useEffect(() => {
    setTestResult(null);
    setClearNotice(null);
  }, [settings.provider]);

  useEffect(() => {
    if (!isOpen) {
      setShowGeminiKey(false);
      setShowGroqKey(false);
      setShowCompilerKey(false);
      setTestResult(null);
      setClearNotice(null);
      setProgressResetMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const activeProviderKey =
    settings.provider === 'gemini' ? settings.geminiApiKey : settings.groqApiKey;

  const handleProviderChange = (provider: AIProvider) => {
    onUpdateSettings({ ...settings, provider });
  };

  const handleKeyChange = (provider: 'gemini' | 'groq', value: string) => {
    setTestResult(null);
    setClearNotice(null);
    if (provider === 'gemini') {
      onUpdateSettings({ ...settings, geminiApiKey: value });
    } else {
      onUpdateSettings({ ...settings, groqApiKey: value });
    }
  };

  const handleClearKey = (provider: 'gemini' | 'groq' | 'compiler') => {
    setTestResult(null);
    if (provider === 'gemini') {
      onUpdateSettings({ ...settings, geminiApiKey: '' });
      setClearNotice('Gemini API key cleared from this browser.');
    } else if (provider === 'groq') {
      onUpdateSettings({ ...settings, groqApiKey: '' });
      setClearNotice('Groq API key cleared from this browser.');
    } else {
      onUpdateSettings({ ...settings, compilerApiKey: '' });
      setClearNotice('OnlineCompiler.io API key cleared from this browser.');
    }
  };

  const handleLanguageChange = (preferredLanguage: SupportedLanguage) => {
    onUpdateSettings({ ...settings, preferredLanguage });
  };

  const handleTestConnection = async () => {
    if (settings.provider === 'mock') {
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    setClearNotice(null);
    try {
      const result = await testProviderConnection(settings.provider, activeProviderKey);
      setTestResult(result);
    } finally {
      setIsTesting(false);
    }
  };

  const handleConfirmResetProgress = () => {
    onResetProgress();
    setIsResetDialogOpen(false);
    setProgressResetMessage('All saved practice progress, attempts, and timers have been reset.');
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        onClick={onClose}
      >
        <div
          className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-400">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <h2 id="settings-modal-title" className="text-lg font-semibold text-slate-100">
                  Settings (BYOK)
                </h2>
                <p className="text-xs text-slate-400">
                  Bring Your Own Key — direct browser-to-provider configuration
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Close settings"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="space-y-6 overflow-y-auto px-6 py-5">
            {/* Privacy notice */}
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-sm text-emerald-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <p className="leading-relaxed">
                Your API key is stored locally in your browser (
                <code className="rounded bg-emerald-950/60 px-1 py-0.5 font-mono text-xs text-emerald-300">
                  localStorage
                </code>
                ) and calls the provider directly. It is never sent to any third-party server.
              </p>
            </div>

            {/* Provider selector */}
            <section className="space-y-3">
              <label className="block text-sm font-medium text-slate-200">AI Provider</label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {PROVIDER_OPTIONS.map((option) => {
                  const isSelected = settings.provider === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleProviderChange(option.id)}
                      aria-pressed={isSelected}
                      className={`rounded-xl border p-3.5 text-left transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-500/15 text-slate-100 shadow-sm'
                          : 'border-slate-700/80 bg-slate-800/50 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{option.label}</span>
                        <span
                          className={`h-2.5 w-2.5 rounded-full border ${
                            isSelected
                              ? 'border-indigo-400 bg-indigo-400'
                              : 'border-slate-600 bg-transparent'
                          }`}
                        />
                      </div>
                      <span className="mt-1 block truncate font-mono text-[11px] text-slate-400">
                        {option.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Gemini API Key input */}
            <section className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="gemini-api-key" className="text-sm font-medium text-slate-200">
                  Gemini API Key
                </label>
                <a
                  href={EXTERNAL_LINKS.GEMINI_KEY}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 transition-colors hover:text-indigo-300"
                >
                  Get a free Gemini API key
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    id="gemini-api-key"
                    type={showGeminiKey ? 'text' : 'password'}
                    value={settings.geminiApiKey}
                    onChange={(event) => handleKeyChange('gemini', event.target.value)}
                    placeholder="AIza..."
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 pr-10 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey((prev) => !prev)}
                    aria-label={showGeminiKey ? 'Hide Gemini API key' : 'Show Gemini API key'}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-200"
                  >
                    {showGeminiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleClearKey('gemini')}
                  disabled={settings.geminiApiKey.length === 0}
                  title="Clear Gemini API key (useful on shared/college lab PCs)"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Key
                </button>
              </div>
            </section>

            {/* Groq API Key input */}
            <section className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="groq-api-key" className="text-sm font-medium text-slate-200">
                  Groq API Key
                </label>
                <a
                  href={EXTERNAL_LINKS.GROQ_KEY}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 transition-colors hover:text-indigo-300"
                >
                  Get a free Groq API key
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    id="groq-api-key"
                    type={showGroqKey ? 'text' : 'password'}
                    value={settings.groqApiKey}
                    onChange={(event) => handleKeyChange('groq', event.target.value)}
                    placeholder="gsk_..."
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 pr-10 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGroqKey((prev) => !prev)}
                    aria-label={showGroqKey ? 'Hide Groq API key' : 'Show Groq API key'}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-200"
                  >
                    {showGroqKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleClearKey('groq')}
                  disabled={settings.groqApiKey.length === 0}
                  title="Clear Groq API key (useful on shared/college lab PCs)"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Key
                </button>
              </div>
            </section>

            {/* OnlineCompiler.io API Key (Optional) */}
            <section className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="compiler-api-key" className="text-sm font-medium text-slate-200">
                  OnlineCompiler.io API Key (Optional)
                </label>
                <span className="text-[11px] font-medium text-slate-400">
                  Live C / C++ / Java execution
                </span>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    id="compiler-api-key"
                    type={showCompilerKey ? 'text' : 'password'}
                    value={settings.compilerApiKey ?? ''}
                    onChange={(event) => {
                      setClearNotice(null);
                      onUpdateSettings({ ...settings, compilerApiKey: event.target.value });
                    }}
                    placeholder="Optional compiler API key..."
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 pr-10 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCompilerKey((prev) => !prev)}
                    aria-label={
                      showCompilerKey
                        ? 'Hide OnlineCompiler.io API key'
                        : 'Show OnlineCompiler.io API key'
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-200"
                  >
                    {showCompilerKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleClearKey('compiler')}
                  disabled={(settings.compilerApiKey ?? '').length === 0}
                  title="Clear OnlineCompiler.io API key"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Key
                </button>
              </div>
              <p className="text-xs text-slate-400">
                Leave blank to use your Gemini/Groq key via &apos;Verify with AI&apos; instead.
              </p>
            </section>

            {/* Test Connection & Feedback */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-400">
                  {settings.provider === 'mock'
                    ? 'Mock Assistant Mode requires no API key. Select Gemini API or Groq API to test a live key.'
                    : `Tests your active ${settings.provider === 'gemini' ? 'Gemini' : 'Groq'} API key with a minimal ping request.`}
                </p>
                <button
                  type="button"
                  onClick={() => void handleTestConnection()}
                  disabled={isTesting || settings.provider === 'mock'}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isTesting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{isTesting ? 'Testing…' : 'Test Connection'}</span>
                </button>
              </div>

              {clearNotice && (
                <div className="rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-xs text-slate-200">
                  {clearNotice}
                </div>
              )}

              {testResult && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                    testResult.ok
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <div className="min-w-0">
                    <span className="font-semibold">{testResult.label}</span>
                    <p className="mt-0.5 break-words text-xs opacity-90">{testResult.message}</p>
                  </div>
                </div>
              )}
            </section>

            {/* Preferred language + Reset Progress */}
            <section className="grid grid-cols-1 gap-4 border-t border-slate-800 pt-5 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                  <Code2 className="h-4 w-4 text-slate-400" />
                  <span>Preferred Language</span>
                </div>
                <div className="inline-flex w-full rounded-lg border border-slate-700 bg-slate-950 p-1">
                  {(['cpp', 'java'] as const).map((lang) => {
                    const active = settings.preferredLanguage === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => handleLanguageChange(lang)}
                        aria-pressed={active}
                        className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                          active
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {lang === 'cpp' ? 'C++' : 'Java'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                  <RotateCcw className="h-4 w-4 text-slate-400" />
                  <span>Practice Data</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsResetDialogOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 transition-colors hover:bg-rose-500/20 focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                  Reset Progress
                </button>
                {progressResetMessage && (
                  <p className="text-xs text-emerald-400">{progressResetMessage}</p>
                )}
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/60 px-6 py-3.5">
            <span className="text-xs text-slate-500">
              Changes save automatically to your browser.
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-1.5 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Reset all practice progress?"
        description="This permanently clears your saved MCQ attempts, debugging records, AI-assisted coding scores, and active timers from this browser. Your API keys and language preference will be kept."
        confirmLabel="Yes, Reset Progress"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmResetProgress}
        onCancel={() => setIsResetDialogOpen(false)}
      />
    </>
  );
}
