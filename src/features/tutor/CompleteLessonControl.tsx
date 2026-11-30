import { useState } from 'react';
import Icon from '../../components/ui/Icon';

interface CompleteLessonControlProps {
  /** Номер урока, который будет отмечен. */
  lessonNumber: number;
  lessonsTotal: number;
  /** Возвращает текст ошибки или null, если урок отмечен. */
  onComplete: () => string | null;
}

/** Ученик сам подтверждает, что прошёл урок. Без отдельного подтверждения случайный клик не меняет прогресс. */
export default function CompleteLessonControl({ lessonNumber, lessonsTotal, onComplete }: CompleteLessonControlProps) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirm = () => {
    const problem = onComplete();
    setError(problem);
    setConfirming(false);
  };

  return (
    <div className="lesson-control">
      <p className="lesson-control-text muted">
        Урок {lessonNumber} из {lessonsTotal}. Отметьте его, когда действительно прошли: прогресс сохраняется на этом устройстве.
      </p>
      {confirming ? (
        <div className="lesson-control-row">
          <button type="button" className="btn btn-primary btn-sm" onClick={confirm}>
            <Icon name="check" size={14} />
            Да, урок пройден
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>
            Отмена
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setError(null);
            setConfirming(true);
          }}
        >
          <Icon name="check" size={14} />
          Отметить урок пройденным
        </button>
      )}
      {error && (
        <p className="composer-notice" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
