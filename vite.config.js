import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configura React, la base relativa y las exclusiones de archivos generados.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { watch: { ignored: ['**/coverage/**', '**/cypress/screenshots/**', '**/cypress/videos/**'] } },
});
