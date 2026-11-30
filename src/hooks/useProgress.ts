import { useMemo, useSyncExternalStore } from 'react';
import { progressStore } from '../data/progress/browserStore';
import type { StorageStatus } from '../data/progress/store';
import { getGoals } from '../data/goals';
import { getSubjects } from '../data/subjects';
import type { Goal, ProgressState, Subject } from '../types';
import { useGrade } from './useGrade';

export function useProgressState(): ProgressState {
  return useSyncExternalStore(progressStore.subscribe, progressStore.getState);
}

export function useStorageStatus(): StorageStatus {
  return useSyncExternalStore(progressStore.subscribe, progressStore.getStatus);
}

/**
 * Предметы класса с актуальным прогрессом. Единственный источник данных для главной страницы,
 * страниц предметов и репетитора: поэтому они не могут разойтись между собой.
 */
export function useSubjects(): Subject[] {
  const grade = useGrade();
  const progress = useProgressState();
  return useMemo(() => getSubjects(grade, progress), [grade, progress]);
}

/** Цели ученика с прогрессом, вычисленным из реальных уроков. */
export function useGoals(): Goal[] {
  const subjects = useSubjects();
  const progress = useProgressState();
  return useMemo(() => getGoals(subjects, progress), [subjects, progress]);
}
