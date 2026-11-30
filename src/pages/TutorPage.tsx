import { useMemo, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { progressStore } from '../data/progress/browserStore';
import ChatPanel from '../features/tutor/ChatPanel';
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
import { refusalMessage, shouldRecordStudy } from '../features/tutor/studyEvents';
import TutorContextPanel from '../features/tutor/TutorContextPanel';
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

  // Прогресс может измениться (урок отмечен, другая вкладка сохранила данные): выбор приводится к правилам.
  const selection = useMemo(() => reconcileSelection(subjects, chosen), [subjects, chosen]);
  const subject = subjects.find((s) => s.id === selection.subjectId);
  const launch = useMemo(() => checkLaunch(subjects, selection), [subjects, selection]);
  const chat = useTutorChat(tutorProvider, launch, chatResetKey(launch));

  const style = subject ? ({ '--subject-accent': subject.accent, '--subject-soft': subject.accent2 || subject.accent } as CSSProperties) : undefined;
  void style;

  const handleSubject = (subjectId: string) => setChosen(changeSubject(subjects, selection, subjectId));
  const handleTopic = (topicId: string) => {
    if (subject) setChosen(changeTopic(subject, selection, topicId));
  };
  const handleIntent = (intent: TutorIntent) => {
    if (subject) setChosen(changeIntent(subject, selection, intent));
  };

  // Занятием считается только принятое сообщение ученика; сам по себе чат прогресс не меняет.
  const handleSend = (text: string | null) => {
    const outcome = chat.send(text);
    if (launch.ok && shouldRecordStudy(text, outcome)) {
      progressStore.recordStudy({ grade, subjectId: launch.request.subjectId, topicId: launch.request.topicId });
    }
    return outcome;
  };

  // Единственное действие, меняющее число уроков: ученик сам подтвердил, что прошёл урок.
  const handleCompleteLesson = (): string | null => {
    if (!launch.ok) return launch.message;
    const result = progressStore.completeLesson({ grade, subjectId: launch.request.subjectId, topicId: launch.request.topicId });
    return result.changed ? null : refusalMessage[result.reason];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <section className="chat-panel reveal" style={{ '--delay': '0ms', maxWidth: '100%' } as CSSProperties}>
        <div className="chat-header">
          <div className="chat-header-avatar">AI</div>
          <div className="chat-header-info">
            <div className="chat-header-title">ИИ-репетитор</div>
            <div className="chat-header-subtitle">Выберите предмет, тему и действие, затем задайте вопрос</div>
          </div>
        </div>
        <div style={{ padding: 'var(--space-4) var(--space-5)' }}>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>
            Репетитор объяснит тему, подскажет, с чего начать задачу, поможет проверить решение и разобрать ошибку.
          </p>
          <p className="tutor-demo-note" role="note" style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
            <span className="badge badge-soon">Демо</span>
            {' '}Демонстрационный режим: ответы собираются по заготовленным шаблонам с учётом выбранной темы. Настоящая языковая модель пока не подключена.
          </p>
        </div>
      </section>

      {subjects.length === 0 ? (
        <section className="card panel">
          <p className="muted">Для выбранного класса пока нет материалов.</p>
        </section>
      ) : (
        <div className="tutor-page" style={{ height: 'auto', maxHeight: 'none', gridTemplateColumns: '320px 1fr' }}>
          <TutorContextPanel
            subjects={subjects}
            selection={selection}
            launch={launch}
            onSubject={handleSubject}
            onTopic={handleTopic}
            onIntent={handleIntent}
            onCompleteLesson={handleCompleteLesson}
          />
          <ChatPanel launch={launch} state={chat.state} onSend={handleSend} onRetry={chat.retry} onReset={chat.reset} />
        </div>
      )}
    </div>
  );
}
