import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, '.'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: [
        'src/shared/**/*.ts',
        'src/server/**/*.ts',
        'src/components/**/*.{ts,tsx}',
        'src/hooks/**/*.ts',
      ],
      exclude: ['src/server/config/env.ts'],
      thresholds: {
        lines: 85,
        functions: 85,
        branches: 80,
        statements: 85,
        'src/components/**': {
          lines: 70,
          functions: 70,
          branches: 70,
          statements: 70,
        },
        'src/hooks/**': {
          lines: 70,
          functions: 70,
          branches: 70,
          statements: 70,
        },
      },
    },
  },
});
