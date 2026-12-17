import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { getDictionary } from '@/lib/dictionaries';
import WebsitePage from './page';

afterEach(cleanup);

it.each(['uz', 'ru', 'en', 'zh'] as const)('requests website development in %s', async (lang) => {
  const { websiteDevelopment: copy } = await getDictionary(lang);
  render(await WebsitePage({ params: Promise.resolve({ lang }) }));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(copy.title);
  const listener = vi.fn();
  window.addEventListener('openContactModal', listener, { once: true });
  fireEvent.click(screen.getByRole('button', { name: copy.cta }));
  expect(listener).toHaveBeenCalledWith(expect.objectContaining({
    detail: expect.objectContaining({ service: copy.title, intent: 'project' }),
  }));
});
