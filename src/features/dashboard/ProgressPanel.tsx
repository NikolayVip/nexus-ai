import type { CSSProperties } from 'react';
import Icon from '../../components/ui/Icon';
import { computeStreak, getCorrectTaskCount, getLessonsDone, getWeekActivity } from '../../data/progress/selectors';
import { getOverallProgress } from '../../data/subjects';
import { daysWord, lessonsWord } from '../../utils/plural';
import { useProgressState, useSubjects } from '../../hooks/useProgress';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const weekdayLabel = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });

export default function ProgressPanel() {
  const subjects = useSubjects();
  const progress = useProgressState();
  const overallProgress = getOverallProgress(subjects);
  const today = new Date();
  const week = getWeekActivity(progress.studyDays, today);
  const studiedDays = week.filter((d) => d.studied).length; void studiedDays;
  const streak = computeStreak(progress.studyDays, today);
  const offset = CIRCUMFERENCE * (1 - overallProgress / 100);
  const ringStyle = {
    '--circ': CIRCUMFERENCE,
    '--offset': offset,
  } as CSSProperties;

  return (
    <section
      className="progress-panel reveal"
      style={{ '--delay': '200ms' } as CSSProperties}
      aria-labelledby="progress-title"
    >
      <div className="section-header">
        <h2 id="progress-title" className="progress-panel-title">Учебный прогресс</h2>
        <span className="badge badge-new">7 дней</span>
      </div>

      <div className="progress-ring-container">
        <div className="progress-ring">
          <svg viewBox="0 0 120 120" role="img" aria-label={`Общий прогресс ${overallProgress}%`}>
            <circle className="progress-ring-bg" cx="60" cy="60" r={RADIUS} />
            <circle className="progress-ring-fill" cx="60" cy="60" r={RADIUS} style={ringStyle} />
          </svg>
          <div className="progress-ring-value">
            <span className="progress-ring-number">{overallProgress}%</span>
            <span className="progress-ring-label">общий</span>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div className="progress-week-grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {week.map((day) => (
              <div className="progress-week-day" key={day.dayKey}>
                <div className="progress-week-bar">
                  <div
                    className="progress-week-fill"
                    style={{ height: day.studied ? '100%' : '4%' }}
                    title={day.studied ? 'Занятие было' : 'Занятий не было'}
                  />
                </div>
                <span className="progress-week-label">{weekdayLabel.format(day.date)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="progress-stats-grid" style={{ marginTop: 'var(--space-4)' }}>
        <div className="progress-metric" style={{ padding: 'var(--space-3)' }}>
          <div className="progress-metric-icon" style={{ width: 32, height: 32, marginBottom: 'var(--space-2)' }}>
            <Icon name="flame" size={16} />
          </div>
          <div className="progress-metric-value" style={{ fontSize: 'var(--text-xl)' }}>{streak}</div>
          <div className="progress-metric-label">{daysWord(streak)} подряд</div>
        </div>
        <div className="progress-metric" style={{ padding: 'var(--space-3)' }}>
          <div className="progress-metric-icon" style={{ width: 32, height: 32, marginBottom: 'var(--space-2)' }}>
            <Icon name="check" size={16} />
          </div>
          <div className="progress-metric-value" style={{ fontSize: 'var(--text-xl)' }}>{getCorrectTaskCount(progress)}</div>
          <div className="progress-metric-label">верных ответов</div>
        </div>
        <div className="progress-metric" style={{ padding: 'var(--space-3)' }}>
          <div className="progress-metric-icon" style={{ width: 32, height: 32, marginBottom: 'var(--space-2)' }}>
            <Icon name="book" size={16} />
          </div>
          <div className="progress-metric-value" style={{ fontSize: 'var(--text-xl)' }}>{getLessonsDone(subjects)}</div>
          <div className="progress-metric-label">{lessonsWord(getLessonsDone(subjects))} пройдено</div>
        </div>
      </div>
    </section>
  );
}
