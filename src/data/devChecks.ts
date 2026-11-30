import { progressStore } from './progress/browserStore';
import { getAvailableGrades, getSubjects } from './subjects';
import { validateAll, validateProgressState } from './validate';

// Подключается только в режиме разработки (см. main.tsx): печатает проблемы данных в консоль браузера.
for (const grade of getAvailableGrades()) {
  const errors = validateAll(getSubjects(grade, progressStore.getState()));
  if (errors.length > 0) {
    console.error(`[NEXUS AI] Проблемы в данных предметов (${grade} класс):\n- ${errors.join('\n- ')}`);
  }
}

const progressErrors = validateProgressState(progressStore.getState());
if (progressErrors.length > 0) {
  console.error(`[NEXUS AI] Проблемы в сохранённом прогрессе:\n- ${progressErrors.join('\n- ')}`);
}
