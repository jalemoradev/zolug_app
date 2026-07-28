import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tailwindcss(), tsconfigPaths()],
  server: {
    port: 5173,
    proxy: {
      // El backend NestJS corre en el 8000. Ver Docs/security-hardening-PORTABLE.md
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
});
