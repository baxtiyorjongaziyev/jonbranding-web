import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import OishaPhoneSync from './oisha-callback-script';

vi.mock('next/navigation', () => ({ usePathname: () => '/', useSearchParams: () => null }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('external callback overlay state', () => {
  it('only tracks scrolling while the floating button is available', () => {
    const phone = Object.assign(new EventTarget(), { matches: true });
    const matchMedia = vi.fn(() => phone);
    vi.stubGlobal('matchMedia', matchMedia);
    const scroll = vi.spyOn(window, 'addEventListener');
    vi.stubGlobal('scrollY', 800);
    const { unmount } = render(<OishaPhoneSync />);
    expect(matchMedia).toHaveBeenCalledWith('(max-width: 767px)');
    expect(scroll.mock.calls.some(([type]) => type === 'scroll')).toBe(false);
    fireEvent.scroll(window);
    expect(document.body.dataset.scrolledPastHero).toBeUndefined();

    const resize = (matches: boolean) => {
      phone.matches = matches;
      phone.dispatchEvent(new Event('change'));
    };
    resize(false);
    expect(document.body.dataset.scrolledPastHero).toBe('true');
    const mutations = new MutationObserver(() => {});
    mutations.observe(document.body, { attributes: true, attributeFilter: ['data-scrolled-past-hero'] });
    fireEvent.scroll(window);
    expect(mutations.takeRecords()).toHaveLength(0);
    mutations.disconnect();
    vi.stubGlobal('scrollY', 260);
    fireEvent.scroll(window);
    expect(document.body.dataset.scrolledPastHero).toBe('false');
    resize(true);
    vi.stubGlobal('scrollY', 261);
    fireEvent.scroll(window);
    expect(document.body.dataset.scrolledPastHero).toBeUndefined();
    resize(false);
    expect(document.body.dataset.scrolledPastHero).toBe('true');
    unmount();
    resize(true);
    resize(false);
    fireEvent.scroll(window);
    expect(document.body.dataset.scrolledPastHero).toBeUndefined();
  });

  it('releases inert background when an open widget is removed', async () => {
    const background = document.createElement('main');
    document.body.append(background);
    const mounted = render(<OishaPhoneSync />);
    const host = document.createElement('div');
    host.dataset.oishaCallbackHost = '';
    host.attachShadow({ mode: 'open' }).innerHTML = '<div class="wrap open"></div>';
    document.body.append(host);
    await waitFor(() => expect(background.inert).toBe(true));
    host.remove();
    await waitFor(() => expect(background.inert).not.toBe(true));
    expect(document.body.dataset.callbackOpen).toBe('false');
    mounted.unmount();
    background.remove();
  });

  it('observes a late-mounted shadow dialog and releases mobile actions when closed', async () => {
    const mounted = render(<OishaPhoneSync />);
    const host = document.createElement('div');
    host.dataset.oishaCallbackHost = '';
    const root = host.attachShadow({ mode: 'open' });
    const dialog = document.createElement('div');
    dialog.className = 'wrap';
    root.append(dialog);
    document.body.append(host);
    await waitFor(() => expect(document.body.dataset.callbackOpen).toBe('false'));
    dialog.classList.add('open');
    await waitFor(() => expect(document.body.dataset.callbackOpen).toBe('true'));
    dialog.classList.remove('open');
    await waitFor(() => expect(document.body.dataset.callbackOpen).toBe('false'));
    mounted.unmount();
    expect(document.body.dataset.callbackOpen).toBeUndefined();
    host.remove();
  });
});
