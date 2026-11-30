import {
  getContinueTarget,
  getRecommendedActions,
  MAX_RECOMMENDATIONS,
  REVIEW_SCORE_THRESHOLD,
} from '../features/subject/recommendations';
import type { ProgressState, Subject } from '../types';
import { isDayKey, isIsoTimestamp, isNotFutureDayKey, isNotFutureIso } from './progress/model';
import { getAvailableGrades, getSubjects } from './subjects';
import { canStartSession, resolveTopicStatuses } from './topicRules';

/** Проверка целостности демо-данных. Возвращает список найденных проблем (пустой — всё в порядке). */
export function validateSubject(subject: Subject): string[] {
  const errors: string[] = [];
  const where = `${subject.id} (${subject.grade} класс)`;

  if (subject.topics.length === 0) errors.push(`${where}: нет ни одной темы`);

  // 1. Статусы должны совпадать с теми, что дают правила открытия тем.
  const expected = resolveTopicStatuses(subject.topics);
  const topicIds = new Set<string>();

  subject.topics.forEach((t, index) => {
    const at = `${where} / ${t.id}`;

    if (topicIds.has(t.id)) errors.push(`${at}: повторяющийся id темы`);
    topicIds.add(t.id);

    if (!Number.isInteger(t.lessonsDone) || !Number.isInteger(t.lessonsTotal)) {
      errors.push(`${at}: число уроков должно быть целым`);
    }
    if (t.lessonsTotal <= 0) errors.push(`${at}: в теме нет уроков`);
    if (t.lessonsDone < 0 || t.lessonsDone > t.lessonsTotal) {
      errors.push(`${at}: пройдено ${t.lessonsDone} из ${t.lessonsTotal}`);
    }

    if (t.status !== expected[index].status) {
      errors.push(`${at}: статус «${t.status}» не совпадает с вычисленным «${expected[index].status}»`);
    }
    // Закрытая тема не может иметь прогресса: это значит, что данные противоречат порядку открытия.
    if (t.status === 'locked' && t.lessonsDone !== 0) {
      errors.push(`${at}: тема закрыта, но по ней есть пройденные уроки`);
    }

    if (t.lastScore !== undefined) {
      if (!Number.isInteger(t.lastScore) || t.lastScore < 0 || t.lastScore > 100) {
        errors.push(`${at}: lastScore должен быть целым от 0 до 100`);
      }
      if (t.lessonsDone === 0) errors.push(`${at}: есть результат проверки, но тема не начата`);
    }
  });

  // 2. Суммы и прогресс предмета.
  const done = subject.topics.reduce((sum, t) => sum + t.lessonsDone, 0);
  const total = subject.topics.reduce((sum, t) => sum + t.lessonsTotal, 0);
  if (subject.lessonsDone !== done || subject.lessonsTotal !== total) errors.push(`${where}: сумма уроков не совпадает с темами`);
  if (subject.lessonsDone > subject.lessonsTotal) errors.push(`${where}: пройдено больше уроков, чем всего`);
  if (total > 0 && subject.progress !== Math.round((done / total) * 100)) errors.push(`${where}: прогресс вычислен неверно`);

  // 3. «Следующая тема» и кнопка продолжения.
  const frontier =
    subject.topics.find((t) => t.status === 'in_progress') ?? subject.topics.find((t) => t.status === 'available');
  if (frontier && subject.nextTopic !== frontier.title) {
    errors.push(`${where}: следующая тема «${subject.nextTopic}» не совпадает с «${frontier.title}»`);
  }

  const target = getContinueTarget(subject);
  if (target) {
    const request = { subjectId: subject.id, topicId: target.topic.id, intent: target.intent };
    if (!canStartSession(subject, request)) {
      errors.push(`${where}: кнопка продолжения (${target.intent}) создаёт недопустимый запрос для темы «${target.topic.id}»`);
    }
  } else if (subject.topics.length > 0 && subject.topics.every((t) => t.status === 'completed')) {
    errors.push(`${where}: курс пройден, но цель для повторения не найдена`);
  }

  // 4. Рекомендации.
  const actions = getRecommendedActions(subject);
  if (actions.length > MAX_RECOMMENDATIONS) errors.push(`${where}: рекомендаций больше ${MAX_RECOMMENDATIONS}`);

  for (const action of actions) {
    const topic = subject.topics.find((t) => t.id === action.topicId);
    if (!topic) {
      errors.push(`${where}: рекомендация ${action.id} ссылается на несуществующую тему`);
      continue;
    }
    if (!canStartSession(subject, { subjectId: subject.id, topicId: action.topicId, intent: action.intent })) {
      errors.push(`${where}: рекомендация ${action.id} (${action.intent}) недопустима для темы со статусом «${topic.status}»`);
    }
    if (action.intent === 'review' && (topic.lastScore === undefined || topic.lastScore >= REVIEW_SCORE_THRESHOLD)) {
      errors.push(`${where}: повторение ${action.id} без основания в данных`);
    }
  }

  return errors;
}

