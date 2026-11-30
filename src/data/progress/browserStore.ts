import { STORAGE_KEY } from './model';
import { createProgressStore } from './store';

// Простая обёртка над localStorage
function getStorage() {
  try {
    if (typeof window === 'undefined') return null;
    const storage = window.localStorage;
    // Проверяем, что localStorage работает
    const testKey = 'nexus_test';
    storage.setItem(testKey, '1');
    storage.removeItem(testKey);
    return storage;
  } catch {
    return null;
  }
}

// Создаём хранилище
export const progressStore = createProgressStore({ storage: getStorage() });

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
  console.log('[NEXUS] localStorage доступен:', getStorage() !== null);
  console.log('[NEXUS] Ключ хранения:', STORAGE_KEY);
  
  // Проверяем, есть ли данные
  const existing = getStorage()?.getItem(STORAGE_KEY);
  console.log('[NEXUS] Существующие данные:', existing ? 'найдены' : 'отсутствуют');
}
