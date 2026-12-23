import type {
  AICodingChallenge,
  AIProvider,
  AppSettings,
  ChatMessage,
  ConnectionTestResult,
  EvaluationScore,
} from '../types';
import { getActiveModeLabel } from '../utils/validators';

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const GROQ_MODEL = 'llama-3.3-70b-versatile';

const REQUEST_TIMEOUT_MS = 18000;

interface ErrorPayload {
  error?: {
    message?: string;
    status?: string;
  };
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

interface GroqResponsePayload {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

function extractErrorMessage(body: unknown, fallback: string): string {
  if (typeof body === 'object' && body !== null && 'error' in body) {
    const err = (body as ErrorPayload).error;
    if (err && typeof err.message === 'string' && err.message.trim().length > 0) {
      return err.message.trim();
    }
  }
  return fallback;
}

function classifyHttpError(status: number, detail: string): ConnectionTestResult {
  if (status === 401 || status === 403) {
    return {
      ok: false,
      statusCode: status,
      label: `${status} Invalid Key`,
      message: detail || 'Authentication failed. Check that your API key is valid and active.',
    };
  }
  if (status === 400 && /api[\s_-]?key|invalid/i.test(detail)) {
    return {
      ok: false,
      statusCode: 400,
      label: '400 Invalid Key',
      message: detail,
    };
  }
  if (status === 429) {
    return {
      ok: false,
      statusCode: 429,
      label: '429 Rate Limit',
      message: detail || 'Rate limit or quota exceeded. Wait a moment and try again.',
    };
  }
  return {
    ok: false,
    statusCode: status,
    label: `HTTP ${status}`,
    message: detail || `Request failed with status ${status}.`,
  };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number = REQUEST_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function testProviderConnection(
  provider: Exclude<AIProvider, 'mock'>,
  rawApiKey: string,
): Promise<ConnectionTestResult> {
  const apiKey = rawApiKey.trim();
  if (!apiKey) {
    return {
      ok: false,
      label: 'Missing Key',
      message: `Enter your ${provider === 'gemini' ? 'Gemini' : 'Groq'} API key before testing.`,
    };
  }

  const startedAt = performance.now();

  try {
    let response: Response;

    if (provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
      response = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: 'Reply with OK' }] }],
            generationConfig: {
              maxOutputTokens: 8,
              temperature: 0,
            },
          }),
        },
        12000,
      );
    } else {
      const endpoint = 'https://api.groq.com/openai/v1/chat/completions';
      response = await fetchWithTimeout(
        endpoint,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: GROQ_MODEL,
            messages: [{ role: 'user', content: 'Reply with OK' }],
            max_tokens: 8,
            temperature: 0,
          }),
        },
        12000,
      );
    }

    const latencyMs = Math.round(performance.now() - startedAt);

    if (response.ok) {
      return {
        ok: true,
        statusCode: response.status,
        label: `${response.status} OK`,
        message: `Connected to ${provider === 'gemini' ? `Gemini (${GEMINI_MODEL})` : `Groq (${GROQ_MODEL})`} in ${latencyMs} ms.`,
        latencyMs,
      };
    }

    let detail = response.statusText || 'Request rejected by provider.';
    try {
      const errorJson: unknown = await response.json();
      detail = extractErrorMessage(errorJson, detail);
    } catch {
      // Response body was not JSON
    }

    return classifyHttpError(response.status, detail);
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return {
        ok: false,
        label: 'Timeout',
        message: 'Connection timed out. Check your internet connection and try again.',
      };
    }
    return {
      ok: false,
      label: 'Network Error',
      message:
        error instanceof Error
          ? `Unable to reach the ${provider === 'gemini' ? 'Gemini' : 'Groq'} API (${error.message}).`
          : 'Network error while contacting the provider API.',
    };
  }
}

interface RawCompletionResult {
  ok: boolean;
  text?: string;
  errorLabel?: string;
  errorMessage?: string;
}

