import type { CSSProperties } from 'react';
import Icon from '../../components/ui/Icon';
import { getAllowedIntents } from '../../data/topicRules';
import type { Subject, TutorIntent } from '../../types';
import { lessonsWord } from '../../utils/plural';
import CompleteLessonControl from './CompleteLessonControl';
import { statusLabel } from '../subject/statusLabels';
import { intentMeta, intentOrder } from './intents';
import type { LaunchCheck, TutorSelection } from './selection';

interface TutorContextPanelProps {
  subjects: Subject[];
  selection: TutorSelection;
  launch: LaunchCheck;
  onSubject: (subjectId: string) => void;
  onTopic: (topicId: string) => void;
  onIntent: (intent: TutorIntent) => void;
  /** Отметить очередной урок темы пройденным. Возвращает текст ошибки или null. */
  onCompleteLesson: () => string | null;
}

export default function TutorContextPanel({
  subjects,
  selection,
  launch,
  onSubject,
  onTopic,
  onIntent,
  onCompleteLesson,
}: TutorContextPanelProps) {
  const subject = subjects.find((s) => s.id === selection.subjectId);
  const allowedIntents = subject && selection.topicId !== null ? getAllowedIntents(subject, selection.topicId) : [];

  return (
    <aside className="tutor-context reveal" style={{ '--delay': '60ms' } as CSSProperties} aria-label="Настройки занятия">
      <section className="tutor-section">
        <span className="tutor-section-label">Предмет и тема</span>
        <div className="field">
          <label htmlFor="tutor-subject">Предмет</label>
          <div className="select-wrapper">
            <select id="tutor-subject" value={selection.subjectId ?? ''} onChange={(e) => onSubject(e.target.value)}>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <span className="select-arrow">▾</span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="tutor-topic">Тема</label>
          <div className="select-wrapper">
            <select
              id="tutor-topic"
              value={selection.topicId ?? ''}
              onChange={(e) => onTopic(e.target.value)}
              disabled={!subject}
            >
              {selection.topicId === null && (
                <option value="" disabled>
                  Нет доступных тем
                </option>
              )}
              {subject?.topics.map((t, index) => (
                <option key={t.id} value={t.id} disabled={getAllowedIntents(subject, t.id).length === 0}>
                  {index + 1}. {t.title} — {statusLabel[t.status]}
                </option>
              ))}
            </select>
            <span className="select-arrow">▾</span>
          </div>
        </div>
      </section>

      <section className="tutor-section">
        <span className="tutor-section-label">Учебное действие</span>
        <div className="intent-grid" role="group" aria-labelledby="intent-label">
          {intentOrder.map((intent) => {
            const enabled = allowedIntents.includes(intent);
            const active = selection.intent === intent;
            return (
              <button
                key={intent}
                type="button"
                aria-pressed={active}
                disabled={!enabled}
                title={enabled ? undefined : 'Недоступно для выбранной темы'}
                className={`tutor-intent-btn${active ? ' active' : ''}`}
                onClick={() => onIntent(intent)}
              >
                <span className="tutor-intent-btn-icon">
                  <Icon name={intent === 'learn' ? 'book' : intent === 'continue' ? 'play' : intent === 'practice' ? 'target' : 'refresh'} size={16} />
                </span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: 'block', fontWeight: 'var(--font-medium)' }}>{intentMeta[intent].label}</span>
                  <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)', marginTop: '2px' }}>{intentMeta[intent].hint}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="tutor-section">
        <span className="tutor-section-label">Текущий режим</span>
        {launch.ok ? (
          <div className="tutor-summary" aria-label="Текущий режим">
            <p className="tutor-summary-title">Текущий режим</p>
          <div className="tutor-summary-head">
            <div className="subject-icon">
              <Icon name={launch.subject.icon} size={20} />
            </div>
            <div>
              <strong>{intentMeta[launch.request.intent].label}</strong>
              <p className="muted">
                {launch.subject.name} · {launch.topic.title}
              </p>
            </div>
          </div>
          <p className="tutor-summary-meta">
            <span className="tutor-chip" data-status={launch.topic.status}>
              {statusLabel[launch.topic.status]}
            </span>
            <span className="muted">
              · {launch.topic.lessonsDone} из {launch.topic.lessonsTotal} {lessonsWord(launch.topic.lessonsTotal)}
            </span>
          </p>
          {(launch.request.intent === 'learn' || launch.request.intent === 'continue') && (
            <CompleteLessonControl
              key={`${launch.topic.id}-${launch.topic.lessonsDone}`}
              lessonNumber={launch.topic.lessonsDone + 1}
              lessonsTotal={launch.topic.lessonsTotal}
              onComplete={onCompleteLesson}
            />
          )}
        </div>
      ) : (
        <p className="tutor-warning" role="status">
          {launch.message}
        </p>
      )}
      </section>

      <p className="tutor-reset-note muted">При смене предмета, темы или действия диалог начинается заново.</p>
    </aside>
  );
}
