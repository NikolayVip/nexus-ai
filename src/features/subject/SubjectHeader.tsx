import Icon from '../../components/ui/Icon';
import type { Subject, TutorSessionRequest } from '../../types';
import { lessonsWord, topicsWord } from '../../utils/plural';
import { getContinueTarget } from './recommendations';
void lessonsWord;
void topicsWord;

const buttonLabel: Record<string, string> = {
  continue: 'Продолжить обучение',
  learn: 'Начать обучение',
  review: 'Повторить материал',
};

const currentLabel: Record<string, string> = {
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
    <section className="subject-header reveal">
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

      <div className="subject-header-actions">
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
            <span className="subject-header-current">
              {currentLabel[target.intent]}: <strong>{target.topic.title}</strong>
            </span>
          </>
        ) : (
          <button type="button" className="btn btn-primary" disabled>
            Нет доступных тем
          </button>
        )}
      </div>

      <div className="subject-header-stats">
        <div className="subject-stat">
          <div className="subject-stat-value">{subject.lessonsDone} из {subject.lessonsTotal}</div>
          <div className="subject-stat-label">уроков</div>
        </div>
        <div className="subject-stat">
          <div className="subject-stat-value">{completedTopics} из {subject.topics.length}</div>
          <div className="subject-stat-label">тем</div>
        </div>
      </div>
    </section>
  );
}
