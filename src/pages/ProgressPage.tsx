import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import ProgressBar from '../components/ui/ProgressBar';
import { computeStreak, getCompletedTopicCount, getCorrectTaskCount, getLessonsDone, getTaskAttemptCount, getUniqueTaskCount, getWeekActivity } from '../data/progress/selectors';
import { getQuizInsights } from '../data/progress/quizInsights';
import { progressStore } from '../data/progress/browserStore';
import { useGoals, useProgressState, useSubjects } from '../hooks/useProgress';
import GoalModal from '../features/dashboard/GoalModal';
import './progress.css';

const weekday = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });
const dateLabel = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(value);
  return Number.isNaN(date.getTime()) ? 'Дата неизвестна' : new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(date);
};

export default function ProgressPage() {
  const progress = useProgressState();
  const subjects = useSubjects();
  const goals = useGoals();
  const backupInput = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  function exportBackup() {
    const blob = new Blob([JSON.stringify(progressStore.getState(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nexus-ai-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Резервная копия скачана. Храни её отдельно от проекта.');
  }

  async function importBackup(file?: File) {
    if (!file) return;
    try {
      const raw: unknown = JSON.parse(await file.text());
      const result = progressStore.importBackup(raw);
      setBackupMessage(result.ok ? 'Резервная копия восстановлена.' : result.reason);
    } catch {
      setBackupMessage('Не удалось прочитать файл. Выбери корректный JSON-файл резервной копии.');
    } finally {
      if (backupInput.current) backupInput.current.value = '';
    }
  }
  const today = new Date();
  const totalAnswers = getUniqueTaskCount(progress);
  const totalAttempts = getTaskAttemptCount(progress);
  const correctAnswers = getCorrectTaskCount(progress);
  const accuracy = totalAnswers ? Math.round((correctAnswers / totalAnswers) * 100) : 0;
  const lessonsDone = getLessonsDone(subjects);
  const completedTopics = getCompletedTopicCount(subjects);
  const week = getWeekActivity(progress.studyDays, today);
  const streak = computeStreak(progress.studyDays, today);
  const recentResults = [...progress.taskResults].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 6);
  const allQuizAttempts = progress.quizAttempts ?? [];
  const quizHistory = [...allQuizAttempts].sort((a, b) => b.completedAt.localeCompare(a.completedAt)).slice(0, 8);
  const quizInsights = getQuizInsights(allQuizAttempts);

  return (
    <>
      <div className="progress-page">
      <header className="progress-page-header">
        <span className="eyebrow">ТВОЙ ПУТЬ ВПЕРЁД</span>
        <h1>Прогресс</h1>
        <p className="muted">Реальные результаты занятий и тестов, сохранённые в этом браузере.</p>
      </header>

      <section className="progress-backup" aria-label="Резервное копирование прогресса">
        <div><span className="eyebrow">ТВОИ ДАННЫЕ</span><h2>Сохранение и резервная копия</h2><p className="muted">Прогресс автоматически хранится в этом браузере. Чтобы не потерять его при очистке данных или смене устройства, скачай резервную копию.</p></div>
        <div className="progress-backup-actions"><button type="button" className="btn btn-primary" style={{ height: 44 }} onClick={exportBackup}>Скачать копию</button><button type="button" className="btn btn-secondary" style={{ height: 44 }} onClick={() => backupInput.current?.click()}>Восстановить копию</button><input ref={backupInput} type="file" accept="application/json,.json" hidden onChange={(event) => void importBackup(event.target.files?.[0])} /></div>
        {backupMessage && <p className="backup-message" role="status">{backupMessage}</p>}
      </section>

      <section className="progress-metrics" aria-label="Основные показатели">
        <article className="progress-metric">
          <span className="progress-metric-icon"><Icon name="check" size={20} /></span>
          <strong className="progress-metric-value">{lessonsDone}</strong>
          <span className="progress-metric-label">Уроков пройдено</span>
          <small className="progress-metric-sub">{completedTopics} тем завершено</small>
        </article>
        <article className="progress-metric">
          <span className="progress-metric-icon"><Icon name="tasks" size={20} /></span>
          <strong className="progress-metric-value">{totalAnswers}</strong>
          <span className="progress-metric-label">Заданий с результатом</span>
          <small className="progress-metric-sub">{totalAttempts} попыток всего</small>
        </article>
        <article className="progress-metric">
          <span className="progress-metric-icon"><Icon name="target" size={20} /></span>
          <strong className="progress-metric-value">{totalAnswers ? `${accuracy}%` : '—'}</strong>
          <span className="progress-metric-label">Точность ответов</span>
          <small className="progress-metric-sub">{totalAnswers ? `${correctAnswers} верных в последних попытках` : 'Пройди первый тест'}</small>
        </article>
        <article className="progress-metric">
          <span className="progress-metric-icon"><Icon name="flame" size={20} /></span>
          <strong className="progress-metric-value">{streak}</strong>
          <span className="progress-metric-label">Серия занятий</span>
          <small className="progress-metric-sub">{streak === 1 ? 'день подряд' : 'дней подряд'}</small>
        </article>
      </section>

      <section className="progress-week">
        <div className="progress-section-heading"><div><span className="eyebrow">РЕГУЛЯРНОСТЬ</span><h2>Последние 7 дней</h2></div><span className="badge">{week.filter((day) => day.studied).length} из 7 дней</span></div>
        <div className="pill-toggle"><button className="active">Неделя</button><button>Месяц</button></div>
        <div className="progress-week-grid">{week.map((day) => <div className="progress-week-day" key={day.dayKey} aria-label={`${dateLabel(day.dayKey)}: ${day.studied ? 'занимался' : 'занятий не было'}`}><div className="progress-week-bar"><div className={`progress-week-fill ${day.studied ? 'active' : ''}`} style={{ height: day.studied ? '100%' : '4%' }} /></div><span>{weekday.format(day.date).replace('.', '')}</span><small>{day.date.getDate()}</small></div>)}</div>
        <p className="muted progress-note">День отмечается, когда ты занимаешься с репетитором или выполняешь учебное действие. Время занятий приложение пока не измеряет.</p>
      </section>

      <section className="progress-week progress-week-extra">
        <div className="progress-section-heading"><div><span className="eyebrow">ПО ПРЕДМЕТАМ</span><h2>Учебный прогресс</h2></div><Link className="progress-text-link" to="/">Все предметы <Icon name="arrow" size={15} /></Link></div>
        {subjects.length ? <div className="progress-subject-list">{subjects.map((subject) => <div className="progress-subject-item" key={subject.id}><div className="progress-subject-icon" style={{ background: `${subject.accent}22`, color: subject.accent }}><Icon name={subject.icon} size={19} /></div><div className="progress-subject-info"><div className="progress-subject-name">{subject.name} <span className="progress-subject-value-inline">{subject.progress}%</span></div><ProgressBar value={subject.progress} label={`Прогресс по предмету ${subject.name}`} /><small>{subject.lessonsDone} из {subject.lessonsTotal} уроков отмечено</small></div></div>)}</div> : <p className="muted">Предметы пока не найдены.</p>}
      </section>

      <div className="progress-columns-grid">
        <section className="goals-panel">
          <div className="progress-section-heading">
            <div><span className="eyebrow">ФОКУС</span><h2>Мои цели</h2></div>
            <button className="btn btn-primary btn-sm" onClick={() => setGoalModalOpen(true)}>
              <Icon name="target" size={14} /> Добавить цель
            </button>
          </div>
          {goals.length ? (
            <ul className="goals-list">
              {goals.map((goal) => (
                <li key={goal.id}>
                  <div className="progress-goal-top">
                    <strong>{goal.title}</strong>
                    <span>{goal.progress}%</span>
                  </div>
                  <ProgressBar value={goal.progress} label={`Цель: ${goal.title}`} />
                  <div className="progress-goal-meta">
                    <small className="muted">{goal.subject} · {goal.status === 'done' ? 'Выполнена' : 'В процессе'}</small>
                    <button
                      className="btn btn-ghost btn-sm btn-icon"
                      onClick={() => progressStore.removeGoal(goal.id)}
                      aria-label={`Удалить цель «${goal.title}»`}
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <Icon name="target" size={25} />
              <p>Целей пока нет.</p>
              <small>Нажми «Добавить цель», чтобы выбрать тему, которую хочешь пройти.</small>
            </div>
          )}
        </section>

        <section className="progress-quiz-history"><div className="progress-section-heading"><div><span className="eyebrow">ПОСЛЕДНИЕ РЕЗУЛЬТАТЫ</span><h2>История ответов</h2></div><Link className="progress-text-link" to="/assignments">Тесты <Icon name="arrow" size={15} /></Link></div>
          {recentResults.length ? <ul className="quiz-history-list">{recentResults.map((result, index) => { const subject = subjects.find((item) => item.id === result.subjectId); const topic = subject?.topics.find((item) => item.id === result.topicId); return <li key={`${result.grade}-${result.subjectId}-${result.topicId}-${result.id}-${index}`}><span className={`progress-result-status${result.correct ? ' correct' : ' incorrect'}`}><Icon name={result.correct ? 'check' : 'refresh'} size={16} /></span><div className="progress-result-copy"><strong>{topic?.title ?? 'Учебное задание'}</strong><small>{subject?.name ?? 'Предмет'} · {dateLabel(result.completedAt)}</small></div><span className={`progress-result-label${result.correct ? ' correct' : ' incorrect'}`}>{result.correct ? 'Верно' : 'Ошибка'}</span></li>; })}</ul> : <div className="empty-state"><Icon name="tasks" size={25} /><p>Здесь появятся результаты тестов.</p><Link className="btn btn-primary" to="/assignments">Перейти к заданиям</Link></div>}
        </section>
      </div>

      <section className="progress-insights">
        <div className="progress-section-heading"><div><span className="eyebrow">СЛЕДУЮЩИЙ ШАГ</span><h2>Что повторить</h2></div><span className="badge">По результатам тестов</span></div>
        {quizInsights.length ? <ul className="progress-subject-list">{quizInsights.slice(0, 4).map((insight) => {
          const trendText = insight.trend === 'improved' ? `Рост на ${insight.latestScore - (insight.previousScore ?? insight.latestScore)} п.п.` : insight.trend === 'declined' ? `Снижение на ${(insight.previousScore ?? insight.latestScore) - insight.latestScore} п.п.` : insight.trend === 'stable' ? 'Результат не изменился' : 'Первое прохождение';
          return <li key={`${insight.subjectId}-${insight.assignmentId}`}>
            <span className={`insight-score${insight.needsReview ? ' needs-review' : ''}`}>{insight.latestScore}%</span>
            <div className="insight-copy"><strong>{insight.title}</strong><small>{insight.attempts} {insight.attempts === 1 ? 'прохождение' : insight.attempts < 5 ? 'прохождения' : 'прохождений'} · {trendText}</small><span>{insight.needsReview ? 'Рекомендуется повторить тему' : 'Результат выше порога повторения'}</span></div>
            <Link className="insight-link" to="/assignments" aria-label={`Перейти к тестам: ${insight.title}`}><Icon name="arrow" size={16} /></Link>
          </li>;
        })}</ul> : <div className="empty-state"><Icon name="target" size={25} /><p>Пока недостаточно данных для рекомендаций.</p><small>Пройди тест, и NEXUS начнёт показывать слабые темы и динамику результата.</small><Link className="btn btn-primary" to="/assignments">Выбрать тест</Link></div>}
      </section>

      <section className="progress-quiz-history">
        <div className="progress-section-heading"><div><span className="eyebrow">ПОВТОРНЫЕ ПРОХОЖДЕНИЯ</span><h2>История тестов</h2></div><span className="badge">{(progress.quizAttempts ?? []).length} прохождений</span></div>
        {quizHistory.length ? <ul className="quiz-history-list">{quizHistory.map((attempt) => <li key={attempt.id}>
          <div className="quiz-history-score" data-score={attempt.score >= 70 ? 'good' : attempt.score >= 40 ? 'mid' : 'low'}>{attempt.score}%</div>
          <div className="quiz-history-copy"><strong>{attempt.title}</strong><small>{attempt.correctAnswers} из {attempt.totalQuestions} правильных · {dateLabel(attempt.completedAt)}</small></div>
          <span className="quiz-history-time">{new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(new Date(attempt.completedAt))}</span>
        </li>)}</ul> : <div className="empty-state"><Icon name="chart" size={25} /><p>История прохождений пока пуста.</p><small>Завершённые тесты будут появляться здесь. Старые сохранения сохраняются, но их прошлые прохождения восстановить нельзя.</small><Link className="btn btn-primary" to="/assignments">Пройти тест</Link></div>}
      </section>
    </div>
    <GoalModal isOpen={goalModalOpen} onClose={() => setGoalModalOpen(false)} />
  </>
);
}
