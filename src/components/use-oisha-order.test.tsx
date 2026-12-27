import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { getSalesContent } from '@/lib/sales-content';
import { matchOffers, offersFor } from '@/lib/oisha-offers';
import { useOishaOrder } from './use-oisha-order';
import uz from '@/locales/uz.json';

const c = uz.oishaWidget.sales;
afterEach(() => { vi.unstubAllGlobals(); });

it.each(['uz','ru','en','zh'] as const)('uses published offers in %s', lang => {
  const catalog = offersFor(lang);
  expect(new Set(catalog.map(o => o.name)).size).toBe(catalog.length);
  const logo = getSalesContent(lang).serviceGroups.flatMap(g => g.items).find(o => o.id === 'logo')!;
  expect(matchOffers(catalog, 'logo')[0].summary).toContain(logo.price);
  expect(matchOffers(catalog, 'veb-sayt')).toHaveLength(2);
});

it('requires a confirmation click, keeps the payment choice and retries with the same id', async () => {
  const say = vi.fn();
  const post = vi.fn(async (_url: string, options: RequestInit) => {
    const {eventId} = JSON.parse(String(options.body));
    return Response.json({ ok: true, eventId });
  }).mockResolvedValueOnce(Response.json({ ok: false }));
  vi.stubGlobal('fetch', post);
  const { result } = renderHook(() => useOishaOrder('uz', c, say));
  const send = (text: string, click = false) => act(() => {
    result.current.handle(text, click, 'token', '');
  });
  for (const value of ['logo narxi', c.details, c.order, 'TEST'.repeat(100), c.bank, 'TEST — Oisha, test', 'TEST', '+12025550', '+12025550186', c.change, c.card, c.confirm]) send(value);
  expect(post).not.toHaveBeenCalled();
  send(c.confirm, true);
  await waitFor(() => expect(say).toHaveBeenLastCalledWith(c.error));
  send(c.confirm, true);
  await waitFor(() => expect(say).toHaveBeenLastCalledWith(c.done));
  const [a,b] = post.mock.calls.map(call => JSON.parse(String(call[1].body)));
  expect(a.fullName).toBe('TEST');
  expect(a.phone).toBe('+12025550186');
  expect(a.packageSummary.length).toBeLessThanOrEqual(500);
  expect(a.packageSummary).toContain('TEST'.repeat(100));
  expect(a.eventId).toBe(b.eventId);
  expect(a.packageSummary).toContain(c.card);
  expect(a.packageSummary).not.toContain(c.bank);
  expect(a.serviceKeys).toEqual(['logo']);
});
