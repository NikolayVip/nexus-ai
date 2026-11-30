import type { Refusal } from '../../data/progress/actions';
import type { SendOutcome } from './chatSession';

/**
 * Реальное занятие — это принятое сообщение ученика. Открытие страницы, выбор темы и кнопка
 * «Начать занятие» (первым пишет репетитор) занятием не считаются и в прогресс не попадают.
 */
export function shouldRecordStudy(text: string | null, outcome: SendOutcome): boolean {
  return text !== null && outcome.accepted;
}

/** Понятные причины отказа при записи прогресса. */
export const refusalMessage: Record<Refusal, string> = {
  unknown_topic: 'Такой темы не найдено.',
  locked: 'Тема закрыта: сначала завершите предыдущую тему.',
  completed: 'В этой теме все уроки уже пройдены.',
  not_started: 'Тема ещё не начата.',
  invalid_input: 'Не удалось сохранить: некорректные данные.',
  no_change: 'Изменений нет.',
  limit_reached: 'Целей уже максимум. Достигни или удали одну из текущих.',
};