async function callLiveProvider(
  provider: Exclude<AIProvider, 'mock'>,
  rawApiKey: string,
  systemPrompt: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
  maxTokens: number,
  temperature: number,
  jsonMode: boolean = false,
): Promise<RawCompletionResult> {
  const apiKey = rawApiKey.trim();
  if (!apiKey) {
    return {
      ok: false,
      errorLabel: 'Missing Key',
      errorMessage: `No ${provider === 'gemini' ? 'Gemini' : 'Groq'} API key configured.`,
    };
  }

  try {
    let response: Response;

    if (provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));
      const generationConfig: Record<string, unknown> = {
        maxOutputTokens: maxTokens,
        temperature,
      };
      if (jsonMode) {
        generationConfig.responseMimeType = 'application/json';
      }
      response = await fetchWithTimeout(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig,
        }),
      });
    } else {
      const endpoint = 'https://api.groq.com/openai/v1/chat/completions';
      const payload: Record<string, unknown> = {
        model: GROQ_MODEL,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        max_tokens: maxTokens,
        temperature,
      };
      if (jsonMode) {
        payload.response_format = { type: 'json_object' };
      }
      response = await fetchWithTimeout(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(payload),
      });
    }

    if (!response.ok) {
      let detail = response.statusText || 'Request rejected by provider.';
      try {
        const errorJson: unknown = await response.json();
        detail = extractErrorMessage(errorJson, detail);
      } catch {
        // Non-JSON error response
      }
      const classified = classifyHttpError(response.status, detail);
      return {
        ok: false,
        errorLabel: classified.label,
        errorMessage: classified.message,
      };
    }

    const data: unknown = await response.json();
    let text = '';

    if (provider === 'gemini') {
      const geminiData = data as GeminiResponsePayload;
      text =
        geminiData.candidates?.[0]?.content?.parts
          ?.map((part) => part.text ?? '')
          .join('')
          .trim() ?? '';
    } else {
      const groqData = data as GroqResponsePayload;
      text = groqData.choices?.[0]?.message?.content?.trim() ?? '';
    }

    if (!text) {
      return {
        ok: false,
        errorLabel: 'Empty Response',
        errorMessage: 'The provider returned an empty response. Please try rephrasing your prompt.',
      };
    }

    return { ok: true, text };
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return {
        ok: false,
        errorLabel: 'Timeout',
        errorMessage: 'Request timed out. Check your connection and try again.',
      };
    }
    return {
      ok: false,
      errorLabel: 'Network Error',
      errorMessage:
        error instanceof Error
          ? `Unable to reach the provider API (${error.message}).`
          : 'Network error while contacting the provider API.',
    };
  }
}

const SOCRATIC_REFUSAL =
  'This is your assessment — I need to hear YOUR choice and YOUR reasoning first.';

function isDirectApproachOrHintRequest(prompt: string): boolean {
  const trimmed = prompt.trim().toLowerCase();
  const givesOwnReasoning =
    /\b(i will use|i plan to use|i chose|i'm using|im using|my approach|i would use|using a |because |we can use|my plan|i think we should|here is my code|review my|check my|my draft|fix this bug)\b/.test(
      trimmed,
    );
  if (givesOwnReasoning) {
    return false;
  }
  return (
    /\b(what (data structure|ds|approach|algorithm|method) should i use|which (data structure|ds|approach|algorithm)|how (do|should) i solve|tell me the approach|give me the (solution|answer|code|approach)|solve (this|it)|write the (code|solution)|what should i use|just give me)\b/.test(
      trimmed,
    ) ||
    (trimmed.split(/\s+/).length < 6 && /^(solve|code|write|answer|hint|help|solution)\b/.test(trimmed))
  );
}

