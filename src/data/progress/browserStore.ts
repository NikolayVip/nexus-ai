import { STORAGE_KEY } from './model';
import { createProgressStore } from './store';
import { getBrowserStorage } from './storage';

// Создаём хранилище, используя единый детектор localStorage
const storage = getBrowserStorage();
export const progressStore = createProgressStore({ storage });

// Синхронизация между вкладками
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      progressStore.reload();
    }
  });
}

// Для отладки: выводим в консоль, что происходит
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  console.log('[NEXUS] localStorage доступен:', storage !== null);
  console.log('[NEXUS] Ключ хранения:', STORAGE_KEY);
  
  // Проверяем, есть ли данные
  const existing = storage?.getItem(STORAGE_KEY);
  console.log('[NEXUS] Существующие данные:', existing ? 'найдены' : 'отсутствуют');
}
