/** Выбор формы слова по числу: plural(3, ['урок', 'урока', 'уроков']) → 'урока'. */
export function plural(n: number, forms: [string, string, string]): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return forms[0];
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return forms[1];
  return forms[2];
}

export const lessonsWord = (n: number) => plural(n, ['урок', 'урока', 'уроков']);
export const topicsWord = (n: number) => plural(n, ['тема', 'темы', 'тем']);
export const daysWord = (n: number) => plural(n, ['день', 'дня', 'дней']);
