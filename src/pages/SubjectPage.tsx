import { useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DemoToast from '../components/ui/DemoToast';
import Icon from '../components/ui/Icon';
import { canStartSession } from '../data/topicRules';
import { buildTutorLink } from '../features/tutor/selection';
import { useSubjects } from '../hooks/useProgress';
import type { TutorSessionRequest } from '../types';
import RecommendedActions from '../features/subject/RecommendedActions';
import SubjectHeader from '../features/subject/SubjectHeader';
import TopicList from '../features/subject/TopicList';
import '../features/subject/subject.css';

export default function SubjectPage() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const subjects = useSubjects();
  const subject = subjectId ? subjects.find((s) => s.id === subjectId) : undefined;
  const [toast, setToast] = useState<string | null>(null);

  if (!subject) {
    return (
      <section className="not-found card">
        <h1 className="not-found-code text-gradient">404</h1>
        <p className="muted">Такого предмета нет</p>
        <Link className="btn btn-ghost" to="/">На главную</Link>
      </section>
    );
  }

  const style = { '--subject-accent': subject.accent, '--subject-soft': subject.accent2 || subject.accent } as CSSProperties;

  // Допустимый запуск открывает репетитора с этим предметом, темой и действием.
  // Страница репетитора проверяет запрос ещё раз и сама никогда не обходит правила.
  const handleStart = (request: TutorSessionRequest) => {
    if (!canStartSession(subject, request)) {
      setToast('Это действие сейчас недоступно для выбранной темы.');
      return;
    }
    navigate(buildTutorLink(request));
  };

  return (
    <div className="subject-page" style={style} key={subject.id}>
      <Link to="/" className="back-link">
        <Icon name="arrow" size={16} />
        На главную
      </Link>

      <SubjectHeader subject={subject} onStart={handleStart} />

      <div className="subject-body">
        <TopicList subject={subject} onStart={handleStart} />
        <RecommendedActions subject={subject} onStart={handleStart} />
      </div>

      <DemoToast open={toast !== null} onClose={() => setToast(null)} message={toast ?? ''} />
    </div>
  );
}
