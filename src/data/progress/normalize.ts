import type { ProgressState, QuizAttempt, StoredGoal, TaskResult, TopicProgress } from '../../types';
import { getSubjects } from '../subjects';
import {
  DEFAULT_GRADE,
  MAX_GOALS,
  MAX_LESSONS_PER_TOPIC,
  MAX_STUDY_DAYS,
  MAX_TASK_RESULTS,
  MAX_QUIZ_ATTEMPTS,
  SCHEMA_VERSION,
  isDayKey,
  isId,
  isIsoTimestamp,
  isNotFutureDayKey,
  isNotFutureIso,
  isRecord,
} from './model';

export type NormalizeResult =
  | { ok: true; state: ProgressState; issues: string[] }
  | { ok: false; reason: 'invalid_shape' | 'unsupported_version' };

const isGrade = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 11;

function parseTopic(raw: unknown): TopicProgress | null {
  if (!isRecord(raw)) return null;
  const { grade, subjectId, topicId, lessonsDone, lastStudiedAt, lastScore } = raw;
  if (!isGrade(grade) || !isId(subjectId) || !isId(topicId)) return null;
  if (typeof lessonsDone !== 'number' || !Number.isInteger(lessonsDone) || lessonsDone < 0 || lessonsDone > MAX_LESSONS_PER_TOPIC) {
    return null;
  }
  const entry: TopicProgress = { grade, subjectId, topicId, lessonsDone };
  // Необязательные поля: некорректное значение отбрасывается, запись остаётся.
  if (isIsoTimestamp(lastStudiedAt) && isNotFutureIso(lastStudiedAt)) entry.lastStudiedAt = lastStudiedAt;
  if (typeof lastScore === 'number' && Number.isInteger(lastScore) && lastScore >= 0 && lastScore <= 100) {
    entry.lastScore = lastScore;
  }
  return entry;
}

function parseGoal(raw: unknown): StoredGoal | null {
  if (!isRecord(raw)) return null;
  const { id, kind, grade, subjectId, topicId, createdAt } = raw;
  if (!isId(id) || kind !== 'complete_topic' || !isGrade(grade) || !isId(subjectId) || !isId(topicId)) return null;
  if (!isIsoTimestamp(createdAt)) return null;
  return { id, kind, grade, subjectId, topicId, createdAt };
}


function parseQuizAttempt(raw: unknown): QuizAttempt | null {
  if (!isRecord(raw)) return null;
  const { id, grade, subjectId, topicId, assignmentId, title, correctAnswers, totalQuestions, score, completedAt } = raw;
  if (!isId(id) || !isGrade(grade) || !isId(subjectId) || !isId(topicId) || !isId(assignmentId)) return null;
  if (typeof title !== 'string' || title.length > 300) return null;
  if (typeof totalQuestions !== 'number' || !Number.isInteger(totalQuestions) || totalQuestions < 1 || totalQuestions > 200) return null;
  if (typeof correctAnswers !== 'number' || !Number.isInteger(correctAnswers) || correctAnswers < 0 || correctAnswers > totalQuestions) return null;
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 100 || score !== Math.round(correctAnswers / totalQuestions * 100)) return null;
  if (!isIsoTimestamp(completedAt) || !isNotFutureIso(completedAt)) return null;
  return { id, grade, subjectId, topicId, assignmentId, title, correctAnswers, totalQuestions, score, completedAt };
}

function parseTask(raw: unknown): TaskResult | null {
  if (!isRecord(raw)) return null;
  const { id, grade, subjectId, topicId, correct, attempts, completedAt } = raw;
  if (!isId(id) || !isGrade(grade) || !isId(subjectId) || !isId(topicId)) return null;
  if (typeof correct !== 'boolean') return null;
  if (typeof attempts !== 'number' || !Number.isInteger(attempts) || attempts < 1 || attempts > 1000) return null;
  if (!isIsoTimestamp(completedAt)) return null;
  return { id, grade, subjectId, topicId, correct, attempts, completedAt };
}

/**
 * Структурная проверка прочитанных данных. Содержимому localStorage не доверяем: проверяем тип каждого
 * поля, отбрасываем некорректные записи и повторы, ограничиваем размеры. Чем-то непоправимым считается
 * только неизвестная версия или то, что данные вообще не объект.
 * Когда появится версия 2, здесь добавляется миграция: raw версии 1 → формат версии 2.
 */
