import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { LenisProvider } from './lenis-provider';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock('lenis/react');
});

it('loads the wheel controller only for a fine pointer with motion enabled', async () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  const matchMedia = vi.fn(() => media);
  vi.stubGlobal('matchMedia', matchMedia);
  const load = vi.fn(() => ({ ReactLenis: () => <span>Wheel active</span> }));
  vi.doMock('lenis/react', load);
  const { unmount } = render(<LenisProvider><input aria-label="Name" /></LenisProvider>);
  const field = screen.getByRole('textbox');
  field.focus();
  expect(matchMedia).toHaveBeenCalledWith('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  expect(load).not.toHaveBeenCalled();
  const change = (matches: boolean) => act(() => {
    media.matches = matches;
    media.dispatchEvent(new Event('change'));
  });
  change(true);
  await waitFor(() => expect(screen.getByText('Wheel active')).toBeInTheDocument());
  expect(field).toHaveFocus();
  change(false);
  expect(screen.queryByText('Wheel active')).toBeNull();
  expect(field).toHaveFocus();
  const remove = vi.spyOn(media, 'removeEventListener');
  unmount();
  expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
});
