// Демонстрационный прогресс для проверок: ровно те значения, что раньше были зашиты в src/data/subjects.ts.
// Приложение его НЕ использует (при первом запуске прогресс пустой); он нужен тестам, чтобы они
// продолжали проверять правила открытия тем и рекомендации на тех же данных, что и раньше.
export const demoProgress = {
  version: 1,
  topics: [
    { grade: 8, subjectId: 'math', topicId: 'diagnostic', lessonsDone: 3, lastScore: 85 },
    { grade: 8, subjectId: 'math', topicId: 'fractions', lessonsDone: 6, lastScore: 91 },
    { grade: 8, subjectId: 'math', topicId: 'roots', lessonsDone: 6, lastScore: 64 },
    { grade: 8, subjectId: 'math', topicId: 'quadratic', lessonsDone: 4 },
    { grade: 8, subjectId: 'physics', topicId: 'heat-motion', lessonsDone: 5, lastScore: 86 },
    { grade: 8, subjectId: 'physics', topicId: 'heat-transfer', lessonsDone: 6, lastScore: 78 },
    { grade: 8, subjectId: 'physics', topicId: 'heat-amount', lessonsDone: 3 },
    { grade: 8, subjectId: 'russian', topicId: 'phrase', lessonsDone: 7, lastScore: 90 },
    { grade: 8, subjectId: 'russian', topicId: 'one-member', lessonsDone: 6, lastScore: 82 },
    { grade: 8, subjectId: 'russian', topicId: 'homogeneous', lessonsDone: 5, lastScore: 67 },
    { grade: 8, subjectId: 'russian', topicId: 'isolated', lessonsDone: 4 },
    { grade: 8, subjectId: 'english', topicId: 'present', lessonsDone: 6, lastScore: 94 },
    { grade: 8, subjectId: 'english', topicId: 'past', lessonsDone: 5, lastScore: 72 },
    { grade: 8, subjectId: 'english', topicId: 'present-perfect', lessonsDone: 3 },
    { grade: 8, subjectId: 'history', topicId: 'peter', lessonsDone: 6, lastScore: 88 },
    { grade: 8, subjectId: 'history', topicId: 'palace-coups', lessonsDone: 4, lastScore: 59 },
    { grade: 8, subjectId: 'history', topicId: 'catherine', lessonsDone: 2 },
    { grade: 8, subjectId: 'biology', topicId: 'tissues', lessonsDone: 5 },
    { grade: 8, subjectId: 'biology', topicId: 'skeleton', lessonsDone: 6, lastScore: 85 },
    { grade: 8, subjectId: 'biology', topicId: 'blood', lessonsDone: 6, lastScore: 74 },
  ],
  studyDays: [],
  taskResults: [],
};
