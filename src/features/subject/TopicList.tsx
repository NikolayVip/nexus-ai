import type { CSSProperties } from 'react';
import Icon from '../../components/ui/Icon';
import ProgressBar from '../../components/ui/ProgressBar';
import type { Subject, TutorSessionRequest } from '../../types';
import { lessonsWord } from '../../utils/plural';
import { statusIcon } from './statusLabels';

export default function TopicList({ subject, onStart }: { subject: Subject; onStart: (request: TutorSessionRequest) => void }) {
  const completed = subject.topics.filter((t) => t.status === 'completed').length;

  // Текущая тема для карточки «Продолжить»: в процессе, иначе первая доступная, иначе первая тема
  const currentTopic =
    subject.topics.find((t) => t.status === 'in_progress') ??
    subject.topics.find((t) => t.status === 'available') ??
    subject.topics[0];

  const intentFor = (topic: { status: string }): 'learn' | 'continue' | 'review' => {
    if (topic.status === 'completed') return 'review';
    if (topic.status === 'in_progress') return 'continue';
    return 'learn';
  };

  const startTopic = (topicId: string) => {
    onStart({ subjectId: subject.id, topicId, intent: intentFor(subject.topics.find((t) => t.id === topicId)!) });
  };

  return (
    <section
      className="reveal"
      style={{ '--delay': '120ms' } as CSSProperties}
      aria-labelledby="topics-title"
    >
      <div className="section-header">
        <h2 id="topics-title" className="section-title">Темы</h2>
        <span className="badge badge-new">{completed} из {subject.topics.length} пройдено</span>
      </div>

      {/* Карточка «Продолжить» — крупная, с прогресс-полосой текущей темы */}
      {currentTopic && (
        <div className="continue-card">
          <div className="continue-card-header">
            <span className="continue-card-label">Продолжить</span>
            <span className="continue-card-progress-text">
              {currentTopic.lessonsDone} из {currentTopic.lessonsTotal} {lessonsWord(currentTopic.lessonsTotal)}
            </span>
          </div>
          <h3 className="continue-card-title">{currentTopic.title}</h3>
          <p className="continue-card-meta">{currentTopic.summary}</p>
          <ProgressBar
            value={Math.round((currentTopic.lessonsDone / currentTopic.lessonsTotal) * 100)}
            label={`Прогресс по теме «${currentTopic.title}»`}
          />
          <button
            type="button"
            className="btn btn-primary continue-card-btn"
            onClick={() => startTopic(currentTopic.id)}
          >
            Открыть <Icon name="arrow" size={14} />
          </button>
        </div>
      )}

      <ul className="topic-list">
        {subject.topics.map((topic) => {
          const isCompleted = topic.status === 'completed';
          const isInProgress = topic.status === 'in_progress';
          const isCurrent = currentTopic && topic.id === currentTopic.id;

          return (
            <li
              key={topic.id}
              className={`topic-item ${isCompleted ? 'completed' : ''} ${isInProgress ? 'in-progress' : ''} ${isCurrent ? 'current' : ''}`}
            >
              <button
                type="button"
                className="topic-card"
                onClick={() => startTopic(topic.id)}
                aria-label={topic.title}
              >
                <div className={`topic-card-status ${isCompleted ? 'done' : isInProgress ? 'active' : topic.status === 'locked' ? 'locked' : 'available'}`}>
                  <Icon name={statusIcon[topic.status]} size={16} />
                  {topic.status === 'locked' && (
                    <svg className="status-locked-icon" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Впереди по программе">
                      <path d="M4 8 L8 4 M8 4 L12 8 M8 4 L8 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <div className="topic-card-info">
                  <h3 className="topic-card-title">{topic.title}</h3>
                  <p className="topic-card-meta">
                    {topic.summary} · {topic.lessonsDone} из {topic.lessonsTotal} {lessonsWord(topic.lessonsTotal)}
                    {topic.lastScore !== undefined && ` · результат ${topic.lastScore}%`}
                  </p>
                </div>
                <div className="topic-card-arrow">
                  <Icon name="arrow" size={14} />
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-4)', lineHeight: 'var(--leading-relaxed)' }}>
        Учебные конспекты помогают повторять основные понятия. Они не заменяют школьный учебник и требуют сверки с программой учителя.
      </p>
    </section>
  );
}
