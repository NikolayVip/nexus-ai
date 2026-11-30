import { useState } from 'react';
import { useStorageStatus } from '../../hooks/useProgress';

/** Предупреждает, если прогресс не сохраняется или прежние данные не удалось прочитать. Иначе ничего не показывает. */
export default function StorageNotice() {
  const status = useStorageStatus();
  const [dismissed, setDismissed] = useState(false);

  let message: string | null = null;
  let dismissible = false;
  if (!status.available) {
    message = 'Хранилище браузера недоступно: прогресс не сохранится после закрытия страницы.';
  } else if (status.saveFailed) {
    message = 'Не удалось сохранить прогресс (возможно, закончилось место или доступ запрещён). Изменения сохранятся только до закрытия страницы.';
  } else if (status.recovery === 'unsupported_version') {
    message = 'Сохранённый прогресс создан другой версией приложения и не может быть прочитан, поэтому начат новый. Копия старых данных осталась в браузере.';
    dismissible = true;
  } else if (status.recovery === 'unreadable') {
    message = 'Ранее сохранённый прогресс не удалось прочитать, поэтому начат новый. Копия старых данных осталась в браузере.';
    dismissible = true;
  }

  if (message === null || (dismissible && dismissed)) return null;

  return (
    <div className="storage-notice" role="status">
      <span>{message}</span>
      {dismissible && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setDismissed(true)}>
          Понятно
        </button>
      )}
    </div>
  );
}
