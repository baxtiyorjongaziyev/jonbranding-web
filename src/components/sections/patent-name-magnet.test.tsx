import { existsSync, readFileSync } from 'node:fs';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { locales } from '@/lib/i18n/locale';
import { submitFormSchema } from '@/lib/validation/submit-form';
import copy from '@/locales/resources/patent-check.json';
import pdfCopy from '@/locales/resources/patent-check-pdf.json';
import PatentNameMagnet, { PATENT_MAGNET_SOURCE } from './patent-name-magnet';

const fetchMock = vi.fn();
beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async () => Response.json({ ok: true, eventId: 'lead_1', pdfKey: '1.abc' }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

const fill = (contact: string, t = copy.uz) => {
  fireEvent.change(screen.getByLabelText(t.form.name), { target: { value: 'Sardor' } });
  fireEvent.change(screen.getByLabelText(t.form.contact), { target: { value: contact } });
  fireEvent.click(screen.getByRole('button', { name: t.form.submit }));
};

describe('Patent name checklist magnet', () => {
  it.each(locales)('ships a real two-page PDF, a cover and complete copy in %s', (lang) => {
    const file = readFileSync(`public/magnets/nom-patent-${lang}.pdf`);
    expect(file.subarray(0, 5).toString()).toBe('%PDF-');
    expect(file.byteLength).toBeGreaterThan(20_000);
    expect(readFileSync(`public/assets/magnets/nom-patent-muqova-${lang}.webp`).byteLength).toBeGreaterThan(5_000);
    // Eski muqovada 8 ta savolning hammasi o'qilardi: PDF'siz ham olib ketsa bo'lardi.
    expect(existsSync(`public/assets/magnets/nom-patent-${lang}.webp`)).toBe(false);
    expect(pdfCopy[lang].items).toHaveLength(8);
    expect(pdfCopy[lang].results).toHaveLength(3);
    render(<PatentNameMagnet lang={lang} placement="neyming" />);
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('hands over the PDF only after the lead is accepted, tagged for sales', async () => {
    render(<PatentNameMagnet lang="uz" placement="neyming" />);
    fill('90 123 45 67');
    const link = await screen.findByRole('link', { name: copy.uz.done.download });
    expect(link).toHaveAttribute('href', '/magnets/nom-patent-uz.pdf?k=1.abc');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(submitFormSchema.safeParse(body).success).toBe(true);
    expect(body).toMatchObject({ phone: '+998901234567', source: PATENT_MAGNET_SOURCE, section: 'neyming', offerType: 'lead_magnet' });

    fireEvent.click(screen.getByRole('button', { name: copy.uz.done.call }));
    await screen.findByText(copy.uz.done.called);
    const call = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(call.source).toBe(`${PATENT_MAGNET_SOURCE}_call`);
    expect(call.eventId).not.toBe(body.eventId);
  });

  it.each(['@Sardor_uz', 'https://t.me/Sardor_uz', '12', ''])('asks for a phone number and gives nothing for "%s"', (contact) => {
    render(<PatentNameMagnet lang="uz" placement="blog" variant="article" />);
    fill(contact);
    expect(screen.getByRole('alert')).toHaveTextContent(copy.uz.form.contactError);
    expect(screen.queryByRole('link')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(locales)('never offers Telegram instead of a phone in %s', (lang) => {
    expect(JSON.stringify(copy[lang].form)).not.toMatch(/telegram|username/i);
  });

  it('gives no PDF when the server did not issue a key', async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: true, eventId: 'lead_1' }));
    render(<PatentNameMagnet lang="uz" placement="blog" />);
    fill('90 123 45 67');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(copy.uz.form.submitError));
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('opens the naming checklist with the same phone where that checklist is shown', async () => {
    render(<PatentNameMagnet lang="ru" placement="neyming" withNaming />);
    expect(screen.getByText(copy.ru.form.naming)).toBeInTheDocument();
    fill('90 123 45 67', copy.ru);
    expect(await screen.findByRole('link', { name: copy.ru.done.naming })).toHaveAttribute('href', '/magnets/neyming-ru.pdf?k=1.abc');
  });

  it('keeps the form and shows an error when the lead was not saved', async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: false }, { status: 503 }));
    render(<PatentNameMagnet lang="uz" placement="blog" />);
    fill('90 123 45 67');
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(copy.uz.form.submitError));
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByLabelText(copy.uz.form.name)).toHaveValue('Sardor');
  });
});
