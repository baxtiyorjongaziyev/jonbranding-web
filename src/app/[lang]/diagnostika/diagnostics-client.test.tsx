import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { locales, type Locale } from '@/lib/i18n/locale';
import en from '@/locales/en.json';
import ru from '@/locales/ru.json';
import uz from '@/locales/uz.json';
import zh from '@/locales/zh.json';
import DiagnosticsClient from './diagnostics-client';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams('source=free_diagnostics_blog') }));

const dictionaries = { uz, ru, en, zh };
const fetchMock = vi.fn();
beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
  fetchMock.mockReset().mockImplementation(async () => Response.json({ ok: true }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

/** Savollarni oxirigacha bosib, formani to'ldiradi va yuboradi. */
function finish(lang: Locale, contact: string, name = 'Sardor') {
  const { ui } = dictionaries[lang].diagnostics;
  render(<DiagnosticsClient dictionary={dictionaries[lang].diagnostics as never} lang={lang} />);
  fireEvent.click(screen.getByRole('button', { name: ui.start }));
  for (let step = 0; step < 8 && !screen.queryByLabelText(`${ui.contact} *`); step++) {
    fireEvent.click(screen.getAllByRole('radio')[1]);
    fireEvent.click(screen.getByRole('button', { name: ui.continue }));
  }
  fireEvent.change(screen.getByLabelText(`${ui.name} *`), { target: { value: name } });
  fireEvent.change(screen.getByLabelText(`${ui.contact} *`), { target: { value: contact } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: ui.showResult }));
  return ui;
}
const leads = () => fetchMock.mock.calls.filter(([url]) => url === '/api/diagnostics');

describe('Diagnostic contact step', () => {
  it.each(['@Sardor_uz', 'https://t.me/Sardor_uz', 'Sardor_uz', '12', ''])('keeps the result back and asks for a phone for "%s"', (contact) => {
    const ui = finish('uz', contact);
    expect(screen.getByRole('alert')).toHaveTextContent(ui.contactError);
    expect(leads()).toHaveLength(0);
  });

  it.each(locales)('shows the result in %s once a phone number is left', async (lang) => {
    const ui = finish(lang, '90 123 45 67');
    expect(await screen.findByRole('link', { name: ui.telegramCta })).toBeInTheDocument();
    expect(JSON.parse(leads()[0][1].body)).toMatchObject({ contact: '90 123 45 67', source: 'free_diagnostics_blog' });
  });

  // Himoya qatlami bunday ismni rad etadi: xato yuborilgandan keyin emas, maydonning o'zida chiqsin.
  it('points at the name when the site would refuse it', () => {
    const ui = finish('uz', '90 123 45 67', 'Sardor 2');
    expect(screen.getByRole('alert')).toHaveTextContent(ui.nameError);
    expect(leads()).toHaveLength(0);
  });

  it('opens the number keyboard on a phone', () => {
    const ui = finish('uz', '');
    expect(screen.getByLabelText(`${ui.contact} *`)).toHaveAttribute('type', 'tel');
  });

  // Himoya qatlami `rate_limited` kabi kod qaytaradi: odamga kod emas, gap ko'rinsin.
  it('never shows a technical error code', async () => {
    fetchMock.mockImplementation(async () => Response.json({ ok: false, error: 'duplicate_contact' }, { status: 429 }));
    const ui = finish('uz', '90 123 45 67');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(ui.submitError));
  });
});
