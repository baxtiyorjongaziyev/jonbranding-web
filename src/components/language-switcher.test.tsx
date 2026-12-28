import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import LanguageSwitcher from './language-switcher';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({
  usePathname: () => '/ru/narxlar',
  useRouter: () => ({ push }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, '', '/');
  document.cookie = 'NEXT_LOCALE=; Max-Age=0; path=/';
});

function showSwitcher() {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
  render(<LanguageSwitcher lang="ru" />);
  return screen.getByRole('button', { name: 'Сменить язык' });
}

describe('language switcher initial markup', () => {
  it('shows the actual Russian language before hydration', () => {
    const html = renderToString(<LanguageSwitcher lang="ru" />);
    expect(html).toContain('Русский');
    expect(html).toContain('Сменить язык');
    expect(html).not.toContain('O‘zbekcha');
  });

  it('opens on the first activation and keeps the path, query, and hash', async () => {
    window.history.replaceState({}, '', '/ru/narxlar?from=home#service-logo');
    const button = showSwitcher();
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    fireEvent.click(await screen.findByRole('menuitem', { name: 'English' }));
    expect(push).toHaveBeenCalledWith('/en/narxlar?from=home#service-logo');
    expect(document.cookie).toContain('NEXT_LOCALE=en');
  });

  it('supports a first keyboard open, Escape and focus return', async () => {
    const button = showSwitcher();
    button.focus();
    fireEvent.keyDown(button, { key: 'ArrowDown' });
    const menu = await screen.findByRole('menu');
    fireEvent.keyDown(menu, { key: 'Escape' });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Сменить язык' })).toHaveFocus());
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('allows cancellation before the menu arrives', async () => {
    const button = showSwitcher();
    fireEvent.keyDown(button, { key: 'ArrowDown' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    fireEvent.keyDown(button, { key: 'Escape' });
    await waitFor(() => expect(button).not.toHaveAttribute('aria-busy'));
    expect(screen.queryByRole('menu')).toBeNull();
  });
});
