import { useState } from 'react';
import { useGrade } from '../../hooks/useGrade';
import { navItems } from '../../app/navigation';
import { progressStore } from '../../data/progress/browserStore';
import { useProgressState } from '../../hooks/useProgress';
import { computeStreak } from '../../data/progress/selectors';
import Icon from '../ui/Icon';
import GradeSelector from '../ui/GradeSelector';

export default function MobileHeader() {
  const grade = useGrade();
  const progress = useProgressState();
  const today = new Date();
  const streak = computeStreak(progress.studyDays, today);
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
      <div className="mobile-header-actions">
        <GradeSelector value={grade} onChange={handleGradeChange} />
        <div className="mobile-header-streak">
          <span className="mobile-header-streak-icon">🔥</span>
          <span className="mobile-header-streak-text">{streak} дн.</span>
        </div>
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
        <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)}>
          <nav className="mobile-menu" onClick={(e) => e.stopPropagation()}>
            <ul className="mobile-menu-list">
              {navItems.filter(i => i.to).map((item) => (
                <li key={item.id}>
                  <a href={`#${item.to}`} className="mobile-menu-link" onClick={() => setMenuOpen(false)}>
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