function buildMockAssistantReply(
  challenge: AICodingChallenge,
  prompt: string,
  code: string,
): string {
  const lower = prompt.toLowerCase();
  const langTag = challenge.language;
  const langName = challenge.language === 'c' ? 'C' : challenge.language === 'cpp' ? 'C++' : 'Java';

  if (isDirectApproachOrHintRequest(prompt)) {
    return SOCRATIC_REFUSAL;
  }

  if (/edge|corner|test|case|note|constraint|overflow/.test(lower)) {
    const topNotes = challenge.notes.slice(0, 3).map((n) => `- ${n}`).join('\n');
    return `Review these key notes for "${challenge.title}":\n${topNotes}\nVerify your ${langName} implementation satisfies each condition.`;
  }

  if (/complex|big.?o|time|space|optim/.test(lower)) {
    return `Check whether your proposed approach avoids unnecessary nested scans for "${challenge.title}". Share your chosen time/space complexity target and why it fits the input constraints.`;
  }

  if (/starter|generate|skeleton|template|refine|insert|i will use|i plan to use|my approach|using a |i would use|here is my/.test(lower)) {
    return `Good reasoning! Here is concise ${langName} starter code for "${challenge.title}". Click **Insert to Editor** below to place it in the Coding Panel, then refine the core logic:\n\n\`\`\`${langTag}\n${challenge.starterCode}\n\`\`\``;
  }

  if (/review|bug|check|my code|wrong/.test(lower)) {
    const codeUnchanged = code.trim() === challenge.starterCode.trim();
    if (codeUnchanged) {
      return `Your Coding Panel still contains the starter template. Draft the core logic first, then ask me to review a specific block for bugs or boundary conditions.`;
    }
    return `Quick review checklist for your ${langName} draft:\n1. Check null/empty input guards and loop boundaries.\n2. Guard against integer overflow on large values.\n3. Verify against: ${challenge.notes[0] ?? 'all sample cases'}.`;
  }

  return `${SOCRATIC_REFUSAL} Share which data structure and approach you plan to use for "${challenge.title}", and I will help you generate or refine starter code.`;
}

export interface AssistantCallParams {
  settings: AppSettings;
  challenge: AICodingChallenge;
  code: string;
  history: readonly ChatMessage[];
  prompt: string;
  maxResponseTokens: number;
}

export interface AssistantCallResult {
  ok: boolean;
  content?: string;
  mode: AIProvider;
  errorLabel?: string;
  errorMessage?: string;
}

export async function sendAssistantMessage({
  settings,
  challenge,
  code,
  history,
  prompt,
  maxResponseTokens,
}: AssistantCallParams): Promise<AssistantCallResult> {
  const active = getActiveModeLabel(settings);

  if (!active.isLive) {
    return {
      ok: true,
      mode: 'mock',
      content: buildMockAssistantReply(challenge, prompt, code),
    };
  }

  const provider = active.mode as Exclude<AIProvider, 'mock'>;
  const apiKey = provider === 'gemini' ? settings.geminiApiKey : settings.groqApiKey;
  const safeMaxTokens = Math.max(64, Math.min(450, Math.floor(maxResponseTokens)));

  const langName = challenge.language === 'c' ? 'C' : challenge.language === 'cpp' ? 'C++' : 'Java';
  const systemPrompt = [
    'You are "Your Coding Assistant" inside the Capgemini Exceller 2027 AI-Assisted Coding Assessment.',
    `Problem: ${challenge.title} (${langName}).`,
    'STRICT SOCRATIC GUARDRAIL:',
    `1. If the candidate asks you directly which data structure, algorithm, or approach to use (e.g., "what should I use?", "how do I solve this?", "give me the code/solution") WITHOUT first stating their OWN choice and reasoning, REFUSE to reveal data structures, algorithms, or code. Reply concisely with: "${SOCRATIC_REFUSAL}"`,
    '2. Once the candidate provides their OWN problem summary, chosen data structure(s), and reasoning/approach, respond with concise guidance and/or a runnable fenced code block containing ONLY the editable function(s) (omit main() and read-only struct boilerplate) so they can click "Insert to Editor".',
    '3. Keep every reply concise and token-efficient (under ~160 words) to respect the 2,000-token budget.',
  ].join('\n');

  const recentHistory = history.slice(-6).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const currentMessage = code.trim()
    ? `${prompt}\n\n[Current editor snippet context:\n${code.slice(0, 1200)}\n]`
    : prompt;

  const result = await callLiveProvider(
    provider,
    apiKey,
    systemPrompt,
    [...recentHistory, { role: 'user', content: currentMessage }],
    safeMaxTokens,
    0.4,
    false,
  );

  if (!result.ok || !result.text) {
    return {
      ok: false,
      mode: provider,
      errorLabel: result.errorLabel ?? 'Request Failed',
      errorMessage: result.errorMessage ?? 'Could not get a response from the AI provider.',
    };
  }

  return {
    ok: true,
    mode: provider,
    content: result.text,
  };
}

