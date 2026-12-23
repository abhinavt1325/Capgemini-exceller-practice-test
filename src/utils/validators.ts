import { DEFAULT_PROGRESS, DEFAULT_SETTINGS, SCHEMA_VERSION } from '../constants/storage';
import type {
  AICodingSessionState,
  AIProvider,
  AppSettings,
  DebugSessionState,
  MCQSessionState,
  MCQSessionStatus,
  ProgressState,
  SupportedLanguage,
} from '../types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAIProvider(value: unknown): value is AIProvider {
  return value === 'gemini' || value === 'groq' || value === 'mock';
}

function isSupportedLanguage(value: unknown): value is SupportedLanguage {
  return value === 'cpp' || value === 'java';
}

export function isValidAppSettings(value: unknown): value is AppSettings {
  if (!isRecord(value)) {
    return false;
  }
  return (
    isAIProvider(value.provider) &&
    typeof value.geminiApiKey === 'string' &&
    typeof value.groqApiKey === 'string' &&
    (value.compilerApiKey === undefined || typeof value.compilerApiKey === 'string') &&
    isSupportedLanguage(value.preferredLanguage)
  );
}

export function normalizeAppSettings(value: unknown): AppSettings {
  if (!isRecord(value)) {
    return DEFAULT_SETTINGS;
  }
  return {
    provider: isAIProvider(value.provider) ? value.provider : DEFAULT_SETTINGS.provider,
    geminiApiKey:
      typeof value.geminiApiKey === 'string' ? value.geminiApiKey : DEFAULT_SETTINGS.geminiApiKey,
    groqApiKey:
      typeof value.groqApiKey === 'string' ? value.groqApiKey : DEFAULT_SETTINGS.groqApiKey,
    compilerApiKey:
      typeof value.compilerApiKey === 'string'
        ? value.compilerApiKey
        : DEFAULT_SETTINGS.compilerApiKey,
    preferredLanguage: isSupportedLanguage(value.preferredLanguage)
      ? value.preferredLanguage
      : DEFAULT_SETTINGS.preferredLanguage,
  };
}

export function isValidProgressState(value: unknown): value is ProgressState {
  if (!isRecord(value)) {
    return false;
  }
  return (
    value.version === SCHEMA_VERSION &&
    Array.isArray(value.mcqAttempts) &&
    Array.isArray(value.debugAttempts) &&
    Array.isArray(value.aiCodingAttempts)
  );
}

export function normalizeProgressState(value: unknown): ProgressState {
  if (!isValidProgressState(value)) {
    return DEFAULT_PROGRESS;
  }
  return value;
}

function isMCQSessionStatus(value: unknown): value is MCQSessionStatus {
  return value === 'idle' || value === 'in_progress' || value === 'submitted';
}

export function isValidMCQSession(value: unknown): value is MCQSessionState {
  if (!isRecord(value)) {
    return false;
  }
  const hasValidNumbers =
    (value.startedAt === null || typeof value.startedAt === 'number') &&
    (value.endTimestamp === null || typeof value.endTimestamp === 'number') &&
    (value.submittedAt === null || typeof value.submittedAt === 'number') &&
    typeof value.currentIndex === 'number' &&
    Number.isInteger(value.currentIndex);

  return (
    isMCQSessionStatus(value.status) &&
    (value.attemptId === null || typeof value.attemptId === 'string') &&
    typeof value.timedOut === 'boolean' &&
    hasValidNumbers &&
    isRecord(value.answers) &&
    Array.isArray(value.markedIds) &&
    Array.isArray(value.visitedIds)
  );
}

export function isValidDebugSession(value: unknown): value is DebugSessionState {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value.selectedChallengeId === 'string' && isRecord(value.challenges);
}

export function isValidAICodingSession(value: unknown): value is AICodingSessionState {
  if (!isRecord(value)) {
    return false;
  }
  return typeof value.selectedProblemKey === 'string' && isRecord(value.problems);
}

export function getActiveModeLabel(settings: AppSettings): {
  mode: AIProvider;
  label: string;
  isLive: boolean;
} {
  if (settings.provider === 'gemini' && settings.geminiApiKey.trim().length > 0) {
    return { mode: 'gemini', label: 'Gemini Live', isLive: true };
  }
  if (settings.provider === 'groq' && settings.groqApiKey.trim().length > 0) {
    return { mode: 'groq', label: 'Groq Live', isLive: true };
  }
  return { mode: 'mock', label: 'Mock Mode', isLive: false };
}
