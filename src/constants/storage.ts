import type { AppSettings, ProgressState } from '../types';

export const SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  SETTINGS: 'excellerprep_settings_v1',
  PROGRESS: 'excellerprep_progress_v1',
  MCQ_SESSION: 'excellerprep_mcq_session_v2',
  DEBUG_SESSION: 'excellerprep_debug_session_v2',
  AI_CODING_SESSION: 'excellerprep_ai_coding_session_v3',
} as const;

export const ALL_PROGRESS_KEYS: readonly string[] = [
  STORAGE_KEYS.PROGRESS,
  STORAGE_KEYS.MCQ_SESSION,
  'excellerprep_mcq_session_v1',
  STORAGE_KEYS.DEBUG_SESSION,
  'excellerprep_debug_session_v1',
  STORAGE_KEYS.AI_CODING_SESSION,
  'excellerprep_ai_coding_session_v1',
  'excellerprep_ai_coding_session_v2',
];

export const DEFAULT_SETTINGS: AppSettings = {
  provider: 'mock',
  geminiApiKey: '',
  groqApiKey: '',
  compilerApiKey: '',
  preferredLanguage: 'cpp',
};

export const DEFAULT_PROGRESS: ProgressState = {
  version: SCHEMA_VERSION,
  mcqAttempts: [],
  debugAttempts: [],
  aiCodingAttempts: [],
};

export const TOKEN_BUDGET_LIMIT = 2000;

export const EXTERNAL_LINKS = {
  GEMINI_KEY: 'https://aistudio.google.com/apikey',
  GROQ_KEY: 'https://console.groq.com/keys',
} as const;
