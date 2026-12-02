import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/ui/Icon';
import ProgressBar from '../../components/ui/ProgressBar';
import type { Subject } from '../../types';
import { lessonsWord } from '../../utils/plural';

export default function SubjectCard({ subject }: { subject: Subject }) {
  const style = {
    '--subject-accent': subject.accent,
    '--subject-soft': subject.accent2 || subject.accent,
  } as CSSProperties;

  return (
    <Link to={`/subjects/${subject.id}`} className="subject-card" style={style}>
      <div className="subject-card-icon">
        <Icon name={subject.icon} size={28} />
      </div>
      <div>
        <h3 className="subject-card-name">{subject.name}</h3>
        <p className="subject-card-meta">
          {subject.lessonsDone} из {subject.lessonsTotal} {lessonsWord(subject.lessonsTotal)}
        </p>
      </div>
      <div className="subject-card-progress">
        <ProgressBar value={subject.progress} label={`Прогресс: ${subject.name}`} />
        <p className="subject-card-meta" style={{ marginTop: 'var(--space-2)' }}>
          Следующая тема: {subject.nextTopic}
        </p>
      </div>
    </Link>
  );
}
