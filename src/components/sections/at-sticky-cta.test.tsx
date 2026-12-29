import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import { DesktopStickyCta } from '@/components/home-component';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('skips the CTA on the server and mobile, then follows the desktop breakpoint', async () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  const remove = vi.spyOn(media, 'removeEventListener');
  const matchMedia = vi.fn(() => media);
  vi.stubGlobal('matchMedia', matchMedia);
  const disconnect = vi.fn();
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    disconnect = disconnect;
  });
  const height = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(70);
  vi.stubGlobal('scrollY', 800);
  const open = vi.fn();
  const cta = <DesktopStickyCta lang="uz" onOpen={open} />;
  expect(renderToStaticMarkup(cta)).toBe('');
  expect(matchMedia).not.toHaveBeenCalled();

  const { container, unmount } = render(
    <>
      <div data-footer-wordmark-frame=""><img data-footer-wordmark="" alt="" /></div>
      {cta}
    </>,
  );
  const frame = container.querySelector<HTMLElement>('[data-footer-wordmark-frame]')!;
  const logo = frame.querySelector('img')!;
  vi.spyOn(logo, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, 0, 560, 100));
  expect(matchMedia).toHaveBeenCalledWith('(min-width: 768px)');
  expect(height).not.toHaveBeenCalled();
  expect(container.querySelector('[data-sticky-audit]')).toBeNull();

  const resize = (matches: boolean) => act(() => {
    media.matches = matches;
    media.dispatchEvent(new Event('change'));
  });
  resize(true);
  const button = await screen.findByRole('button');
  fireEvent.click(button);
  expect(open).toHaveBeenCalledOnce();
  expect(frame.style.getPropertyValue('--footer-cta-half-height')).toBe('35px');
  const panel = container.querySelector<HTMLElement>('[data-sticky-audit]')!;
  await waitFor(() => expect(panel.style.left).toBe('290.9125px'));

  vi.mocked(logo.getBoundingClientRect).mockReturnValue(new DOMRect(20, 3000, 560, 100));
  fireEvent.resize(window);
  expect(panel).toHaveAttribute('aria-hidden', 'true');
  expect(button.tabIndex).toBe(-1);

  vi.stubGlobal('scrollY', 0);
  fireEvent.resize(window);
  expect(panel).toHaveAttribute('aria-hidden', 'true');
  expect(button.tabIndex).toBe(-1);
  resize(false);
  expect(panel).not.toBeInTheDocument();
  expect(frame.style.getPropertyValue('--footer-cta-half-height')).toBe('');
  expect(disconnect).toHaveBeenCalled();
  unmount();
  expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
});
