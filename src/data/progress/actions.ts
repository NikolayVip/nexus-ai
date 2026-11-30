import type { ProgressState, QuizAttempt, Subject, TaskResult, Topic, TopicProgress, TutorIntent } from '../../types';
import { getAvailableGrades, getSubjects } from '../subjects';
import { getAllowedIntents } from '../topicRules';
import { MAX_GOALS, MAX_QUIZ_ATTEMPTS, MAX_STUDY_DAYS, MAX_TASK_RESULTS, isId, toDayKey } from './model';

/** Занятие по той же теме чаще раза в минуту не перезаписывается: незачем писать в хранилище на каждое сообщение. */
export const STUDY_THROTTLE_MS = 60_000;

export interface TopicRef {
  grade: number;
  subjectId: string;
  topicId: string;
}

export type Refusal = 'unknown_topic' | 'locked' | 'completed' | 'not_started' | 'invalid_input' | 'no_change' | 'limit_reached';

export type ActionResult = { changed: true; state: ProgressState } | { changed: false; reason: Refusal };

const refuse = (reason: Refusal): ActionResult => ({ changed: false, reason });

function locate(state: ProgressState, ref: TopicRef): { subject: Subject; topic: Topic } | null {
  const subject = getSubjects(ref.grade, state).find((s) => s.id === ref.subjectId);
  const topic = subject?.topics.find((t) => t.id === ref.topicId);
  return subject && topic ? { subject, topic } : null;
}

/**
 * Записать что-либо по теме можно, только если с ней допустимо хоть какое-то учебное действие:
 * закрытые темы исключены общим правилом (getAllowedIntents), а не отдельной проверкой статуса.
 */
type Opened =
  | { ok: true; subject: Subject; topic: Topic; allowed: TutorIntent[] }
  | { ok: false; refusal: Refusal };

function openTopic(state: ProgressState, ref: TopicRef): Opened {
  const found = locate(state, ref);
  if (!found) return { ok: false, refusal: 'unknown_topic' };
  const allowed = getAllowedIntents(found.subject, ref.topicId);
  if (allowed.length === 0) return { ok: false, refusal: 'locked' };
  return { ok: true, ...found, allowed };
}

const sameTopic = (e: TopicRef, ref: TopicRef) =>
  e.grade === ref.grade && e.subjectId === ref.subjectId && e.topicId === ref.topicId;

function upsertTopic(
  topics: TopicProgress[],
  ref: TopicRef,
  effectiveLessons: number,
  patch: Partial<TopicProgress>,
): TopicProgress[] {
  const index = topics.findIndex((e) => sameTopic(e, ref));
  if (index === -1) {
    return [...topics, { grade: ref.grade, subjectId: ref.subjectId, topicId: ref.topicId, lessonsDone: effectiveLessons, ...patch }];
  }
  return topics.map((e, i) => (i === index ? { ...e, ...patch } : e));
}

function addStudyDay(days: string[], key: string): string[] {
  return days.includes(key) ? days : [...days, key].sort().slice(-MAX_STUDY_DAYS);
}

/** Ученик сам подтвердил, что прошёл очередной урок темы. Единственное действие, меняющее число уроков. */
export function completeLesson(state: ProgressState, ref: TopicRef, now: Date): ActionResult {
  const open = openTopic(state, ref);
  if (!open.ok) return refuse(open.refusal);
  // У пройденной темы доступно только повторение: нового урока в ней нет.
  if (!open.allowed.includes('learn') && !open.allowed.includes('continue')) return refuse('completed');

  const nextLessonsDone = Math.min(open.topic.lessonsDone + 1, open.topic.lessonsTotal);
  if (nextLessonsDone === open.topic.lessonsDone) return refuse('no_change');

  return {
    changed: true,
    state: {
      ...state,
      topics: upsertTopic(state.topics, ref, open.topic.lessonsDone, { lessonsDone: nextLessonsDone, lastStudiedAt: now.toISOString() }),
      studyDays: addStudyDay(state.studyDays, toDayKey(now)),
    },
  };
}

/** Ученик действительно занимался по теме (отправил сообщение репетитору). Число уроков и статусы не меняются. */
export function recordStudy(state: ProgressState, ref: TopicRef, now: Date): ActionResult {
  const open = openTopic(state, ref);
  if (!open.ok) return refuse(open.refusal);

  const entry = state.topics.find((e) => sameTopic(e, ref));
  const last = entry?.lastStudiedAt ? Date.parse(entry.lastStudiedAt) : NaN;
  const elapsed = now.getTime() - last;
  if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < STUDY_THROTTLE_MS && state.studyDays.includes(toDayKey(now))) {
    return refuse('no_change');
  }

  return {
    changed: true,
    state: {
      ...state,
      topics: upsertTopic(state.topics, ref, open.topic.lessonsDone, { lastStudiedAt: now.toISOString() }),
      studyDays: addStudyDay(state.studyDays, toDayKey(now)),
    },
  };
}

export interface TaskInput {
  taskId: string;
  correct: boolean;
}

