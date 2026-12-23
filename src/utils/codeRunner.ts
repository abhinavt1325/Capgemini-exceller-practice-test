import { GEMINI_MODEL, GROQ_MODEL } from '../services/aiClient';
import type { AIProvider, AppSettings, DebugLanguage, TestCase } from '../types';
import { getActiveModeLabel } from './validators';

const PISTON_EXECUTE_URL = 'https://api.onlinecompiler.io/api/v2/piston/execute';
const REQUEST_TIMEOUT_MS = 18000;
const RATE_LIMIT_DELAY_MS = 260;

export type TestCaseStatus = 'PASS' | 'FAIL' | 'ERROR';

export interface TestCaseResult {
  index: number;
  isHidden: boolean;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  stderr?: string;
  status: TestCaseStatus;
}

export interface RunTestsSummary {
  engine: 'piston' | 'ai';
  results: TestCaseResult[];
  passedCount: number;
  totalCount: number;
  compileError?: string;
  serviceError?: string;
  canVerifyWithAI?: boolean;
}

interface PistonFile {
  name: string;
  content: string;
}

interface PistonResponse {
  compile?: {
    stdout?: string;
    stderr?: string;
    output?: string;
    code?: number;
  };
  run?: {
    stdout?: string;
    stderr?: string;
    output?: string;
    code?: number;
  };
  message?: string;
}

