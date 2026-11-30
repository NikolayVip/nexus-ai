import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Фиксированный порт и strictPort понадобятся позже для Tauri.
export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
  },
});
