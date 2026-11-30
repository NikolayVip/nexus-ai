/** Нормализация ответа ученика для сравнения с эталоном.
 *  - обрезает пробелы по краям
 *  - заменяет все виды минуса (U+2212 и др.) на обычный дефис
 *  - заменяет запятую на точку
 *  - схлопывает множественные пробелы в один
 */
export function normalizeAnswer(text: string): string {
  return text
    .trim()
    .replace(/[\u2212\u2013\u2014\u2010\u2011]/g, '-') // минус, en-dash, em-dash, hyphen, non-breaking hyphen
    .replace(',', '.')
    .replace(/\s+/g, ' ');
}

/** Проверка числового ответа с учётом допуска. */
export function checkNumericAnswer(userAnswer: string, correctAnswer: string, tolerance = 0.01): boolean {
  const normUser = normalizeAnswer(userAnswer);
  const normCorrect = normalizeAnswer(correctAnswer);
  const userNum = Number(normUser);
  const correctNum = Number(normCorrect);
  if (!Number.isFinite(userNum) || !Number.isFinite(correctNum)) return false;
  return Math.abs(userNum - correctNum) <= tolerance;
}

/** Проверка текстового ответа (short-text). */
export function checkShortTextAnswer(userAnswer: string, correctAnswer: string): boolean {
  const normUser = normalizeAnswer(userAnswer).toLowerCase();
  const normCorrect = normalizeAnswer(correctAnswer).toLowerCase();
  return normUser === normCorrect;
}