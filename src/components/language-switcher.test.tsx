import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import LanguageSwitcher from './language-switcher';

vi.mock('next/navigation', () => ({
  usePathname: () => '/ru/narxlar',
  useRouter: () => ({ push: vi.fn() }),
}));

describe('language switcher initial markup', () => {
  it('shows the actual Russian language before hydration', () => {
    const html = renderToString(<LanguageSwitcher lang="ru" />);
    expect(html).toContain('Русский');
    expect(html).toContain('Сменить язык');
    expect(html).not.toContain('O‘zbekcha');
  });
});
