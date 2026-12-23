import type { AIProvider, ConnectionTestResult } from '../types';

export const GEMINI_MODEL = 'gemini-2.5-flash';
export const GROQ_MODEL = 'llama-3.3-70b-versatile';

const REQUEST_TIMEOUT_MS = 12000;

interface ErrorPayload {
  error?: {
    message?: string;
    status?: string;
  };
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
      response = await fetchWithTimeout(endpoint, {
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
      });
    } else {
      const endpoint = 'https://api.groq.com/openai/v1/chat/completions';
      response = await fetchWithTimeout(endpoint, {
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
      });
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
