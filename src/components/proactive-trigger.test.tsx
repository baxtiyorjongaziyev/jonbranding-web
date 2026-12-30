import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ProactiveTrigger from './proactive-trigger';

vi.mock('next/navigation', () => ({ usePathname: () => '/xizmatlar/logo-dizayni' }));

describe('scheduled service greeting', () => {
  const greeting = vi.fn();
  const finish = () => act(() => { vi.advanceTimersByTime(45_000); });

  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    window.addEventListener('oishaProactive', greeting);
  });

  afterEach(() => {
    window.removeEventListener('oishaProactive', greeting);
    vi.useRealTimers();
    vi.restoreAllMocks();
    greeting.mockClear();
    sessionStorage.clear();
  });

  it('greets a visitor browsing the page only once per session', () => {
    const first = render(<ProactiveTrigger lang="uz" />);
    finish();
    first.unmount();
    render(<ProactiveTrigger lang="uz" />);
    finish();
    expect(greeting).toHaveBeenCalledTimes(1);
  });

  it('does not cover an active field', () => {
    const { getByRole } = render(<><ProactiveTrigger lang="uz" /><input type="tel" /></>);
    const field = getByRole('textbox');
    field.focus();
    finish();
    expect(greeting).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(field);
  });

  it('leaves an on-screen enquiry alone even after the keyboard has closed', () => {
    const { getByRole } = render(<><ProactiveTrigger lang="uz" /><div data-service-lead="" role="status" /></>);
    vi.spyOn(getByRole('status'), 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 56, 300, 218));
    finish();
    expect(greeting).not.toHaveBeenCalled();
  });

  it('still works when the enquiry is below the viewport', () => {
    const { getByRole } = render(<><ProactiveTrigger lang="uz" /><div data-service-lead="" role="status" /></>);
    vi.spyOn(getByRole('status'), 'getBoundingClientRect').mockReturnValue(new DOMRect(0, window.innerHeight + 1, 300, 100));
    finish();
    expect(greeting).toHaveBeenCalledTimes(1);
  });

  it('does not interrupt a menu or a dialog', () => {
    render(<><ProactiveTrigger lang="uz" /><div role="dialog" data-state="open" /></>);
    finish();
    expect(greeting).not.toHaveBeenCalled();
  });

  it('does not open a second panel over a chat the visitor opened', () => {
    render(<><ProactiveTrigger lang="uz" /><div data-mobile-overlay="true" /></>);
    finish();
    expect(greeting).not.toHaveBeenCalled();
  });

  it('skips automatic chat when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage blocked'); });
    render(<ProactiveTrigger lang="uz" />);
    finish();
    expect(greeting).not.toHaveBeenCalled();
  });
});
