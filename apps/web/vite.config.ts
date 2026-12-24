import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packagesDir = path.resolve(__dirname, '../../packages');

export default defineConfig({
  plugins: [react()],
  envPrefix: ['API_', 'SITE_', 'MEDIA_', 'APP_', 'DEFAULT_', 'PAYMENT_'],
  resolve: {
    alias: [
      {
        find: '@freshlyhub/design-tokens/tokens.css',
        replacement: path.join(packagesDir, 'design-tokens/src/tokens.css'),
      },
      {
        find: '@freshlyhub/design-tokens',
        replacement: path.join(packagesDir, 'design-tokens/src/index.ts'),
      },
      {
        find: '@freshlyhub/icons',
        replacement: path.join(packagesDir, 'icons/src/index.ts'),
      },
      {
        find: '@freshlyhub/shared',
        replacement: path.join(packagesDir, 'shared/src/index.ts'),
      },
    ],
  },
  build: {
    sourcemap: false,
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