function normalizeOutput(text: string): string {
  return text.replace(/\r\n/g, '\n').trim();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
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

function buildPistonFiles(
  language: DebugLanguage,
  readOnlyBoilerplate: string,
  userCode: string,
): PistonFile[] {
  if (language === 'java') {
    const trimmedBoilerplate = readOnlyBoilerplate.trim();
    const trimmedUser = userCode.trim();
    if (!trimmedBoilerplate) {
      return [{ name: 'Main.java', content: trimmedUser }];
    }
    return [
      { name: 'Main.java', content: trimmedBoilerplate },
      { name: 'Solution.java', content: trimmedUser },
    ];
  }

  const ext = language === 'c' ? 'c' : 'cpp';
  const combined = readOnlyBoilerplate.trim()
    ? `${readOnlyBoilerplate.trim()}\n\n${userCode.trim()}\n`
    : `${userCode.trim()}\n`;
  return [{ name: `main.${ext}`, content: combined }];
}

function pistonLanguageId(language: DebugLanguage): string {
  if (language === 'c') return 'c';
  if (language === 'cpp') return 'cpp';
  return 'java';
}

export async function runCodeWithPiston(
  language: DebugLanguage,
  readOnlyBoilerplate: string,
  userCode: string,
  testCases: readonly TestCase[],
  compilerApiKey?: string,
  fallbackContext?: { settings: AppSettings; problemTitle: string },
): Promise<RunTestsSummary> {
  if (testCases.length === 0) {
    return {
      engine: 'piston',
      results: [],
      passedCount: 0,
      totalCount: 0,
    };
  }

  const trimmedKey = (compilerApiKey ?? fallbackContext?.settings.compilerApiKey ?? '').trim();

  // If no OnlineCompiler.io key is saved, skip the compiler call and fall back cleanly to AI verification
  if (!trimmedKey) {
    if (fallbackContext) {
      const aiSummary = await verifyCodeWithAI(
        fallbackContext.settings,
        fallbackContext.problemTitle,
        language,
        readOnlyBoilerplate,
        userCode,
        testCases,
      );
      return {
        ...aiSummary,
        serviceError:
          aiSummary.serviceError ??
          'No OnlineCompiler.io API key configured — graded via "Verify with AI" using your BYOK key.',
        canVerifyWithAI: false,
      };
    }
    return {
      engine: 'piston',
      results: [],
      passedCount: 0,
      totalCount: testCases.length,
      serviceError:
        'No OnlineCompiler.io API key configured. Add one in Settings or use "Verify with AI" with your Gemini/Groq key.',
      canVerifyWithAI: true,
    };
  }

  const files = buildPistonFiles(language, readOnlyBoilerplate, userCode);
  const results: TestCaseResult[] = [];
  let passedCount = 0;

  for (let i = 0; i < testCases.length; i += 1) {
    const tc = testCases[i];
    if (i > 0) {
      await sleep(RATE_LIMIT_DELAY_MS);
    }

    try {
      const response = await fetchWithTimeout(PISTON_EXECUTE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: trimmedKey,
        },
        body: JSON.stringify({
          language: pistonLanguageId(language),
          version: '*',
          files,
          stdin: tc.input.endsWith('\n') ? tc.input : `${tc.input}\n`,
          compile_timeout: 10000,
          run_timeout: 4000,
        }),
      });

      if (!response.ok) {
        const statusHint =
          response.status === 429
            ? 'OnlineCompiler.io rate limit reached (HTTP 429).'
            : response.status === 401 || response.status === 403
              ? `OnlineCompiler.io rejected the compiler key (HTTP ${response.status}).`
              : `OnlineCompiler.io returned HTTP ${response.status}.`;

        if (fallbackContext && (response.status === 401 || response.status === 403)) {
          const aiSummary = await verifyCodeWithAI(
            fallbackContext.settings,
            fallbackContext.problemTitle,
            language,
            readOnlyBoilerplate,
            userCode,
            testCases,
          );
          return {
            ...aiSummary,
            serviceError: `${statusHint} Fell back to "Verify with AI" using your saved BYOK key.`,
            canVerifyWithAI: false,
          };
        }

        return {
          engine: 'piston',
          results,
          passedCount,
          totalCount: testCases.length,
          serviceError: `${statusHint} You can trace and grade your code using your saved BYOK key via "Verify with AI".`,
          canVerifyWithAI: true,
        };
      }

      const data = (await response.json()) as PistonResponse;

      if (data.message && !data.run && !data.compile) {
        return {
          engine: 'piston',
          results,
          passedCount,
          totalCount: testCases.length,
          serviceError: `${data.message} Try "Verify with AI" to grade your code against the test cases.`,
          canVerifyWithAI: true,
        };
      }

      if (data.compile && typeof data.compile.code === 'number' && data.compile.code !== 0) {
        const stderr = (data.compile.stderr || data.compile.output || 'Compilation failed.').trim();
        const compileResults: TestCaseResult[] = testCases.map((caseItem, idx) => ({
          index: idx,
          isHidden: Boolean(caseItem.isHidden),
          input: caseItem.input,
          expectedOutput: caseItem.expectedOutput,
          actualOutput: '',
          stderr: idx === 0 ? stderr : 'Compilation failed.',
          status: 'ERROR',
        }));
        return {
          engine: 'piston',
          results: compileResults,
          passedCount: 0,
          totalCount: testCases.length,
          compileError: stderr,
        };
      }

      const rawStdout = data.run?.stdout ?? '';
      const rawStderr = (data.run?.stderr ?? '').trim();
      const exitCode = data.run?.code ?? 0;
      const actualOutput = normalizeOutput(rawStdout);
      const expectedNormalized = normalizeOutput(tc.expectedOutput);

      let status: TestCaseStatus;
      if (exitCode !== 0 && !actualOutput) {
        status = 'ERROR';
      } else if (actualOutput === expectedNormalized && exitCode === 0) {
        status = 'PASS';
        passedCount += 1;
      } else if (exitCode !== 0) {
        status = 'ERROR';
      } else {
        status = 'FAIL';
      }

      results.push({
        index: i,
        isHidden: Boolean(tc.isHidden),
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput,
        stderr: rawStderr || undefined,
        status,
      });
    } catch (error: unknown) {
      const reason =
        error instanceof DOMException && error.name === 'AbortError'
          ? 'OnlineCompiler.io request timed out.'
          : error instanceof Error
            ? `OnlineCompiler.io unreachable (${error.message}).`
            : 'Unable to reach OnlineCompiler.io execution API.';

      if (fallbackContext) {
        const aiSummary = await verifyCodeWithAI(
          fallbackContext.settings,
          fallbackContext.problemTitle,
          language,
          readOnlyBoilerplate,
          userCode,
          testCases,
        );
        return {
          ...aiSummary,
          serviceError: `${reason} Fell back to "Verify with AI" using your saved BYOK key.`,
          canVerifyWithAI: false,
        };
      }

      return {
        engine: 'piston',
        results,
        passedCount,
        totalCount: testCases.length,
        serviceError: `${reason} You can still check your solution with "Verify with AI" using your saved Gemini/Groq BYOK key.`,
        canVerifyWithAI: true,
      };
    }
  }

  return {
    engine: 'piston',
    results,
    passedCount,
    totalCount: testCases.length,
  };
}

interface AIVerifyRow {
  index?: number;
  status?: string;
  actualOutput?: string;
  reason?: string;
}

