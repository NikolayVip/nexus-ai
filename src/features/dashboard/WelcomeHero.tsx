import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import AmbientLeaves from '../../components/ui/AmbientLeaves';
import { demoStudent } from '../../data/demo';
import { computeStreak, getLessonsDone, getSuggestion, type Suggestion } from '../../data/progress/selectors';
import { useProgressState, useSubjects } from '../../hooks/useProgress';
import { daysWord, lessonsWord } from '../../utils/plural';

function getGreeting(hour: number): string {
  if (hour < 5) return 'Доброй ночи';
  if (hour < 12) return 'Доброе утро';
  if (hour < 18) return 'Добрый день';
  return 'Добрый вечер';
}

function describeSuggestion(suggestion: Suggestion | null): string {
  if (!suggestion) return 'Выберите предмет и тему, с которой хотите начать.';
  const where = `«${suggestion.topic.title}» (${suggestion.subject.name})`;
  switch (suggestion.intent) {
    case 'learn':
      return `Начните с темы ${where}.`;
    case 'continue':
      return `Продолжите тему ${where}.`;
    case 'practice':
      return `Закрепите тему ${where} на практике.`;
    case 'review':
      return `Повторите тему ${where}.`;
  }
}

export default function WelcomeHero() {
  const subjects = useSubjects();
  const progress = useProgressState();
  const now = new Date();
  const streak = computeStreak(progress.studyDays, now);
  const lessonsDone = getLessonsDone(subjects);
  const dateLabel = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);

  return (
    <section className="welcome-hero reveal" style={{ '--delay': '0ms' } as CSSProperties}>
      <AmbientLeaves />
      <div className="welcome-hero-content">
        <p className="welcome-greeting">{dateLabel}</p>
        <h1 className="welcome-title">
          {getGreeting(now.getHours())},<br />
          <span style={{ color: 'var(--accent)' }}>{demoStudent.firstName}</span>
        </h1>
        <p className="welcome-subtitle">
          {describeSuggestion(getSuggestion(subjects, progress))} ИИ-репетитор поможет разобраться шаг за шагом.
        </p>

        <div className="hero-actions">
          <Link to="/tutor" className="btn btn-primary btn-hero">
            <Icon name="spark" size={18} />
            Спросить ИИ-репетитора
            <Icon name="arrow" size={18} />
          </Link>
        </div>
      </div>
      <div className="welcome-stats">
        <div className="stat-pill">
          <div className="stat-pill-icon">
            <Icon name="flame" size={18} />
          </div>
          <div>
            <div className="stat-pill-value">{streak > 0 ? streak : '—'}</div>
            <div className="stat-pill-label">{streak > 0 ? `${daysWord(streak)} подряд` : 'Серия начнётся'}</div>
          </div>
        </div>
        <div className="stat-pill">
          <div className="stat-pill-icon">
            <Icon name="check" size={18} />
          </div>
          <div>
            <div className="stat-pill-value">{lessonsDone}</div>
            <div className="stat-pill-label">{lessonsWord(lessonsDone)} пройдено</div>
          </div>
        </div>
      </div>
    </section>
  );
}
