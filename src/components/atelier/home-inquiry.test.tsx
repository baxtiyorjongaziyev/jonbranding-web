import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import uz from '@/locales/uz.json';
import { trackLead } from '@/lib/analytics';
import HomeInquiry from './home-inquiry';

vi.mock('@/lib/analytics', () => ({
  trackLead: vi.fn(), generateEventId: () => 'event-for-test', getGaClientId: () => undefined,
}));
vi.mock('@/lib/lead-attribution', () => ({ getLeadAttribution: () => ({ utmSource: 'campaign' }) }));

const copy = uz.homeInquiry;
function prepare() {
  const send = vi.fn();
  vi.stubGlobal('fetch', send);
  render(<HomeInquiry copy={copy} lang="uz" onOpen={vi.fn()} />);
  const submit = screen.getByRole('button', { name: copy.send });
  const name = screen.getByLabelText(copy.name);
  const phone = screen.getByLabelText(copy.phone);
  const consent = screen.getByRole('checkbox');
  const change = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } });
  return { send, submit, name, phone, consent, change };
}

afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

describe('homepage contact request', () => {
  it('keeps incomplete fields local and requires a valid number and explicit consent', () => {
    const { send, submit, name, phone, consent, change } = prepare();
    expect(consent).not.toBeChecked();
    fireEvent.click(submit);
    expect(screen.getByRole('alert')).toHaveTextContent(copy.nameError);
    change(name, 'Test');
    change(phone, '+998 90 123 45');
    fireEvent.click(submit);
    expect(screen.getByRole('alert')).toHaveTextContent(copy.phoneError);
    change(phone, '90 123 45 67');
    fireEvent.click(submit);
    expect(screen.getByRole('alert')).toHaveTextContent(copy.consentError);
    expect(send).not.toHaveBeenCalled();
    expect(trackLead).not.toHaveBeenCalled();
  });

  it('retains a failed request, prevents double sends and confirms only an accepted retry', async () => {
    const { send, submit, name, phone, consent, change } = prepare();
    change(name, 'Test');
    change(phone, '90 123 45 67');
    change(screen.getByLabelText(copy.need), 'Logotip');
    fireEvent.click(consent);
    send.mockResolvedValueOnce({ ok: false, json: async () => ({ ok: false }) });
    fireEvent.click(submit);
    expect(await screen.findByRole('alert')).toHaveTextContent(copy.error);
    expect(phone).toHaveValue('90 123 45 67');
    expect(trackLead).not.toHaveBeenCalled();
    send.mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, saved: true }) });
    fireEvent.click(submit);
    fireEvent.click(submit);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(copy.success));
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[1][0]).toBe('/api/submit-form');
    expect(JSON.parse(send.mock.calls[1][1].body)).toMatchObject({
      fullName: 'Test', phone: '+998901234567', packageSummary: 'Logotip',
      ctaSource: 'homepage_inline', utmSource: 'campaign', eventId: 'event-for-test',
    });
    expect(trackLead).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(vi.mocked(trackLead).mock.calls)).not.toContain('901234567');
  });
});
