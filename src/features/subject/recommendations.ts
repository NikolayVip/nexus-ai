import { canStartSession } from '../../data/topicRules';
import type { RecommendedAction, Subject, Topic, TutorIntent } from '../../types';
import { lessonsWord } from '../../utils/plural';

/** Тема считается слабой, если результат последней проверки ниже этого порога. */
export const REVIEW_SCORE_THRESHOLD = 70;
/** Сколько рекомендаций помещается в блок «Что делать дальше». */
export const MAX_RECOMMENDATIONS = 3;

/** Пройденная тема с самым низким результатом. Темы без результата не учитываются. */
function findLowestScoreCompleted(subject: Subject, belowThresholdOnly: boolean): Topic | undefined {
  let lowest: Topic | undefined;
  for (const t of subject.topics) {
    if (t.status !== 'completed' || t.lastScore === undefined) continue;
    if (belowThresholdOnly && t.lastScore >= REVIEW_SCORE_THRESHOLD) continue;
    if (!lowest || t.lastScore < (lowest.lastScore ?? Infinity)) lowest = t;
  }
  return lowest;
}

/**
 * Тема, с которой ученик может продолжить. Всегда стартуемая (не закрытая):
 * - тема в процессе → «продолжить»; иначе доступная тема → «начать»;
 * - если пройден весь курс → «повторить» (самую слабую по результатам, а без данных — последнюю);
 * - если стартовать нечего (например, всё закрыто ограничением) → null.
 */
export function getContinueTarget(subject: Subject): { topic: Topic; intent: TutorIntent } | null {
  const inProgress = subject.topics.find((t) => t.status === 'in_progress');
  if (inProgress) return { topic: inProgress, intent: 'continue' };

  const available = subject.topics.find((t) => t.status === 'available');
  if (available) return { topic: available, intent: 'learn' };

  if (subject.topics.length > 0 && subject.topics.every((t) => t.status === 'completed')) {
    const topic = findLowestScoreCompleted(subject, false) ?? subject.topics[subject.topics.length - 1];
    return { topic, intent: 'review' };
  }
  return null;
}

/**
 * Рекомендации выводятся только из данных о темах. Порядок приоритета:
 * 1. продолжить тему в процессе или начать доступную;
 * 2. повторить пройденную тему с результатом проверки ниже порога (только при наличии данных);
 * 3. закрепить тему в процессе на практике.
 * Закрытые темы не рекомендуются. Список обрезается до MAX_RECOMMENDATIONS.
 */
export function getRecommendedActions(subject: Subject): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  const inProgress = subject.topics.find((t) => t.status === 'in_progress');
  const available = subject.topics.find((t) => t.status === 'available');
  const weak = findLowestScoreCompleted(subject, true);

  if (inProgress) {
    const left = inProgress.lessonsTotal - inProgress.lessonsDone;
    actions.push({
      id: `continue-${inProgress.id}`,
      intent: 'continue',
      topicId: inProgress.id,
      title: `Продолжить тему «${inProgress.title}»`,
      description: `Осталось ${left} ${lessonsWord(left)} из ${inProgress.lessonsTotal}.`,
    });
  } else if (available) {
    actions.push({
      id: `learn-${available.id}`,
      intent: 'learn',
      topicId: available.id,
      title: `Начать тему «${available.title}»`,
      description: available.summary,
    });
  }

  if (weak) {
    actions.push({
      id: `review-${weak.id}`,
      intent: 'review',
      topicId: weak.id,
      title: `Повторить «${weak.title}»`,
      description: `Результат последней проверки: ${weak.lastScore}%. Стоит вернуться к теме.`,
    });
  }

  if (inProgress) {
    actions.push({
      id: `practice-${inProgress.id}`,
      intent: 'practice',
      topicId: inProgress.id,
      title: 'Закрепить на практике',
      description: `Несколько заданий по теме «${inProgress.title}».`,
    });
  }

  // Отсекаем всё, что нельзя запустить: тема закрыта, не существует или не подходит намерению.
  return actions
    .filter((a) => canStartSession(subject, { subjectId: subject.id, topicId: a.topicId, intent: a.intent }))
    .slice(0, MAX_RECOMMENDATIONS);
}
