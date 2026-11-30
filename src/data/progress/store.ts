import type { ProgressState, QuizAttempt } from '../../types';
import * as actions from './actions';
import type { ActionResult, TaskInput } from './actions';
import { emptyProgress } from './model';
import { backUpUnreadable, loadProgress, writeProgress, type StorageLike } from './storage';
import { normalizeProgress, reconcileWithContent } from './normalize';

export type Recovery = 'none' | 'unreadable' | 'unsupported_version';

export interface StorageStatus {
  /** Хранилище доступно для чтения и записи. */
  available: boolean;
  /** Последняя запись не удалась: изменения есть только в памяти. */
  saveFailed: boolean;
  /** Сохранённые данные не удалось прочитать, начат новый прогресс (копия сохранена в резервный ключ). */
  recovery: Recovery;
}

export interface ProgressStoreOptions {
  storage: StorageLike | null;
  now?: () => Date;
}

/**
 * Единое хранилище прогресса вне React (подключается через useSyncExternalStore).
 * Запись в localStorage происходит только при изменении данных и только если сериализованный текст
 * отличается от уже записанного, то есть не при рендерах и не при повторных одинаковых действиях.
 */
export function createProgressStore({ storage, now = () => new Date() }: ProgressStoreOptions) {
  const loaded = loadProgress(storage);
  let state: ProgressState = loaded.state;
  let status: StorageStatus = {
    available: loaded.kind !== 'unavailable',
    saveFailed: false,
    recovery: loaded.kind === 'unreadable' || loaded.kind === 'unsupported_version' ? loaded.kind : 'none',
  };
  if (loaded.rawText !== undefined) backUpUnreadable(storage, loaded.rawText);

  // Записанным считаем то, что и так лежит в хранилище, чтобы не переписывать его без изменений.
  let lastWritten: string | null = loaded.kind === 'loaded' ? JSON.stringify(state) : null;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  const setStatus = (patch: Partial<StorageStatus>) => {
    const next = { ...status, ...patch };
    if (next.available === status.available && next.saveFailed === status.saveFailed && next.recovery === status.recovery) return;
    status = next;
  };

  function persist(): void {
    const text = JSON.stringify(state);
    if (text === lastWritten) return;
    if (writeProgress(storage, text)) {
      lastWritten = text;
      setStatus({ saveFailed: false, available: true });
    } else {
      setStatus({ saveFailed: true, available: storage !== null });
    }
  }

  function apply(result: ActionResult): ActionResult {
    if (!result.changed) return result;
    state = result.state;
    persist();
    notify();
    return result;
  }

  return {
    getState: () => state,
    getStatus: () => status,

    /** Импорт резервной копии: сначала проверяем и согласуем данные с текущим учебным каталогом. */
    importBackup(raw: unknown): { ok: true } | { ok: false; reason: string } {
      const normalized = normalizeProgress(raw);
      if (!normalized.ok) return { ok: false, reason: 'Файл не похож на резервную копию NEXUS AI или имеет неподдерживаемую версию.' };
      const reconciled = reconcileWithContent(normalized.state);
      state = reconciled.state;
      lastWritten = null;
      persist();
      notify();
      if (status.saveFailed) return { ok: false, reason: 'Данные загружены в текущую сессию, но браузер не смог сохранить их. Скачайте резервную копию и проверьте настройки хранилища.' };
      return { ok: true };
    },

    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** Ученик отметил очередной урок темы пройденным. */
    completeLesson: (ref: actions.TopicRef) => apply(actions.completeLesson(state, ref, now())),
    /** Ученик занимался по теме (отправил сообщение репетитору). Прогресс по урокам не меняется. */
    recordStudy: (ref: actions.TopicRef) => apply(actions.recordStudy(state, ref, now())),
    recordTaskResult: (ref: actions.TopicRef, input: TaskInput) => apply(actions.recordTaskResult(state, ref, input, now())),
    /** Добавить завершённую попытку теста, не перезаписывая предыдущие прохождения. */
    recordQuizAttempt: (input: Omit<QuizAttempt, 'id' | 'completedAt'>) => apply(actions.recordQuizAttempt(state, input, now())),
    recordTopicScore: (ref: actions.TopicRef, score: number) => apply(actions.recordTopicScore(state, ref, score)),
    setGrade: (grade: number) => apply(actions.setGrade(state, grade)),
    addGoal: (ref: actions.TopicRef) => apply(actions.addGoal(state, ref, now())),
    removeGoal: (goalId: string) => apply(actions.removeGoal(state, goalId)),

    /**
     * Перечитать хранилище (например, другая вкладка сохранила прогресс). Нечитаемые данные игнорируются:
     * текущее состояние не заменяется пустым.
     */
    reload(): void {
      const next = loadProgress(storage);
      if (next.kind !== 'loaded' && next.kind !== 'empty') return;
      const text = JSON.stringify(next.state);
      const stateChanged = text !== JSON.stringify(state);
      if (stateChanged) {
        state = next.kind === 'empty' ? emptyProgress() : next.state;
        lastWritten = next.kind === 'loaded' ? text : null;
      }
      // Всегда обновляем статус доступности при успешном чтении, даже если состояние не изменилось.
      // Это сбрасывает saveFailed/recovery, если хранилище снова работает.
      setStatus({ available: true });
      if (stateChanged) notify();
    },
  };
}

export type ProgressStore = ReturnType<typeof createProgressStore>;