/** Результат задания. Повторная попытка по тому же заданию увеличивает число попыток и обновляет результат. */
export function recordTaskResult(state: ProgressState, ref: TopicRef, input: TaskInput, now: Date): ActionResult {
  if (!input || !isId(input.taskId) || typeof input.correct !== 'boolean') return refuse('invalid_input');
  const open = openTopic(state, ref);
  if (!open.ok) return refuse(open.refusal);

  const same = (r: TaskResult) => sameTopic(r, ref) && r.id === input.taskId;
  const previous = state.taskResults.find(same);
  const result: TaskResult = {
    id: input.taskId,
    grade: ref.grade,
    subjectId: ref.subjectId,
    topicId: ref.topicId,
    correct: input.correct,
    attempts: (previous?.attempts ?? 0) + 1,
    completedAt: now.toISOString(),
  };
  const taskResults = (previous ? state.taskResults.map((r) => (same(r) ? result : r)) : [...state.taskResults, result]).slice(
    -MAX_TASK_RESULTS,
  );

  return {
    changed: true,
    state: {
      ...state,
      taskResults,
      topics: upsertTopic(state.topics, ref, open.topic.lessonsDone, { lastStudiedAt: now.toISOString() }),
      studyDays: addStudyDay(state.studyDays, toDayKey(now)),
    },
  };
}

/** Завершённая попытка теста. Каждая попытка записывается как новая запись, включая повторные прохождения. */
export function recordQuizAttempt(
  state: ProgressState,
  input: Omit<QuizAttempt, 'id' | 'completedAt'>,
  now: Date,
): ActionResult {
  if (!input) return refuse('invalid_input');
  if (typeof input.grade !== 'number' || !Number.isInteger(input.grade)) return refuse('invalid_input');
  if (!isId(input.subjectId) || !isId(input.topicId) || !isId(input.assignmentId) || !isId(input.title)) return refuse('invalid_input');
  if (typeof input.correctAnswers !== 'number' || !Number.isInteger(input.correctAnswers) || input.correctAnswers < 0) return refuse('invalid_input');
  if (typeof input.totalQuestions !== 'number' || !Number.isInteger(input.totalQuestions) || input.totalQuestions <= 0) return refuse('invalid_input');
  if (input.correctAnswers > input.totalQuestions) return refuse('invalid_input');
  if (typeof input.score !== 'number' || !Number.isInteger(input.score) || input.score < 0 || input.score > 100) return refuse('invalid_input');
  if (input.score !== Math.round(input.correctAnswers / input.totalQuestions * 100)) return refuse('invalid_input');

  const found = locate(state, { grade: input.grade, subjectId: input.subjectId, topicId: input.topicId });
  if (!found) return refuse('unknown_topic');

  const timestamp = now.toISOString();
  const attempt: QuizAttempt = {
    ...input,
    id: `quiz:${Date.parse(timestamp)}:${Math.random().toString(36).slice(2, 10)}`,
    completedAt: timestamp,
  };
  return {
    changed: true,
    state: {
      ...state,
      quizAttempts: [...(state.quizAttempts ?? []), attempt].slice(-MAX_QUIZ_ATTEMPTS),
    },
  };
}

/** Результат проверки по теме (0–100). Допустим только у начатой темы, как требует validate.ts. */
export function recordTopicScore(state: ProgressState, ref: TopicRef, score: number): ActionResult {
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > 100) return refuse('invalid_input');
  const open = openTopic(state, ref);
  if (!open.ok) return refuse(open.refusal);
  if (open.topic.lessonsDone === 0) return refuse('not_started');

  const entry = state.topics.find((e) => sameTopic(e, ref));
  if (entry?.lastScore === score) return refuse('no_change');
  return {
    changed: true,
    state: { ...state, topics: upsertTopic(state.topics, ref, open.topic.lessonsDone, { lastScore: score }) },
  };
}

/** Выбор класса. Допустим только класс, для которого есть учебный материал. */
export function setGrade(state: ProgressState, grade: number): ActionResult {
  if (typeof grade !== 'number' || !Number.isInteger(grade) || !getAvailableGrades().includes(grade)) return refuse('invalid_input');
  if (state.profile.grade === grade) return refuse('no_change');
  return { changed: true, state: { ...state, profile: { ...state.profile, grade } } };
}

/** Цель «пройти тему». Идентификатор строится из темы, поэтому одну и ту же цель дважды не добавить. */
export function addGoal(state: ProgressState, ref: TopicRef, now: Date): ActionResult {
  const found = locate(state, ref);
  if (!found) return refuse('unknown_topic');
  if (found.topic.status === 'completed') return refuse('completed'); // цель уже достигнута
  if (found.topic.status === 'locked') return refuse('locked'); // Task 6: цель на закрытую тему недопустима
  const id = `goal:${ref.grade}:${ref.subjectId}:${ref.topicId}`;
  if (state.goals.some((g) => g.id === id)) return refuse('no_change');
  if (state.goals.length >= MAX_GOALS) return refuse('limit_reached');
  return {
    changed: true,
    state: {
      ...state,
      goals: [
        ...state.goals,
        { id, kind: 'complete_topic', grade: ref.grade, subjectId: ref.subjectId, topicId: ref.topicId, createdAt: now.toISOString() },
      ],
    },
  };
}

export function removeGoal(state: ProgressState, goalId: string): ActionResult {
  if (!state.goals.some((g) => g.id === goalId)) return refuse('no_change');
  return { changed: true, state: { ...state, goals: state.goals.filter((g) => g.id !== goalId) } };
}
