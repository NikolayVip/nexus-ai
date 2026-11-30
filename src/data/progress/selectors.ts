import { getContinueTarget } from '../../features/subject/recommendations';
import type { ProgressState, Subject, Topic, TutorIntent } from '../../types';
import { toDayKey } from './model';

const dayBefore = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - n);

/** Сколько дней подряд были занятия. Серия не обрывается, пока ученик не пропустил целый день. */
export function computeStreak(studyDays: readonly string[], today: Date): number {
  const days = new Set(studyDays);
  let offset = days.has(toDayKey(today)) ? 0 : 1; // сегодня ещё не занимался — считаем от вчерашнего дня
  let streak = 0;
  while (days.has(toDayKey(dayBefore(today, offset)))) {
    streak += 1;
    offset += 1;
  }
  return streak;
}

export interface DayActivity {
  dayKey: string;
  date: Date;
  studied: boolean;
}

/** Семь дней, последний — сегодня. */
export function getWeekActivity(studyDays: readonly string[], today: Date): DayActivity[] {
  const days = new Set(studyDays);
  return Array.from({ length: 7 }, (_, i) => {
    const date = dayBefore(today, 6 - i);
    const dayKey = toDayKey(date);
    return { dayKey, date, studied: days.has(dayKey) };
  });
}

export function getCorrectTaskCount(state: ProgressState): number {
  // taskResults stores the latest result for each task, not every historical attempt.
  return state.taskResults.filter((r) => r.correct).length;
}

/** Сколько отдельных заданий имеют сохранённый результат. Повторы не увеличивают это число. */
export function getUniqueTaskCount(state: ProgressState): number {
  return state.taskResults.length;
}

/** Общее число попыток с учётом повторного решения тех же заданий. */
export function getTaskAttemptCount(state: ProgressState): number {
  return state.taskResults.reduce((sum, result) => sum + result.attempts, 0);
}

/** Неверные результаты заданий: отдельного хранилища ошибок нет, ошибка — это неверный результат. */
export function getMistakes(state: ProgressState) {
  return state.taskResults.filter((r) => !r.correct);
}

export function getLessonsDone(subjects: Subject[]): number {
  return subjects.reduce((sum, s) => sum + s.lessonsDone, 0);
}

export function getCompletedTopicCount(subjects: Subject[]): number {
  return subjects.reduce((sum, s) => sum + s.topics.filter((t) => t.status === 'completed').length, 0);
}

export interface Suggestion {
  subject: Subject;
  topic: Topic;
  intent: TutorIntent;
}

/**
 * С чего продолжить: с предмета, по которому занимались последним, иначе с первого предмета, у которого
 * есть что запускать. Берётся из реальных данных (время занятий), а не из выдуманного плана.
 */
export function getSuggestion(subjects: Subject[], state: ProgressState): Suggestion | null {
  const lastStudied = [...state.topics]
    .filter((e) => e.lastStudiedAt !== undefined && subjects.some((s) => s.id === e.subjectId && s.grade === e.grade))
    .sort((a, b) => (b.lastStudiedAt ?? '').localeCompare(a.lastStudiedAt ?? ''))[0];

  const ordered = lastStudied
    ? [...subjects].sort((a, b) => Number(b.id === lastStudied.subjectId) - Number(a.id === lastStudied.subjectId))
    : subjects;

  for (const subject of ordered) {
    const target = getContinueTarget(subject);
    if (target) return { subject, topic: target.topic, intent: target.intent };
  }
  return null;
}
