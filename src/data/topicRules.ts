import type { Subject, Topic, TopicStatus, TutorIntent, TutorSessionRequest } from '../types';

/** Тема в исходных данных: статус не хранится, он вычисляется правилами ниже. */
export type TopicInput = Omit<Topic, 'status'>;

/**
 * Единственное место, где определяется статус темы:
 * - закрыта, если у неё есть особое ограничение или предыдущая тема не пройдена;
 * - иначе пройдена / в процессе / доступна по числу пройденных уроков.
 * Первая тема доступна, если нет ограничения.
 */
function deriveStatus(input: TopicInput, previous: Topic | undefined): TopicStatus {
  if (input.restricted) return 'locked';
  if (previous && previous.status !== 'completed') return 'locked';
  if (input.lessonsDone >= input.lessonsTotal) return 'completed';
  if (input.lessonsDone > 0) return 'in_progress';
  return 'available';
}

export function resolveTopicStatuses(inputs: TopicInput[]): Topic[] {
  const result: Topic[] = [];
  inputs.forEach((input, index) => {
    result.push({ ...input, status: deriveStatus(input, result[index - 1]) });
  });
  return result;
}

/**
 * Для каждого намерения — допустимые статусы темы.
 * 'learn' принимает 'available' и 'locked': любая тема открывается для изучения.
 * 'continue' — только 'in_progress', 'review' — только 'completed'.
 */
const allowedStatuses: Record<TutorIntent, readonly TopicStatus[]> = {
  continue: ['in_progress'],
  practice: ['in_progress'],
  learn: ['available', 'locked'],
  review: ['completed'],
};

/** Все намерения; список берётся из единственной таблицы правил выше. */
export const TUTOR_INTENTS = Object.keys(allowedStatuses) as TutorIntent[];

/** Проверка значения во время выполнения (URL, хранилище, ответ сети): типам TypeScript там доверять нельзя. */
export function isTutorIntent(value: unknown): value is TutorIntent {
  // hasOwnProperty, а не `in`: иначе 'constructor' или 'toString' сошли бы за намерения.
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(allowedStatuses, value);
}

/**
 * Защита на границе интерфейса: запрос должен относиться к этому предмету, к существующей теме
 * и подходить её статусу. Любые некорректные данные приводят к отказу (false), а не к исключению.
 */
export function canStartSession(subject: Subject, request: TutorSessionRequest): boolean {
  if (!subject || typeof subject !== 'object' || !Array.isArray(subject.topics)) return false;
  if (!request || typeof request !== 'object') return false;

  const { subjectId, topicId, intent } = request as { subjectId: unknown; topicId: unknown; intent: unknown };
  if (subjectId !== subject.id || typeof topicId !== 'string' || !isTutorIntent(intent)) return false;

  const topic = subject.topics.find((t) => t?.id === topicId);
  return topic !== undefined && allowedStatuses[intent].includes(topic.status);
}

/** Какие действия допустимы для темы. Строится поверх canStartSession, чтобы правила не дублировались. */
export function getAllowedIntents(subject: Subject, topicId: string): TutorIntent[] {
  return TUTOR_INTENTS.filter((intent) => canStartSession(subject, { subjectId: subject.id, topicId, intent }));
}
