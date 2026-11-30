import { useState } from 'react';
import { useGrade } from '../../hooks/useGrade';
import { getAvailableGrades } from '../../data/subjects';
import { formatGrade } from '../../utils/format';
import { navItems } from '../../app/navigation';
import { progressStore } from '../../data/progress/browserStore';
import Icon from '../ui/Icon';

export default function MobileHeader() {
  const grade = useGrade();
  const availableGrades = getAvailableGrades();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleGradeChange = (newGrade: number) => {
    progressStore.setGrade(newGrade);
    setMenuOpen(false);
  };

  return (
    <header className="mobile-header">
      <div className="mobile-header-logo">
        <div className="mobile-header-logo-mark">N</div>
        <span className="mobile-header-title">Nexus AI</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <select
          className="grade-selector"
          style={{ width: 'auto', minWidth: 100, padding: 'var(--space-1) var(--space-2)', fontSize: 'var(--text-xs)' }}
          value={grade}
          onChange={(e) => handleGradeChange(Number(e.target.value))}
          aria-label="Выбрать класс"
        >
          {availableGrades.map((g) => (
            <option key={g} value={g}>
              {formatGrade(g)}
            </option>
          ))}
        </select>
        <button
          className="btn btn-ghost btn-sm btn-icon"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Меню"
        >
          <Icon name={menuOpen ? 'lock' : 'refresh'} size={18} />
        </button>
      </div>
      {menuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(5,6,10,0.8)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }}>
          <nav className="mobile-menu" onClick={(e) => e.stopPropagation()} style={{ width: '100%', background: 'var(--bg-overlay)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 'var(--space-5)', maxHeight: '70vh', overflow: 'auto' }}>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {navItems.filter(i => i.to).map((item) => (
                <li key={item.id}>
                  <a href={`#${item.to}`} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-3)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', textDecoration: 'none' }} onClick={() => setMenuOpen(false)}>
                    <Icon name={item.icon} size={20} />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