function clampScore(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.max(1, Math.min(10, Math.round(num)));
}

function parseEvaluationJson(rawText: string): EvaluationScore | null {
  const candidates: string[] = [rawText.trim()];

  const fencedMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    candidates.push(fencedMatch[1].trim());
  }

  const braceStart = rawText.indexOf('{');
  const braceEnd = rawText.lastIndexOf('}');
  if (braceStart !== -1 && braceEnd > braceStart) {
    candidates.push(rawText.slice(braceStart, braceEnd + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (typeof parsed !== 'object' || parsed === null) {
        continue;
      }
      const obj = parsed as Record<string, unknown>;
      const feedback =
        typeof obj.feedback === 'string' && obj.feedback.trim().length > 0
          ? obj.feedback.trim()
          : 'Evaluation completed.';
      return {
        aiLiteracy: clampScore(obj.aiLiteracy, 6),
        promptQuality: clampScore(obj.promptQuality, 6),
        problemSolving: clampScore(obj.problemSolving, 6),
        reviewAndAdapt: clampScore(obj.reviewAndAdapt, 6),
        feedback,
      };
    } catch {
      // Try next extraction candidate
    }
  }

  return null;
}

export function buildFallbackEvaluation(
  challenge: AICodingChallenge,
  code: string,
  history: readonly ChatMessage[],
  tokensUsed: number,
): EvaluationScore {
  const userMessages = history.filter((m) => m.role === 'user');
  const combinedPrompts = userMessages.map((m) => m.content.toLowerCase()).join(' ');
  const codeModified = code.trim() !== challenge.starterCode.trim();

  if (userMessages.length === 0) {
    return {
      aiLiteracy: codeModified ? 5 : 2,
      promptQuality: 1,
      problemSolving: codeModified ? 6 : 2,
      reviewAndAdapt: codeModified ? 5 : 1,
      feedback:
        'No AI assistant prompts were sent in this session. Try asking targeted questions about edge cases, time complexity, or reviewing your draft while staying under the 2,000-token budget.',
    };
  }

  const avgPromptLen =
    userMessages.reduce((sum, m) => sum + m.content.trim().length, 0) / userMessages.length;
  const mentionsComplexity = /complex|o\(|time|space|optim/.test(combinedPrompts);
  const mentionsEdgeCases = /edge|corner|empty|zero|overflow|negative|duplicate|null|test/.test(
    combinedPrompts,
  );
  const mentionsReview = /review|bug|check|verify|refactor|fix|error|issue/.test(combinedPrompts);
  const stayedEfficient = tokensUsed > 0 && tokensUsed <= 1700;

  const aiLiteracy = clampScore(
    5 + (stayedEfficient ? 2 : 1) + (userMessages.length >= 2 ? 1 : 0) + (mentionsReview ? 1 : 0),
    6,
  );
  const promptQuality = clampScore(
    4 +
      (avgPromptLen >= 40 ? 2 : avgPromptLen >= 20 ? 1 : 0) +
      (mentionsEdgeCases ? 1 : 0) +
      (mentionsComplexity ? 1 : 0) +
      (userMessages.length >= 2 && avgPromptLen <= 350 ? 1 : 0),
    6,
  );
  const problemSolving = clampScore(
    4 +
      (codeModified ? 2 : 0) +
      (mentionsComplexity ? 1 : 0) +
      (mentionsEdgeCases ? 2 : 0),
    6,
  );
  const reviewAndAdapt = clampScore(
    3 + (codeModified ? 2 : 0) + (mentionsReview ? 2 : 0) + (userMessages.length >= 2 ? 2 : 0),
    5,
  );

  const tips: string[] = [];
  if (!mentionsEdgeCases) tips.push('ask explicitly about boundary/edge cases');
  if (!mentionsComplexity) tips.push('discuss time and space complexity targets');
  if (!mentionsReview) tips.push('request a targeted bug/logic review of your code');
  if (!codeModified) tips.push('iterate on your solution in the editor after each hint');

  const feedback =
    tips.length > 0
      ? `Evaluated locally across ${userMessages.length} prompt(s) (${tokensUsed}/2000 tokens used). Next time, ${tips.join(', ')}.`
      : `Strong disciplined session! You used ${tokensUsed}/2000 tokens across ${userMessages.length} focused prompt(s), covering edge cases, complexity, and code review.`;

  return {
    aiLiteracy,
    promptQuality,
    problemSolving,
    reviewAndAdapt,
    feedback,
  };
}

export interface EvaluateSessionParams {
  settings: AppSettings;
  challenge: AICodingChallenge;
  code: string;
  history: readonly ChatMessage[];
  tokensUsed: number;
}

export interface EvaluateSessionResult {
  score: EvaluationScore;
  source: 'live' | 'mock';
  warning?: string;
}

export async function evaluateCodingSession({
  settings,
  challenge,
  code,
  history,
  tokensUsed,
}: EvaluateSessionParams): Promise<EvaluateSessionResult> {
  const active = getActiveModeLabel(settings);
  const userMessages = history.filter((m) => m.role === 'user');

  if (!active.isLive || userMessages.length === 0) {
    return {
      score: buildFallbackEvaluation(challenge, code, history, tokensUsed),
      source: 'mock',
      warning: !active.isLive
        ? 'Mock Mode active — scored using local rubric heuristic. Configure a Gemini or Groq key in Settings for AI-powered evaluation.'
        : undefined,
    };
  }

  const provider = active.mode as Exclude<AIProvider, 'mock'>;
  const apiKey = provider === 'gemini' ? settings.geminiApiKey : settings.groqApiKey;

  const transcript = history
    .map((m) => `${m.role.toUpperCase()} (${m.tokens} tok): ${m.content}`)
    .join('\n');

  const systemPrompt =
    'You are an evaluator for the Capgemini Exceller 2027 AI-Assisted Coding Assessment. Return ONLY a valid JSON object with integer keys aiLiteracy, promptQuality, problemSolving, reviewAndAdapt (each 1-10) and a concise string key feedback (2-3 sentences). No markdown outside JSON.';

  const userPrompt = [
    `Problem: ${challenge.title} (${challenge.language === 'c' ? 'C' : challenge.language === 'cpp' ? 'C++' : 'Java'})`,
    `Tokens used: ${tokensUsed} / 2000`,
    `Prompt & Assistant Transcript:\n${transcript.slice(0, 4000)}`,
    `Final Code Snapshot:\n${code.slice(0, 2000)}`,
    'Grade on: aiLiteracy (token discipline & knowing when/how to use AI), promptQuality (clarity, constraints, specificity), problemSolving (decomposition, complexity, edge cases), reviewAndAdapt (iterating and verifying suggestions).',
  ].join('\n\n');

  const result = await callLiveProvider(
    provider,
    apiKey,
    systemPrompt,
    [{ role: 'user', content: userPrompt }],
    400,
    0.2,
    true,
  );

  if (!result.ok || !result.text) {
    return {
      score: buildFallbackEvaluation(challenge, code, history, tokensUsed),
      source: 'mock',
      warning: `Live evaluation unavailable (${result.errorLabel ?? 'Error'}: ${result.errorMessage ?? 'fallback used'}). Scored with local rubric instead.`,
    };
  }

  const parsed = parseEvaluationJson(result.text);
  if (!parsed) {
    return {
      score: buildFallbackEvaluation(challenge, code, history, tokensUsed),
      source: 'mock',
      warning: 'Provider returned non-JSON evaluation output. Scored with local rubric instead.',
    };
  }

  return {
    score: parsed,
    source: 'live',
  };
}
