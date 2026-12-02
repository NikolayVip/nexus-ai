import { NavLink } from 'react-router-dom';
import { navItems } from '../../app/navigation';
import { demoStudent } from '../../data/demo';
import { useGrade } from '../../hooks/useGrade';
import { progressStore } from '../../data/progress/browserStore';
import { useProgressState } from '../../hooks/useProgress';
import { computeStreak } from '../../data/progress/selectors';
import Icon from '../ui/Icon';
import GradeSelector from '../ui/GradeSelector';

export default function Sidebar() {
  const grade = useGrade();
  const progress = useProgressState();
  const today = new Date();
  const streak = computeStreak(progress.studyDays, today);

  const handleGradeChange = (newGrade: number) => {
    progressStore.setGrade(newGrade);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">N</div>
        <span className="sidebar-logo-text">Nexus AI</span>
      </div>

      <div className="sidebar-streak">
        <span className="sidebar-streak-icon">🔥</span>
        <span className="sidebar-streak-text">{streak} дн. подряд</span>
      </div>

      <nav className="sidebar-nav" aria-label="Основная навигация">
        {navItems.map((item) => (
          item.to ? (
            <NavLink
              key={item.id}
              to={item.to}
              end
              className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
            >
              <span className="nav-item-icon">
                <Icon name={item.icon} size={20} />
              </span>
              <span className="nav-item-label">{item.label}</span>
            </NavLink>
          ) : (
            <button
              key={item.id}
              type="button"
              className="nav-item nav-item-disabled"
              disabled
              title="Раздел появится на одном из следующих этапов"
            >
              <span className="nav-item-icon">
                <Icon name={item.icon} size={20} />
              </span>
              <span className="nav-item-label">{item.label}</span>
              <span className="badge badge-soon">скоро</span>
            </button>
          )
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-profile">
          <div className="sidebar-profile-avatar">{demoStudent.firstName[0]}</div>
          <div className="sidebar-profile-info">
            <div className="sidebar-profile-name">{demoStudent.fullName}</div>
            <div className="sidebar-profile-role">демо-аккаунт</div>
          </div>
        </div>
        <GradeSelector value={grade} onChange={handleGradeChange} />
      </div>
    </aside>
  );
}
