import type { CSSProperties } from 'react';
import Icon from '../../components/ui/Icon';
import type { Subject, TutorIntent, TutorSessionRequest } from '../../types';
import { lessonsWord, topicsWord } from '../../utils/plural';
import { getContinueTarget } from './recommendations';

const buttonLabel: Partial<Record<TutorIntent, string>> = {
  continue: 'Продолжить обучение',
  learn: 'Начать обучение',
  review: 'Повторить материал',
};

const currentLabel: Partial<Record<TutorIntent, string>> = {
  continue: 'Текущая тема',
  learn: 'Следующая тема',
  review: 'Повторение',
};

interface SubjectHeaderProps {
  subject: Subject;
  onStart: (request: TutorSessionRequest) => void;
}

export default function SubjectHeader({ subject, onStart }: SubjectHeaderProps) {
  const target = getContinueTarget(subject);
  const completedTopics = subject.topics.filter((t) => t.status === 'completed').length;

  return (
    <section className="subject-header reveal" style={{ '--delay': '0ms' } as CSSProperties}>
      <div className="subject-header-top">
        <div className="subject-header-icon">
          <Icon name={subject.icon} size={28} />
        </div>
        <div className="subject-header-info">
          <h1 className="subject-header-title">{subject.name}</h1>
          <p className="subject-header-meta">{subject.description}</p>
        </div>
      </div>

      <div className="subject-header-progress">
        <div className="subject-progress-bar">
          <div className="subject-progress-fill" style={{ width: `${subject.progress}%` }} />
        </div>
        <span className="subject-progress-value">{subject.progress}%</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
        {target ? (
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onStart({ subjectId: subject.id, topicId: target.topic.id, intent: target.intent })
              }
            >
              <Icon name={target.intent === 'review' ? 'refresh' : 'play'} size={18} />
              {buttonLabel[target.intent]}
            </button>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>
              {currentLabel[target.intent]}: <strong style={{ color: 'var(--text-primary)' }}>{target.topic.title}</strong>
            </span>
          </>
        ) : (
          <button type="button" className="btn btn-primary" disabled>
            Нет доступных тем
          </button>
        )}
      </div>

      <dl style={{ display: 'flex', gap: 'var(--space-6)', marginTop: 'var(--space-2)' }}>
        <div>
          <dt style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wider)' }}>Уроки</dt>
          <dd style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--font-semibold)', color: 'var(--text-primary)', marginTop: 'var(--space-1)' }}>{subject.lessonsDone} из {subject.lessonsTotal} {lessonsWord(subject.lessonsTotal)}</dd>
        </div>
        <div>
          <dt style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wider)' }}>Темы</dt>
          <dd style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--font-semibold)', color: 'var(--text-primary)', marginTop: 'var(--space-1)' }}>{completedTopics} из {subject.topics.length} {topicsWord(subject.topics.length)}</dd>
        </div>
      </dl>
    </section>
  );
}
