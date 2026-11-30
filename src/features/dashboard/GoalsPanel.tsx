import { Link } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import ProgressBar from '../../components/ui/ProgressBar';
import { useGoals } from '../../hooks/useProgress';
import { progressStore } from '../../data/progress/browserStore';
import type { GoalStatus } from '../../types';

const statusText: Record<GoalStatus, string> = {
  active: 'В процессе',
  soon: 'Скоро срок',
  done: 'Выполнено',
};

export default function GoalsPanel() {
  const goals = useGoals();

  return (
    <section
      className="goals-panel reveal"
      style={{ '--delay': '300ms' } as React.CSSProperties}
      aria-labelledby="goals-title"
    >
      <div className="goals-panel-header">
        <h2 id="goals-title" className="section-title">Текущие цели</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span className="badge badge-new">
            <Icon name="target" size={14} />
            {goals.filter((g) => g.status !== 'done').length} активных
          </span>
          <Link to="/progress" className="btn btn-ghost btn-sm">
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
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="goal-item-text" style={{ textDecoration: goal.status === 'done' ? 'line-through' : 'none', color: goal.status === 'done' ? 'var(--text-muted)' : 'var(--text-secondary)' }}>
                {goal.title}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
                <span className="badge" style={{ background: goal.status === 'done' ? 'var(--success-soft)' : goal.status === 'soon' ? 'var(--warning-soft)' : 'var(--info-soft)', color: goal.status === 'done' ? 'var(--success)' : goal.status === 'soon' ? 'var(--warning)' : 'var(--info)' }}>
                  {statusText[goal.status]}
                </span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>{goal.subject}</span>
                {goal.deadline && <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>{goal.deadline}</span>}
              </div>
              <div style={{ marginTop: 'var(--space-2)' }}>
                <ProgressBar value={goal.progress} label={goal.title} />
              </div>
            </div>
            <button
              className="btn btn-ghost btn-sm btn-icon"
              onClick={() => progressStore.removeGoal(goal.id)}
              aria-label={`Удалить цель «${goal.title}»`}
              style={{ alignSelf: 'flex-start' }}
            >
              <Icon name="refresh" size={14} />
            </button>
          </li>
        ))}
      </ul>
      )}
    </section>
  );
}
