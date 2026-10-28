import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

const caminho = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Testes unitários e de tela (jsdom). Os testes de ponta a ponta (Playwright) ficam em tests/e2e e tests/qa.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@painel\/ui$/, replacement: caminho('../../packages/ui/src/index.ts') },
      { find: /^@\//, replacement: caminho('./') },
    ],
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/unit/setup.ts'],
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    css: false,
  },
});
