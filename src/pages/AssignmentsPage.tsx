import { useMemo, useState } from 'react';
import Icon from '../components/ui/Icon';
import ProgressBar from '../components/ui/ProgressBar';
import { assignments, type QuizAssignment } from '../data/assignments';
import { getTaskAttemptCount } from '../data/progress/selectors';
import { progressStore } from '../data/progress/browserStore';
import { useGrade } from '../hooks/useGrade';
import { useProgressState, useSubjects } from '../hooks/useProgress';
import './assignments.css';

export default function AssignmentsPage() {
  const grade = useGrade();
  const subjects = useSubjects();
  const progress = useProgressState();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number | string>>({});
  const [submitted, setSubmitted] = useState(false);

  // Фильтруем доступные тесты
  const availableAssignments = useMemo(() => 
    assignments.filter((assignment) => {
      const subject = subjects.find((item) => item.id === assignment.subjectId);
      const topic = subject?.topics.find((item) => item.id === assignment.topicId);
      return Boolean(topic);
    }), 
    [subjects]
  );

  const selected: QuizAssignment | undefined = availableAssignments.find((item) => item.id === selectedId);

  // ✅ УНИВЕРСАЛЬНАЯ ПРОВЕРКА ОТВЕТОВ
  const isAnswerCorrect = (question: QuizAssignment['questions'][number], answer: number | string | undefined): boolean => {
    const type = question.type ?? 'multiple-choice';
    
    if (type === 'multiple-choice') {
      return typeof answer === 'number' && answer === question.correctIndex;
    }
    
    if (typeof answer !== 'string' || question.correctAnswer === undefined) return false;
    
    if (type === 'numeric') {
      const userNum = Number(answer.trim().replace(',', '.'));
      const correctNum = Number(question.correctAnswer.trim().replace(',', '.'));
      if (answer.trim() === '' || !Number.isFinite(userNum) || !Number.isFinite(correctNum)) return false;
      return Math.abs(userNum - correctNum) <= (question.tolerance ?? 0.01);
    }
    
    // short-text
    return answer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
  };

  const score = selected ? selected.questions.filter((q) => isAnswerCorrect(q, answers[q.id])).length : 0;
  
  // ✅ ИСПРАВЛЕННЫЙ ПОДСЧЁТ ОТВЕЧЕННЫХ ВОПРОСОВ
  const answeredCount = selected ? selected.questions.filter((question) => {
    const answer = answers[question.id];
    if (answer === undefined) return false;
    if (typeof answer === 'string') return answer.trim() !== '';
    return true;
  }).length : 0;

  function chooseAssignment(id: string) {
    setSelectedId(id);
    setAnswers({});
    setSubmitted(false);
  }

  function submitQuiz() {
    if (!selected || answeredCount !== selected.questions.length) return;
    
    const topicRef = { grade, subjectId: selected.subjectId, topicId: selected.topicId };
    const topic = subjects.find((subject) => subject.id === selected.subjectId)
      ?.topics.find((item) => item.id === selected.topicId);
    const isDiagnostic = !topic || topic.status === 'locked';

    if (!isDiagnostic) {
      selected.questions.forEach((question) => {
        progressStore.recordTaskResult(topicRef, {
          taskId: question.id,
          correct: isAnswerCorrect(question, answers[question.id]),
        });
      });
    }

    progressStore.recordQuizAttempt({
      grade,
      subjectId: selected.subjectId,
      topicId: selected.topicId,
      assignmentId: selected.id,
      title: selected.title,
      correctAnswers: score,
      totalQuestions: selected.questions.length,
      score: Math.round((score / selected.questions.length) * 100),
    });

    if (!isDiagnostic && topic && topic.lessonsDone > 0) {
      progressStore.recordTopicScore(topicRef, Math.round((score / selected.questions.length) * 100));
    }
    setSubmitted(true);
  }

  if (selected) {
    return (
      <div className="assignments-page">
        <button className="back-link assignment-back" type="button" onClick={() => chooseAssignment('')}>
          <Icon name="arrow" size={16} /> К списку тестов
        </button>
        <header className="assignment-heading">
          <span className="eyebrow">ПРАКТИКА · {grade} КЛАСС</span>
          <h1>{selected.title}</h1>
          <p className="muted">{selected.description}</p>
          {subjects.find((s) => s.id === selected.subjectId)?.topics.find((t) => t.id === selected.topicId)?.status === 'locked' && (
            <p className="diagnostic-note">Диагностический тест: результат сохранится в истории, но не изменит учебный прогресс.</p>
          )}
          <div className="assignment-progress">
            <ProgressBar value={selected.questions.length ? (answeredCount / selected.questions.length) * 100 : 0} label="Выполнение теста" />
            <span>{answeredCount} из {selected.questions.length}</span>
          </div>
        </header>
        <div className="assignment-questions">
          {selected.questions.map((question, index) => {
            const questionType = question.type ?? 'multiple-choice';
            const isCorrect = isAnswerCorrect(question, answers[question.id]);
            return (
              <section className="card assignment-question" key={question.id}>
                <div className="question-number">ВОПРОС {index + 1}</div>
                <h2>{question.prompt}</h2>
                {questionType === 'multiple-choice' ? (
                  <div className="answer-options">
                    {(question.options ?? []).map((option, optionIndex) => {
                      const chosen = answers[question.id] === optionIndex;
                      const correct = submitted && optionIndex === question.correctIndex;
                      const wrong = submitted && chosen && !isCorrect;
                      return (
                        <button
                          type="button"
                          key={option}
                          disabled={submitted}
                          onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: optionIndex }))}
                          className={`answer-option${chosen ? ' selected' : ''}${correct ? ' correct' : ''}${wrong ? ' incorrect' : ''}`}
                        >
                          <span className="answer-letter">{String.fromCharCode(65 + optionIndex)}</span>
                          <span>{option}</span>
                          {correct && <Icon name="check" size={17} />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="answer-options">
                    <input
                      className="answer-input"
                      type={questionType === 'numeric' ? 'number' : 'text'}
                      {...(questionType === 'numeric' ? { step: 'any' } : {})}
                      value={typeof answers[question.id] === 'string' ? answers[question.id] : ''}
                      disabled={submitted}
                      aria-label={`Ответ на вопрос ${index + 1}`}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [question.id]: e.target.value }))}
                    />
                  </div>
                )}
                {submitted && (
                  <p className="answer-explanation">
                    <strong>{isCorrect ? 'Верно.' : 'Разберём.'}</strong> {question.explanation}
                  </p>
                )}
              </section>
            );
          })}
        </div>
        {submitted ? (
          <section className="card assignment-result">
            <span className="eyebrow">РЕЗУЛЬТАТ</span>
            <div className="result-score">{Math.round((score / selected.questions.length) * 100)}%</div>
            <p>Правильных ответов: {score} из {selected.questions.length}</p>
            <button className="btn btn-primary" type="button" onClick={() => chooseAssignment('')}>К списку тестов</button>
            <button className="btn btn-ghost" type="button" onClick={() => chooseAssignment(selected.id)}>Пройти ещё раз</button>
          </section>
        ) : (
          <button
            className="btn btn-primary assignment-submit"
            type="button"
            disabled={answeredCount !== selected.questions.length}
            onClick={submitQuiz}
          >
            Проверить ответы
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="assignments-page">
      <header className="assignment-heading">
        <span className="eyebrow">ТРЕНИРОВКА ЗНАНИЙ</span>
        <h1>Задания</h1>
        <p className="muted">Проверочные тесты по доступным темам разных предметов.</p>
      </header>
      <div className="assignment-summary card">
        <div className="summary-icon"><Icon name="tasks" size={22} /></div>
        <div>
          <strong>{availableAssignments.length} тестов доступно</strong>
          <p className="muted">Можно пройти тесты по открытым и ещё не изученным темам.</p>
        </div>
        <span className="summary-count">{getTaskAttemptCount(progress)} попыток сохранено</span>
      </div>
      <div className="assignment-grid">
        {availableAssignments.map((assignment) => {
          const subject = subjects.find((item) => item.id === assignment.subjectId);
          const topic = subject?.topics.find((item) => item.id === assignment.topicId);
          const done = assignment.questions.filter((q) => 
            progress.taskResults.some((r) => r.grade === grade && r.subjectId === assignment.subjectId && r.topicId === assignment.topicId && r.id === q.id)
          ).length;
          return (
            <button type="button" className="card assignment-card" key={assignment.id} onClick={() => chooseAssignment(assignment.id)}>
              <span className="assignment-card-icon"><Icon name="book" size={21} /></span>
              <span className="assignment-card-title">{assignment.title}</span>
              {topic?.status === 'locked' && <span className="diagnostic-badge">Диагностика</span>}
              <span className="assignment-card-description">{assignment.description}</span>
              <span className="assignment-card-footer">
                <span>{assignment.questions.length} вопроса</span>
                <span>{done ? `${done}/${assignment.questions.length} отвечено` : 'Не начат'} <Icon name="arrow" size={15} /></span>
              </span>
              <ProgressBar value={done / assignment.questions.length * 100} label={`Прогресс: ${assignment.title}`} />
              {topic?.status === 'completed' && <span className="assignment-completed"><Icon name="check" size={14} /> Тема пройдена</span>}
            </button>
          );
        })}
      </div>
      {availableAssignments.length === 0 && (
        <section className="card assignment-empty">
          <h2>Пока нет открытых тестов</h2>
          <p className="muted">Продолжи занятия по предмету, чтобы открыть следующую тему.</p>
        </section>
      )}
    </div>
  );
}
