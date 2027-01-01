import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'server-only': path.resolve(__dirname, './tests/setup/server-only-mock.ts'),
    },
  },
  test: {
    // OpenNext AWS ships extensionless ESM imports intended for a bundler.
    server: { deps: { inline: ['@opennextjs/aws'] } },
    exclude: [...configDefaults.exclude, 'tmp/**', 'tests/**', '.claude/**', '.kilo/**', '.agents/**', 'services/**'],
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup/setup.ts',
  },
})
