import { useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import uz from '@/locales/uz.json';
import { MobileMenu } from './header-mobile-menu';

vi.mock('../language-switcher', () => ({ default: () => null }));

function Menu() {
  const [open, setOpen] = useState(false);
  return (
    <MobileMenu
      lang="uz"
      dictionary={uz.header}
      homeHref="/"
      pricesHref="/narxlar"
      onPricesPage={false}
      servicesHref="/xizmatlar"
      navItems={[{ href: '/portfolio', label: uz.header.portfolio }]}
      services={[{ href: '/xizmatlar/neyming', title: uz.header.naming, description: uz.header.naming_desc }]}
      isOpen={open}
      onOpenChange={setOpen}
      useDarkHeaderText
      onContactClick={vi.fn()}
      onLinkClick={vi.fn()}
    />
  );
}

afterEach(() => {
  vi.doUnmock('./header-mobile-panel');
});

const trigger = () => screen.getByRole('button', { name: uz.header.open_menu });

it('keeps the SSR trigger while preloading, opens once and restores focus after Escape or close', async () => {
  const load = vi.fn(() => vi.importActual('./header-mobile-panel'));
  vi.doMock('./header-mobile-panel', load);
  expect(renderToStaticMarkup(<Menu />)).toContain(uz.header.open_menu);
  render(<Menu />);
  expect(screen.getByRole('link', { name: uz.header.prices })).toHaveAttribute('href', '/narxlar');
  const button = trigger();
  expect(button).toHaveClass('h-11', 'w-11');
  expect(button).toHaveAttribute('aria-haspopup', 'dialog');
  expect(button).toHaveAttribute('aria-expanded', 'false');
  expect(load).not.toHaveBeenCalled();
  button.focus();
  await waitFor(() => expect(load).toHaveBeenCalledOnce());
  expect(button).toHaveFocus();
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(button);
  fireEvent.click(button);
  const dialog = await screen.findByRole('dialog');
  expect(button).toHaveAttribute('aria-controls', dialog.id);
  expect(button).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('link', { name: uz.header.portfolio })).toHaveAttribute('href', '/portfolio');
  expect(screen.getByRole('link', { name: uz.header.naming })).toHaveAttribute('href', '/xizmatlar/neyming');
  expect(screen.getByRole('link', { name: uz.header.allServices })).toHaveAttribute('href', '/xizmatlar');
  expect(screen.getByRole('link', { name: uz.header.contact_by_telegram })).toHaveAttribute('target', '_blank');
  expect(screen.getByRole('button', { name: uz.header.consultation_short })).toBeInTheDocument();
  fireEvent.keyDown(document, { key: 'Escape' });
  await waitFor(() => expect(button).toHaveFocus());
  expect(trigger()).toBe(button);
  fireEvent.click(button);
  fireEvent.click(await screen.findByRole('button', { name: uz.header.close_menu }));
  await waitFor(() => expect(button).toHaveFocus());
  expect(load).toHaveBeenCalledOnce();
});

it.each(['double tap', 'Escape', 'outside tap'])('handles %s during a slow first activation', async (action) => {
  const pending = Promise.withResolvers<void>();
  vi.doMock('./header-mobile-panel', async () => {
    await pending.promise;
    return vi.importActual('./header-mobile-panel');
  });
  render(<Menu />);
  const button = trigger();
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-busy', 'true');
  if (action === 'double tap') fireEvent.click(button);
  if (action === 'Escape') fireEvent.keyDown(document, { key: 'Escape' });
  if (action === 'outside tap') fireEvent.pointerDown(document.body);
  await act(async () => {
    pending.resolve();
    await vi.dynamicImportSettled();
  });
  expect(button).not.toHaveAttribute('aria-busy');
  expect(screen.queryAllByRole('dialog')).toHaveLength(action === 'double tap' ? 1 : 0);
});

it('allows retry on the original button after a failed panel request', async () => {
  vi.doMock('./header-mobile-panel', () => { throw new Error('offline'); });
  render(<Menu />);
  const button = trigger();
  fireEvent.click(button);
  await waitFor(() => expect(button).not.toHaveAttribute('aria-busy'));
  expect(trigger()).toBe(button);
  vi.doUnmock('./header-mobile-panel');
  fireEvent.click(button);
  expect(await screen.findByRole('dialog')).toBeInTheDocument();
});
