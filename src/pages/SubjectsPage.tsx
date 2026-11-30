import SubjectsSection from '../features/dashboard/SubjectsSection';
import { useGrade } from '../hooks/useGrade';
import '../features/dashboard/dashboard.css';

export default function SubjectsPage() {
  const grade = useGrade();
  return (
    <div className="home subjects-page">
      <header className="section-header" style={{ marginBottom: 'var(--space-2)' }}>
        <div>
          <span className="eyebrow">УЧЕБНАЯ ПРОГРАММА</span>
          <h1 className="section-title" style={{ fontSize: 'var(--text-3xl)', marginTop: 'var(--space-2)' }}>Предметы</h1>
          <p className="muted" style={{ marginTop: 'var(--space-2)' }}>Материалы для {grade} класса. Открой предмет, чтобы увидеть темы и доступные действия.</p>
        </div>
      </header>
      <SubjectsSection />
    </div>
  );
}
