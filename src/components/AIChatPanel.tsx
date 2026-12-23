import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  AlertCircle,
  ArrowDownToLine,
  Bot,
  Check,
  Code2,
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

const MAX_PROMPT_CHARS = 500;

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

function formatMessageTime(timestamp: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return '';
  }
}

const GUIDED_WELCOME_STEPS = [
  'First, describe the problem in your own words',
  'State the data structures you plan to use',
  'Explain your approach to solving it',
  'Generate starter code based on your explanation',
  'Refine with specific changes & use "Insert to Editor"',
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
}: AIChatPanelProps) {
  const [draft, setDraft] = useState('');
  const [insertedBlockId, setInsertedBlockId] = useState<string | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  const mode = getActiveModeLabel(settings);
  const budget = useTokenBudget(usedTokens);

  const trimmedDraft = draft.trim();
  const draftTokens = budget.estimate(trimmedDraft);
  const charCount = draft.length;
  const exceedsChars = charCount > MAX_PROMPT_CHARS;
  const exceedsBudget =
    trimmedDraft.length > 0 && !budget.isExhausted && draftTokens > budget.remainingTokens;
  const canSend =
    !disabled &&
    !isSending &&
    !budget.isExhausted &&
    trimmedDraft.length > 0 &&
    !exceedsChars &&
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
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Subtle Header Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          <span>Guided Coding Assistant</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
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
          {!mode.isLive && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
            >
              <KeyRound className="h-3 w-3" />
              Add Key
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
        {/* Free pre-populated welcome message (0 tokens counted) */}
        <div className="flex justify-start gap-2.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
            <Bot className="h-3.5 w-3.5" />
          </div>
          <div className="max-w-[90%] rounded-xl border border-indigo-500/25 bg-indigo-950/35 px-4 py-3 text-xs leading-relaxed text-slate-200">
            <p className="font-semibold text-indigo-200">
              Welcome! Let&apos;s solve this step by step (0 tokens charged for this guide):
            </p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-slate-300">
              {GUIDED_WELCOME_STEPS.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="mt-2 text-[11px] text-slate-400">
              Note: If you ask directly which data structure or approach to use, I will ask for
              your own choice and reasoning first.
            </p>
          </div>
        </div>

        {/* Conversation Turns */}
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const segments = isUser ? null : parseMessageSegments(msg.content);
          const timeLabel = formatMessageTime(msg.timestamp);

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
                  <div className="space-y-3">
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
                        <div key={blockId} className="space-y-1.5">
                          <div className="overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900">
                            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-3 py-1.5">
                              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-400">
                                <Code2 className="h-3 w-3" />
                                {seg.language}
                              </span>
                            </div>
                            <pre className="max-h-64 overflow-auto p-3 font-mono text-xs leading-relaxed text-slate-100">
                              <code>{seg.content}</code>
                            </pre>
                          </div>
                          {/* Insert to Editor button directly BELOW every AI code block */}
                          <button
                            type="button"
                            onClick={() => handleInsertBlock(blockId, seg.content)}
                            disabled={disabled}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                              isInserted
                                ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                                : 'border-indigo-500/40 bg-indigo-600/90 text-white hover:bg-indigo-500'
                            }`}
                          >
                            {isInserted ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Inserted!
                              </>
                            ) : (
                              <>
                                <ArrowDownToLine className="h-3.5 w-3.5" />
                                Insert to Editor
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div
                  className={`mt-2 flex flex-wrap items-center gap-2 font-mono text-[10px] ${
                    isUser ? 'justify-end text-indigo-300/80' : 'text-slate-500'
                  }`}
                >
                  <span>{isUser ? 'You' : 'Assistant'}</span>
                  {timeLabel && (
                    <>
                      <span>•</span>
                      <span>{timeLabel}</span>
                    </>
                  )}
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
          className="mx-4 mb-2 flex items-start justify-between gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 p-2.5 text-xs text-rose-200"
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

      {/* Composer + 0 / 500 Character Counter + Tokens used: X / 2000 Bar */}
      <div className="border-t border-slate-800 bg-slate-950/75 p-3.5">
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
            maxLength={MAX_PROMPT_CHARS}
            onChange={(event) => setDraft(event.target.value.slice(0, MAX_PROMPT_CHARS))}
            onKeyDown={handleKeyDown}
            disabled={disabled || isSending || budget.isExhausted}
            rows={2}
            placeholder={
              budget.isExhausted
                ? 'Budget exhausted.'
                : disabled
                  ? 'Session evaluated — click Give Test Again to restart.'
                  : 'Explain the problem, your data structure choice & reasoning…'
            }
            className="flex-1 resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          />
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={!canSend}
            aria-label="Send message"
            className="flex h-auto shrink-0 flex-col items-center justify-center gap-1 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Send</span>
          </button>
        </div>

        {/* Bottom Status Bar: Character Cap (0 / 500) + Tokens used: X / 2000 */}
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span
              className={`font-mono font-semibold tabular-nums ${
                charCount >= MAX_PROMPT_CHARS
                  ? 'text-rose-400'
                  : charCount >= 420
                    ? 'text-amber-400'
                    : 'text-slate-400'
              }`}
            >
              {charCount} / {MAX_PROMPT_CHARS}
            </span>
            <span className="hidden sm:inline">Shift+Enter for newline</span>
          </div>

          <div className="flex flex-1 items-center gap-2.5 sm:max-w-[300px]">
            <span className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${textTone}`}>
              Tokens used: {budget.usedTokens.toLocaleString()} / {budget.limit.toLocaleString()}
            </span>
            <div
              className="h-2 min-w-[72px] flex-1 overflow-hidden rounded-full bg-slate-800"
              role="progressbar"
              aria-valuenow={budget.usedTokens}
              aria-valuemin={0}
              aria-valuemax={budget.limit}
              aria-label="Tokens used progress"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${budget.percentUsed}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
