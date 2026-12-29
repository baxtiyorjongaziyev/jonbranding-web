import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LOGO_PAGE } from '@/lib/service-pages/logo';
import dictionary from '@/locales/uz.json';
import { ServiceLanding } from './service-landing';

vi.mock('next/image', () => ({ default: (props: { alt: string }) => <span role="img" aria-label={props.alt} /> }));
vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn(), trackLead: vi.fn(), generateEventId: () => 'e', getGaClientId: () => undefined }));

const works = [
  { slug: 'rash-milk', client: 'Rash Milk', categoryLabel: 'Logotip', coverImage: '/a.jpg' },
  { slug: 'savod', client: 'Savod', categoryLabel: 'Logotip', coverImage: '/b.jpg' },
];

function heroWorks(container: HTMLElement): HTMLElement | null {
  return container.querySelector<HTMLElement>('[data-service-hero-works]');
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('includes the selected task and does not confirm an unaccepted request', async () => {
  const submit = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: false }) });
  vi.stubGlobal('fetch', submit);
  const { container } = render(<ServiceLanding copy={dictionary.serviceLanding} content={LOGO_PAGE} />);
  const goal = screen.getByRole('button', { name: 'Logotipni yangilash' });
  fireEvent.click(goal);
  fireEvent.change(screen.getByPlaceholderText('Ismingiz'), { target: { value: 'Test' } });
  fireEvent.change(screen.getByPlaceholderText('+998 __ ___ __ __'), { target: { value: '+998901234567' } });
  fireEvent.submit(container.querySelector('form')!);
  await screen.findByRole('alert');
  expect(JSON.parse(submit.mock.calls[0][1].body).packageSummary).toContain(goal.textContent);
});

describe('service page first screen and proof (conversion audit K-9)', () => {
  it('shows real portfolio work next to the price, linked to the case', () => {
    const { container } = render(<ServiceLanding copy={dictionary.serviceLanding} content={LOGO_PAGE} works={works} />);
    const hero = heroWorks(container);
    expect(hero).not.toBeNull();
    if (hero === null) return;
    expect(within(hero).getByRole('link', { name: /Rash Milk/ })).toHaveAttribute('href', '/portfolio/rash-milk');
    expect(within(hero).getAllByRole('img')).toHaveLength(2);
  });

  it('keeps the single-column hero when there is no matching work', () => {
    const { container } = render(<ServiceLanding copy={dictionary.serviceLanding} content={LOGO_PAGE} />);
    expect(heroWorks(container)).toBeNull();
  });

  it('offers the service consultation right after the reviews', () => {
    const { container } = render(<ServiceLanding copy={dictionary.serviceLanding} content={LOGO_PAGE} />);
    expect(container.querySelector('[data-service-proof-cta]')).toHaveTextContent('Logotip bo‘yicha maslahat');
    expect(screen.getAllByRole('button', { name: LOGO_PAGE.hero.primaryCta })).toHaveLength(2);
  });
});
