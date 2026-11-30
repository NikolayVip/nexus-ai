import type { CSSProperties } from 'react';
import Icon from '../../components/ui/Icon';
import ProgressBar from '../../components/ui/ProgressBar';
import type { Subject } from '../../types';
import { Link } from 'react-router-dom';
import { lessonsWord } from '../../utils/plural';
import { statusIcon } from './statusLabels';

export default function TopicList({ subject }: { subject: Subject }) {
  const completed = subject.topics.filter((t) => t.status === 'completed').length;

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

      <ul className="topic-list">
        {subject.topics.map((topic, index) => (
          <li
            key={topic.id}
            className={`topic-item ${topic.status === 'locked' ? 'locked' : ''}`}
            title={topic.status === 'locked' ? 'Откроется после завершения предыдущей темы' : undefined}
          >
            <div className={`topic-item-status ${topic.status === 'completed' ? 'done' : topic.status === 'in_progress' ? 'active' : 'locked'}`}>
              <Icon name={statusIcon[topic.status]} size={16} />
            </div>
            <div className="topic-item-info">
              <h3 className="topic-item-title">
                {index + 1}. {topic.title}
              </h3>
              <p className="topic-item-meta">
                {topic.summary} · {topic.lessonsDone} из {topic.lessonsTotal} {lessonsWord(topic.lessonsTotal)}
                {topic.lastScore !== undefined && ` · результат ${topic.lastScore}%`}
              </p>
              {topic.status === 'in_progress' && (
                <div style={{ marginTop: 'var(--space-2)' }}>
                  <ProgressBar
                    value={Math.round((topic.lessonsDone / topic.lessonsTotal) * 100)}
                    label={`Прогресс по теме «${topic.title}»`}
                  />
                </div>
              )}
            </div>
            {topic.status !== 'locked' && (
              <Link className="btn btn-ghost btn-sm" to={`/subjects/${subject.id}/topics/${topic.id}`}>
                Открыть <Icon name="arrow" size={14} />
              </Link>
            )}
          </li>
        ))}
      </ul>

      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-4)', lineHeight: 'var(--leading-relaxed)' }}>
        Учебные конспекты помогают повторять основные понятия. Они не заменяют школьный учебник и требуют сверки с программой учителя.
      </p>
    </section>
  );
}
