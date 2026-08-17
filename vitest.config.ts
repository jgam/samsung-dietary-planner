import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/App.tsx', 'src/FavoritesHistory.tsx', 'src/data.ts'],
      reporter: ['text', 'json-summary'],
      thresholds: {
        lines: 90.01,
        branches: 90.01,
        functions: 90.01,
        statements: 90.01,
      },
    },
  },
})
