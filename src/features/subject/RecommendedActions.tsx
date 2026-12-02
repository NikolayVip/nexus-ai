import Icon from '../../components/ui/Icon';
import type { IconName, Subject, TutorIntent, TutorSessionRequest } from '../../types';
import { getRecommendedActions } from './recommendations';

const intentIcon: Record<TutorIntent, IconName> = {
  continue: 'play',
  practice: 'target',
  learn: 'book',
  review: 'refresh',
};

interface RecommendedActionsProps {
  subject: Subject;
  onStart: (request: TutorSessionRequest) => void;
}

export default function RecommendedActions({ subject, onStart }: RecommendedActionsProps) {
  const actions = getRecommendedActions(subject);

  return (
    <aside
      className="reveal"
      aria-labelledby="actions-title"
    >
      <div className="section-header">
        <h2 id="actions-title" className="section-title">Что делать дальше</h2>
      </div>

      {actions.length === 0 && (
        <p className="muted">
          Пока нет рекомендаций: нет доступных тем и нет оснований для повторения.
        </p>
      )}

      <div className="recommended-actions-list">
        {actions.map((action) => (
          <div key={action.id} className="recommended-action">
            <div className="recommended-action-icon">
              <Icon name={intentIcon[action.intent]} size={18} />
            </div>
            <div className="recommended-action-text">
              <div className="recommended-action-title">{action.title}</div>
              <div className="recommended-action-desc">{action.description}</div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                onStart({ subjectId: subject.id, topicId: action.topicId, intent: action.intent })
              }
            >
              Начать
              <Icon name="arrow" size={14} />
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
}
