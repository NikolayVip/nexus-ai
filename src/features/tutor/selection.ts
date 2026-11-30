import { canStartSession, getAllowedIntents, isTutorIntent } from '../../data/topicRules';
import type { Subject, Topic, TutorIntent, TutorSessionRequest } from '../../types';
import { getContinueTarget } from '../subject/recommendations';
import { intentMeta } from './intents';

/** Что выбрано на странице. null — выбирать нечего (нет предметов или доступных тем). */
export interface TutorSelection {
  subjectId: string | null;
  topicId: string | null;
  intent: TutorIntent | null;
}

export const EMPTY_SELECTION: TutorSelection = { subjectId: null, topicId: null, intent: null };

export type LaunchCheck =
  | { ok: true; subject: Subject; topic: Topic; request: TutorSessionRequest }
  | { ok: false; code: 'no_subject' | 'no_topic' | 'no_intent' | 'locked' | 'not_allowed'; message: string };

export type LaunchOk = Extract<LaunchCheck, { ok: true }>;

/** Тема и действие по умолчанию — те же, что на кнопке «Продолжить» страницы предмета. */
function defaultsFor(subject: Subject): Pick<TutorSelection, 'topicId' | 'intent'> {
  const target = getContinueTarget(subject);
  return target ? { topicId: target.topic.id, intent: target.intent } : { topicId: null, intent: null };
}

export interface PreferredSelection {
  subjectId?: string | null;
  topicId?: string | null;
  intent?: unknown;
}

/** Начальный выбор. Пожелания (например, из ссылки) учитываются, только если запуск по ним разрешён. */
export function initialSelection(subjects: Subject[], preferred: PreferredSelection = {}): TutorSelection {
  const preferredSubject = subjects.find((s) => s.id === preferred.subjectId);
  const subject = preferredSubject ?? subjects[0];
  if (!subject) return EMPTY_SELECTION;

  const { topicId, intent } = preferred;
  if (
    preferredSubject &&
    typeof topicId === 'string' &&
    isTutorIntent(intent) &&
    canStartSession(subject, { subjectId: subject.id, topicId, intent })
  ) {
    return { subjectId: subject.id, topicId, intent };
  }
  return { subjectId: subject.id, ...defaultsFor(subject) };
}

/** При смене предмета выбранная тема сбрасывается: она принадлежит другому предмету. */
export function changeSubject(subjects: Subject[], current: TutorSelection, subjectId: string): TutorSelection {
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) return current;
  return { subjectId: subject.id, ...defaultsFor(subject) };
}

/** Тему без допустимых действий (закрытую) выбрать нельзя. Действие сохраняется, если подходит новой теме. */
export function changeTopic(subject: Subject, current: TutorSelection, topicId: string): TutorSelection {
  const allowed = getAllowedIntents(subject, topicId);
  if (allowed.length === 0) return current;
  const intent = current.intent !== null && allowed.includes(current.intent) ? current.intent : allowed[0];
  return { subjectId: subject.id, topicId, intent };
}

export function changeIntent(subject: Subject, current: TutorSelection, intent: TutorIntent): TutorSelection {
  if (current.topicId === null || !getAllowedIntents(subject, current.topicId).includes(intent)) return current;
  return { ...current, intent };
}

const refuse = (code: Extract<LaunchCheck, { ok: false }>['code'], message: string): LaunchCheck => ({
  ok: false,
  code,
  message,
});

/** Допустим ли запуск. Разрешение всегда даёт canStartSession; здесь только понятные причины отказа. */
export function checkLaunch(subjects: Subject[], selection: TutorSelection): LaunchCheck {
  const subject = subjects.find((s) => s.id === selection.subjectId);
  if (!subject) return refuse('no_subject', 'Выберите предмет.');
  if (selection.topicId === null) return refuse('no_topic', 'Для этого предмета пока нет доступных тем.');

  const topic = subject.topics.find((t) => t.id === selection.topicId);
  if (!topic) return refuse('no_topic', 'Выбранной темы нет в этом предмете.');
  if (selection.intent === null) return refuse('no_intent', 'Выберите действие.');

  const request: TutorSessionRequest = { subjectId: subject.id, topicId: topic.id, intent: selection.intent };
  if (canStartSession(subject, request)) return { ok: true, subject, topic, request };

  if (getAllowedIntents(subject, topic.id).length === 0) {
    return refuse('locked', `Тема «${topic.title}» пока закрыта: сначала завершите предыдущую тему.`);
  }
  const label = isTutorIntent(selection.intent) ? intentMeta[selection.intent].label : 'это действие';
  return refuse('not_allowed', `Для темы «${topic.title}» действие «${label}» сейчас недоступно.`);
}

/** Ссылка на страницу репетитора с уже выбранным контекстом (используется на странице предмета). */
export function buildTutorLink(request: TutorSessionRequest): string {
  const params = new URLSearchParams({ subject: request.subjectId, topic: request.topicId, intent: request.intent });
  return `/tutor?${params.toString()}`;
}

export function readPreferred(params: { get(name: string): string | null }): PreferredSelection {
  return { subjectId: params.get('subject'), topicId: params.get('topic'), intent: params.get('intent') };
}

/**
 * Приводит выбор в соответствие с актуальными правилами. Прогресс может измениться сам (ученик отметил
 * урок, другая вкладка сохранила данные): тема стала пройденной, доступной стала следующая и т. п.
 * Допустимый выбор не трогаем; недопустимый переносим на ближайший допустимый вариант.
 */
export function reconcileSelection(subjects: Subject[], selection: TutorSelection): TutorSelection {
  if (checkLaunch(subjects, selection).ok) return selection;
  const subject = subjects.find((s) => s.id === selection.subjectId);
  if (!subject) return initialSelection(subjects);
  if (selection.topicId !== null) {
    const next = changeTopic(subject, selection, selection.topicId);
    // Тема всё ещё открыта: меняется только действие. Но если ученик изучал тему и только что её прошёл,
    // не оставляем его на «повторении» без запроса, а переходим к следующей теме.
    const finishedWhileStudying = next.intent === 'review' && selection.intent !== 'review';
    if (next !== selection && !finishedWhileStudying) return next;
  }
  return changeSubject(subjects, selection, subject.id);
}

// Изучение новой темы и продолжение — одно занятие: когда после первого урока тема из «доступной»
// становится «в процессе», это то же занятие, и диалог сбрасывать не нужно.
const sessionGroup: Record<TutorIntent, string> = {
  learn: 'study',
  continue: 'study',
  practice: 'practice',
  review: 'review',
};

/** Пока ключ не меняется, диалог с репетитором сохраняется; смена предмета, темы или режима начинает его заново. */
export function chatResetKey(launch: LaunchCheck): string {
  if (!launch.ok) return 'none';
  return `${launch.request.subjectId}|${launch.request.topicId}|${sessionGroup[launch.request.intent]}`;
}
