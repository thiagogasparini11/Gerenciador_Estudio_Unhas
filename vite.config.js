import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// "npm run dev"  usa o banco real (Firebase)
// "npm run demo" usa dados fictícios em memória, sem tocar no banco
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  resolve: {
    alias: {
      '@banco': fileURLToPath(
        new URL(mode === 'demo' ? './src/base/bancoDemo.js' : './src/base/bancoFirebase.js', import.meta.url)
      )
    }
  }
}));
