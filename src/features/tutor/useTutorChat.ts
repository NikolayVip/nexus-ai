import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import type { TutorProvider } from '../../types';
import { createChatSession, type SendOutcome, type ChatSession } from './chatSession';
import type { LaunchCheck } from './selection';

/** Подключает чат-сессию к React. При смене resetKey (см. chatResetKey) диалог начинается заново. */
export function useTutorChat(provider: TutorProvider, launch: LaunchCheck, resetKey: string) {
  const sessionRef = useRef<ChatSession | null>(null);
  if (sessionRef.current === null) sessionRef.current = createChatSession(provider);
  const session = sessionRef.current;
  const state = useSyncExternalStore(session.subscribe, session.getState);

  useEffect(() => {
    session.reset();
  }, [session, resetKey]);

  const send = useCallback((text: string | null): SendOutcome => session.send(text, launch), [session, launch]);
  const retry = useCallback((): SendOutcome => session.retry(launch), [session, launch]);
  const reset = useCallback(() => session.reset(), [session]);

  return { state, send, retry, reset };
}
