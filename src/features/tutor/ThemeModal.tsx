import Icon from '../../components/ui/Icon';
import { getAllowedIntents } from '../../data/topicRules';
import type { Subject, TutorIntent } from '../../types';
import { statusLabel } from '../subject/statusLabels';
import { intentMeta, intentOrder } from './intents';
import type { LaunchCheck, TutorSelection } from './selection';

interface ThemeModalProps {
  subjects: Subject[];
  selection: TutorSelection;
  launch: LaunchCheck;
  onSubject: (subjectId: string) => void;
  onTopic: (topicId: string) => void;
  onIntent: (intent: TutorIntent) => void;
  onClose: () => void;
  onStart: () => void;
}

export default function ThemeModal({ subjects, selection, launch, onSubject, onTopic, onIntent, onClose, onStart }: ThemeModalProps) {
  const subject = subjects.find((s) => s.id === selection.subjectId);
  const allowedIntents = subject && selection.topicId !== null ? getAllowedIntents(subject, selection.topicId) : [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal tutor-theme-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Сменить тему</h3>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          <section className="tutor-section">
            <span className="tutor-section-label">Предмет и тема</span>
            <div className="field">
              <label htmlFor="modal-subject">Предмет</label>
              <div className="select-wrapper">
                <select id="modal-subject" value={selection.subjectId ?? ''} onChange={(e) => onSubject(e.target.value)}>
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
              <label htmlFor="modal-topic">Тема</label>
              <div className="select-wrapper">
                <select id="modal-topic" value={selection.topicId ?? ''} onChange={(e) => onTopic(e.target.value)} disabled={!subject}>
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
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Отмена</button>
          <button type="button" className="btn btn-primary" onClick={onStart} disabled={!launch.ok}>Начать занятие</button>
        </div>
      </div>
    </div>
  );
}
