import type { QuizAttempt } from '../../types';

export interface QuizInsight {
  assignmentId: string;
  subjectId: string;
  topicId: string;
  title: string;
  latestScore: number;
  previousScore?: number;
  attempts: number;
  trend: 'improved' | 'declined' | 'stable' | 'new';
  needsReview: boolean;
}

/** Сводка по каждому тесту: сравниваем два последних полных прохождения, а не отдельные ответы. */
export function getQuizInsights(
  attempts: readonly QuizAttempt[],
  reviewThreshold = 70
): QuizInsight[] {
  const groups = new Map<string, QuizAttempt[]>();

  for (const attempt of attempts) {
    const key = `${attempt.grade}:${attempt.subjectId}:${attempt.assignmentId}`;
    const group = groups.get(key) ?? [];
    group.push(attempt);
    groups.set(key, group);
  }

  return [...groups.values()]
    .map((group): QuizInsight => {
      const ordered = [...group].sort((a, b) =>
        b.completedAt.localeCompare(a.completedAt)
      );

      const latest = ordered[0];
      const previous = ordered[1];
      const delta = previous ? latest.score - previous.score : 0;

      return {
        assignmentId: latest.assignmentId,
        subjectId: latest.subjectId,
        topicId: latest.topicId,
        title: latest.title,
        latestScore: latest.score,
        ...(previous ? { previousScore: previous.score } : {}),
        attempts: ordered.length,
        trend: !previous
          ? 'new'
          : delta > 0
            ? 'improved'
            : delta < 0
              ? 'declined'
              : 'stable',
        needsReview: latest.score < reviewThreshold,
      };
    })
    .sort(
      (a, b) =>
        Number(b.needsReview) - Number(a.needsReview) ||
        a.latestScore - b.latestScore ||
        a.title.localeCompare(b.title, 'ru')
    );
}
