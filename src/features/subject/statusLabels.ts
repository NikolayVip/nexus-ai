import type { IconName, TopicStatus } from '../../types';

export const statusLabel: Record<TopicStatus, string> = {
  completed: 'Пройдено',
  in_progress: 'В процессе',
  available: 'Доступно',
  locked: 'Закрыто',
};

export const statusIcon: Record<TopicStatus, IconName> = {
  completed: 'check',
  in_progress: 'play',
  available: 'book',
  locked: 'lock',
};
