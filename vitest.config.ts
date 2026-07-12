import { defineConfig } from 'vitest'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    exclude: [
      'node_modules/',
      '**/e2e/**',
      '**/*.stories.{ts,tsx,js,jsx}',
      '**/*.spec.{ts,tsx,js,jsx}',
    ],
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'client/src/main.tsx',
        '**/*.css',
        '**/*.stories.{ts,tsx}',
        '**/*.config.{ts,js}',
      ],
    },
  },
})
