import { Component, useEffect, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import Editor from '@monaco-editor/react';
import { Loader2, WifiOff } from 'lucide-react';
import type { DebugLanguage } from '../types';

interface EditorErrorBoundaryProps {
  onError: () => void;
  children: ReactNode;
}

interface EditorErrorBoundaryState {
  hasError: boolean;
}

class EditorErrorBoundary extends Component<EditorErrorBoundaryProps, EditorErrorBoundaryState> {
  state: EditorErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): EditorErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: DebugLanguage;
  readOnly?: boolean;
  height?: string;
}

const FALLBACK_TIMEOUT_MS = 6000;

export function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  height = '420px',
}: CodeEditorProps) {
  const [monacoMounted, setMonacoMounted] = useState(false);
  const [useFallback, setUseFallback] = useState<boolean>(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false,
  );
  const [fallbackReason, setFallbackReason] = useState<string | null>(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false
      ? 'Offline mode detected — using built-in code editor.'
      : null,
  );

  useEffect(() => {
    if (useFallback || monacoMounted) {
      return;
    }
    const timerId = window.setTimeout(() => {
      setUseFallback(true);
      setFallbackReason('Monaco Editor could not load in time — switched to built-in fallback editor.');
    }, FALLBACK_TIMEOUT_MS);
    return () => window.clearTimeout(timerId);
  }, [useFallback, monacoMounted]);

  const handleMonacoError = () => {
    setUseFallback(true);
    setFallbackReason('Monaco Editor failed to load — switched to built-in fallback editor.');
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Tab' || readOnly) {
      return;
    }
    event.preventDefault();
    const target = event.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const nextValue = `${value.slice(0, start)}    ${value.slice(end)}`;
    onChange(nextValue);
    window.requestAnimationFrame(() => {
      target.selectionStart = start + 4;
      target.selectionEnd = start + 4;
    });
  };

  if (useFallback) {
    return (
      <div
        className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
        style={{ height }}
      >
        {fallbackReason && (
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-3 py-1.5 text-[11px] text-amber-300">
            <span className="inline-flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5 shrink-0" />
              {fallbackReason}
            </span>
            <button
              type="button"
              onClick={() => {
                setMonacoMounted(false);
                setFallbackReason(null);
                setUseFallback(false);
              }}
              className="shrink-0 font-medium text-indigo-400 hover:text-indigo-300"
            >
              Retry Monaco
            </button>
          </div>
        )}
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleTextareaKeyDown}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label={`${language === 'c' ? 'C' : language === 'cpp' ? 'C++' : 'Java'} code editor`}
          className="min-h-0 w-full flex-1 resize-none bg-slate-950 p-4 font-mono text-sm leading-relaxed text-slate-100 focus:outline-none"
        />
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
      style={{ height }}
    >
      <EditorErrorBoundary onError={handleMonacoError}>
        <Editor
          height="100%"
          language={language === 'java' ? 'java' : 'cpp'}
          theme="vs-dark"
          value={value}
          onChange={(nextValue) => onChange(nextValue ?? '')}
          onMount={() => setMonacoMounted(true)}
          loading={
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-slate-950 text-xs text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
              <span>Loading Monaco Editor…</span>
              <button
                type="button"
                onClick={() => {
                  setFallbackReason('Switched to built-in fallback editor.');
                  setUseFallback(true);
                }}
                className="mt-1 text-indigo-400 hover:text-indigo-300"
              >
                Use lightweight editor instead
              </button>
            </div>
          }
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 13.5,
            lineHeight: 22,
            fontFamily:
              '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 4,
            insertSpaces: true,
            wordWrap: 'off',
            padding: { top: 14, bottom: 14 },
          }}
        />
      </EditorErrorBoundary>
    </div>
  );
}
