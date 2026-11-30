import { canStartSession } from '../../data/topicRules';
import type { TutorProvider } from '../../types';
import {
  buildReplyInput,
  chatReducer,
  initialChatState,
  requestReply,
  validateMessage,
  type ChatAction,
  type ChatState,
} from './chat';
import type { LaunchCheck, LaunchOk } from './selection';

export type SendOutcome =
  | { accepted: true; done: Promise<void> }
  | { accepted: false; reason: 'busy' | 'empty' | 'too_long' | 'launch' | 'no_retry'; message: string };

const reject = (reason: Extract<SendOutcome, { accepted: false }>['reason'], message: string): SendOutcome => ({
  accepted: false,
  reason,
  message,
});

/** null — запуск разрешён. Правило запуска перепроверяется здесь, а не берётся на веру у интерфейса. */
function launchProblem(launch: LaunchCheck): string | null {
  if (!launch.ok) return launch.message;
  if (!canStartSession(launch.subject, launch.request)) return 'Это действие сейчас недоступно для выбранной темы.';
  return null;
}

/**
 * Состояние диалога вне React: так всю логику (ожидание, ошибки, устаревшие ответы) можно проверять в Node.
 * Интерфейс подключается через subscribe/getState (useSyncExternalStore).
 */
export function createChatSession(provider: TutorProvider) {
  let state: ChatState = initialChatState;
  let requestId = 0;
  let lastText: string | null | undefined; // undefined — повторять нечего
  const listeners = new Set<() => void>();

  const dispatch = (action: ChatAction) => {
    const next = chatReducer(state, action);
    if (next === state) return;
    state = next;
    listeners.forEach((listener) => listener());
  };

  async function runTurn(launch: LaunchOk, text: string | null, id: number, isRetry = false): Promise<void> {
    let history = state.messages;
    if (isRetry && text !== null) {
      const lastMsg = history[history.length - 1];
      if (lastMsg && lastMsg.role === 'user' && lastMsg.text === text) {
        history = history.slice(0, -1);
      }
    }
    const result = await requestReply(provider, buildReplyInput(launch, history, text));
    if (id !== requestId) return; // диалог сброшен или контекст сменился — ответ устарел
    dispatch(result.ok ? { type: 'reply_received', reply: result.reply } : { type: 'failed', error: result.error });
  }

  return {
    getState: () => state,

    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** text === null — начать занятие: репетитор пишет первым. */
    send(text: string | null, launch: LaunchCheck): SendOutcome {
      if (state.status === 'waiting') return reject('busy', 'Дождитесь ответа репетитора.');
      const problem = launchProblem(launch);
      if (problem !== null || !launch.ok) return reject('launch', problem ?? 'Запуск недоступен.');

      let userText: string | null = null;
      if (text !== null) {
        const checked = validateMessage(text);
        if (!checked.ok) return reject(checked.reason, checked.message);
        userText = checked.text;
      }

      dispatch({ type: 'turn_started', userText });
      lastText = userText;
      const id = ++requestId;
      return { accepted: true, done: runTurn(launch, userText, id) };
    },

    /** Повторяет последний запрос после ошибки, не добавляя второе сообщение ученика. */
    retry(launch: LaunchCheck): SendOutcome {
      if (state.status !== 'error' || lastText === undefined) return reject('no_retry', 'Повторять нечего.');
      const problem = launchProblem(launch);
      if (problem !== null || !launch.ok) return reject('launch', problem ?? 'Запуск недоступен.');

      dispatch({ type: 'turn_retried' });
      const id = ++requestId;
      return { accepted: true, done: runTurn(launch, lastText, id, true) };
    },

    reset() {
      requestId += 1;
      lastText = undefined;
      dispatch({ type: 'reset' });
    },
  };
}

export type ChatSession = ReturnType<typeof createChatSession>;
