import type { TutorProvider } from '../../types';
import { createDemoTutor } from './demoTutor';

/**
 * Активный репетитор. Сейчас это демонстрационная заглушка без сети и ключей.
 * Чтобы подключить настоящую модель, достаточно вернуть здесь другой TutorProvider:
 * страница и чат менять не нужно.
 */
export const tutorProvider: TutorProvider = createDemoTutor();
