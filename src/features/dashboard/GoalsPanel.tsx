import { Link } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import ProgressBar from '../../components/ui/ProgressBar';
import { useGoals } from '../../hooks/useProgress';
import { progressStore } from '../../data/progress/browserStore';
import type { GoalStatus } from '../../types';

const statusText: Record<GoalStatus, string> = {
  active: 'В процессе',
  done: 'Выполнено',
};

export default function GoalsPanel() {
  const goals = useGoals();

  return (
    <section className="goals-panel reveal" aria-labelledby="goals-title">
      <div className="goals-panel-header">
        <h2 id="goals-title" className="section-title">Текущие цели</h2>
        <div className="goals-panel-header-actions">
          <span className="badge badge-success">
            <Icon name="target" size={14} />
            {goals.filter((g) => g.status !== 'done').length} активных
          </span>
          <Link to="/progress" className="btn btn-primary btn-sm">
            <Icon name="target" size={14} /> Добавить цель
          </Link>
        </div>
      </div>

      {goals.length === 0 ? (
        <p className="muted goals-empty">Целей пока нет. Нажми «Добавить цель», чтобы выбрать тему.</p>
      ) : (
      <ul className="goals-list">
        {goals.map((goal) => (
          <li key={goal.id} className="goal-item">
            <div className={`goal-item-checkbox ${goal.status === 'done' ? 'checked' : ''}`}>
              {goal.status === 'done' && <Icon name="check" size={12} />}
            </div>
            <div className="goal-item-body">
              <div className={`goal-item-text${goal.status === 'done' ? ' done' : ''}`}>
                {goal.title}
              </div>
              <div className="goal-item-meta">
                <span className={`badge ${goal.status === 'done' ? 'badge-complete' : 'badge-active'}`}>
                  {statusText[goal.status]}
                </span>
                <span className="goal-item-subject">{goal.subject}</span>
              </div>
              <div className="goal-item-progress">
                <ProgressBar value={goal.progress} label={goal.title} />
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm btn-icon"
              onClick={() => progressStore.removeGoal(goal.id)}
              aria-label={`Удалить цель «${goal.title}»`}
            >
              <Icon name="trash" size={14} />
            </button>
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}