function parseAIVerifyJson(rawText: string, testCases: readonly TestCase[]): TestCaseResult[] | null {
  const candidates: string[] = [rawText.trim()];
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) candidates.push(fenced[1].trim());
  const start = rawText.indexOf('{');
  const end = rawText.lastIndexOf('}');
  if (start !== -1 && end > start) candidates.push(rawText.slice(start, end + 1));

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as { results?: AIVerifyRow[] };
      if (!Array.isArray(parsed.results)) continue;

      return testCases.map((tc, idx) => {
        const match = parsed.results?.[idx];
        const rawStatus = (match?.status ?? 'ERROR').toUpperCase();
        const status: TestCaseStatus =
          rawStatus === 'PASS' ? 'PASS' : rawStatus === 'FAIL' ? 'FAIL' : 'ERROR';
        return {
          index: idx,
          isHidden: Boolean(tc.isHidden),
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          actualOutput: String(match?.actualOutput ?? '').trim(),
          stderr: match?.reason ? String(match.reason).trim() : undefined,
          status,
        };
      });
    } catch {
      // Try next JSON extraction candidate
    }
  }

  return null;
}

export async function verifyCodeWithAI(
  settings: AppSettings,
  problemTitle: string,
  language: DebugLanguage,
  readOnlyBoilerplate: string,
  userCode: string,
  testCases: readonly TestCase[],
): Promise<RunTestsSummary> {
  const active = getActiveModeLabel(settings);
  if (!active.isLive) {
    return {
      engine: 'ai',
      results: [],
      passedCount: 0,
      totalCount: testCases.length,
      serviceError:
        'No live Gemini or Groq API key configured. Open Settings (BYOK) to add a key and use "Verify with AI".',
      canVerifyWithAI: false,
    };
  }

  const provider = active.mode as Exclude<AIProvider, 'mock'>;
  const apiKey = (provider === 'gemini' ? settings.geminiApiKey : settings.groqApiKey).trim();
  const langLabel = language === 'c' ? 'C' : language === 'cpp' ? 'C++' : 'Java';

  const systemPrompt =
    'You are a strict compiler and dry-run code grader. Trace the provided code line by line on each test case stdin and return ONLY valid JSON in the exact format: {"results":[{"index":0,"status":"PASS"|"FAIL"|"ERROR","actualOutput":"exact printed output","reason":"brief explanation if FAIL/ERROR"}]}. Check for syntax errors, null dereferences, off-by-one bounds, uninitialized variables, integer overflow, and wrong logic.';

  const casesText = testCases
    .map(
      (tc, idx) =>
        `Case ${idx}:\nSTDIN:\n${tc.input}\nEXPECTED STDOUT:\n${tc.expectedOutput}`,
    )
    .join('\n\n');

  const userPrompt = [
    `Problem: ${problemTitle} (${langLabel})`,
    readOnlyBoilerplate.trim() ? `Read-only driver:\n${readOnlyBoilerplate.trim()}` : '',
    `User code:\n${userCode}`,
    `Test cases:\n${casesText}`,
  ]
    .filter(Boolean)
    .join('\n\n');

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
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            maxOutputTokens: 700,
            temperature: 0,
            responseMimeType: 'application/json',
          },
        }),
      });
    } else {
      response = await fetchWithTimeout('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          max_tokens: 700,
          temperature: 0,
          response_format: { type: 'json_object' },
        }),
      });
    }

    if (!response.ok) {
      return {
        engine: 'ai',
        results: [],
        passedCount: 0,
        totalCount: testCases.length,
        serviceError: `AI verification failed (HTTP ${response.status}). Check your API key or rate limits in Settings.`,
        canVerifyWithAI: false,
      };
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      choices?: Array<{ message?: { content?: string } }>;
    };

    const rawText =
      provider === 'gemini'
        ? (data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '')
        : (data.choices?.[0]?.message?.content ?? '');

    const parsed = parseAIVerifyJson(rawText, testCases);
    if (!parsed) {
      return {
        engine: 'ai',
        results: [],
        passedCount: 0,
        totalCount: testCases.length,
        serviceError: 'AI verifier returned an unexpected format. Please try again.',
        canVerifyWithAI: true,
      };
    }

    return {
      engine: 'ai',
      results: parsed,
      passedCount: parsed.filter((r) => r.status === 'PASS').length,
      totalCount: testCases.length,
    };
  } catch (error: unknown) {
    return {
      engine: 'ai',
      results: [],
      passedCount: 0,
      totalCount: testCases.length,
      serviceError:
        error instanceof Error
          ? `AI verification request failed (${error.message}).`
          : 'Network error during AI verification.',
      canVerifyWithAI: true,
    };
  }
}