export function normalizeProgress(raw: unknown): NormalizeResult {
  if (!isRecord(raw)) return { ok: false, reason: 'invalid_shape' };
  if (typeof raw.version !== 'number') return { ok: false, reason: 'invalid_shape' };
  if (raw.version !== SCHEMA_VERSION) return { ok: false, reason: 'unsupported_version' };

  const issues: string[] = [];
  const list = (name: string): unknown[] => {
    const value = raw[name];
    if (Array.isArray(value)) return value;
    issues.push(`${name}: нет списка, используется пустой`);
    return [];
  };

  // Повторы по ключу: побеждает последняя запись.
  const topics = new Map<string, TopicProgress>();
  for (const item of list('topics')) {
    const entry = parseTopic(item);
    if (!entry) {
      issues.push('topics: запись отброшена как некорректная');
      continue;
    }
    topics.set(`${entry.grade}\u0000${entry.subjectId}\u0000${entry.topicId}`, entry);
  }

  const days = new Set<string>();
  for (const item of list('studyDays')) {
    if (isDayKey(item) && isNotFutureDayKey(item)) days.add(item);
    else issues.push('studyDays: значение отброшено как некорректное');
  }

  const tasks = new Map<string, TaskResult>();
  for (const item of list('taskResults')) {
    const task = parseTask(item);
    if (!task) {
      issues.push('taskResults: запись отброшена как некорректная');
      continue;
    }
    tasks.set(`${task.grade}\u0000${task.subjectId}\u0000${task.topicId}\u0000${task.id}`, task);
  }

  const quizAttempts = new Map<string, QuizAttempt>();
  if (raw.quizAttempts !== undefined && !Array.isArray(raw.quizAttempts)) issues.push('quizAttempts: неверный формат списка, используется пустой');
  for (const item of Array.isArray(raw.quizAttempts) ? raw.quizAttempts : []) {
    const attempt = parseQuizAttempt(item);
    if (!attempt) { issues.push('quizAttempts: запись отброшена как некорректная'); continue; }
    quizAttempts.set(attempt.id, attempt);
  }

  // Профиль: при отсутствии или порче берётся класс по умолчанию, остальные данные не страдают.
  let grade = DEFAULT_GRADE;
  if (isRecord(raw.profile) && isGrade(raw.profile.grade)) grade = raw.profile.grade;
  else issues.push('profile: класс не найден, используется класс по умолчанию');

  const goals = new Map<string, StoredGoal>();
  for (const item of list('goals')) {
    const goal = parseGoal(item);
    if (!goal) {
      issues.push('goals: запись отброшена как некорректная');
      continue;
    }
    goals.set(goal.id, goal);
  }

  return {
    ok: true,
    issues,
    state: {
      version: SCHEMA_VERSION,
      profile: { grade },
      goals: [...goals.values()].slice(0, MAX_GOALS),
      topics: [...topics.values()],
      studyDays: [...days].sort().slice(-MAX_STUDY_DAYS),
      taskResults: [...tasks.values()].sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-MAX_TASK_RESULTS),
      ...(raw.quizAttempts !== undefined ? { quizAttempts: [...quizAttempts.values()].sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-MAX_QUIZ_ATTEMPTS) } : {}),
    },
  };
}

/**
 * Согласование с учебным материалом: записи о несуществующих темах отбрасываются, число пройденных уроков
 * не превышает число уроков в теме, а у тем, закрытых порядком открытия, не остаётся прогресса и результатов.
 * Так повреждённые или подделанные данные не могут открыть закрытую тему.
 */
export function reconcileWithContent(state: ProgressState): { state: ProgressState; issues: string[] } {
  const issues: string[] = [];
  const catalog = new Map(
    [...new Set([...state.topics.map((t) => t.grade), ...state.taskResults.map((t) => t.grade), ...(state.quizAttempts ?? []).map((t) => t.grade), ...state.goals.map((g) => g.grade)])].map((grade) => [
      grade,
      getSubjects(grade),
    ]),
  );
  const find = (grade: number, subjectId: string, topicId: string) =>
    catalog.get(grade)?.find((s) => s.id === subjectId)?.topics.find((t) => t.id === topicId);

  // 1. Неизвестные темы и слишком большой прогресс.
  const topics: TopicProgress[] = [];
  for (const entry of state.topics) {
    const known = find(entry.grade, entry.subjectId, entry.topicId);
    if (!known) {
      issues.push(`${entry.subjectId}/${entry.topicId}: такой темы нет, запись отброшена`);
      continue;
    }
    const lessonsDone = Math.min(entry.lessonsDone, known.lessonsTotal);
    if (lessonsDone !== entry.lessonsDone) issues.push(`${entry.subjectId}/${entry.topicId}: прогресс уменьшен до числа уроков темы`);
    const { lastScore, ...rest } = entry;
    topics.push({ ...rest, lessonsDone, ...(lastScore !== undefined && lessonsDone > 0 ? { lastScore } : {}) });
  }

  // 2. Закрытые порядком открытия темы: по ним не может быть ни прогресса, ни результатов.
  const interim: ProgressState = { ...state, topics };
  const composed = new Map([...catalog.keys()].map((grade) => [grade, getSubjects(grade, interim)]));
  const isLocked = (grade: number, subjectId: string, topicId: string) =>
    composed.get(grade)?.find((s) => s.id === subjectId)?.topics.find((t) => t.id === topicId)?.status === 'locked';

  const keptTopics = topics.filter((e) => {
    const locked = isLocked(e.grade, e.subjectId, e.topicId);
    if (locked) issues.push(`${e.subjectId}/${e.topicId}: тема закрыта, запись о занятиях отброшена`);
    return !locked;
  });
  const keptTasks = state.taskResults.filter((r) => {
    const topic = find(r.grade, r.subjectId, r.topicId);
    const valid = topic !== undefined && !isLocked(r.grade, r.subjectId, r.topicId);
    if (!valid) issues.push(`${r.subjectId}/${r.topicId}/${r.id}: результат задания отброшен (тема неизвестна или закрыта)`);
    return valid;
  });

  const keptGoals = state.goals.filter((g) => {
    const known = find(g.grade, g.subjectId, g.topicId);
    if (!known) {
      issues.push(`${g.subjectId}/${g.topicId}: цель отброшена, такой темы нет`);
      return false;
    }
    if (known.status === 'locked') {
      issues.push(`${g.subjectId}/${g.topicId}: цель отброшена, тема закрыта`);
      return false;
    }
    return true;
  });

  const keptQuizAttempts = (state.quizAttempts ?? []).filter((r) => {
    const known = find(r.grade, r.subjectId, r.topicId);
    if (!known) {
      issues.push(`${r.assignmentId}: история теста отброшена (такой темы нет)`);
      return false;
    }
    return true;
  });
  return { state: { ...state, topics: keptTopics, taskResults: keptTasks, ...(state.quizAttempts !== undefined ? { quizAttempts: keptQuizAttempts } : {}), goals: keptGoals }, issues };
}
