import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import Icon from '../../components/ui/Icon';
import { MAX_MESSAGE_LENGTH } from './chat';
import type { SendOutcome } from './chatSession';

interface ComposerProps {
  /** Запуск недоступен (нет допустимой темы): писать нельзя. */
  blocked: boolean;
  busy: boolean;
  onSubmit: (text: string) => SendOutcome;
}

export default function Composer({ blocked, busy, onSubmit }: ComposerProps) {
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);

  // Поле растёт вместе с текстом, но не выше 140 px.
  useEffect(() => {
    const el = fieldRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [draft]);

  const submit = () => {
    const outcome = onSubmit(draft);
    if (outcome.accepted) {
      setDraft('');
      setNotice(null);
    } else {
      setNotice(outcome.message);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter отправляет, Shift+Enter — новая строка; во время ввода через IME Enter не трогаем.
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(event.target.value);
    if (notice) setNotice(null);
  };

  const cannotSend = blocked || busy || draft.trim() === '';

  return (
    <div className="composer">
      {notice && (
        <p className="composer-notice" role="alert">
          {notice}
        </p>
      )}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'var(--space-3)' }}>
        <textarea
          ref={fieldRef}
          className="composer-input"
          rows={1}
          value={draft}
          maxLength={MAX_MESSAGE_LENGTH}
          disabled={blocked}
          placeholder={blocked ? 'Сначала выберите доступную тему' : 'Напишите вопрос репетитору…'}
          aria-label="Сообщение репетитору"
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="composer-send"
          disabled={cannotSend}
          aria-label="Отправить сообщение"
          onClick={submit}
        >
          <Icon name="arrow" size={18} />
        </button>
      </div>
      <p className="composer-hint">
        Enter — отправить, Shift+Enter — новая строка
        {draft.length > MAX_MESSAGE_LENGTH * 0.8 && (
          <span className="composer-count">
            {draft.length}/{MAX_MESSAGE_LENGTH}
          </span>
        )}
      </p>
    </div>
  );
}
