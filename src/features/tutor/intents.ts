import type { TutorIntent } from '../../types';

/** Порядок показа и подписи действий в интерфейсе. Допустимость действий определяется в data/topicRules.ts. */
export const intentOrder: readonly TutorIntent[] = ['learn', 'continue', 'practice', 'review'];

export const intentMeta: Record<TutorIntent, { label: string; hint: string }> = {
  learn: { label: 'Изучение новой темы', hint: 'Знакомство с темой с нуля' },
  continue: { label: 'Продолжение изучения', hint: 'Вернуться к начатой теме' },
  practice: { label: 'Практика', hint: 'Закрепить тему заданиями' },
  review: { label: 'Повторение', hint: 'Освежить пройденную тему' },
};
