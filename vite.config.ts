import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        jobs: path.resolve(__dirname, 'jobs/index.html'),
        waiter: path.resolve(__dirname, 'waiter/index.html'),
        shorts: path.resolve(__dirname, 'shorts/index.html'),
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});

