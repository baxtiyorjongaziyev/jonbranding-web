import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Locale and component tests use checked-in defaults unless the test
// explicitly supplies published edits. Do not read the live CMS in unit tests.
vi.mock('@/lib/data/website-text', () => ({
  getPublishedText: async () => ({}),
  getPublishedSection: async (_lang: string, _section: string, content: unknown) => content,
}))
