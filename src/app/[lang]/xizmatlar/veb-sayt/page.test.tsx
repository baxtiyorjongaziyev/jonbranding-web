import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { getDictionary } from '@/lib/dictionaries';
import { takeOishaDraft } from '@/lib/oisha-draft';
import WebsitePage from './page';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it.each(['uz', 'ru', 'en', 'zh'] as const)('requests website development in %s', async (lang) => {
  const { websiteDevelopment: copy } = await getDictionary(lang);
  render(await WebsitePage({ params: Promise.resolve({ lang }) }));
  const closing = screen.getByRole('region', { name: copy.close });
  expect(within(closing).getByText(copy.founderName)).toBeTruthy();
  expect(within(closing).getByRole('form')).toBeTruthy();
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(copy.title);
  fireEvent.click(screen.getByRole('button', { name: copy.phoneView }));
  expect(screen.getByRole('img').getAttribute('src')).toContain('company390.jpg');
  fireEvent.click(screen.getByRole('button', { name: copy.landing }));
  expect(screen.getByRole('img').getAttribute('src')).toContain('landing390.jpg');
  fireEvent.click(screen.getByRole('button', { name: copy.desktopView }));
  expect(screen.getByRole('img').getAttribute('src')).toContain('landing1280.jpg');
  fireEvent.click(screen.getByRole('button', { name: copy.multiple }));
  expect(screen.getByText(copy.multipleMap)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: copy.single }));
  expect(screen.getByText(copy.singleMap)).toBeTruthy();
  const listener = vi.fn();
  window.addEventListener('openContactModal', listener, { once: true });
  fireEvent.click(screen.getByRole('button', { name: copy.cta }));
  expect(listener).toHaveBeenCalledWith(expect.objectContaining({
    detail: expect.objectContaining({ service: [copy.title, copy.landing].join(' — '), intent: 'project' }),
  }));
});

it.each([0, 1])('submits the inline website form %i with the selected service', async index => {
  const lang = 'uz';
  const dict = await getDictionary(lang);
  const post = vi.fn(async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    return Response.json({ ok: true, eventId: body.eventId });
  });
  vi.stubGlobal('fetch', post);
  render(await WebsitePage({ params: Promise.resolve({ lang }) }));
  fireEvent.click(screen.getByRole('button', { name: dict.websiteDevelopment.single }));
  const form = screen.getAllByRole('form')[index];
  const [name, phone] = within(form).getAllByRole('textbox').filter(el => el.getAttribute('name') !== 'companyWebsite');
  fireEvent.change(name, { target: { value: 'TEST' } });
  fireEvent.change(phone, { target: { value: '+12025550186' } });
  fireEvent.submit(form);
  await waitFor(() => expect(screen.getByText(dict.websiteDevelopment.received)).toBeTruthy());
  expect(post).toHaveBeenCalledOnce();
  expect(post.mock.calls[0][0]).toBe('/api/submit-form');
  expect(JSON.parse(String(post.mock.calls[0][1].body))).toMatchObject({
    role: [dict.websiteDevelopment.title, dict.websiteDevelopment.landing].join(' — '),
    ctaSource: index ? 'website_development_final' : 'website_development_hero',
  });
});

it('cycles examples manually and keeps the concept label separate from live work', async () => {
  const c = (await getDictionary('uz')).websiteDevelopment;
  render(await WebsitePage({ params: Promise.resolve({ lang: 'uz' }) }));
  fireEvent.click(screen.getByRole('button', { name: c.next }));
  expect(screen.getByText(c.home)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: c.previous }));
  expect(screen.getByText('Arfadel · ' + c.concept)).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: c.concepts }));
  expect(screen.queryByRole('link', { name: c.visit })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: c.live }));
  expect(screen.queryByText('Diletta')).toBeNull();
  expect(screen.getByRole('link', { name: c.visit }).getAttribute('href')).toBe('/');
});

it.each(['uz', 'ru', 'en', 'zh'] as const)('offers three relevant checks and an editable draft in %s', async lang => {
  const { websiteDevelopment: c } = await getDictionary(lang);
  render(await WebsitePage({ params: Promise.resolve({ lang }) }));
  const toggle = vi.fn();
  window.addEventListener('toggleOisha', toggle, { once: true });
  for (const [option, tip] of [[c.auditBounce, c.auditA1], [c.auditSilent, c.auditB2], [c.auditLost, c.auditC3]]) {
    fireEvent.click(screen.getByRole('button', { name: option }));
    expect(screen.getByText(tip)).toBeTruthy();
  }
  expect(toggle).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: c.auditDiscuss }));
  expect(toggle).toHaveBeenCalledOnce();
  expect(takeOishaDraft()).toContain(c.auditLost);
  expect(takeOishaDraft()).toBe('');
});