export function validateAll(subjects: Subject[]): string[] {
  const errors = subjects.flatMap(validateSubject);
  const ids = new Set<string>();
  for (const s of subjects) {
    if (ids.has(s.id)) errors.push(`${s.id}: повторяющийся id предмета`);
    ids.add(s.id);
  }
  return errors;
}

/**
 * Целостность сохранённого прогресса: все ссылки ведут на существующие темы, у закрытых тем нет прогресса
 * и результатов, значения в допустимых границах, повторов нет. Пустой список — состояние согласовано.
 */
export function validateProgressState(state: ProgressState): string[] {
  const errors: string[] = [];
  const grades = new Set([
    ...state.topics.map((t) => t.grade),
    ...state.taskResults.map((t) => t.grade),
    ...state.goals.map((g) => g.grade),
  ]);
  const composed = new Map([...grades].map((grade) => [grade, getSubjects(grade, state)]));
  const raw = new Map([...grades].map((grade) => [grade, getSubjects(grade)]));
  const statusOf = (grade: number, subjectId: string, topicId: string) =>
    composed.get(grade)?.find((s) => s.id === subjectId)?.topics.find((t) => t.id === topicId)?.status;
  const totalOf = (grade: number, subjectId: string, topicId: string) =>
    raw.get(grade)?.find((s) => s.id === subjectId)?.topics.find((t) => t.id === topicId)?.lessonsTotal;

  if (!Number.isInteger(state.profile.grade)) errors.push('profile: класс должен быть целым числом');
  else if (!getAvailableGrades().includes(state.profile.grade)) errors.push(`profile: для класса ${state.profile.grade} нет материала`);

  const seenTopics = new Set<string>();
  for (const e of state.topics) {
    const at = `${e.grade}/${e.subjectId}/${e.topicId}`;
    if (seenTopics.has(at)) errors.push(`${at}: повторяющаяся запись о теме`);
    seenTopics.add(at);

    const total = totalOf(e.grade, e.subjectId, e.topicId);
    if (total === undefined) {
      errors.push(`${at}: такой темы нет`);
      continue;
    }
    if (!Number.isInteger(e.lessonsDone) || e.lessonsDone < 0 || e.lessonsDone > total) errors.push(`${at}: пройдено ${e.lessonsDone} из ${total}`);
    if (statusOf(e.grade, e.subjectId, e.topicId) === 'locked') errors.push(`${at}: тема закрыта, но есть запись о занятиях`);
    if (e.lastScore !== undefined && (!Number.isInteger(e.lastScore) || e.lastScore < 0 || e.lastScore > 100 || e.lessonsDone === 0)) {
      errors.push(`${at}: некорректный результат проверки`);
    }
    if (e.lastStudiedAt !== undefined && (!isIsoTimestamp(e.lastStudiedAt) || !isNotFutureIso(e.lastStudiedAt))) errors.push(`${at}: некорректная дата занятия`);
  }

  const seenTasks = new Set<string>();
  for (const r of state.taskResults) {
    const at = `${r.grade}/${r.subjectId}/${r.topicId}/${r.id}`;
    if (seenTasks.has(at)) errors.push(`${at}: повторяющийся результат задания`);
    seenTasks.add(at);
    const status = statusOf(r.grade, r.subjectId, r.topicId);
    if (status === undefined) errors.push(`${at}: такой темы нет`);
    else if (status === 'locked') errors.push(`${at}: результат по закрытой теме`);
    if (!Number.isInteger(r.attempts) || r.attempts < 1) errors.push(`${at}: число попыток должно быть не меньше 1`);
  }

  const seenGoals = new Set<string>();
  for (const g of state.goals) {
    if (seenGoals.has(g.id)) errors.push(`${g.id}: повторяющаяся цель`);
    seenGoals.add(g.id);
    if (statusOf(g.grade, g.subjectId, g.topicId) === undefined) errors.push(`${g.id}: цель ссылается на несуществующую тему`);
  }

  const days = state.studyDays;
  if (!days.every((d) => isDayKey(d) && isNotFutureDayKey(d))) errors.push('studyDays: есть некорректные даты');
  if (new Set(days).size !== days.length || days.some((d, i) => i > 0 && d <= days[i - 1])) {
    errors.push('studyDays: дни должны быть уникальными и упорядоченными');
  }

  // 5. История попыток тестов: ссылки на существующие темы, согласованные числа, дата не в будущем.
  for (const a of state.quizAttempts ?? []) {
    const at = `${a.grade}/${a.subjectId}/${a.topicId}/${a.assignmentId}`;
    const status = statusOf(a.grade, a.subjectId, a.topicId);
    if (status === undefined) errors.push(`${at}: такой темы нет`);
    if (a.correctAnswers > a.totalQuestions) errors.push(`${at}: правильных ответов больше, чем вопросов`);
    if (a.score !== Math.round(a.correctAnswers / a.totalQuestions * 100)) errors.push(`${at}: оценка не совпадает с процентом правильных ответов`);
    if (!isIsoTimestamp(a.completedAt)) errors.push(`${at}: некорректная дата прохождения`);
    else if (!isNotFutureIso(a.completedAt)) errors.push(`${at}: дата прохождения в будущем`);
  }

  return errors;
}
