import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  Code2,
  EyeOff,
  KeyRound,
  Loader2,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useTokenBudget } from '../hooks/useTokenBudget';
import type { AppSettings, ChatMessage } from '../types';
import { getActiveModeLabel } from '../utils/validators';

interface MessageSegment {
  type: 'text' | 'code';
  content: string;
  language?: string;
}

function parseMessageSegments(raw: string): MessageSegment[] {
  const segments: MessageSegment[] = [];
  const regex = /```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(raw);

  while (match !== null) {
    if (match.index > lastIndex) {
      const textPart = raw.slice(lastIndex, match.index).trim();
      if (textPart) {
        segments.push({ type: 'text', content: textPart });
      }
    }
    const codePart = match[2].replace(/\n$/, '');
    segments.push({
      type: 'code',
      language: match[1] || 'code',
      content: codePart,
    });
    lastIndex = match.index + match[0].length;
    match = regex.exec(raw);
  }

  if (lastIndex < raw.length) {
    const trailing = raw.slice(lastIndex).trim();
    if (trailing) {
      segments.push({ type: 'text', content: trailing });
    }
  }

  return segments.length > 0 ? segments : [{ type: 'text', content: raw }];
}

const GUIDED_WELCOME_STEPS = [
  'First, describe the problem in your own words',
  'State the data structures you plan to use',
  'Explain your approach to solving it',
  'Generate starter code based on your explanation',
  'Refine with specific changes & use "Insert in Editor"',
] as const;

interface AIChatPanelProps {
  settings: AppSettings;
  messages: readonly ChatMessage[];
  usedTokens: number;
  isSending: boolean;
  error: { label: string; message: string } | null;
  disabled?: boolean;
  onSend: (prompt: string) => Promise<boolean>;
  onInsertCode: (code: string) => void;
  onDismissError: () => void;
  onOpenSettings: () => void;
  onHideAssistant: () => void;
}

export function AIChatPanel({
  settings,
  messages,
  usedTokens,
  isSending,
  error,
  disabled = false,
  onSend,
  onInsertCode,
  onDismissError,
  onOpenSettings,
  onHideAssistant,
}: AIChatPanelProps) {
  const [draft, setDraft] = useState('');
  const [insertedBlockId, setInsertedBlockId] = useState<string | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  const mode = getActiveModeLabel(settings);
  const budget = useTokenBudget(usedTokens);

  const trimmedDraft = draft.trim();
  const draftTokens = budget.estimate(trimmedDraft);
  const exceedsBudget =
    trimmedDraft.length > 0 && !budget.isExhausted && draftTokens > budget.remainingTokens;
  const canSend =
    !disabled &&
    !isSending &&
    !budget.isExhausted &&
    trimmedDraft.length > 0 &&
    !exceedsBudget;

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isSending]);

  const barColor =
    budget.level === 'danger'
      ? 'bg-rose-500'
      : budget.level === 'warning'
        ? 'bg-amber-500'
        : 'bg-emerald-500';

  const textTone =
    budget.level === 'danger'
      ? 'text-rose-400'
      : budget.level === 'warning'
        ? 'text-amber-400'
        : 'text-emerald-400';

  const handleSubmit = async () => {
    if (!canSend) {
      return;
    }
    const succeeded = await onSend(trimmedDraft);
    if (succeeded) {
      setDraft('');
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSubmit();
    }
  };

  const handleInsertBlock = (blockId: string, code: string) => {
    onInsertCode(code);
    setInsertedBlockId(blockId);
    window.setTimeout(() => {
      setInsertedBlockId((prev) => (prev === blockId ? null : prev));
    }, 1800);
  };

  return (
    <section className="flex h-[580px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 xl:h-[640px]">
      {/* Header & Hard 2,000-token Budget Meter */}
      <div className="border-b border-slate-800 bg-slate-950/60 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-indigo-400" />
            <h2 className="truncate text-sm font-semibold text-slate-100">
              Your Coding Assistant
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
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
            <button
              type="button"
              onClick={onHideAssistant}
              title="Hide Coding Assistant"
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
            >
              <EyeOff className="h-3 w-3" />
              <span className="hidden sm:inline">Hide</span>
            </button>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-400">Token Budget</span>
            <span className={`font-mono font-semibold tabular-nums ${textTone}`}>
              {budget.usedTokens.toLocaleString()} / {budget.limit.toLocaleString()} tokens
            </span>
          </div>
          <div
            className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800"
            role="progressbar"
            aria-valuenow={budget.usedTokens}
            aria-valuemin={0}
            aria-valuemax={budget.limit}
            aria-label="Token budget used"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
              style={{ width: `${budget.percentUsed}%` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
            <span>{Math.round(budget.percentUsed)}% used</span>
            <span className="tabular-nums">
              {budget.remainingTokens.toLocaleString()} remaining
            </span>
          </div>
        </div>
      </div>

      {/* Subtle Banner when Mock Mode is active */}
      {!mode.isLive && (
        <div className="flex items-center justify-between gap-2 border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
          <span className="truncate">Mock Mode active — guided offline assistant.</span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
          >
            <KeyRound className="h-3 w-3" />
            Add Key
          </button>
        </div>
      )}

      {/* Messages (Always opens with free Guided Welcome Message) */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {/* Free pre-populated welcome message (0 tokens counted) */}
        <div className="flex justify-start gap-2.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
            <Bot className="h-3.5 w-3.5" />
          </div>
          <div className="max-w-[90%] rounded-xl border border-indigo-500/25 bg-indigo-950/35 px-3.5 py-3 text-xs leading-relaxed text-slate-200">
            <p className="font-semibold text-indigo-200">
              Welcome! Let&apos;s solve this step by step (0 tokens charged for this guide):
            </p>
            <ol className="mt-2 space-y-1.5 pl-4 text-slate-300 list-decimal">
              {GUIDED_WELCOME_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="mt-2 text-[11px] text-slate-400">
              Avoid vague one-line prompts — clear reasoning earns higher scores on AI Literacy
              &amp; Prompt Quality.
            </p>
          </div>
        </div>

        {/* Conversation turns */}
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const segments = isUser ? null : parseMessageSegments(msg.content);

          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
                  <Bot className="h-3.5 w-3.5" />
                </div>
              )}

              <div
                className={`max-w-[88%] rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                  isUser
                    ? 'border-indigo-500/40 bg-indigo-600/20 text-slate-100'
                    : 'border-slate-800 bg-slate-950/85 text-slate-200'
                }`}
              >
                {isUser ? (
                  <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                ) : (
                  <div className="space-y-2.5">
                    {segments?.map((seg, idx) => {
                      if (seg.type === 'text') {
                        return (
                          <div
                            key={`${msg.id}-seg-${idx}`}
                            className="whitespace-pre-wrap break-words"
                          >
                            {seg.content}
                          </div>
                        );
                      }
                      const blockId = `${msg.id}-code-${idx}`;
                      const isInserted = insertedBlockId === blockId;
                      return (
                        <div
                          key={blockId}
                          className="overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900"
                        >
                          <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/80 px-2.5 py-1.5">
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-slate-400">
                              <Code2 className="h-3 w-3" />
                              {seg.language}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleInsertBlock(blockId, seg.content)}
                              disabled={disabled}
                              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                isInserted
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-indigo-600 text-white hover:bg-indigo-500'
                              }`}
                            >
                              {isInserted ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  Inserted!
                                </>
                              ) : (
                                'Insert in Editor'
                              )}
                            </button>
                          </div>
                          <pre className="max-h-56 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                            <code>{seg.content}</code>
                          </pre>
                        </div>
                      );
                    })}
                  </div>
                )}
                <div
                  className={`mt-1.5 flex items-center gap-2 font-mono text-[10px] ${
                    isUser ? 'justify-end text-indigo-300/80' : 'text-slate-500'
                  }`}
                >
                  <span>{isUser ? 'You' : 'Assistant'}</span>
                  <span>•</span>
                  <span>{msg.tokens} tok</span>
                </div>
              </div>

              {isUser && (
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300">
                  <User className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-2.5 text-xs text-slate-400">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            </div>
            <span>Thinking… (tokens deducted only on success)</span>
          </div>
        )}

        <div ref={endOfMessagesRef} />
      </div>

      {/* Inline API Error Banner */}
      {error && (
        <div
          role="alert"
          className="mx-3 mb-2 flex items-start justify-between gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 p-2.5 text-xs text-rose-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            <div>
              <span className="font-semibold">{error.label}</span>
              <span className="ml-1.5 rounded bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] text-rose-200">
                0 tokens deducted
              </span>
              <p className="mt-0.5 break-words opacity-90">{error.message}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="rounded p-0.5 text-rose-300 hover:bg-rose-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Composer */}
      <div className="border-t border-slate-800 bg-slate-950/70 p-3">
        {budget.isExhausted && (
          <div className="mb-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300">
            Token budget exhausted (2,000 / 2,000). Click &ldquo;End &amp; Evaluate Session&rdquo;
            to get your score.
          </div>
        )}
        {exceedsBudget && (
          <div className="mb-2 rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300">
            Prompt (~{draftTokens} tok) exceeds remaining budget ({budget.remainingTokens} tok).
            Shorten it to send.
          </div>
        )}

        <div className="flex gap-2">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled || isSending || budget.isExhausted}
            rows={2}
            placeholder={
              budget.isExhausted
                ? 'Budget exhausted.'
                : disabled
                  ? 'Session evaluated — click Give Test Again to restart.'
                  : 'Explain the problem, data structure & approach…'
            }
            className="flex-1 resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          />
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={!canSend}
            aria-label="Send message"
            className="flex h-auto shrink-0 flex-col items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Send</span>
          </button>
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
          <span>Shift+Enter for newline</span>
          <span className={`font-mono tabular-nums ${exceedsBudget ? 'text-amber-400' : ''}`}>
            Draft: ~{draftTokens} tok
          </span>
        </div>
      </div>
    </section>
  );
}
