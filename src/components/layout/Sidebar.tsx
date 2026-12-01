import { NavLink } from 'react-router-dom';
import { navItems } from '../../app/navigation';
import { demoStudent } from '../../data/demo';
import { useGrade } from '../../hooks/useGrade';
import { progressStore } from '../../data/progress/browserStore';
import Icon from '../ui/Icon';
import GradeSelector from '../ui/GradeSelector';

export default function Sidebar() {
  const grade = useGrade();

  const handleGradeChange = (newGrade: number) => {
    progressStore.setGrade(newGrade);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">N</div>
        <span className="sidebar-logo-text">Nexus AI</span>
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
              className="nav-item"
              disabled
              title="Раздел появится на одном из следующих этапов"
              style={{ opacity: 0.5, cursor: 'not-allowed' }}
            >
              <span className="nav-item-icon">
                <Icon name={item.icon} size={20} />
              </span>
              <span className="nav-item-label">{item.label}</span>
              <span className="badge badge-soon" style={{ marginLeft: 'auto', fontSize: '9px' }}>скоро</span>
            </button>
          )
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
          <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-full)', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontWeight: 'var(--font-bold)', fontSize: 'var(--text-sm)', flexShrink: 0 }}>
            {demoStudent.firstName[0]}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--font-semibold)', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{demoStudent.fullName}</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>демо-аккаунт</div>
          </div>
        </div>
        <GradeSelector value={grade} onChange={handleGradeChange} />
      </div>
    </aside>
  );
}
