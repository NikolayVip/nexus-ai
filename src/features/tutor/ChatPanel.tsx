import { useEffect, useRef } from 'react';
import Icon from '../../components/ui/Icon';
import type { ChatState } from './chat';
import type { SendOutcome } from './chatSession';
import Composer from './Composer';
import type { LaunchCheck } from './selection';

interface ChatPanelProps {
  launch: LaunchCheck;
  state: ChatState;
  onSend: (text: string | null) => SendOutcome;
  onRetry: () => SendOutcome;
  onReset: () => void;
}

export default function ChatPanel({ launch, state, onSend, onRetry, onReset }: ChatPanelProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const isEmpty = state.messages.length === 0 && state.status === 'idle';

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state.messages.length, state.status]);

  return (
    <section className="chat-panel reveal" aria-labelledby="chat-title">
      <div className="chat-header">
        <div className="chat-header-avatar">
          <Icon name="spark" size={18} />
        </div>
        <div className="chat-header-info">
          <div className="chat-header-title">Диалог</div>
          <div className="chat-header-subtitle">Сообщения репетитора</div>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onReset} disabled={isEmpty}>
          <Icon name="refresh" size={14} />
          Новый диалог
        </button>
      </div>

      <div className="chat-messages" ref={listRef} role="log" aria-live="polite" aria-label="Сообщения диалога">
        {isEmpty && (
          <div className="chat-empty">
            <div className="chat-empty-icon">
              <Icon name="spark" size={40} />
            </div>
            {launch.ok ? (
              <>
                <h3 className="chat-empty-title">Начнём с квадратных корней?</h3>
                <p className="chat-empty-subtitle">Выбрана тема «{launch.topic.title}». Задайте вопрос или начните занятие с репетитором.</p>
              </>
            ) : (
              <>
                <h3 className="chat-empty-title">Запуск недоступен</h3>
                <p className="chat-empty-subtitle">{launch.message}</p>
              </>
            )}
          </div>
        )}

        {state.messages.map((message) => (
          <div key={message.id} className={`message ${message.role === 'user' ? 'user' : 'assistant'}`}>
            <div className="message-avatar">
              {message.role === 'user' ? 'Вы' : 'AI'}
            </div>
            <div>
              <div className="message-bubble">{message.text}</div>
              <div className="message-time">
                {message.role === 'tutor' && message.isDemo && <span className="badge badge-soon" style={{ marginRight: 'var(--space-2)' }}>Демо-ответ</span>}
              </div>
            </div>
          </div>
        ))}

        {state.status === 'waiting' && (
          <div className="message assistant" role="status" aria-label="Репетитор печатает">
            <div className="message-avatar">AI</div>
            <div className="typing-indicator" aria-hidden="true">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          </div>
        )}

        {state.status === 'error' && (
          <div className="chat-error">
            <p>{state.error}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onRetry()}>
              <Icon name="refresh" size={14} />
              Попробовать ещё раз
            </button>
          </div>
        )}
      </div>

      <Composer blocked={!launch.ok} busy={state.status === 'waiting'} onSubmit={onSend} />

      <div className="tutor-quick-actions">
        <button type="button" className="btn btn-secondary btn-sm tutor-quick-pill" onClick={() => onSend('Объясни тему простыми словами')}>
          <Icon name="book" size={14} />
          Объясни тему
        </button>
        <button type="button" className="btn btn-secondary btn-sm tutor-quick-pill" onClick={() => onSend('Дай подсказку к задаче')}>
          <Icon name="target" size={14} />
          Дай подсказку
        </button>
        <button type="button" className="btn btn-secondary btn-sm tutor-quick-pill" onClick={() => onSend('Мне непонятно')}>
          <Icon name="refresh" size={14} />
          Мне непонятно
        </button>
      </div>
    </section>
  );
}
