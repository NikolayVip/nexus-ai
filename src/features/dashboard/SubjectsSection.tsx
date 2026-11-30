import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import { useSubjects } from '../../hooks/useProgress';
import SubjectCard from './SubjectCard';

export default function SubjectsSection() {
  const subjects = useSubjects();

  return (
    <section className="reveal" style={{ '--delay': '100ms' } as CSSProperties} aria-labelledby="subjects-title">
      <div className="section-header">
        <h2 id="subjects-title" className="section-title">Предметы</h2>
        <Link to="/subjects" className="section-link">Все предметы <Icon name="arrow" size={14} /></Link>
      </div>
      {subjects.length === 0 ? (
        <p className="muted">Для выбранного класса пока нет материалов.</p>
      ) : (
        <div className="subjects-grid">
          {subjects.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>
      )}
    </section>
  );
}
