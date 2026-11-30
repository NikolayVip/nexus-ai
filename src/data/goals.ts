import type { Goal, ProgressState, Subject } from '../types';

/**
 * Цели ученика с прогрессом, вычисленным из реальных пройденных уроков темы.
 * Сроков и других показателей, которых в данных нет, не выдумываем. Создавать цели в интерфейсе пока
 * нельзя (механизм заложен в хранилище: addGoal/removeGoal), поэтому у нового ученика список пуст.
 */
export function getGoals(subjects: Subject[], state: ProgressState): Goal[] {
  return state.goals.flatMap((stored): Goal[] => {
    const subject = subjects.find((s) => s.grade === stored.grade && s.id === stored.subjectId);
    const topic = subject?.topics.find((t) => t.id === stored.topicId);
    if (!subject || !topic) return [];
    return [
      {
        id: stored.id,
        title: `Пройти тему «${topic.title}»`,
        subject: subject.name,
        progress: topic.lessonsTotal > 0 ? Math.round((topic.lessonsDone / topic.lessonsTotal) * 100) : 0,
        status: topic.status === 'completed' ? 'done' : 'active',
      },
    ];
  });
}
