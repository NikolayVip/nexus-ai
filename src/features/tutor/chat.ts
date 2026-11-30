import type { TutorMessage, TutorProvider, TutorReply, TutorReplyInput } from '../../types';
import type { LaunchOk } from './selection';

export const MAX_MESSAGE_LENGTH = 1000;

export type MessageCheck =
  | { ok: true; text: string }
  | { ok: false; reason: 'empty' | 'too_long'; message: string };

/** Пустые и состоящие из пробелов сообщения не отправляются; текст обрезается по краям. */
export function validateMessage(raw: unknown): MessageCheck {
  const text = typeof raw === 'string' ? raw.trim() : '';
  if (text === '') return { ok: false, reason: 'empty', message: 'Введите сообщение.' };
  if (text.length > MAX_MESSAGE_LENGTH) {
    return { ok: false, reason: 'too_long', message: `Сообщение длиннее ${MAX_MESSAGE_LENGTH} символов.` };
  }
  return { ok: true, text };
}

export type ChatStatus = 'idle' | 'waiting' | 'error';

export interface ChatState {
  messages: TutorMessage[];
  status: ChatStatus;
  error: string | null;
  nextId: number;
}

export const initialChatState: ChatState = { messages: [], status: 'idle', error: null, nextId: 1 };

export type ChatAction =
  | { type: 'turn_started'; userText: string | null }
  | { type: 'turn_retried' }
  | { type: 'reply_received'; reply: TutorReply }
  | { type: 'failed'; error: string }
  | { type: 'reset' };

/** Переходы состояния. Недопустимые (например, ответ без ожидания) игнорируются. */
export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'turn_started': {
      if (state.status === 'waiting') return state;
      const messages =
        action.userText === null
          ? state.messages
          : [...state.messages, { id: state.nextId, role: 'user' as const, text: action.userText, isDemo: false }];
      return {
        messages,
        status: 'waiting',
        error: null,
        nextId: action.userText === null ? state.nextId : state.nextId + 1,
      };
    }
    case 'turn_retried':
      return state.status === 'error' ? { ...state, status: 'waiting', error: null } : state;
    case 'reply_received':
      if (state.status !== 'waiting') return state;
      return {
        messages: [
          ...state.messages,
          { id: state.nextId, role: 'tutor', text: action.reply.text, isDemo: action.reply.isDemo },
        ],
        status: 'idle',
        error: null,
        nextId: state.nextId + 1,
      };
    case 'failed':
      return state.status === 'waiting' ? { ...state, status: 'error', error: action.error } : state;
    case 'reset':
      return initialChatState;
  }
}

export type ReplyResult = { ok: true; reply: TutorReply } | { ok: false; error: string };

/** Любая ошибка провайдера (исключение, пустой или неверный ответ) превращается в обычный результат. */
export async function requestReply(provider: TutorProvider, input: TutorReplyInput): Promise<ReplyResult> {
  try {
    const reply = await provider.reply(input);
    if (!reply || typeof reply.text !== 'string' || reply.text.trim() === '') {
      return { ok: false, error: 'Репетитор вернул пустой ответ. Попробуйте ещё раз.' };
    }
    return { ok: true, reply: { text: reply.text, isDemo: Boolean(reply.isDemo) } };
  } catch {
    return { ok: false, error: 'Не удалось получить ответ репетитора. Попробуйте ещё раз.' };
  }
}

export function buildReplyInput(launch: LaunchOk, history: TutorMessage[], message: string | null): TutorReplyInput {
  const { subject, topic, request } = launch;
  return {
    request,
    context: {
      subjectName: subject.name,
      topicTitle: topic.title,
      topicSummary: topic.summary,
      topicStatus: topic.status,
      lessonsDone: topic.lessonsDone,
      lessonsTotal: topic.lessonsTotal,
      ...(topic.lastScore !== undefined ? { lastScore: topic.lastScore } : {}),
    },
    history,
    message,
  };
}
