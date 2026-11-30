import type { ProgressState } from '../../types';

/** Версия формата сохранённых данных. При несовместимом изменении формата увеличить и добавить миграцию (normalize.ts). */
export const SCHEMA_VERSION = 1;

export const DEFAULT_GRADE = 8;
export const MAX_GOALS = 50;

export const STORAGE_KEY = 'nexus-ai:progress';
/** Копия данных, которые не удалось прочитать: их не стираем, чтобы ничего не потерять безвозвратно. */
export const BACKUP_KEY = 'nexus-ai:progress:backup';

export const MAX_STUDY_DAYS = 366;
export const MAX_TASK_RESULTS = 2000;
export const MAX_QUIZ_ATTEMPTS = 500;
export const MAX_LESSONS_PER_TOPIC = 1000;
const MAX_ID_LENGTH = 200;

export function emptyProgress(): ProgressState {
  return { version: SCHEMA_VERSION, profile: { grade: DEFAULT_GRADE }, goals: [], topics: [], studyDays: [], taskResults: [] };
}

/** Общий пустой прогресс для значений по умолчанию. Его нельзя изменять. */
export const EMPTY_PROGRESS: ProgressState = emptyProgress();

/** День по местному времени в виде YYYY-MM-DD. */
export function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isDayKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

export function isIsoTimestamp(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 40 && Number.isFinite(Date.parse(value));
}

export function isId(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '' && value.length <= MAX_ID_LENGTH;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Дата в формате ISO не в будущем (с точностью до секунды). */
export function isNotFutureIso(value: string): boolean {
  return Date.parse(value) <= Date.now();
}

/** День (YYYY-MM-DD) не в будущем. */
export function isNotFutureDayKey(value: string): boolean {
  const [y, m, d] = value.split('-').map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const day = new Date(y, m - 1, d);
  day.setHours(0, 0, 0, 0);
  return day <= today;
}
