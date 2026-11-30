import { useEffect, useRef, type CSSProperties } from 'react';
import Icon from '../../components/ui/Icon';
import type { ChatState } from './chat';
import type { SendOutcome } from './chatSession';
import Composer from './Composer';
import type { LaunchCheck } from './selection';

const QUICK_PROMPTS = ['Объясни тему простыми словами', 'Дай подсказку к задаче', 'Мне непонятно'];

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
    <section className="chat-panel reveal" style={{ '--delay': '120ms' } as CSSProperties} aria-labelledby="chat-title">
      <div className="chat-header">
        <div className="chat-header-avatar">
          <Icon name="spark" size={18} />
        </div>
        <div className="chat-header-info">
          <div className="chat-header-title">Диалог</div>
          <div className="chat-header-subtitle">Сообщения репетитора</div>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReset} disabled={isEmpty}>
          <Icon name="refresh" size={14} />
          Новый диалог
        </button>
      </div>

      <div className="chat-messages" ref={listRef} role="log" aria-live="polite" aria-label="Сообщения диалога">
        {isEmpty && (
          <div className="chat-empty" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 'var(--space-8) var(--space-4)', color: 'var(--text-tertiary)', gap: 'var(--space-3)' }}>
            <Icon name="spark" size={32} />
            {launch.ok ? (
              <>
                <h3 style={{ fontSize: 'var(--text-lg)', color: 'var(--text-secondary)', fontWeight: 'var(--font-semibold)' }}>Диалог пока пуст</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)', maxWidth: 320 }}>
                  Нажмите «Начать занятие» или задайте вопрос по теме «{launch.topic.title}».
                </p>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onSend(null)}>
                  Начать занятие
                </button>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', justifyContent: 'center', marginTop: 'var(--space-2)' }}>
                  {QUICK_PROMPTS.map((prompt) => (
                    <button key={prompt} type="button" className="btn btn-ghost btn-sm" onClick={() => onSend(prompt)}>
                      {prompt}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h3 style={{ fontSize: 'var(--text-lg)', color: 'var(--text-secondary)', fontWeight: 'var(--font-semibold)' }}>Запуск недоступен</h3>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>{launch.message}</p>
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
          <div className="chat-error" role="alert" style={{ padding: 'var(--space-3) var(--space-4)', background: 'var(--error-soft)', border: '1px solid var(--error)', borderRadius: 'var(--radius-md)', color: 'var(--error)' }}>
            <p style={{ marginBottom: 'var(--space-2)' }}>{state.error}</p>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onRetry()}>
              <Icon name="refresh" size={14} />
              Повторить
            </button>
          </div>
        )}
      </div>

      <Composer blocked={!launch.ok} busy={state.status === 'waiting'} onSubmit={onSend} />
    </section>
  );
}
