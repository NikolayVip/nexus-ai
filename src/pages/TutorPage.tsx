import { useMemo, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { progressStore } from '../data/progress/browserStore';
import ChatPanel from '../features/tutor/ChatPanel';
import ThemeModal from '../features/tutor/ThemeModal';
import Icon from '../components/ui/Icon';
import AmbientLeaves from '../components/ui/AmbientLeaves';
import {
  changeIntent,
  changeSubject,
  changeTopic,
  chatResetKey,
  checkLaunch,
  initialSelection,
  readPreferred,
  reconcileSelection,
  type TutorSelection,
} from '../features/tutor/selection';
import { shouldRecordStudy } from '../features/tutor/studyEvents';
import '../features/tutor/tutor.css';
import { useTutorChat } from '../features/tutor/useTutorChat';
import { useGrade } from '../hooks/useGrade';
import { useSubjects } from '../hooks/useProgress';
import { tutorProvider } from '../services/tutor';
import type { TutorIntent } from '../types';

export default function TutorPage() {
  const grade = useGrade();
  const subjects = useSubjects();
  const [params] = useSearchParams();
  const [chosen, setChosen] = useState<TutorSelection>(() => initialSelection(subjects, readPreferred(params)));
  const [isStarted, setIsStarted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const selection = useMemo(() => reconcileSelection(subjects, chosen), [subjects, chosen]);
  const subject = subjects.find((s) => s.id === selection.subjectId);
  const launch = useMemo(() => checkLaunch(subjects, selection), [subjects, selection]);
  const chat = useTutorChat(tutorProvider, launch, chatResetKey(launch));

  const style = subject ? ({ '--subject-accent': subject.accent, '--subject-soft': subject.accent2 || subject.accent } as CSSProperties) : undefined;

  const handleSubject = (subjectId: string) => setChosen(changeSubject(subjects, selection, subjectId));
  const handleTopic = (topicId: string) => {
    if (subject) setChosen(changeTopic(subject, selection, topicId));
  };
  const handleIntent = (intent: TutorIntent) => {
    if (subject) setChosen(changeIntent(subject, selection, intent));
  };

  const handleSend = (text: string | null) => {
    const outcome = chat.send(text);
    if (launch.ok && shouldRecordStudy(text, outcome)) {
      progressStore.recordStudy({ grade, subjectId: launch.request.subjectId, topicId: launch.request.topicId });
    }
    return outcome;
  };

  const isLaunchOk = launch.ok;
  const topicTitle = isLaunchOk ? launch.topic.title : '';
  const lessonsDone = isLaunchOk ? launch.topic.lessonsDone : 0;
  const lessonsTotal = isLaunchOk ? launch.topic.lessonsTotal : 0;

  const handleStart = () => setIsStarted(true);
  const handleFinish = () => setIsStarted(false);
  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  // ============================================================
  // СОСТОЯНИЕ 1 — «СТАРТУЕМ» (диалог ещё не начат)
  // ============================================================
  if (!isStarted) {
    return (
      <div className="tutor-immersive tutor-immersive-start" style={style}>
        <div className="tutor-immersive-backdrop">
          <AmbientLeaves />
          <div className="tutor-immersive-card">
            <span className="tutor-immersive-pill">ИИ-РЕПЕТИТОР</span>
            <h1 className="tutor-immersive-title">
              Давай займёмся {topicTitle || 'квадратными корнями'}
            </h1>
            <p className="tutor-immersive-subtitle">Разберём тему шаг за шагом — в своём темпе</p>
            <p className="tutor-demo-note" role="note" style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
              <span className="badge badge-soon">Демо</span>
              {' '}Демонстрационный режим: ответы собираются по заготовленным шаблонам с учётом выбранной темы. Настоящая языковая модель пока не подключена.
            </p>
            <button type="button" className="btn btn-primary tutor-immersive-btn" onClick={handleStart} disabled={!isLaunchOk}>
              {isLaunchOk ? (lessonsDone > 0 ? 'Продолжить занятие' : 'Начать занятие') : 'Выберите тему и действие'}
            </button>
            <div className="tutor-immersive-meta">
              <span className="tutor-immersive-meta-subject">{subject?.name || 'Математика'} · {lessonsDone} из {lessonsTotal} уроков</span>
              <a href="#" className="tutor-immersive-meta-change" onClick={(e) => { e.preventDefault(); handleOpenModal(); }}>
                Сменить тему
              </a>
            </div>
            {isLaunchOk && lessonsDone > 0 && (
              <div className="tutor-immersive-progress">
                <div className="progress progress-sm">
                  <div className="progress-fill" style={{ width: `${Math.round((lessonsDone / lessonsTotal) * 100)}%` }} />
                </div>
                <span className="tutor-immersive-progress-text">{lessonsDone} из {lessonsTotal} уроков пройдено</span>
              </div>
            )}
          </div>
        </div>

        {isModalOpen && (
          <ThemeModal
            subjects={subjects}
            selection={selection}
            launch={launch}
            onSubject={handleSubject}
            onTopic={handleTopic}
            onIntent={handleIntent}
            onClose={handleCloseModal}
            onStart={handleStart}
          />
        )}
      </div>
    );
  }

  // ============================================================
  // СОСТОЯНИЕ 2 — «ЗАНЯТИЕ» (диалог начат)
  // ============================================================
  return (
    <div className="tutor-immersive tutor-immersive-session" style={style}>
      <aside className="tutor-immersive-sidebar">
        <div className="tutor-immersive-sidebar-brand">
          <Icon name="spark" size={24} />
        </div>
        <button type="button" className="tutor-immersive-sidebar-close" onClick={handleFinish} aria-label="Завершить занятие">
          <Icon name="arrow" size={20} />
        </button>
      </aside>

      <main className="tutor-immersive-main">
        <header className="tutor-immersive-header">
          <div className="tutor-immersive-header-left">
            <span className="tutor-immersive-header-pill">{subject?.name || 'Предмет'}</span>
            <h2 className="tutor-immersive-header-title">{topicTitle}</h2>
            <span className="tutor-immersive-header-progress">Урок {lessonsDone + 1} из {lessonsTotal}</span>
          </div>
          <button type="button" className="btn btn-secondary tutor-immersive-header-finish" onClick={handleFinish}>
            Завершить занятие
          </button>
        </header>

        <div className="tutor-immersive-chat">
          <ChatPanel launch={launch} state={chat.state} onSend={handleSend} onRetry={chat.retry} onReset={chat.reset} />
        </div>

        <div className="tutor-immersive-quick">
          <button type="button" className="btn btn-secondary btn-sm tutor-quick-pill">
            <Icon name="book" size={14} /> Объясни тему
          </button>
          <button type="button" className="btn btn-secondary btn-sm tutor-quick-pill">
            <Icon name="target" size={14} /> Дай подсказку
          </button>
          <button type="button" className="btn btn-secondary btn-sm tutor-quick-pill">
            <Icon name="refresh" size={14} /> Мне непонятно
          </button>
        </div>

        <div className="tutor-immersive-context">
          <button type="button" className="btn btn-ghost btn-sm tutor-context-btn" aria-label="Контекст занятия">
            <Icon name="shapes" size={18} />
          </button>
        </div>
      </main>
    </div>
  );
}
