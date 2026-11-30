import type { NavItem } from '../types';

export const navItems: NavItem[] = [
  { id: 'home', label: 'Главная', icon: 'home', to: '/' },
  { id: 'subjects', label: 'Предметы', icon: 'book', to: '/subjects' },
  { id: 'tutor', label: 'ИИ-репетитор', icon: 'spark', to: '/tutor' },
  { id: 'tasks', label: 'Задания', icon: 'tasks', to: '/assignments' },
  { id: 'progress', label: 'Прогресс', icon: 'chart', to: '/progress' },
];
