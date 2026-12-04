import type { CvData, Locale } from '@/types';
import { normalizeCv } from './schema';

const STORAGE_KEY = 'ats-cv-generator:v2';
const THEME_KEY = 'ats-cv-generator:theme';

export interface StoredSession {
  data: CvData;
  uiLocale: Locale;
  isExample: boolean;
  savedAt: string;
}

export interface SessionInput {
  data: CvData;
  uiLocale: Locale;
  isExample: boolean;
}

function isLocale(value: unknown): value is Locale {
  return value === 'es' || value === 'en' || value === 'pt';
}

export function loadSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const record = parsed as Record<string, unknown>;
    const result = normalizeCv(record.data, { keepHiddenWithData: true });
    if (!result.ok || !result.data) return null;

    return {
      data: result.data,
      uiLocale: isLocale(record.uiLocale) ? record.uiLocale : result.data.cvLanguage,
      isExample: record.isExample === true,
      savedAt: typeof record.savedAt === 'string' ? record.savedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveSession(session: SessionInput): void {
  try {
    const payload: StoredSession = { ...session, savedAt: new Date().toISOString() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Sin espacio o almacenamiento bloqueado: la app sigue funcionando en memoria.
  }
}

export function clearSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorar.
  }
}

export function loadTheme(): 'light' | 'dark' | null {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignorar.
  }
}
