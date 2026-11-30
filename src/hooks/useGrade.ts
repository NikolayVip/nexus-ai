import { useSyncExternalStore } from 'react';
import { progressStore } from '../data/progress/browserStore';

/**
 * Выбранный класс из сохранённого профиля (по умолчанию 8). Страницы и компоненты берут класс только
 * отсюда. Сменить его можно через progressStore.setGrade; элемента выбора класса в интерфейсе пока нет.
 */
export function useGrade(): number {
  return useSyncExternalStore(progressStore.subscribe, () => progressStore.getState().profile.grade);
}
