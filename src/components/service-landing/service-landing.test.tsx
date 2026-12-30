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
  fireEvent.click(screen.getByText(dictionary.serviceLanding.lead.more));
  const goal = screen.getByRole('button', { name: 'Logotipni yangilash' });
  fireEvent.click(goal);
  fireEvent.change(screen.getByRole('textbox', { name: 'Ismingiz' }), { target: { value: 'Test' } });
  fireEvent.change(screen.getByPlaceholderText('+998 __ ___ __ __'), { target: { value: '+998901234567' } });
  fireEvent.submit(container.querySelector('form')!);
  await screen.findByRole('alert');
  expect(JSON.parse(submit.mock.calls[0][1].body).packageSummary).toContain(goal.textContent);
});

describe('service enquiry', () => {
  function fields() {
    const { container } = render(<ServiceLanding copy={dictionary.serviceLanding} content={LOGO_PAGE} />);
    const labels = dictionary.serviceLanding.lead;
    return {
      root: container.querySelector('form')!,
      name: screen.getByRole('textbox', { name: labels.namePlaceholder }),
      phone: screen.getByRole('textbox', { name: labels.phoneLabel }),
      more: screen.getByText(labels.more),
      send: screen.getByRole('button', { name: labels.submit }),
      labels,
    };
  }

  it('labels the fields, moves to the first mistake and leaves optional fields collapsed', () => {
    const post = vi.fn();
    vi.stubGlobal('fetch', post);
    const { root, name, phone, more, labels } = fields();
    expect(more.closest('details')).not.toHaveAttribute('open');
    expect(name).toHaveAttribute('autocomplete', 'name');
    expect(phone).toHaveAttribute('autocomplete', 'tel');
    expect(phone).toHaveAttribute('type', 'tel');
    fireEvent.submit(root);
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription(labels.nameError);
    fireEvent.change(name, { target: { value: 'Test' } });
    expect(name).toHaveAttribute('aria-invalid', 'false');
    fireEvent.change(phone, { target: { value: '+998' } });
    fireEvent.submit(root);
    expect(phone).toHaveFocus();
    expect(phone).toHaveAccessibleDescription(labels.phoneError);
    expect(name).toHaveValue('Test');
    expect(post).not.toHaveBeenCalled();
  });

  it('submits only once while busy and retries the same enquiry if the network failed', async () => {
    const pending = Promise.withResolvers<Response>();
    const post = vi.fn().mockReturnValueOnce(pending.promise).mockResolvedValueOnce({
      ok: true, json: async () => ({ ok: true }),
    });
    vi.stubGlobal('fetch', post);
    const { root, name, phone, send, labels } = fields();
    fireEvent.change(name, { target: { value: 'Test' } });
    fireEvent.change(phone, { target: { value: '90 123 45 67' } });
    fireEvent.submit(root);
    fireEvent.submit(root);
    expect(send).toBeDisabled();
    expect(post).toHaveBeenCalledOnce();
    pending.reject(new Error('offline'));
    expect(await screen.findByRole('alert')).toHaveTextContent(labels.submitError);
    expect(name).toHaveValue('Test');
    expect(phone).toHaveValue('90 123 45 67');
    fireEvent.submit(root);
    expect(await screen.findByRole('status')).toHaveTextContent(labels.doneTitle);
    expect(post).toHaveBeenCalledTimes(2);
    const [first, retry] = post.mock.calls.map(call => JSON.parse(call[1].body));
    expect(first).toEqual(expect.objectContaining({ fullName: 'Test', phone: '+998901234567', serviceKeys: ['logo'] }));
    expect(retry.eventId).toBe(first.eventId);
  });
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
