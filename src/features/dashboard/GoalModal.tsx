import { useState, useEffect, useRef, type CSSProperties } from 'react';
import Icon from '../../components/ui/Icon';
import { progressStore } from '../../data/progress/browserStore';
import { useSubjects } from '../../hooks/useProgress';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GoalModal({ isOpen, onClose }: GoalModalProps) {
  const subjects = useSubjects();
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const availableSubjects = subjects.filter((s) =>
    s.topics.some((t) => t.status !== 'completed')
  );

  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);
  const availableTopics = selectedSubject
    ? selectedSubject.topics.filter((t) => t.status !== 'completed' && t.status !== 'locked')
    : [];

  const selectedTopic = availableTopics.find((t) => t.id === selectedTopicId);

  const canAdd = selectedSubjectId !== null && selectedTopicId !== null;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && modalRef.current) {
      modalRef.current.focus();
    }
  }, [isOpen]);

  const handleAddGoal = () => {
    if (!canAdd || !selectedSubject || !selectedTopic) return;
    progressStore.addGoal({
      grade: selectedSubject.grade,
      subjectId: selectedSubjectId,
      topicId: selectedTopicId,
    });
    onClose();
    setSelectedSubjectId(null);
    setSelectedTopicId(null);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="goal-modal-title">
      <div
        className="modal"
        ref={modalRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={{ '--accent': selectedSubject?.accent ?? '#4C9A2A' } as CSSProperties}
      >
        <header className="modal-header">
          <h2 id="goal-modal-title">Добавить цель</h2>
          <button className="modal-close" onClick={onClose} aria-label="Закрыть">
            <Icon name="lock" size={20} />
          </button>
        </header>

        <div className="modal-body">
          <div className="modal-step">
            <label className="modal-label" htmlFor="subject-select">Предмет</label>
            <select
              id="subject-select"
              className="modal-select"
              value={selectedSubjectId ?? ''}
              onChange={(e) => {
                setSelectedSubjectId(e.target.value || null);
                setSelectedTopicId(null);
              }}
            >
              <option value="" disabled>Выбери предмет</option>
              {availableSubjects.map((subject) => (
                <option key={subject.id} value={subject.id} style={{ '--accent': subject.accent } as CSSProperties}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div className="modal-step">
            <label className="modal-label" htmlFor="topic-select">Тема</label>
            <select
              id="topic-select"
              className="modal-select"
              value={selectedTopicId ?? ''}
              onChange={(e) => setSelectedTopicId(e.target.value || null)}
              disabled={!selectedSubjectId}
            >
              <option value="" disabled>Сначала выбери предмет</option>
              {availableTopics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title} <span className="muted">({topic.lessonsDone}/{topic.lessonsTotal} уроков)</span>
                </option>
              ))}
            </select>
            {selectedSubjectId && availableTopics.length === 0 && (
              <p className="modal-hint">Во всех темах этого предмета уже нет доступных уроков.</p>
            )}
          </div>

          {selectedTopic && (
            <div className="modal-preview">
              <div className="modal-preview-icon" style={{ background: `${selectedSubject!.accent}22` } as CSSProperties}>
                <Icon name={selectedSubject!.icon} size={20} className="modal-preview-icon-img" />
              </div>
              <div className="modal-preview-info">
                <strong>Цель: Пройти тему «{selectedTopic.title}»</strong>
                <span className="muted">{selectedSubject!.name} · {selectedTopic.lessonsTotal} уроков</span>
              </div>
            </div>
          )}
        </div>

        <footer className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Отмена</button>
          <button
            className="btn btn-primary"
            onClick={handleAddGoal}
            disabled={!canAdd}
            style={{ background: `linear-gradient(135deg, ${selectedSubject?.accent ?? '#4C9A2A'}, ${selectedSubject?.accent2 ?? '#4C9A2A'})` }}
          >
            Добавить цель
          </button>
        </footer>
      </div>
    </div>
  );
}