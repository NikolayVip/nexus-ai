import type { ProgressState } from '../../types';
import { BACKUP_KEY, STORAGE_KEY, emptyProgress } from './model';
import { normalizeProgress, reconcileWithContent } from './normalize';

/** Минимум, который нужен от хранилища. Подходит и localStorage, и тестовая замена. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * localStorage браузера или null, если он недоступен: запрещён настройками, приватный режим, переполнение.
 * Даже обращение к window.localStorage может выбросить исключение, поэтому всё под try/catch.
 */
export function getBrowserStorage(): StorageLike | null {
  try {
    const storage = window.localStorage;
    const probe = 'nexus-ai:probe';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

export type LoadKind = 'empty' | 'loaded' | 'unavailable' | 'unreadable' | 'unsupported_version';

export interface LoadResult {
  kind: LoadKind;
  state: ProgressState;
  issues: string[];
  /** Исходный текст, который не удалось прочитать (для резервной копии). */
  rawText?: string;
}

/** Читает и проверяет прогресс. Никогда не выбрасывает исключений. */
export function loadProgress(storage: StorageLike | null): LoadResult {
  if (!storage) return { kind: 'unavailable', state: emptyProgress(), issues: [] };

  let text: string | null;
  try {
    text = storage.getItem(STORAGE_KEY);
  } catch {
    return { kind: 'unavailable', state: emptyProgress(), issues: [] };
  }
  if (text === null) return { kind: 'empty', state: emptyProgress(), issues: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { kind: 'unreadable', state: emptyProgress(), issues: ['JSON повреждён'], rawText: text };
  }

  const normalized = normalizeProgress(parsed);
  if (!normalized.ok) {
    return {
      kind: normalized.reason === 'unsupported_version' ? 'unsupported_version' : 'unreadable',
      state: emptyProgress(),
      issues: [normalized.reason],
      rawText: text,
    };
  }
  const reconciled = reconcileWithContent(normalized.state);
  return { kind: 'loaded', state: reconciled.state, issues: [...normalized.issues, ...reconciled.issues] };
}

/** Сохраняет копию нечитаемых данных, не затрагивая основной ключ. Возвращает false, если не удалось. */
export function backUpUnreadable(storage: StorageLike | null, rawText: string): boolean {
  if (!storage) return false;
  try {
    storage.setItem(BACKUP_KEY, rawText);
    return true;
  } catch {
    return false;
  }
}

export function writeProgress(storage: StorageLike | null, text: string): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, text);
    return true;
  } catch {
    return false;
  }
}
